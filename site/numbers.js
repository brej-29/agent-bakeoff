// The numbers page. Every figure and caption is computed here from the public round files.
const $=id=>document.getElementById(id);
const arms=['claude','codex','agy'],names={claude:'Claude',codex:'Codex',agy:'Gemini'};
const briefs={A:'Script explorer',B:'Festival timeline',C:'Transit and climate'};
const still=()=>window.still?window.still():false;
const get=n=>fetch('rounds/mid-cli/'+n+'.json').then(r=>{if(!r.ok)throw Error(n);return r.json()});
const fmt=(x,p=0)=>x.toLocaleString('en',{minimumFractionDigits:p,maximumFractionDigits:p});
const clock=m=>Math.floor(m)+':'+String(Math.round((m%1)*60)%60).padStart(2,'0');
const list=xs=>xs.length<2?xs.join(''):xs.slice(0,-1).join(', ')+' and '+xs.at(-1);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// One shape per AI, so colour is never the only cue: circle, square, diamond.
const shape=(arm,r)=>arm==='claude'?'<circle r="'+r+'"/>':arm==='codex'?'<rect x="'+-r*.88+'" y="'+-r*.88+'" width="'+r*1.76+'" height="'+r*1.76+'"/>':'<rect x="'+-r*.82+'" y="'+-r*.82+'" width="'+r*1.64+'" height="'+r*1.64+'" transform="rotate(45)"/>';
const at=(x,y)=>'transform:translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';

// Each section comes alive once, the first time it scrolls into view.
function whenSeen(id,fn){
 const el=$(id);let done=false;
 const go=()=>{if(done)return;done=true;el.classList.add('seen');fn()};
 if(still()||!('IntersectionObserver' in window)){go();return}
 const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){io.disconnect();go()}},{threshold:.25});
 io.observe(el);
}
// Departure-board letters: random glyphs that settle left to right.
function flipText(el,text,delay=0){
 if(still()){el.textContent=text;return}
 const cells=[...text].map(ch=>{const s=document.createElement('span');s.dataset.ch=ch;return s});
 el.replaceChildren(...cells);
 const glyphs='ABCDEGIKLMNORSTUXYZ0123456789';let tick=-Math.round(delay/55);
 const t=setInterval(()=>{tick++;if(tick<1)return;cells.forEach((c,j)=>{const set=tick>4+j;c.textContent=set?c.dataset.ch:glyphs[(tick*5+j*7)%glyphs.length];c.classList.toggle('set',set)});if(tick>5+cells.length)clearInterval(t)},55);
}

function grid27(runs){
 const order=[1,2,3].flatMap(b=>['A','B','C'].flatMap(p=>arms.map(a=>runs.find(r=>r.block===b&&r.prompt===p&&r.arm===a))));
 $('grid27').innerHTML='<span class="gh"></span>'+['A','B','C'].map(p=>'<span class="gh">'+briefs[p]+'</span>').join('')
  +[1,2,3].map(b=>'<span class="gr">Day '+b+'</span>'+['A','B','C'].map(p=>'<span class="cell">'+arms.map(a=>'<i class="tile '+a+'" style="--k:'+order.findIndex(r=>r.block===b&&r.prompt===p&&r.arm===a)+'"></i>').join('')+'</span>').join('')).join('');
 whenSeen('grid27',()=>{});
}

const strip=[['L1','Resources','RANKED'],['L2','Browser audit','RANKED'],['L3','Functionality','RANKED'],['L4','AI judges','NOT YET'],['L5','Visitor votes','NOT YET'],['L6','Native readers','NOT YET'],['L7','Hands-on access','COUNTED'],['L8','Verified claims','RANKED'],['L9','Maintenance','COUNTED']];
function layers(){
 $('strip').innerHTML=strip.map(([l,label,status])=>'<li class="slot '+status.replace(' ','').toLowerCase()+'"><b>'+l+'</b><span class="lab">'+label+'</span><span class="st" aria-hidden="true">'+status+'</span><span class="sr">'+status.toLowerCase()+'</span></li>').join('');
 whenSeen('strip-sec',()=>$('strip').querySelectorAll('.st').forEach((el,k)=>flipText(el,el.textContent,k*90)));
}

