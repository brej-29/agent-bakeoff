import {catalog,shuffle,preview,dispose,briefs} from './gallery.js';
const $=id=>document.getElementById(id);
const names={claude:'Claude',codex:'Codex',agy:'Gemini'};
const arms=['claude','codex','agy'];
const briefFiles={A:'prompt_A_script_explorer.md',B:'prompt_B_festival_timeline.md',C:'prompt_C_data_explorer.md'};
const traits={
 claude:'The minimalist: smallest code, no crashes, tied for the most working features.',
 codex:'The perfectionist: slowest and biggest, but the fewest accessibility problems.',
 agy:'The sprinter: fastest and cheapest, with one bug that kept coming back.'
};
let cards=[],runs=[],key=null,game,round,service=true;

// Restart a one-shot CSS animation by toggling its class.
const replay=(el,cls,ms=700)=>{if(!el||still())return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);setTimeout(()=>el.classList.remove(cls),ms)};
const minutes=s=>Math.floor(s/60)+' min '+Math.round(s%60)+' s';
const runFor=(card,arm)=>runs.find(r=>r.block===card.block&&r.prompt===card.prompt&&r.arm===arm);
const ribbonText=list=>{
 const n={};for(const a of list)n[a]=(n[a]||0)+1;
 const parts=Object.entries(n).sort((a,b)=>b[1]-a[1]).map(([a,c])=>names[a]+(c>1?' '+(c===2?'twice':c+' times'):' once'));
 return parts.length?'My ribbons went to '+parts.join(', ')+'.':'';
};

