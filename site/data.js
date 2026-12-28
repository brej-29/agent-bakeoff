// Loads the two published rounds and derives every figure the results page shows.
// Displayed values are cut, never rounded up, at the precision shown.
const get=path=>fetch(path).then(r=>{if(!r.ok)throw Error(path);return r.json()});
export const cut=(x,d=1)=>{const f=10**d;return (Math.floor(x*f+1e-9)/f).toFixed(d)};
export const pct=(x,d=1)=>cut(x*100,d)+'%';
// Gemini Helium has no published cost per brief: null there, never shown as zero.
export const usd=x=>x==null?'not published':'$'+cut(x,2);
export const mins=s=>{const m=Math.floor(s/60),r=Math.floor(s-m*60);return m+' min '+String(r).padStart(2,'0')+' s'};
export const price=n=>'$'+(Number.isInteger(n)?String(n):n.toFixed(2));
export const priceText=m=>price(m.input)+' / '+price(m.output);
// Missing values sort last in either direction.
export const order=(x,y,dir=1)=>x==null||y==null?(x==null)-(y==null):(x-y)*dir;
const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
export const metrics=['l3_func','cost_equiv_usd','wall_seconds','axe_serious','l2_runtime_errors','l8_honesty','l3_hooks','l2_external_requests'];
const midModel={claude:'claude-sonnet-5-5',codex:'gpt-6.2-sol',agy:'gemini-4-hydrogen-high'};

export async function load(){
 const [models,pricing,midRuns,tierRuns,midEnd,tierEnd,midSec,tierSec]=await Promise.all([
  get('rounds/tiers-cli/models.json'),get('rounds/tiers-cli/pricing.json'),get('rounds/mid-cli/runs.json'),get('rounds/tiers-cli/runs.json'),
  get('rounds/mid-cli/endpoints.json'),get('rounds/tiers-cli/endpoints.json'),get('rounds/mid-cli/secondary.json'),get('rounds/tiers-cli/secondary.json')]);
 const runs=[...midRuns.map(r=>({group:'mid',block:r.block,prompt:r.prompt,arm:r.arm,model:midModel[r.arm],valid:true,...Object.fromEntries(metrics.map(k=>[k,r[k]]))})),...tierRuns];
 const list=models.map(m=>{
  // Gemini Helium is published as summary figures only, with no per-run rows.
  const s=m.summary;
  if(s){const pick=o=>Object.fromEntries(metrics.map(k=>[k,o[k]??null]));return {...m,input:m.list_price.input,output:m.list_price.output,tried:s.attempted,valid:s.valid,runs:[],attempts:['A','B','C'].flatMap(prompt=>[1,2,3].map(block=>({prompt,block,valid:true}))),byPrompt:Object.fromEntries(Object.entries(s.prompts).map(([p,v])=>[p,pick(v)])),...pick(s)}}
  const all=runs.filter(r=>r.model===m.model),ok=all.filter(r=>r.valid);
  // A valid run the grader could not score (ungraded) has no scores: each metric averages the runs that have it.
  const byPrompt=Object.fromEntries('ABC'.split('').map(p=>[p,Object.fromEntries(metrics.map(k=>{const v=ok.filter(r=>r.prompt===p&&r[k]!=null).map(r=>r[k]);return [k,v.length?mean(v):null]}))]));
  const pooled=Object.fromEntries(metrics.map(k=>[k,mean('ABC'.split('').map(p=>byPrompt[p][k]))]));
  const ungraded=ok.filter(r=>r.ungraded).length;
  // The same functional score with each ungraded run counted as zero, shown beside the headline.
  let l3_zero=ungraded?mean('ABC'.split('').map(p=>mean(ok.filter(r=>r.prompt===p).map(r=>r.l3_func??0)))):null;
  // Its two functional scores are the study report's rounded figures, like Gemini Helium's.
  if(ungraded){pooled.l3_func=Math.round(pooled.l3_func*1000)/1000;l3_zero=Math.round(l3_zero*1000)/1000}
  const rate=pricing.models[m.model];
  return {...m,input:rate.input,output:rate.output,tried:all.length,valid:ok.length,ungraded,l3_zero,runs:all,attempts:all,byPrompt,...pooled};
 });
 const groups={high:{end:tierEnd['High group'],sec:tierSec['High group']},mid:{end:midEnd['All blocks'],sec:midSec['All blocks']},low:{end:tierEnd['Low group'],sec:tierSec['Low group']}};
 return {models:list,groups,asOf:pricing.tiers_added_as_of};
}