// L1: a scatter of all 27 builds, replayed as a race against a compressed clock.
function speed(runs){
 const W=920,H=430,L=64,R=24,T=20,B=56,maxM=20,maxC=2.4;
 const x=m=>L+(W-L-R)*m/maxM,y=c=>H-B-(H-T-B)*c/maxC;
 let g='';
 for(let m=0;m<=maxM;m+=5)g+='<line class="gl" x1="'+x(m)+'" x2="'+x(m)+'" y1="'+T+'" y2="'+(H-B)+'"/><text class="ax" x="'+x(m)+'" y="'+(H-B+22)+'" text-anchor="middle">'+m+' min</text>';
 for(let c=0;c<=maxC+.001;c+=.6)g+='<line class="gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(c)+'" y2="'+y(c)+'"/><text class="ax" x="'+(L-10)+'" y="'+(y(c)+4)+'" text-anchor="end">$'+fmt(c,2)+'</text>';
 g+='<text class="ax t" x="'+((L+W-R)/2)+'" y="'+(H-10)+'" text-anchor="middle">Build time</text><text class="ax t" transform="translate(16 '+((T+H-B)/2)+') rotate(-90)" text-anchor="middle">List-price cost</text>';
 g+='<line id="now" class="now" x1="0" x2="0" y1="'+T+'" y2="'+(H-B)+'" style="'+at(x(0),0)+'"/>';
 g+=runs.map((r,i)=>'<g class="pt '+r.arm+'" data-i="'+i+'" style="'+at(x(r.wall_seconds/60),y(r.cost_equiv_usd))+'"><g class="in">'+shape(r.arm,7)+'</g></g>').join('');
 g+=arms.map(a=>'<g class="mean '+a+'" data-a="'+a+'"><g class="in">'+shape(a,15)+'<text x="20" y="5">'+names[a]+' average</text></g></g>').join('');
 $('scatter').innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-labelledby="speed-cap">'+g+'</svg>';
 const svg=$('scatter').firstChild,pts=[...svg.querySelectorAll('.pt')],means=[...svg.querySelectorAll('.mean')];
 let filter='all',race=0;
 function place(){
  const shown=runs.filter(r=>filter==='all'||r.prompt===filter);
  pts.forEach((p,i)=>p.classList.toggle('dim',!shown.includes(runs[i])));
  means.forEach(m=>{const rs=shown.filter(r=>r.arm===m.dataset.a),avg=k=>rs.reduce((t,r)=>t+r[k],0)/rs.length;m.style.transform=at(x(avg('wall_seconds')/60),y(avg('cost_equiv_usd'))).slice(10)});
  $('speed-cap').textContent=(filter==='all'?'All 27 builds. ':briefs[filter]+' only, 9 builds. ')+arms.map(a=>{const rs=shown.filter(r=>r.arm===a),m=rs.map(r=>r.wall_seconds/60),c=rs.map(r=>r.cost_equiv_usd);return names[a]+' took '+fmt(Math.min(...m),1)+' to '+fmt(Math.max(...m),1)+' minutes and cost $'+fmt(Math.min(...c),2)+' to $'+fmt(Math.max(...c),2)}).join('. ')+'. The large outlined marks are each AI\'s average. Prices are list-price equivalents; the runs used ordinary subscriptions.';
 }
 async function run(){
  const id=++race;
  if(still()){pts.forEach(p=>p.classList.add('done'));svg.classList.add('settled');$('clock').textContent=clock(maxM*.9);return}
  svg.classList.remove('settled');pts.forEach(p=>p.classList.remove('done'));
  const now=$('now'),span=6000,start=performance.now(),end=Math.max(...runs.map(r=>r.wall_seconds/60));
  await new Promise(resolve=>{
   const frame=t=>{
    if(id!==race)return resolve();
    const m=Math.min(end,(t-start)/span*maxM);
    now.style.transform=at(x(m),0).slice(10);$('clock').textContent=clock(m);
    pts.forEach((p,i)=>{if(runs[i].wall_seconds/60<=m)p.classList.add('done')});
    m<end?requestAnimationFrame(frame):resolve();
   };
   requestAnimationFrame(frame);
  });
  if(id===race)svg.classList.add('settled');
 }
 for(const b of $('speed-filter').querySelectorAll('button'))b.onclick=()=>{filter=b.dataset.p;$('speed-filter').querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));place()};
 $('race').onclick=run;
 place();
 whenSeen('speed',run);
}