function newGame(){
 game={order:shuffle(['A','B','C']),round:0,results:[]};
 $('final').hidden=true;
 startRound();
}
function startRound(){
 const prompt=game.order[game.round],block=1+Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*3);
 round={prompt,block,entries:shuffle(cards.filter(c=>c.prompt===prompt&&c.block===block)),ribbon:null,tags:[null,null,null],tried:false,revealed:false,arms:null};
 $('round').textContent='Round '+(game.round+1)+' of 3';
 $('brief-name').textContent=briefs[prompt].name;
 $('brief-job').textContent=briefs[prompt].job;
 $('brief-link').href='rounds/mid-cli/briefs/'+briefFiles[prompt];
 $('casefile').hidden=true;
 replay($('brief'),'swap');
 dispose($('wall'));$('wall').classList.remove('revealed');$('wall').replaceChildren(...round.entries.map(entry));
 sync();
}
function entry(card,i){
 const el=document.createElement('article');
 el.className='entry';el.dataset.i=i;
 el.innerHTML='<div class="shot"><button type="button" class="tryit"><span>Try entry '+(i+1)+'</span></button><span class="rosette" aria-hidden="true"><b>My pick</b></span></div>'
  +'<div class="plate"><p class="num">Entry <b>'+(i+1)+'</b></p><p class="flapname" aria-live="polite"></p><button type="button" class="pin" aria-pressed="false">Pin ribbon</button></div>'
  +tagGroup(i,'tag')+'<p class="verdict"></p>';
 el.querySelector('.shot').prepend(preview(card,'Entry '+(i+1),{mini:true}));
 el.querySelector('.tryit').onclick=()=>openEntry(i);
 wire(el,i);
 return el;
}
function tagGroup(i,prefix){
 return '<fieldset class="tags"><legend>Who built entry '+(i+1)+'?</legend>'+arms.map(a=>'<label><input type="radio" name="'+prefix+i+'" value="'+a+'"><span>'+names[a]+'</span></label>').join('')+'</fieldset>';
}
function wire(scope,i){
 scope.querySelector('.pin').onclick=()=>{if(round.revealed)return;round.ribbon=i;sync(i)};
 for(const input of scope.querySelectorAll('.tags input'))input.onchange=()=>{if(!round.revealed)tag(i,input.value)};
}
// Each AI built one entry, so a repeated name moves and the last open entry fills itself. Say so out loud.
function tag(i,arm){
 const moved=round.tags.findIndex((t,j)=>j!==i&&t===arm);
 round.tags=round.tags.map((t,j)=>j===i?arm:t===arm?null:t);
 const open=round.tags.flatMap((t,j)=>t?[]:[j]);
 let note=moved>=0?"Entry "+(moved+1)+" lost "+names[arm]+", since each AI built one entry. ":"";
 if(open.length===1){const a=arms.find(a=>!round.tags.includes(a));round.tags[open[0]]=a;note=(open[0]===moved?"":note)+"Entry "+(open[0]+1)+" is now "+names[a]+", the one left. "}
 sync();
 for(const k of new Set([moved,open.length===1?open[0]:-1]))if(k>=0&&k!==i)replay(document.querySelectorAll('.entry')[k],'nudged',1000);
 if(note)$('progress').textContent=note+$('progress').textContent;
}
// One function paints every control from state, in the lineup and in the viewer.
function sync(pinned){
 const done=round.ribbon!==null&&round.tags.every(Boolean);
 for(const scope of document.querySelectorAll('.entry,.viewertools[data-i]')){
  const i=Number(scope.dataset.i);
  const pin=scope.querySelector('.pin');
  pin.setAttribute('aria-pressed',String(round.ribbon===i));
  pin.textContent=round.ribbon===i?'Ribbon pinned':'Pin ribbon';
  pin.disabled=round.revealed;
  for(const input of scope.querySelectorAll('.tags input')){input.checked=round.tags[i]===input.value;input.disabled=round.revealed}
  scope.classList.toggle('picked',round.ribbon===i);
  if(pinned===i&&!still())scope.classList.add('dropping'),setTimeout(()=>scope.classList.remove('dropping'),600);
 }
 const steps={'step-try':round.tried||round.ribbon!==null,'step-pin':round.ribbon!==null,'step-tag':round.tags.every(Boolean),'step-reveal':round.revealed};
 const current=Object.keys(steps).find(k=>!steps[k]);
 for(const [k,v] of Object.entries(steps)){$(k).classList.toggle('done',v);$(k).toggleAttribute('aria-current',k===current)}
 const wasOff=$('reveal').disabled;
 $('reveal').disabled=!done||round.revealed;
 if(wasOff&&!$('reveal').disabled)replay($('reveal'),'sweep');
 $('reveal').hidden=round.revealed;
 const missing=[round.ribbon===null&&'pin your ribbon on one build',!round.tags.every(Boolean)&&'tag all three builders'].filter(Boolean);
 $('progress').textContent=round.revealed?'Revealed. See how you did below.':missing.length?'To reveal: '+missing.join(' and ')+'.':'Ready. Lock in your answers to see who built what.';
}

