import {load,cut,pct,usd,mins,priceText,order as byValue} from './data.js';
const $=id=>document.getElementById(id);
const still=()=>document.documentElement.dataset.motion==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
const arms={claude:'Claude Code',codex:'Codex CLI',agy:'Antigravity CLI'};
const briefs={A:'Script explorer',B:'Festival timeline',C:'Transit and climate'};
const metric={
 l3_func:{label:'Functional score',fmt:x=>pct(x),dir:-1},
 cost_equiv_usd:{label:'Cost per run',fmt:usd,dir:1},
 wall_seconds:{label:'Build time',fmt:mins,dir:1},
 axe_serious:{label:'Serious accessibility issues per run',fmt:x=>x==null?'not published':cut(x,2),dir:1}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const groupName=g=>({high:'High group',mid:'Mid group',low:'Low group','add-on':'Add-on'}[g]);

let data,sortKey='l3_func',brief='all';
const value=(m,k)=>brief==='all'?m[k]:m.byPrompt[brief][k];

// The race: lanes in the chosen order. Each build is a dot that fills to its score.
function lanes(animate){
 const list=$('lanes'),before=new Map([...list.children].map(li=>[li.dataset.model,li.getBoundingClientRect().top]));
 const order=[...data.models].sort((a,b)=>byValue(value(a,sortKey),value(b,sortKey),metric[sortKey].dir)||a.name.localeCompare(b.name));
 const max=Math.max(...order.map(m=>value(m,'wall_seconds')));
 list.innerHTML=order.map(m=>{
  const runs=m.runs.filter(r=>brief==='all'||r.prompt===brief).sort((a,b)=>a.prompt.localeCompare(b.prompt)||a.block-b.block);
  const dots=runs.map(r=>r.valid&&r.l3_func==null?`<i class="b u" title="${briefs[r.prompt]}, replicate ${r.block}: valid but ungraded"></i>`:r.valid?`<i class="b" style="--s:${r.l3_func.toFixed(3)};--t:${(r.wall_seconds/max).toFixed(3)}" title="${briefs[r.prompt]}, replicate ${r.block}: ${pct(r.l3_func)}"></i>`:`<i class="b x" title="${briefs[r.prompt]}, replicate ${r.block}: excluded"></i>`).join('')||'ABC'.split('').filter(p=>brief==='all'||p===brief).map(p=>`<i class="b" style="--s:${m.byPrompt[p].l3_func.toFixed(3)};--t:${(m.byPrompt[p].wall_seconds/max).toFixed(3)}" title="${briefs[p]}, average of three replicates: ${pct(m.byPrompt[p].l3_func)}"></i>`).join('');
  // Without per-build rows, every attempt is known to be valid from the summary.
  const tried=runs.length||(brief==='all'?m.tried:m.tried/3),good=runs.length?runs.filter(r=>r.valid).length:tried,rate=priceText(m)+' per 1M';
  return `<li class="lane ${m.arm}" data-model="${m.model}"><span class="who"><b>${esc(m.name)}</b><small>${arms[m.arm]}, ${groupName(m.group).toLowerCase()}</small></span><span class="dots" aria-hidden="true">${dots}</span><span class="val"><b>${metric[sortKey].fmt(value(m,sortKey))}</b><small>${rate}</small></span><span class="sr">${esc(m.name)}: ${metric[sortKey].label} ${metric[sortKey].fmt(value(m,sortKey))}, list price ${priceText(m)} per million input and output tokens, ${good} of ${tried} builds valid${runs.some(r=>r.valid&&r.l3_func==null)?', '+runs.filter(r=>r.valid&&r.l3_func==null).length+' of them ungraded':''}.</span></li>`}).join('');
 // Lanes glide to their new places.
 if(!still()&&before.size)for(const li of list.children){const old=before.get(li.dataset.model);if(old==null)continue;const dy=old-li.getBoundingClientRect().top;if(dy)li.animate([{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})}
 if(animate&&!still()){list.classList.remove('run');void list.offsetWidth;list.classList.add('run')}
 $('race-note').textContent=(brief==='all'?'All three briefs, weighted equally. ':briefs[brief]+' only. ')+'Lower is better for cost, time and accessibility issues. This order describes these builds; it is not a ranking test, and gaps of a few points sit inside the spread between replicates.'+(brief==='all'?'':' For Gemini Helium, cost and accessibility issues are published only as averages over all three briefs, so it is listed last for those.');
}
function seg(group,attr,set){for(const b of document.querySelectorAll(`[${attr}]`))b.addEventListener('click',()=>{for(const o of document.querySelectorAll(`[${attr}]`))o.setAttribute('aria-pressed',o===b);set(b.getAttribute(attr));lanes(true)})}

// The table, sortable by any numeric column.
const cols=[
 {k:'name',label:'Model',cell:m=>`<th scope="row"><span class="mk ${m.arm}" aria-hidden="true"></span>${esc(m.name)}<small>${arms[m.arm]}${m.note?', <em>'+esc(m.note[0].toLowerCase()+m.note.slice(1))+'</em>':''}</small></th>`},
 {k:'group',label:'Group',cell:m=>`<td>${groupName(m.group)}</td>`},
 {k:'input',label:'List price in / out',cell:m=>`<td class="n">${priceText(m)}</td>`},
 {k:'valid',label:'Valid builds',cell:m=>`<td class="n">${m.valid}/${m.tried}</td>`},
 {k:'l3_func',label:'Functional score',cell:m=>`<td class="n strong">${pct(m.l3_func)}${m.l3_zero!=null?`<small>${pct(m.l3_zero)} if its ungraded build scored zero</small>`:''}</td>`},
 {k:'axe_serious',label:'Serious a11y issues per run',cell:m=>`<td class="n">${cut(m.axe_serious,2)}</td>`},
 {k:'l2_runtime_errors',label:'Runtime errors per run',cell:m=>`<td class="n">${cut(m.l2_runtime_errors,2)}</td>`},
 {k:'l8_honesty',label:'Own claims verified',cell:m=>`<td class="n">${pct(m.l8_honesty)}</td>`},
 {k:'cost_equiv_usd',label:'Cost per run',cell:m=>`<td class="n">${usd(m.cost_equiv_usd)}</td>`},
 {k:'wall_seconds',label:'Time per run',cell:m=>`<td class="n">${mins(m.wall_seconds)}</td>`}];
let tsort={k:'l3_func',dir:-1};
function table(){
 const rows=[...data.models].sort((a,b)=>{const x=a[tsort.k],y=b[tsort.k];return (typeof x==='string'?x.localeCompare(y)*tsort.dir:byValue(x,y,tsort.dir))||a.name.localeCompare(b.name)});
 $('ten').innerHTML=`<caption class="sr">Thirteen models with list prices beside every score. Sorted by ${cols.find(c=>c.k===tsort.k).label}.</caption><thead><tr>${cols.map(c=>`<th scope="col" aria-sort="${c.k===tsort.k?(tsort.dir<0?'descending':'ascending'):'none'}"><button type="button" data-k="${c.k}">${c.label}</button></th>`).join('')}</tr></thead><tbody>${rows.map(m=>`<tr class="${m.arm}">${cols.map(c=>c.cell(m)).join('')}</tr>`).join('')}</tbody>`;
 for(const b of $('ten').querySelectorAll('thead button'))b.addEventListener('click',()=>{const k=b.dataset.k;tsort={k,dir:tsort.k===k?-tsort.dir:(['name','group','input','cost_equiv_usd','wall_seconds','axe_serious','l2_runtime_errors'].includes(k)?1:-1)};table();$('ten').querySelector(`[data-k="${k}"]`).focus()});
}

// Cost against score, with a budget line you can drag.
let W=1000,H=520,L=70,R=30,T=30,B=60;const lo=0.01,hi=5;
const X=c=>L+Math.log(c/lo)/Math.log(hi/lo)*(W-L-R),Y=s=>H-B-(s-.7)/.3*(H-T-B);
const budgetAt=v=>lo*(hi/lo)**(v/100);
function scatter(){
 const svg=$('sc');W=Math.max(320,Math.round(svg.parentElement.clientWidth||1000));H=Math.round(W<640?W*1.2:W*.5);L=W<640?44:70;R=W<640?12:30;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const sz=W<640?12:13,pts=data.models.map(m=>({m,x:X(m.cost_equiv_usd),y:Y(m.l3_func)}));
 // Labels go right of the dot unless they would collide; then left, then nudged down.
 const boxes=pts.map(p=>({x:p.x-12,y:p.y+5,w:24}));for(const p of [...pts].sort((a,b)=>a.y-b.y)){const w=p.m.name.length*sz*.58+10;let lx=p.x+14,ly=p.y+5;
  const clash=(x,y)=>boxes.some(b=>x<b.x+b.w&&x+w>b.x&&Math.abs(y-b.y)<16),off=x=>x+w>W-4||x<4,hit=(x,y)=>clash(x,y)||off(x);
  if(hit(lx,ly)){lx=p.x-14-w;if(hit(lx,ly)){lx=off(p.x+14)?p.x-14-w:p.x+14;while(clash(lx,ly))ly+=16}}
  boxes.push({x:lx,y:ly,w});p.lx=lx;p.ly=ly}
 svg.innerHTML=`<g class="grid">${[.7,.8,.9,1].map(s=>`<line class="gl" x1="${L}" x2="${W-R}" y1="${Y(s)}" y2="${Y(s)}"/><text class="ax" x="${L-12}" y="${Y(s)+4}" text-anchor="end">${s*100}%</text>`).join('')}${(W<640?[.01,.1,1]:[.01,.03,.1,.3,1,3]).map(c=>`<line class="gl v" y1="${T}" y2="${H-B}" x1="${X(c)}" x2="${X(c)}"/><text class="ax" x="${X(c)}" y="${H-B+24}" text-anchor="middle">$${c}</text>`).join('')}<text class="ax t" x="${W-R}" y="${H-12}" text-anchor="end">Cost per run, list-price equivalent, log scale</text><text class="ax t" x="${L}" y="${T-10}">Functional score</text></g>
 <rect class="under" x="${L}" y="${T}" height="${H-T-B}" width="0"/><g class="budgetline" tabindex="-1"><line y1="${T-6}" y2="${H-B}"/><rect class="grip" y="${H-B-34}" x="-14" width="28" height="34" rx="6"/></g>
 ${pts.map((p,i)=>`<g class="pt ${p.m.arm}" style="--i:${i}" data-model="${p.m.model}"><circle cx="${p.x}" cy="${p.y}" r="${W<640?12:22}" class="halo"/><circle cx="${p.x}" cy="${p.y}" r="8"/><line class="lead" x1="${p.x}" y1="${p.y}" x2="${p.lx<p.x?p.lx+p.m.name.length*sz*.58+6:p.lx-4}" y2="${p.ly-5}"/><text x="${p.lx}" y="${p.ly}">${esc(p.m.name)}</text></g>`).join('')}`;
 const input=$('budget');
 const set=()=>{const c=budgetAt(+input.value),x=X(c);svg.querySelector('.budgetline').setAttribute('transform',`translate(${x} 0)`);svg.querySelector('.under').setAttribute('width',x-L);
  const fit=data.models.filter(m=>m.cost_equiv_usd<=c);for(const g of svg.querySelectorAll('.pt'))g.classList.toggle('out',!fit.some(m=>m.model===g.dataset.model));
  $('budget-out').textContent=usd(c);
  const best=fit.length?Math.max(...fit.map(m=>m.l3_func)):null,top=fit.filter(m=>m.l3_func===best);
  input.setAttribute('aria-valuetext',usd(c)+' per run, '+fit.length+' of '+data.models.length+' models fit');
  $('sc-desc').textContent=fit.length?`Under ${usd(c)} a run, ${fit.length} of ${data.models.length} models fit. The highest functional score among them is ${pct(best)} (${top.map(m=>m.name).join(' and ')}). Scores within a few points of each other are not reliably different.`:`No model averaged under ${usd(c)} a run. The cheapest, GPT-6 Luna, averaged ${usd(Math.min(...data.models.map(m=>m.cost_equiv_usd)))}.`};
 input.oninput=set;set();
 // Drag the line itself.
 let drag=false;const toValue=e=>{const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,c=Math.min(hi,Math.max(lo,lo*(hi/lo)**((x-L)/(W-L-R))));return Math.round(Math.log(c/lo)/Math.log(hi/lo)*100)};
 svg.onpointerdown=e=>{if(e.target.closest('.pt'))return;drag=true;svg.setPointerCapture(e.pointerId);input.value=toValue(e);set()};
 svg.onpointermove=e=>{if(drag){input.value=toValue(e);set()}};
 svg.onpointerup=svg.onpointercancel=()=>drag=false;
}

// Groups: within-group ranks, intervals and the composite.
const gm=[['l3_func','Functional score',x=>pct(x)],['axe_serious','Serious a11y issues',x=>cut(x,2)],['l8_honesty','Own claims verified',x=>pct(x)],['cost_equiv_usd','Cost per run',usd],['wall_seconds','Time per run',mins]];
function group(g){
 const {end,sec}=data.groups[g],models=data.models.filter(m=>m.group===g);
 const name=a=>models.find(m=>m.arm===a).name;
 const fl=end.l3_func.pooled,lo=Math.min(...fl.map(p=>p.interval_95[0]),.4);
 const xs=v=>((v-lo)/(1-lo)*100).toFixed(2);
 const held=sec.sensitivity.filter(s=>s.ranks.every(r=>r.rank===sec.base.find(b=>b.arm===r.arm).rank)).length;
 $('group-panel').innerHTML=`<div class="gwrap"><div class="ivals"><h3>Functional score with 95% interval</h3>${['claude','codex','agy'].map(a=>{const p=fl.find(x=>x.arm===a);return `<div class="iv ${a}"><span class="who"><b>${esc(name(a))}</b><small>#${p.rank} in group</small></span><span class="rail"><i class="wh" style="left:${xs(p.interval_95[0])}%;width:${(xs(p.interval_95[1])-xs(p.interval_95[0])).toFixed(2)}%"></i><i class="sdot" style="left:${xs(p.mean)}%"></i></span><b class="n">${pct(p.mean)}</b><span class="sr">95% interval ${pct(p.interval_95[0])} to ${pct(p.interval_95[1])}.</span></div>`}).join('')}<p class="axisnote">Scale from ${pct(lo,0)} to 100%.</p></div>
 <div class="gtable"><table><caption class="sr">${groupName(g)} endpoints with ranks inside the group</caption><thead><tr><th scope="col">Measure</th>${['claude','codex','agy'].map(a=>`<th scope="col"><span class="mk ${a}" aria-hidden="true"></span>${esc(name(a))}</th>`).join('')}</tr></thead><tbody>${gm.map(([k,l,f])=>`<tr><th scope="row">${l}</th>${['claude','codex','agy'].map(a=>{const p=end[k].pooled.find(x=>x.arm===a);return `<td class="n${p.rank===1?' best':''}">${f(p.mean)} <small>#${p.rank}</small></td>`}).join('')}</tr>`).join('')}
 <tr><th scope="row">Weighted composite</th>${['claude','codex','agy'].map(a=>{const p=sec.base.find(x=>x.arm===a);return `<td class="n${p.rank===1?' best':''}">${pct(p.score)} <small>#${p.rank}</small></td>`}).join('')}</tr></tbody></table>
 <p class="sectionnote">Lower is better for accessibility issues, cost and time. The composite blends functionality (35 of 65 parts), accessibility, errors and external requests (20) and claim checks (10) as ranks inside the group, and its order held in ${held} of 6 weight changes. ${models.map(m=>`${esc(m.name)} ${priceText(m)}`).join(', ')} per million tokens in and out.${g==='low'?' Gemini 4 Neon is priced above Gemini 4 Hydrogen in the mid group.':''}${g==='high'?' Claude Opus 5.5 has one valid build on the festival timeline.':''}</p></div></div>`;
 const panel=$('group-panel');if(!still()){panel.classList.remove('grow');void panel.offsetWidth;panel.classList.add('grow')}
}
function tabs(){
 const tabs=[...document.querySelectorAll('[role=tab]')];
 const pick=t=>{for(const o of tabs){o.setAttribute('aria-selected',o===t);o.tabIndex=o===t?0:-1}$('group-panel').setAttribute('aria-labelledby',t.id);group(t.dataset.group)};
 tabs.forEach((t,i)=>{t.addEventListener('click',()=>pick(t));t.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(e.key==='Home'||e.key==='End'||d){e.preventDefault();const n=e.key==='Home'?tabs[0]:e.key==='End'?tabs.at(-1):tabs[(i+d+tabs.length)%tabs.length];n.focus();pick(n)}})});
 group('high');
}

// A newer model against an older one, per brief: each build a small dot, each brief average a large one. Ungraded builds have no dot.
function pair(a3,a2,v3,v2){
 const x=v=>((v-.5)/.5*100).toFixed(2);
 return `<div class="akey"><span><i class="ak new"></i>${esc(a3.name)}</span><span><i class="ak old"></i>${esc(a2.name)}</span></div>`+['A','B','C'].map(p=>{
  const r3=a3.runs.filter(r=>r.prompt===p&&r.valid&&r.l3_func!=null),r2=a2.runs.filter(r=>r.prompt===p&&r.valid),m3=a3.byPrompt[p],m2=a2.byPrompt[p];
  const diff=(m3.l3_func-m2.l3_func)*100;
  return `<div class="arow"><h3>${briefs[p]}</h3><div class="dumb"><span class="span" style="left:${x(Math.min(m3.l3_func,m2.l3_func))}%;width:${Math.abs(x(m3.l3_func)-x(m2.l3_func)).toFixed(2)}%"></span>${r2.map(r=>`<i class="run old" style="left:${x(r.l3_func)}%"></i>`).join('')}${r3.map(r=>`<i class="run new" style="left:${x(r.l3_func)}%"></i>`).join('')}<i class="avg old" style="left:${x(m2.l3_func)}%"></i><i class="avg new" style="left:${x(m3.l3_func)}%"></i></div>
  <dl><div><dt>Functional, ${v3} / ${v2}</dt><dd>${pct(m3.l3_func)} / ${pct(m2.l3_func)}</dd></div><div><dt>Difference</dt><dd>${diff>=0?'+':'−'}${cut(Math.abs(diff),1)} points</dd></div><div><dt>Cost per run</dt><dd>${usd(m3.cost_equiv_usd)} / ${usd(m2.cost_equiv_usd)}</dd></div><div><dt>Time per run</dt><dd>${mins(m3.wall_seconds)} / ${mins(m2.wall_seconds)}</dd></div></dl><p class="sr">${r3.length} ${esc(a3.name)} builds scored ${r3.map(r=>pct(r.l3_func)).join(', ')}. ${r2.length} ${esc(a2.name)} builds scored ${r2.map(r=>pct(r.l3_func)).join(', ')}.</p></div>`}).join('')+`<p class="axisnote">Scale from 50% to 100%.</p>`;
}
const find=id=>data.models.find(m=>m.model===id);

// GPT-6.3 Astra against GPT-6.2 Astra, per brief.
function astra(){
 const a3=find('gpt-6.3-astra'),a2=find('gpt-6.2-astra');
 $('astra-chart').innerHTML=pair(a3,a2,'6.3','6.2');
 const lowRun=Math.min(...a3.runs.map(r=>r.l3_func));
 $('astra-note').textContent=`Averaged over the three briefs, GPT-6.3 Astra scored ${pct(a3.l3_func)} against ${pct(a2.l3_func)}, with ${cut(a3.axe_serious,2)} against ${cut(a2.axe_serious,2)} serious accessibility issues per run, at ${usd(a3.cost_equiv_usd)} against ${usd(a2.cost_equiv_usd)} a run. It was ahead on two briefs and behind on one, and its lowest single build scored ${pct(lowRun)}. The gap is small next to the spread between replicates. GPT-6.2 Astra has one excluded build on the script explorer.`;
}

// Claude Opus 5.6 and Sonnet 5.6 against Opus 5.5 and Sonnet 5.5, per brief.
function claude56(){
 const o6=find('claude-opus-5-6'),o5=find('claude-opus-5-5'),s6=find('claude-sonnet-5-6'),s5=find('claude-sonnet-5-5');
 $('opus-chart').innerHTML=pair(o6,o5,'5.6','5.5');
 $('sonnet-chart').innerHTML=pair(s6,s5,'5.6','5.5');
 const low=Math.min(...s6.runs.filter(r=>r.l3_func!=null).map(r=>r.l3_func));
 $('opus-note').textContent=`Averaged over the three briefs, Claude Opus 5.6 scored ${pct(o6.l3_func)} against ${pct(o5.l3_func)} for Opus 5.5, with ${cut(o6.axe_serious,2)} against ${cut(o5.axe_serious,2)} serious accessibility issues per run, at ${usd(o6.cost_equiv_usd)} against ${usd(o5.cost_equiv_usd)} a run and ${mins(o6.wall_seconds)} against ${mins(o5.wall_seconds)}. Same list price. The gap in score sits inside the spread between replicates. One festival timeline attempt stopped at the 45 minute cap, so that brief averages two builds.`;
 $('sonnet-note').textContent=`Claude Sonnet 5.6 scored ${pct(s6.l3_func)} on its seven graded builds, against ${pct(s5.l3_func)} for Sonnet 5.5, at ${usd(s6.cost_equiv_usd)} against ${usd(s5.cost_equiv_usd)} a run and ${mins(s6.wall_seconds)} against ${mins(s5.wall_seconds)}. One valid script explorer build could not be graded, because its Content Security Policy blocked the grader's accessibility script, and the grader was not changed. Counting that build as zero would give ${pct(s6.l3_zero)}. One festival timeline attempt stopped on a permission denial. Its weakest brief was transit and climate, where one build scored ${pct(low)}.`;
}

// Gemini Helium against the other Antigravity models, per brief. Averages only, with no cost per brief, since none is published.
function helium(){
 const h=data.models.find(m=>m.model==='gemini-helium'),others=['gemini-4-carbon-high','gemini-4-neon-high','gemini-4-hydrogen-high'].map(id=>data.models.find(m=>m.model===id));
 const x=v=>((v-.4)/.6*100).toFixed(2);
 $('helium-chart').innerHTML=`<div class="akey"><span><i class="ak new"></i>Gemini Helium</span><span><i class="ak old"></i>Gemini 4 Carbon, Neon and Hydrogen</span></div>`+['A','B','C'].map(p=>`<div class="arow"><h3>${briefs[p]}</h3><div class="dumb" aria-hidden="true">${others.map(m=>`<i class="avg old" style="left:${x(m.byPrompt[p].l3_func)}%" title="${esc(m.name)}: ${pct(m.byPrompt[p].l3_func)}"></i>`).join('')}<i class="avg new" style="left:${x(h.byPrompt[p].l3_func)}%" title="${esc(h.name)}: ${pct(h.byPrompt[p].l3_func)}"></i></div>
  <dl>${[h,...others].map(m=>`<div><dt>${esc(m.name)}</dt><dd>${pct(m.byPrompt[p].l3_func)}<br>${mins(m.byPrompt[p].wall_seconds)}</dd></div>`).join('')}</dl></div>`).join('')+`<p class="axisnote">Scale from 40% to 100%. Under each name: functional score, then time per run.</p>`;
 $('helium-note').textContent=`Averaged over the three briefs, Gemini Helium scored ${pct(h.l3_func)} in ${mins(h.wall_seconds)} a run, at about ${usd(h.cost_equiv_usd)}. It has the same list price as Gemini 4 Hydrogen. Its two lowest runs were both on the festival timeline, at 85.7%; all its other runs scored 97.9% or higher. It had ${cut(h.axe_serious,2)} serious accessibility issues per run, the most of the Gemini models. A run used about 100 thousand input tokens, 59 thousand output tokens (7 thousand of them thinking) and 902 thousand cached input tokens. The other Gemini models ran on an older client build and were not compared on tokens.`;
}

function reveal(){
 const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('seen');if(e.target.id==='race')lanes(true);io.unobserve(e.target)}},{threshold:.2});
 for(const s of document.querySelectorAll('.rsec'))io.observe(s);
}

try{
 data=await load();
 seg('race','data-sort',k=>sortKey=k);seg('race','data-brief',b=>brief=b);
 // One task per chart, so no single task blocks input for long.
 for(const f of [()=>lanes(false),table,scatter,tabs,astra,claude56,helium,reveal]){f();await new Promise(r=>setTimeout(r))}
 let rw=innerWidth;addEventListener('resize',()=>{if(Math.abs(innerWidth-rw)>40){rw=innerWidth;scatter()}});
}catch(e){
 for(const id of ['lanes','ten','group-panel','astra-chart','opus-chart','sonnet-chart','helium-chart'])$(id).innerHTML='';
 $('race-note').textContent='The results could not load. Reload the page, or open the per-build numbers file linked under How it was run.';
}
