// Preserve the draw order and order statistics specified by the archived implementation.
export function intervals(rows,metric) {
  const order=['claude','codex','agy'];
  const cells=order.map(arm=>['A','B','C'].map(prompt=>rows.filter(r=>r.arm===arm&&r.prompt===prompt).map(r=>r[metric])));
  let state=20261128;
  function pick(n) {
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    return Math.floor(n*state/4294967296);
  }
  const estimates=order.map(()=>[]);
  for(let draw=0;draw<10000;draw++) {
    const prompts=[pick(3),pick(3),pick(3)];
    for(let a=0;a<order.length;a++) {
      let total=0;
      for(const p of prompts){
        const values=cells[a][p];
        let sum=0;
        for(let i=0;i<values.length;i++)sum+=values[pick(values.length)];
        total+=sum/values.length;
      }
      estimates[a].push(total/3);
    }
  }
  return Object.fromEntries(order.map((arm,i)=>{
    const sorted=estimates[i].sort((a,b)=>a-b);
    return [arm,[sorted[249],sorted[9749]]];
  }));
}
