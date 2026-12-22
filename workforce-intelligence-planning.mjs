// © 2026 HRTechify. Illustrative planning assumptions, synthetic inputs only.
import {utilization} from './workforce-intelligence.mjs';
const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9;
const requireInput=(ok,label)=>{if(!ok)throw Error('Check '+label+'.')};
const percent=(a,b)=>b?100*a/b:null;
export function score(w){
 const {assigned,completed,reviewed,correct,onTime,handoffs,accepted,benefit,target,cost,budget}=w;
 requireInput([assigned,completed,reviewed,correct,onTime,handoffs,accepted,benefit,target,cost,budget].every(valid)
  &&completed<=assigned&&reviewed<=completed&&correct<=reviewed&&onTime<=completed&&accepted<=handoffs,'counts and financial assumptions for '+w.id);
 const marks=[percent(correct,reviewed),percent(completed,assigned),percent(benefit,target),
  budget?(cost?percent(budget,cost):100):null,percent(onTime,completed),percent(accepted,handoffs)];
 const dimensions=['Quality','Completion','Value','Cost efficiency','Timeliness','Handoffs'];
 const missing=dimensions.filter((_,i)=>marks[i]===null);
 const weights=[25,20,20,15,10,10];
 const total=missing.length?null:marks.reduce((sum,n,i)=>sum+Math.min(n,100)*weights[i]/100,0);
 return {metrics:Object.fromEntries(dimensions.map((k,i)=>[k,marks[i]])),missing,total,
  qualitySample:reviewed,unitCost:completed?cost/completed:null};
}
export function plan({workers,skills,demand,setup,realization}){
 requireInput(Array.isArray(workers)&&workers.length>0&&workers.length<=100&&
  Array.isArray(skills)&&skills.length>0&&skills.every(s=>typeof s==='string'&&s.trim())&&
  new Set(skills).size===skills.length&&valid(demand)&&demand>0&&valid(setup)&&valid(realization)&&realization<=100,'planning inputs');
 const ids=new Set();
 const agents=workers.map(w=>{
  requireInput(typeof w.id==='string'&&w.id.trim()&&!ids.has(w.id)&&typeof w.owner==='string'
   &&[w.authorized,w.independent,w.approved].every(v=>typeof v==='boolean')&&Array.isArray(w.skills)
   &&w.skills.every(s=>typeof s==='string')&&Array.isArray(w.history)&&w.history.length>0
   &&w.history.every(valid)&&valid(w.capacity)&&valid(w.reserve),'agent identity, permissions and history');
  ids.add(w.id);
  const periods=w.history.map(load=>utilization(load,w.capacity,w.reserve));
  const current=periods.at(-1);
  const trend=periods.length<3?'Short history':periods.slice(-3).every(p=>p.excess>0)?'Sustained overload':
   current.excess?'Current overload':'Within capacity';
  const performance=score(w);
  return {id:w.id,owner:w.owner.trim(),performance,current,trend,periods,skills:w.skills,
   eligible:Boolean(w.owner.trim()&&w.authorized&&w.independent&&w.approved&&performance.metrics.Quality!==null)};
 });
 const coverage=skills.map(skill=>{
  const trained=agents.filter(a=>a.skills.includes(skill));
  const ready=trained.filter(a=>a.eligible&&a.current.headroom>=demand);
  ready.sort((a,b)=>b.performance.metrics.Quality-a.performance.metrics.Quality||b.current.headroom-a.current.headroom);
  return {skill,trained:trained.map(a=>a.id),primary:ready[0]?.id??null,backups:ready.slice(1).map(a=>a.id),
   gap:!ready.length?'No eligible cover':ready.length===1?'Single point of failure':'Backup available'};
 });
 const sum=key=>workers.reduce((n,w)=>n+w[key],0);
 const annualCost=12*sum('cost')+setup,annualPotential=12*sum('benefit');
 const annualValue=annualPotential*realization/100,net=annualValue-annualCost;
 return {agents,coverage,unowned:agents.filter(a=>!a.owner).map(a=>a.id),
  conditional:agents.some(a=>!a.eligible)||coverage.some(c=>!c.primary),
  annualCost,annualValue,net,roi:percent(net,annualCost),breakEven:percent(annualCost,annualPotential),
  executed:false};
}