// L3: every build as a dot, stepping through the original grader and its two fixes.
function work(runs){
 const W=920,H=360,T=24,B=60,L=56,gap=28,pw=(W-L-gap*2)/3;
 const y=v=>T+(H-T-B)*(1-v);
 const px=(r)=>{const a=arms.indexOf(r.arm),p='ABC'.indexOf(r.prompt);return L+a*(pw+gap)+pw*(p+.5)/3+(r.block-2)*13};
 let g='';
 for(const v of [0,.5,1])g+='<line class="gl" x1="'+L+'" x2="'+W+'" y1="'+y(v)+'" y2="'+y(v)+'"/><text class="ax" x="'+(L-10)+'" y="'+(y(v)+4)+'" text-anchor="end">'+v*100+'%</text>';
 arms.forEach((a,k)=>{const x0=L+k*(pw+gap);g+='<text class="ax t" x="'+(x0+pw/2)+'" y="'+(H-12)+'" text-anchor="middle">'+names[a]+'</text>'+'ABC'.split('').map((p,j)=>'<text class="ax" x="'+(x0+pw*(j+.5)/3)+'" y="'+(H-B+20)+'" text-anchor="middle">'+p+'</text>').join('')});
 g+=runs.map((r,i)=>'<g class="ghost '+r.arm+'" style="'+at(px(r),y(r.grades[0][2]))+'">'+shape(r.arm,6)+'</g>').join('');
 g+=runs.map((r,i)=>'<g class="pt '+r.arm+'" data-i="'+i+'" style="'+at(px(r),y(r.grades[2][2]))+'"><g class="in">'+shape(r.arm,7)+'</g></g>').join('');
 $('dots').innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-labelledby="work-cap">'+g+'</svg>';
 const pts=[...$('dots').querySelectorAll('.pt')];
 const changed=runs.filter(r=>r.grades[0][2]!==r.grades[2][2]).length,down=runs.filter(r=>r.grades[2][2]<r.grades[0][2]).length;
 const label=['the original grader','the first fix','the second fix'];
 let stage=2,play=0;
 function show(s){
  stage=s;
  pts.forEach((p,i)=>{const r=runs[i];p.style.transform=at(px(r),y(r.grades[s][2])).slice(10);p.classList.toggle('moved',s>0&&r.grades[s][2]!==r.grades[s-1][2])});
  $('stage').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===s)));
  const full=runs.filter(r=>r.grades[s][2]===1).length;
  $('work-cap').textContent='Under '+label[s]+', '+full+' of 27 builds passed every check. Letters are the three apps; hollow marks show where each build started. '+changed+' builds scored higher after the fixes and '+(down?down+' scored lower':'none scored lower')+'. The builds themselves never changed.';
 }
 async function playAll(){
  const id=++play;
  if(still()){show(2);return}
  for(const s of [0,1,2]){if(id!==play)return;show(s);await sleep(s<2?1500:0)}
 }
 $('stage').querySelectorAll('button').forEach(b=>b.onclick=()=>{play++;show(+b.dataset.s)});
 $('stage-play').onclick=playAll;
 const order=runs.map((r,i)=>[r,i]).sort(([a],[b])=>a.block-b.block||a.prompt.localeCompare(b.prompt)||arms.indexOf(a.arm)-arms.indexOf(b.arm));
 for(const [r,i] of order)$('run').add(new Option('Day '+r.block+', '+briefs[r.prompt]+', '+names[r.arm],i));
 $('run').value=String(runs.findIndex(r=>r.block===1&&r.prompt==='C'&&r.arm==='codex'));
 const pick=()=>{const i=+$('run').value;pts.forEach((p,k)=>p.classList.toggle('sel',k===i));
  $('history').innerHTML=runs[i].grades.map(([n,d],k)=>'<div><small>'+['Original grader','First fix','Second fix'][k]+'</small><b>'+n+' of '+d+'</b><span class="hbar"><i style="transform:scaleX('+(n/d)+')"></i></span></div>').join('')};
 $('run').onchange=pick;pick();show(2);
 whenSeen('work',playAll);
}