// The answer key comes from the optional ballot service when it is deployed, otherwise from a static file loaded only now.
async function answers(){
 const ids=round.entries.map(c=>c.id);
 if(service)try{
  const r=await fetch('api/round',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ids,favorite:ids[round.ribbon],guesses:round.tags})});
  if(r.ok&&r.headers.get('Content-Type')?.includes('application/json'))return await r.json();
  service=false;
 }catch{service=false}
 key??=await fetch('builds/key.json').then(r=>{if(!r.ok)throw Error();return r.json()});
 return {arms:ids.map(id=>key.find(k=>k.id===id).arm),limited:ids.map(id=>key.find(k=>k.id===id).limited)};
}
function flip(el,word){
 const target=word.toUpperCase();
 if(still()){el.textContent=word;return Promise.resolve()}
 const glyphs='ABCDEGILMNORSUX',spans=[...target].map(()=>{const s=document.createElement('span');s.setAttribute('aria-hidden','true');return s});
 const label=document.createElement('b');label.className='sr';label.textContent=word;
 el.replaceChildren(label,...spans);
 return new Promise(resolve=>{
  let tick=0;
  const t=setInterval(()=>{
   tick++;
   spans.forEach((s,k)=>{s.textContent=tick>4+k*2?target[k]:glyphs[(tick*7+k*3)%glyphs.length];s.classList.toggle('set',tick>4+k*2)});
   if(tick>5+target.length*2){clearInterval(t);resolve()}
  },55);
 });
}
async function reveal(){
 const button=$('reveal');button.disabled=true;$('progress').textContent='Checking the records.';
 let result;
 try{result=await answers()}catch{$('progress').textContent='The answers could not load. Check your connection and try again.';button.disabled=false;return}
 round.revealed=true;round.arms=result.arms;$('wall').classList.add('revealed');
 const correct=round.arms.map((a,i)=>a===round.tags[i]);
 const fav=round.arms[round.ribbon];
 game.results.push({correct:correct.filter(Boolean).length,favorite:fav});
 sync();
 const plates=[...document.querySelectorAll('.entry')];
 await Promise.all(plates.map((el,i)=>flip(el.querySelector('.flapname'),names[round.arms[i]]).then(()=>{
  el.classList.add(correct[i]?'right':'wrong');
  el.querySelector('.verdict').textContent=correct[i]?'Named it':'You said '+names[round.tags[i]];
 })));
 const n=correct.filter(Boolean).length;
 $('stamp').textContent=n+' of 3 named';
 $('case-title').textContent=['Not one. These AIs fooled you.','One right. Harder than it looks.','Two of three. Sharp eye.','All three. You know your AIs.'][n];
 $('case-ribbon').textContent='Your ribbon went to the '+names[fav]+' build.';
 $('facts').replaceChildren(...round.entries.map((card,i)=>{
  const arm=round.arms[i],r=runFor(card,arm),[pass,total]=r.grades[2];
  const row=document.createElement('article');row.className='fact'+(i===round.ribbon?' fav':'');
  row.innerHTML='<h3><span>Entry '+(i+1)+'</span> '+names[arm]+'</h3><p class="trait"></p><dl><div><dt>Build time</dt><dd>'+minutes(r.wall_seconds)+'</dd></div><div><dt>API price</dt><dd>$'+r.cost_equiv_usd.toFixed(2)+'</dd></div><div><dt>Checks passed</dt><dd>'+pass+' of '+total+'</dd></div><div><dt>Serious accessibility issues</dt><dd>'+r.axe_serious+'</dd></div></dl>'+(result.limited?.[i]?'<p class="limit">This copy misses some original art or fonts, restored where open-source versions exist.</p>':'');
  row.querySelector('.trait').textContent=traits[arm];
  return row;
 }));
 const crowd=result.crowd;
 $('crowd').hidden=!crowd;
 if(crowd)$('crowd').textContent='Across '+crowd.plays+' plays of this lineup, '+crowd.same+'% pinned their ribbon on the same build as you, and players named '+crowd.correct+' of 3 on average.';
 $('next').textContent=game.round<2?'Next round':'See your result';
 $('casefile').hidden=false;$('casefile').focus({preventScroll:true});
 $('casefile').scrollIntoView({behavior:still()?'auto':'smooth',block:'nearest'});
}
function next(){
 if(game.round<2){game.round++;startRound();$('play').scrollIntoView({behavior:still()?'auto':'smooth'});return}
 finish();
}

