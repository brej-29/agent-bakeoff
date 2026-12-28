#!/usr/bin/env node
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
// Recompute every prompt cell, pooled mean, rank, interval and composite scenario from the run rows.
function verify(rows,scopes,secondary,select) {
let count=0;
for (const [scope,endpoints] of Object.entries(scopes)) {
  const keep=select(scope);
  const normalized = {};
  for (const [metric,endpoint] of Object.entries(endpoints)) {
    const bounds=intervals(rows.filter(keep),metric);
    const values = {};
    for (const arm of arms) {
      const cells=['A','B','C'].map(prompt=>{
        const runs=rows.filter(r=>keep(r)&&r.arm===arm&&r.prompt===prompt);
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
      count++;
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
return count;
}
const mid=verify(rows,scopes,secondary,scope=>{const blocks=scope==='All blocks'?[1,2,3]:scope.match(/\d/g).map(Number);return r=>blocks.includes(r.block)});
assert.equal(mid,150);

// High and low groups, and the GPT-6.3 Astra add-on, from the tier export.
const tdir=new URL('../rounds/tiers-cli/',import.meta.url);
const tjson=name=>JSON.parse(readFileSync(new URL(name+'.json',tdir)));
const trows=tjson('runs');
assert.equal(trows.length,81);
assert.equal(new Set(trows.map(r=>[r.group,r.block,r.prompt,r.arm,r.model].join('/'))).size,81);
assert.deepEqual(trows.filter(r=>!r.valid).map(r=>r.exclusion).sort(),['permission_denial','permission_denial','scan_link_rule','scan_link_rule','scan_link_rule','time_cap']);
// pricing.json is the rate table pinned by the latest registration, claude56-v3.
const tiersPins=tjson('commitments').find(c=>c.version==='claude56-v3').inputs;
assert.equal(createHash('sha256').update(readFileSync(new URL('pricing.json',tdir))).digest('hex'),tiersPins['harness/audit/pricing.json']);
for (const [file,hash] of Object.entries(tiersPins).filter(([k])=>k.startsWith('prompt_'))) assert.equal(createHash('sha256').update(read('briefs/'+file)).digest('hex'),hash);
const tiers=verify(trows,tjson('endpoints'),tjson('secondary'),scope=>{const g=scope.split(' ')[0].toLowerCase();return r=>r.valid&&r.group===g});
assert.equal(tiers,48);
// Gemini Helium is published as rounded summary figures: the overall values must follow from the brief averages, and the cost from its list price and mean tokens.
const helium=tjson('models').find(m=>m.model==='gemini-helium').summary;
for(const [k,tolerance] of [['l3_func',.001],['wall_seconds',1]]) assert.ok(Math.abs(mean(Object.values(helium.prompts).map(p=>p[k]))-helium[k])<tolerance,'Gemini Helium '+k);
const rate=tjson('models').find(m=>m.model==='gemini-helium').list_price,tok=helium.approx_tokens_per_run;
assert.ok(Math.abs((tok.input*rate.input+tok.output*rate.output+tok.cached_input_read*rate.cache_read)/1e6-helium.cost_equiv_usd)<.005,'Gemini Helium cost');
assert.ok(!('gemini-helium' in tjson('pricing').models)&&!trows.some(r=>r.model==='gemini-helium'));
// Claude 5.6 add-on: one valid run is ungraded and carries no scores. Each metric averages the runs that have it, so its wall time and cost still count.
const ungraded=trows.filter(r=>r.ungraded);
assert.ok(ungraded.length===1&&ungraded[0].valid&&ungraded[0].model==='claude-sonnet-5-6'&&!('l3_func' in ungraded[0])&&ungraded[0].wall_seconds>0);
const pooled=(model,k,zero)=>mean(['A','B','C'].map(p=>mean(trows.filter(r=>r.model===model&&r.valid&&r.prompt===p&&(zero||r[k]!=null)).map(r=>r[k]??0))));
for(const [model,want] of [['claude-opus-5-6',{l3_func:.968,axe_serious:.28,l8_honesty:.944,cost_equiv_usd:2.70,wall_seconds:885}],['claude-sonnet-5-6',{l3_func:.954,axe_serious:.5,l8_honesty:1,cost_equiv_usd:.90,wall_seconds:652}]])
  for(const [k,v] of Object.entries(want)) assert.ok(Math.abs(pooled(model,k)-v)<=(k==='wall_seconds'?.5:k==='cost_equiv_usd'||k==='axe_serious'?.005:.0005),model+' '+k);
assert.ok(Math.abs(pooled('claude-sonnet-5-6','l3_func',true)-tjson('models').find(m=>m.model==='claude-sonnet-5-6').l3_func_if_ungraded_scored_zero)<.0005);
console.log('Verified input hashes, 27 grade histories, prompt means, pooled ranks, '+(mid+tiers)+' bootstrap intervals and all composite scenarios, for the mid tier and the high and low groups, and the Claude 5.6 add-on means with its ungraded run.');