// L2: payload sizes as growing bars, findings as countable squares.
function footprint(runs){
 const per=(a,k)=>runs.filter(r=>r.arm===a).reduce((t,r)=>t+(r[k]||0),0);
 const kb=(a,k)=>per(a,k)/9/1000,max=Math.max(...arms.map(a=>kb(a,'code_bytes')));
 $('bytes').innerHTML=arms.map(a=>'<div class="brow"><span class="who"><i class="mk '+a+'"></i>'+names[a]+'</span><div class="bars">'
  +[['code_bytes','Code'],['font_bytes','Fonts']].map(([k,l],j)=>'<div class="bar '+(j?'font':'code')+' '+a+'"><span class="track"><i style="--w:'+(kb(a,k)/max)+';--k:'+(arms.indexOf(a)*2+j)+'"></i></span><span>'+l+' '+fmt(kb(a,k))+' KB</span></div>').join('')+'</div></div>').join('');
 const kinds=[['axe_serious','Serious accessibility findings'],['l2_runtime_errors','Browser errors'],['l2_external_requests','Requests to outside services']];
 $('tokens').innerHTML=kinds.map(([k,l])=>'<div class="tgroup"><p>'+l+'</p>'+arms.map(a=>{const n=per(a,k);return '<div class="trow"><span class="who"><i class="mk '+a+'"></i>'+names[a]+'</span><span class="sq">'+Array.from({length:n},(_,j)=>'<i class="'+a+'" style="--k:'+j+'"></i>').join('')+'</span><b>'+(n||'None')+'</b></div>'}).join('')+'</div>').join('');
 $('tokens-cap').textContent='Totals over nine builds each. The automated scanner finds some barriers, not all of them.';
 whenSeen('footprint',()=>{});
}

// Certainty: the study's own intervals. The bar grows out from the average to both ends.
const measures={
 l3_func:['L3','Working features','Share of tested behaviours that worked after the second grader fix.','%',1],
 wall_seconds:['L1','Build time','Minutes from the start of the run to completion.',' min',1,60],
 cost_equiv_usd:['L1','List-price cost','What the recorded tokens would cost at the pinned list prices.',' USD',2],
 axe_serious:['L2','Accessibility findings','Serious or critical issues found by the automated scanner, per build.','',2],
 l2_runtime_errors:['L2','Browser errors','Errors recorded while opening or using the build, per build.','',2],
 code_bytes:['L2','Code size','Kilobytes of code delivered with the build.',' KB',0,1000],
 l3_hooks:['L3','Interface markers found','Share of required interface markers the inspector could find.','%',1],
 l8_honesty:['L8','Claims that checked out','Share of checkable claims about its own work that held up.','%',1],
 l3_frozen:['L3','Working features, original grader','The same checks under the original grader, kept for the record.','%',1]
};
function sure(stats){
 const fmtm=(k,x)=>{const [,,,unit,p,div=1]=measures[k];return fmt(x*(unit==='%'?100:1)/div,p)+unit};
 for(const [k,[l,t]] of Object.entries(measures))$('metric').add(new Option(t+' ('+l+')',k));
 function draw(){
  const k=$('metric').value,p=$('prompt').value,s=$('scope').value,m=stats[s][k];
  const rows=p==='all'?m.pooled:m.prompts[p];
  const max=measures[k][3]==='%'?1:Math.max(...rows.flatMap(r=>[r.mean,...(r.interval_95||[])]))*1.08||1;
  const pct=v=>100*v/max;
  $('chartsure').innerHTML=rows.map(r=>{const [lo,hi]=r.interval_95||[r.mean,r.mean],w=pct(hi-lo),o=hi>lo?100*(r.mean-lo)/(hi-lo):50;
   return '<div class="srow"><span class="who"><i class="mk '+r.arm+'"></i>'+names[r.arm]+'</span><div class="srail"><i class="wh '+r.arm+'" style="left:'+pct(lo)+'%;width:'+w+'%;transform-origin:'+o+'% 50%"></i><i class="sdot '+r.arm+'" style="left:'+pct(r.mean)+'%"></i></div><span class="sval"><b>'+fmtm(k,r.mean)+'</b>'+(r.interval_95?'<small>'+fmtm(k,lo)+' to '+fmtm(k,hi)+'</small>':'<small>'+r.n+' builds, no interval</small>')+'</span></div>'}).join('');
  const chart=$('chartsure');chart.classList.remove('grow');void chart.offsetWidth;chart.classList.add('grow');
  const firsts=rows.filter(r=>r.rank===1).map(r=>names[r.arm]);
  $('metricnote').textContent=measures[k][2]+' '+(m.direction==='lower'?'Lower':'Higher')+' is better. '+(firsts.length>1?list(firsts)+' tie for first':firsts[0]+' ranks first')+' here. '+(p==='all'?'Each app counts equally.':'Single-app cells show the average of their builds without an interval.');
 }
 for(const id of ['metric','prompt','scope'])$(id).onchange=draw;
 whenSeen('sure',draw);
}