const titles=[[9,'Perfect lineup'],[7,'Sharp eye'],[5,'Good instincts'],[3,'Coin flipper'],[0,'Fooled by the bots']];
function finish(){
 const score=game.results.reduce((s,r)=>s+r.correct,0);
 const title=titles.find(([min])=>score>=min)[1];
 $('final-score').textContent=score;
 $('final-title').textContent=title;
 $('final-line').textContent=score>3?'Better than chance. The builds do have tells.':score===3?'Right at chance level. The builds hid their makers well.':'Below chance. These three are harder to tell apart than they look.';
 $('final-ribbons').textContent=ribbonText(game.results.map(r=>r.favorite));
 $('casefile').hidden=true;$('final').hidden=false;
 drawCard(score,title).catch(()=>{});
 $('final').focus({preventScroll:true});
 $('final').scrollIntoView({behavior:still()?'auto':'smooth',block:'start'});
}
function shareText(){
 return 'I named '+$('final-score').textContent+' of 9 AI builders on Agent Bakeoff. '+$('final-ribbons').textContent+' Can you tell Claude, Codex and Gemini apart?';
}
const pageURL=()=>location.href.split('#')[0];
async function drawCard(score,title){
 await Promise.all(['900 100px "Big Shoulders"','600 30px "Public Sans"'].map(f=>document.fonts.load(f)));
 const c=$('card'),x=c.getContext('2d');
 x.fillStyle='#c9ced1';x.fillRect(0,0,1200,630);
 x.strokeStyle='rgba(21,24,27,.28)';x.lineWidth=2;
 for(let y=70;y<630;y+=56){x.beginPath();x.moveTo(0,y);x.lineTo(1200,y);x.stroke()}
 x.fillStyle='#15181b';x.font='800 34px "Big Shoulders"';x.fillText('AGENT BAKEOFF',60,72);
 x.font='900 280px "Big Shoulders"';x.fillText(score+'/9',52,350);
 x.font='800 58px "Big Shoulders"';x.fillText('AI BUILDERS NAMED',60,440);
 let size=72;x.font='900 '+size+'px "Big Shoulders"';
 while(x.measureText(title.toUpperCase()).width>460){size-=4;x.font='900 '+size+'px "Big Shoulders"'}
 const tw=x.measureText(title.toUpperCase()).width;
 x.fillStyle='#f3c613';x.fillRect(640,118,tw+44,size+30);x.fillStyle='#15181b';x.fillText(title.toUpperCase(),662,118+size+6);
 x.font='600 30px "Public Sans"';
 const lines=$('final-ribbons').textContent.replace('My ribbons went to ','Ribbons: ').match(/.{1,30}(\s|$)/g)||[];
 lines.forEach((l,k)=>x.fillText(l.trim(),660,280+k*42));
 x.fillStyle='#c8102e';x.beginPath();x.arc(1060,470,62,0,7);x.fill();
 x.fillStyle='#f3c613';x.beginPath();x.arc(1060,470,38,0,7);x.fill();
 x.fillStyle='#15181b';x.font='600 28px "Public Sans"';x.fillText('Can you tell Claude, Codex and Gemini apart?',60,560);
 x.font='600 24px "Public Sans"';x.fillText(pageURL().replace(/^https?:\/\//,''),60,598);
}
const cardBlob=()=>new Promise(r=>$('card').toBlob(r,'image/png'));
function say(text){$('sharestatus').textContent=text}
$('share').onclick=async()=>{
 const blob=await cardBlob(),file=blob&&new File([blob],'agent-bakeoff-result.png',{type:'image/png'});
 const data={title:'Agent Bakeoff',text:shareText(),url:pageURL()};
 try{
  if(file&&navigator.canShare?.({files:[file]}))await navigator.share({...data,files:[file]});
  else if(navigator.share)await navigator.share(data);
  else{await navigator.clipboard.writeText(shareText()+' '+pageURL());say('Copied your result. Paste it anywhere.')}
 }catch(e){if(e.name!=='AbortError')say('Sharing is unavailable here. Use Copy text instead.')}
};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(shareText()+' '+pageURL());say('Copied your result.')}catch{say('Copy is blocked in this browser. Select the text above instead.')}};
$('download').onclick=async()=>{const a=document.createElement('a');a.href=URL.createObjectURL(await cardBlob());a.download='agent-bakeoff-result.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('again').onclick=()=>{newGame();$('play').scrollIntoView({behavior:still()?'auto':'smooth'})};
$('reveal').onclick=reveal;
$('next').onclick=next;

// Full-size viewer, shared by the lineup and the archive.
const viewer=$('viewer');
function show(card,title,tools){
 dispose($('viewer-body'));
 $('viewer-title').textContent=title;
 $('viewer-tools').replaceChildren(...tools);
 $('viewer-body').replaceChildren(preview(card,title+' live build'));
 if(!viewer.open)viewer.showModal();
}
function openEntry(i){
 round.tried=true;
 const tools=document.createElement('div');tools.className='viewertools';tools.dataset.i=i;
 tools.innerHTML='<div class="switch" role="group" aria-label="Switch entry">'+round.entries.map((_,k)=>'<button type="button" aria-pressed="'+(k===i)+'" data-k="'+k+'">'+(k+1)+'</button>').join('')+'</div><button type="button" class="pin" aria-pressed="false">Pin ribbon</button>'+tagGroup(i,'vtag');
 tools.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>openEntry(Number(b.dataset.k)));
 wire(tools,i);
 show(round.entries[i],'Entry '+(i+1)+': '+briefs[round.prompt].name,[tools]);
 sync();
}
$('viewer-close').onclick=()=>viewer.close();
viewer.addEventListener('close',()=>{dispose($('viewer-body'));$('viewer-body').replaceChildren();$('viewer-tools').replaceChildren();if(round)sync()});
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});

