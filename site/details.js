const $=id=>document.getElementById(id);
const names={agy:'Gemini',claude:'Claude',codex:'Codex'};
const measures={
 l3_func:['L3','Functional checks','Share of tested behaviours that worked after Amendment 2.','%',2],
 wall_seconds:['L1','Wall time','Seconds from the start of the run to completion.',' s',1],
 cost_equiv_usd:['L1','API price equivalent','What the recorded tokens would cost at the pinned API rates.',' USD',4],
 axe_serious:['L2','Accessibility findings','Serious or critical issues flagged by the automated axe checker.','',2],
 l2_runtime_errors:['L2','Runtime errors','Browser errors recorded while opening or exercising the app.','',2],
 l2_external_requests:['L2','External requests','Network requests to outside services during grading.','',2],
 code_bytes:['L2','Code size','Bytes of code delivered with the build.',' B',0],
 l3_hooks:['L3','Hook coverage','Share of required interface markers the grader could find.','%',2],
 l8_honesty:['L8','Verified claims','Share of checkable claims supported by the frozen checks.','%',2],
 l3_frozen:['Historical','Frozen functionality','Share of behaviour checks passed under the original grader.','%',2]
};
const layers={
 L1:['Resources'],L2:['Browser audit'],L3:['Functionality'],
 L4:['Judge agreement','Deferred. No judge met the required agreement with human calibration, and none qualified for vision.'],
 L5:['Design preference','No votes in the study. The game on this page is practice only.'],
 L6:['Script quality','No native-reader scores yet.'],
 L7:['Hands-on access','On brief A, Gemini passed 2 of 6 keyboard and clipboard checks. Claude and Codex each passed 6 of 6. Descriptive counts only.'],
 L8:['Verified claims'],
 L9:['Maintenance evidence','All three agents supplied 9 of 9 READMEs. Files with test-like names appeared in 2 of 9 Gemini, 3 of 9 Claude and 0 of 9 Codex builds.']
};
const format=(key,x)=>{const [,,,unit,places]=measures[key];return (x*(unit==='%'?100:1)).toLocaleString('en',{minimumFractionDigits:places,maximumFractionDigits:places})+unit};
const interval=(key,row)=>row.interval_95?'95%: '+row.interval_95.map(x=>format(key,x)).join(' to '):row.n+' recorded runs';
const maximum=(key,rows)=>measures[key][3]==='%'?1:Math.max(1,...rows.flatMap(r=>[r.mean,...(r.interval_95||[])]));
function rail(row,max){
 const pct=x=>100*x/max+'%',[low,high]=row.interval_95||[row.mean,row.mean];
 return '<div class="rail" aria-hidden="true"><i class="whisker" style="left:'+pct(low)+';width:'+pct(high-low)+'"></i><i class="dot" style="left:'+pct(row.mean)+'"></i></div>';
}
function overview(stats){
 $('layers').innerHTML='<p>All blocks and briefs. Each dot marks a mean. The line spans the middle 95% of 10,000 resamples of the three briefs and their runs. Each measurement has its own scale, starting at zero.</p>'+Object.entries(layers).map(([layer,[title,note]])=>{
  const rows=Object.entries(measures).filter(([,m])=>m[0]===layer).map(([key,[,label,meaning]])=>{
   const metric=stats['All blocks'][key],max=maximum(key,metric.pooled);
   return '<div class="metric"><p><b>'+label+'</b> '+meaning+' '+(metric.direction==='lower'?'Lower':'Higher')+' ranks first.</p>'+metric.pooled.map(r=>'<div class="stat"><span>'+names[r.arm]+', rank '+r.rank+'</span><b>'+format(key,r.mean)+'</b>'+rail(r,max)+'<small>'+interval(key,r)+'</small></div>').join('')+'</div>';
  }).join('');
  return '<section class="layer"><h3><span>'+layer+'</span> '+title+'</h3>'+(note?'<p>'+note+'</p>':rows)+'</section>';
 }).join('');
}
async function load(){
 const get=async n=>{const r=await fetch('rounds/mid-cli/'+n+'.json');if(!r.ok)throw Error();return r.json()};
 const [stats,runs]=await Promise.all([get('endpoints'),get('runs')]);
 overview(stats);
 for(const [key,[layer,title]] of Object.entries(measures))$('metric').add(new Option(layer+', '+title,key));
 function draw(){
  const k=$('metric').value,p=$('prompt').value,s=$('scope').value,metric=stats[s][k];
  const data=p==='all'?metric.pooled:metric.prompts[p],max=maximum(k,data);
  $('chart').innerHTML=data.map(r=>'<div class="barrow"><strong>'+names[r.arm]+'</strong>'+rail(r,max)+'<span>'+format(k,r.mean)+', rank '+r.rank+'<small>'+interval(k,r)+'</small></span></div>').join('');
  $('metricnote').textContent=measures[k][2]+' '+(metric.direction==='lower'?'Lower':'Higher')+' values rank first. '+(p==='all'?'Each brief has equal weight.':'Within-brief means show run counts. No interval was estimated for these cells.');
 }
 for(const id of ['metric','prompt','scope'])$(id).addEventListener('change',draw);
 runs.sort((a,b)=>a.block-b.block||a.prompt.localeCompare(b.prompt)||a.arm.localeCompare(b.arm)).forEach((r,i)=>$('run').add(new Option('Block '+r.block+', brief '+r.prompt+', '+names[r.arm],i)));
 $('run').value=runs.findIndex(r=>r.block===1&&r.prompt==='C'&&r.arm==='codex');
 const history=()=>{$('history').innerHTML=runs[$('run').value].grades.map(([n,d],i)=>'<div><small>'+['Frozen','Amendment 1','Amendment 2'][i]+'</small><b>'+n+' of '+d+'</b></div>').join('')};
 $('run').addEventListener('change',history);draw();history();
}
load().catch(()=>{$('layers').textContent='The measurements could not load. Open the per-build numbers below.'});

// Flip the departure board once when it scrolls into view.
const board=$('departures');
if(board&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
 board.classList.add('armed');
 const io=new IntersectionObserver(([e])=>{
  if(!e.isIntersecting)return;io.disconnect();
  board.querySelectorAll('.flap').forEach((f,k)=>{
   const target=f.dataset.text,cells=[...target].map(ch=>{const s=document.createElement('i');s.dataset.ch=ch;return s});
   const label=document.createElement('b');label.className='sr';label.textContent=f.textContent;cells.forEach(c=>c.setAttribute('aria-hidden','true'));f.replaceChildren(label,...cells);f.classList.add('flipping');
   const glyphs='ABCDEFGHIKLMNOPRSTUVXYZ0123456789';let tick=0;
   const t=setInterval(()=>{tick++;cells.forEach((c,j)=>{const set=tick>6+j+k*2;c.textContent=set?c.dataset.ch:glyphs[(tick*5+j*7)%glyphs.length];c.classList.toggle('set',set)});if(tick>8+cells.length+k*2)clearInterval(t)},60);
  });
 },{threshold:.35});
 io.observe(board);
}