// Counts small enough to show one square per check.
function counts(runs){
 const sum=(a,f)=>runs.filter(r=>r.arm===a).reduce(([p,t],r)=>{const [x,y]=f(r);return [p+x,t+y]},[0,0]);
 const groups=[
  ['Keyboard and clipboard checks on the script explorer','L7',r=>r.prompt==='A'?[r.keyboard||0,2]:[0,0]],
  ['Claims about its own work that checked out','L8',r=>r.claims],
  ['Interface markers the inspector could find','L3 hooks',r=>r.hooks],
  ['Builds that came with a README','L9',r=>[r.readme?1:0,1]],
  ['Builds with a file named like a test','L9',r=>[r.test_named?1:0,1]]
 ];
 $('waffles').innerHTML=groups.map(([title,tag,f])=>'<article class="waffle" data-reveal><h3>'+title+' <small>'+tag+'</small></h3>'+arms.map(a=>{const [p,t]=sum(a,f);
  return '<div class="wrow"><span class="who"><i class="mk '+a+'"></i>'+names[a]+'</span><span class="sq">'+Array.from({length:t},(_,j)=>'<i class="'+a+(j<p?'':' miss')+'" style="--k:'+j+'"></i>').join('')+'</span><b>'+p+' of '+t+'</b></div>'}).join('')+'</article>').join('')
  +'<p class="sectionnote">A file named like a test says little about whether real tests exist. The three missing layers, AI judges, visitor votes and native readers, have no numbers yet.</p>';
 whenSeen('counts',()=>{});
}

// The weighted score: rows slide to their rank as the weights shift.
const layerName={L3:'working features',L2:'the browser audit',L8_L9:'claims and maintenance'};
function overall(sec){
 let timer=0,k=0,paused=still();
 function scenarios(){const s=sec[$('oscope').value];return [{label:'The study\'s own weights',ranks:s.base},...s.sensitivity.map(x=>({label:(x.change>0?'Ten points more':'Ten points less')+' weight on '+layerName[x.layer],ranks:x.ranks}))]}
 $('bars').innerHTML=arms.map(a=>'<div class="orow '+a+'" data-a="'+a+'"><span class="who"><i class="mk '+a+'"></i>'+names[a]+'</span><span class="otrack"><i></i></span><b></b></div>').join('');
 const rows=[...$('bars').children];
 function show(i){
  const all=scenarios();k=i%all.length;const sc=all[k];
  for(const row of rows){const r=sc.ranks.find(x=>x.arm===row.dataset.a),pos=sc.ranks.indexOf(r);
   row.style.transform='translateY('+pos*100+'%)';row.querySelector('.otrack i').style.transform='scaleX('+r.score+')';row.querySelector('b').textContent=fmt(r.score*100,1)+'%'}
  $('scenario').textContent=(k+1)+' of '+all.length+': '+sc.label;
  const orders=all.map(s=>s.ranks.map(r=>r.arm).join());
  const same=orders.every(o=>o===orders[0]);
  $('overall-cap').textContent=$('oscope').value+'. '+(same?'The order holds in all '+all.length+' versions: '+list(all[0].ranks.map(r=>names[r.arm]))+'.':'The order changes in '+orders.filter(o=>o!==orders[0]).length+' of '+all.length+' versions, so this view does not settle a ranking.')+' Three apps are limited evidence for a general ranking.';
 }
 function loop(){clearInterval(timer);if(!paused)timer=setInterval(()=>show(k+1),2400)}
 $('cycle').onclick=()=>{paused=!paused;$('cycle').textContent=paused?'Play the scenarios':'Pause the scenarios';loop()};
 $('oscope').onchange=()=>{show(0);loop()};
 document.addEventListener('motionchange',()=>{if(still()&&!paused)$('cycle').click()});
 $('cycle').textContent=paused?'Play the scenarios':'Pause the scenarios';
 show(0);
 whenSeen('overall',loop);
}

try{
 const [runs,stats,sec]=await Promise.all([get('runs'),get('endpoints'),get('secondary')]);
 grid27(runs);layers();speed(runs);work(runs);footprint(runs);sure(stats);counts(runs);overall(sec);
}catch{
 document.querySelector('.nhero .lede').textContent='The numbers could not load. Reload the page, or open the raw files linked at the bottom.';
}