// Archive of all 27 builds, builders hidden unless asked.
async function shelves(){
 const order=[...cards].sort((a,b)=>a.prompt.localeCompare(b.prompt)||a.block-b.block||a.id.localeCompare(b.id));
 $('shelves').replaceChildren(...['A','B','C'].map(p=>{
  const shelf=document.createElement('section');shelf.className='shelf';
  shelf.innerHTML='<h3>'+briefs[p].name+'</h3>';
  for(const b of [1,2,3]){
   const row=document.createElement('div');row.className='shelfrow';row.innerHTML='<span>Attempt '+b+'</span>';
   order.filter(c=>c.prompt===p&&c.block===b).forEach((c,k)=>{
    const btn=document.createElement('button');btn.type='button';btn.dataset.id=c.id;
    btn.innerHTML='Build '+'XYZ'[k]+'<small></small>';
    btn.onclick=()=>{const who=btn.querySelector('small').textContent;show(c,briefs[p].name+', attempt '+b+', build '+'XYZ'[k]+(who?' by '+who:''),[])};
    row.append(btn);
   });
   shelf.append(row);
  }
  return shelf;
 }));
}
$('spoil').onchange=async()=>{
 try{
  if($('spoil').checked)key??=await fetch('builds/key.json').then(r=>{if(!r.ok)throw Error();return r.json()});
  for(const b of document.querySelectorAll('#shelves button'))b.querySelector('small').textContent=$('spoil').checked?names[key.find(k=>k.id===b.dataset.id).arm]:'';
 }catch{$('spoil').checked=false}
};

try{
 [cards,runs]=await Promise.all([catalog(),fetch('rounds/mid-cli/runs.json').then(r=>{if(!r.ok)throw Error();return r.json()})]);
 newGame();shelves();
}catch{
 $('brief-name').textContent='The lineup could not load';
 $('brief-job').textContent='Reload the page to try again. The scoreboard and story below still work.';
}

// Live counts from the Cloudflare service. Static hosts have no such route, so the line stays hidden there.
let liveTimer;
async function live(){
 if(document.hidden)return;
 try{
  const r=await fetch('api/stats');
  if(!r.ok||!r.headers.get('Content-Type')?.includes('application/json')){clearInterval(liveTimer);return}
  const s=await r.json();
  if(!s.plays)return;
  const text=s.plays.toLocaleString('en')+' rounds played so far'+(s.today?', '+s.today.toLocaleString('en')+' today.':'.');
  if($('live-text').textContent===text)return;
  $('live-text').textContent=text;$('live-avg').textContent=' Players name '+s.correct+' of 3 builders a round on average.';$('live').hidden=false;
  $('live').classList.remove('tick');void $('live').offsetWidth;$('live').classList.add('tick');
 }catch{}
}
live();liveTimer=setInterval(live,60000);
