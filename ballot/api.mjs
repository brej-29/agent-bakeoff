// Practice rounds for the lineup game. Shared by the Cloudflare Worker (D1) and the local preview (SQLite).
// A row holds the trio, the favourite build, the number of builders named and the day. No cookie, IP, or free text is stored.
const headers={'Content-Type':'application/json','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'};
const reply=(data,status=200)=>Response.json(data,{status,headers});
const arms=['agy','claude','codex'];
const DAILY_CAP=300;
async function digest(key,value){
 const enc=new TextEncoder();
 const mac=await crypto.subtle.importKey('raw',enc.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',mac,enc.encode(value))),n=>n.toString(16).padStart(2,'0')).join('');
}
export async function play(request,{db,catalog,key,client}){
 const url=new URL(request.url);
 if(request.method!=='POST'||request.headers.get('Origin')!==url.origin||request.headers.get('Content-Type')!=='application/json')return reply({error:'Use the game page.'},403);
 if(!url.pathname.endsWith('/api/round'))return reply({error:'Unknown route.'},404);
 if(!key||!client)return reply({error:'Practice service unavailable.'},503);
 const raw=await request.text();
 if(raw.length>600)return reply({error:'Request too large.'},413);
 let body;try{body=JSON.parse(raw)}catch{return reply({error:'Invalid request.'},400)}
 const {ids,favorite,guesses}=body||{};
 const builds=Array.isArray(ids)&&ids.length===3?ids.map(id=>catalog.find(c=>c.id===id&&!c.withheld)):[];
 const trioOK=builds.length===3&&builds.every(Boolean)&&new Set(ids).size===3&&builds.every(b=>b.prompt===builds[0].prompt&&b.block===builds[0].block)&&arms.every(a=>builds.some(b=>b.arm===a));
 const guessOK=Array.isArray(guesses)&&guesses.length===3&&guesses.every(g=>arms.includes(g))&&new Set(guesses).size===3;
 if(!trioOK||!guessOK||!ids.includes(favorite))return reply({error:'That is not a lineup from this round.'},400);
 const day=Math.floor(Date.now()/86400000);
 const bucket=day+'-'+await digest(key,'rate/'+day+'/'+client);
 const cap=await db.prepare('INSERT INTO issue_limit(bucket,tally) VALUES(?,1) ON CONFLICT(bucket) DO UPDATE SET tally=tally+1 WHERE tally<? RETURNING tally').bind(bucket,DAILY_CAP).first();
 const trio=[...ids].sort().join('.');
 const correct=builds.filter((b,i)=>b.arm===guesses[i]).length;
 if(cap)await db.prepare('INSERT INTO plays(trio,favorite,correct,day) VALUES(?,?,?,?)').bind(trio,favorite,correct,day).run();
 const tally=await db.prepare('SELECT count(*) AS plays, sum(favorite=?) AS same, avg(correct) AS correct FROM plays WHERE trio=?').bind(favorite,trio).first();
 const crowd=tally.plays>=5?{plays:tally.plays,same:Math.round(100*tally.same/tally.plays),correct:Number(tally.correct).toFixed(1)}:null;
 return reply({mode:'practice',arms:builds.map(b=>b.arm),limited:builds.map(b=>!!b.limited),crowd});
}
// Aggregate counts for the live line on the page. Shown only from five rounds up, cached for a minute.
export async function stats(db){
 const t=await db.prepare("SELECT count(*) AS plays, coalesce(sum(day=?),0) AS today, avg(correct) AS correct FROM plays").bind(Math.floor(Date.now()/86400000)).first();
 const data=t.plays>=5?{plays:t.plays,today:t.today,correct:Number(t.correct).toFixed(1)}:{plays:null};
 return Response.json(data,{headers:{...headers,"Cache-Control":"public, max-age=60"}});
}
export async function expire(db){
 await db.prepare('DELETE FROM issue_limit WHERE bucket < ?').bind(String(Math.floor(Date.now()/86400000)-1)+'-').run();
}
