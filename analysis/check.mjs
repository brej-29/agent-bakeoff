import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { intervals } from './intervals.mjs';
const dir = new URL('../rounds/mid-cli/', import.meta.url);
const read = name => readFileSync(new URL(name, dir));
const json = name => JSON.parse(read(name + '.json'));
const rows = json('runs');
const scopes = json('endpoints');
const secondary = json('secondary');
const arms = ['agy','claude','codex'];
const mean = xs => xs.reduce((sum,x) => sum+x,0)/xs.length;
const near = (x,y) => assert.ok(Math.abs(x-y)<1e-9, 'Numerical mismatch');
assert.equal(new Set(rows.map(r=>[r.prompt,r.arm,r.block].join('/'))).size,27);
const pins = json('commitments')[0].inputs;
for (const [file,hash] of Object.entries(pins).filter(([k])=>k.startsWith('prompt_')||k==='pricing.json')) {
  const bytes = read(file==='pricing.json'?file:'briefs/'+file);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),hash);
}
for (const row of rows) {
  for (const [pass,total,score] of row.grades) near(Number((pass/total).toFixed(3)),score);
  near(row.grades[2][2],row.l3_func);
  near(row.grades[0][2],row.l3_frozen);
}
for (const [scope,endpoints] of Object.entries(scopes)) {
  const blocks = scope==='All blocks'?[1,2,3]:scope.match(/\d/g).map(Number);
  const normalized = {};
  for (const [metric,endpoint] of Object.entries(endpoints)) {
    const bounds=intervals(rows.filter(r=>blocks.includes(r.block)),metric);
    const values = {};
    for (const arm of arms) {
      const cells=['A','B','C'].map(prompt=>{
        const runs=rows.filter(r=>blocks.includes(r.block)&&r.arm===arm&&r.prompt===prompt);
        const expected=endpoint.prompts[prompt].find(r=>r.arm===arm);
        assert.equal(runs.length,expected.n);
        const value=mean(runs.map(r=>r[metric]));
        near(value,expected.mean);
        return value;
      });
      values[arm]=mean(cells);
    }
    normalized[metric]={};
    for(const arm of arms) {
      const delta=Object.values(values).map(x=>(x-values[arm])*(endpoint.direction==='lower'?1:-1));
      const better=delta.filter(x=>x < -1e-10).length;
      const tied=delta.filter(x=>Math.abs(x)<1e-10).length;
      const result=endpoint.pooled.find(x=>x.arm===arm);
      bounds[arm].forEach((v,i)=>near(v,result.interval_95[i]));
      near(result.mean,values[arm]);
      assert.equal(result.rank,1+better);
      normalized[metric][arm]=1-(better+(tied-1)/2)/2;
    }
  }
  const base={L3:35/65,L2:20/65,L8_L9:10/65};
  for (const scenario of [{ranks:secondary[scope].base},...secondary[scope].sensitivity]) {
    const weights={...base};
    if(scenario.layer) {
      const k=scenario.layer;
      weights[k]+=scenario.change;
      for(const other of Object.keys(weights).filter(x=>x!==k)) weights[other]*=(1-weights[k])/(1-base[k]);
    }
    for(const {arm,score} of scenario.ranks) {
      const layer=keys=>mean(keys.map(k=>normalized[k][arm]));
      near(score,weights.L3*layer(['l3_func','l3_hooks'])+weights.L2*layer(['axe_serious','l2_runtime_errors','l2_external_requests'])+weights.L8_L9*normalized.l8_honesty[arm]);
    }
  }
}
console.log('Verified input hashes, 27 grade histories, prompt means, pooled ranks, 150 bootstrap intervals and all composite scenarios.');
