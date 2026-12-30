// Scenario inputs, never customer measurements. Rates are USD per million uncached tokens.
export const rates = [[2,10],[1,5],[0.1,0.5]];
export const defaults = {
  automated:0, people:5000, agents:1000, managed:30, asks:20, days:22, calls:1,
  input:3000, output:1000, mix:50, model:0, fx:90, budget:2500000,
  seat:0, fixed:0, migration:0, capacity:160, success:90, industry:0,
  dormant:10, repeats:5, shift:25
};
const teams = ['Support','Finance','People','Engineering','Operations'];
const work = ['Route tickets','Match invoices','Answer policy questions','Review builds','Schedule orders'];
const weights = [[2,1,1,4,2],[4,1,1,1,3],[1,4,1,2,2]];

export function classify(a){
  if(!a.owner || !a.workspace) return 'Unknown';
  if(a.workspace==='central' && a.owner==='Team') return 'Enterprise';
  return a.teams>1?'Shared across teams':'Individual';
}
export function simulate(c, plan={}){
  const rows=[], groups=new Map(), split=Math.round(c.agents*c.managed/100);
  let weight=0;
  for(let i=0;i<c.agents;i++){
    const team=i%5, central=i<split, pair=Math.floor(i/5);
    const idle=(i*37+17)%100<c.dormant;
    const a={id:'A'+(i+1), team:teams[team],task:work[team],
      creator:central && i%4?'Platform':'Employee',
      owner:central?'Team':i%17?'Employee':null,
      workspace:central?'central':'personal',teams:central?4:i%3?1:3,
      source:'Queue '+Math.floor(pair/2), idle};
    a.scope=classify(a);
    a.weight=idle?0:weights[c.industry][team]*(1+i%3);
    weight+=a.weight;
    // Synthetic pairs share task, source and output audience. No automatic retirement.
    const key=[a.team,a.task,a.source,a.teams].join('/');
    if(!idle && groups.has(key)){
      const peer=groups.get(key);
      a.peer=peer.id;peer.peer=a.id;
    }else if(!idle) groups.set(key,a);
    rows.push(a);
  }
  const demand=c.people*c.asks*c.days+c.automated;
  const pool=rows.filter(a=>a.weight);
  const volume=pool.length?demand:0;
  const [hi,lo]=[rates[c.model],rates[2]];
  let tokens=0, subscriptions=0, excess=0, retired=0, avoided=0, shifted=0;
  for(const a of rows){
    a.retired=!!(plan.retire && a.idle && a.owner && a.scope==='Individual');
    retired+=Number(a.retired);
    const jobs=weight?volume*a.weight/weight:0;
    // Rebalance within a department, preserving its demand.
    a.jobs=jobs;
    a.repeat=jobs*c.repeats/100;
  }
  const totals=new Map();
  for(const a of pool){
    const t=totals.get(a.team)||{jobs:0,count:0};
    t.jobs+=a.jobs;t.count++;totals.set(a.team,t);
  }
  for(const a of rows){
    if(plan.balance && a.weight){
      const t=totals.get(a.team);a.jobs=t.jobs/t.count;
    }
    const extra=a.repeat;
    if(plan.dedupe) avoided+=extra;
    const asks=a.jobs+(plan.dedupe?0:extra);
    a.load=asks/(c.capacity*c.days);
    excess+=Math.max(0,asks-c.capacity*c.days);
    const eligible=a.team==='Support'||a.team==='Operations';
    const share=c.mix/100;
    const reroute=plan.route && eligible && c.model!==2?share*c.shift/100:0;
    shifted+=asks*reroute;
    const premium=share-reroute;
    const price=k=>premium*hi[k]+(1-premium)*lo[k];
    a.calls=asks*c.calls;
    a.llm=a.calls*(c.input*price(0)+c.output*price(1))/1e6;
    const fee=a.retired?0:c.seat;
    a.cost=a.llm+fee;
    subscriptions+=fee;tokens+=a.llm;
  }
  const calls=rows.reduce((n,a)=>n+a.calls,0);
  const total=tokens+subscriptions+c.fixed;
  const completed=Math.max(0,volume-excess)*c.success/100;
  return {rows,demand,calls,tokens,subscriptions,total,retired,avoided,shifted,
    excess:excess+demand-volume,completed,unit:completed?total/completed:null,
    input:calls*c.input,output:calls*c.output};
}
