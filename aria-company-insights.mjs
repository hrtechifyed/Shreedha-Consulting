// Derive the visible narrative from emitted events only; never read future days or unplayed events.
import {money} from './aria-company-model.mjs';
export function interventions(events,closedDay){
 const records=new Map();
 for(const e of events){
  const f=e.facts||{},prior=records.get(e.project);
  if(e.kind==='insight'&&['capacity','authorization','quality','financial'].includes(f.type)){
   const detected=f.type==='capacity'?'Projected workload '+f.capacity+'% vs '+f.limit+'% limit':f.type==='authorization'?'Authorization missing · '+money(f.value)+' prospect':f.type==='quality'?'Quality evidence check failed · delivery late':'Financial or delegation boundary flagged';
   const advice=f.type==='capacity'?'Hold; COO frees capacity, Growth re-reviews.':f.type==='authorization'?'Hold; CTO needs independently approved scope.':f.type==='quality'?'COO: repair before accepting work.':'CFO review; hold outside policy.';
   records.set(e.project,{id:e.project,name:f.name,type:f.type,day:e.day,latest:e.day,seq:e.seq,detected,advice,decision:'Awaiting executive response',consequence:'Pending — no outcome observed',status:'pending',before:f});continue;
  }
  if(!prior)continue;
  if(e.kind==='hold'){
   prior.decision='Day '+e.day+' · CEO held the proposal';
   prior.latest=e.day;prior.seq=e.seq;
   prior.consequence=e.day<=closedDay?'Held · '+money(0)+' added to contracts; no project spending.':'Hold announced · day close pending';
   prior.status=e.day<=closedDay?'held':'pending';
  }
  if(e.kind==='insight'&&f.type==='cleared'&&prior.type==='capacity'){
   prior.latest=e.day;prior.seq=e.seq;prior.advice='Day '+prior.day+': COO frees capacity; hold. Day '+e.day+': Growth re-review at '+f.capacity+'% projected.';
   prior.consequence='Re-review underway; no new contract observed yet.';
   prior.status='pending';
  }
  if(e.kind==='contract'&&prior.type==='capacity'){
   prior.latest=e.day;prior.seq=e.seq;prior.decision='Day '+e.day+' · CEO approved fictional proposal after re-review';
   prior.consequence=e.day<=closedDay?'Day '+prior.day+': '+prior.before.capacity+'% → Day '+e.day+': '+f.capacity+'% projected · '+money(f.value)+' contracted.':'Contract announced · day close pending';
   prior.status=e.day<=closedDay?'acted':'pending';
  }
  if(f.decision==='repair'&&prior.type==='quality'){
   prior.latest=e.day;prior.seq=e.seq;prior.decision='Day '+e.day+' · COO chose rework before acceptance';
  }
  if(e.kind==='cost'&&prior.type==='quality'&&e.day>=prior.day){
   prior.latest=e.day;prior.seq=e.seq;prior.consequence=e.day<=closedDay?'Rework cost '+money(f.amount)+' · '+money(f.spent)+' cumulative; acceptance pending.':'Rework cost announced · day close pending';
   prior.status=e.day<=closedDay?'acted':'pending';
  }
  if(e.kind==='loss'&&prior.type==='quality'){
   prior.latest=e.day;prior.seq=e.seq;prior.consequence=e.day<=closedDay?'Cost '+money(f.spent)+' vs accepted '+money(f.value)+' · loss '+money(f.profit)+'.':'Loss recorded in dialogue · day close pending';
   prior.status=e.day<=closedDay?'acted':'pending';
  }
  if(e.kind==='insight'&&f.type==='loss'&&prior.type==='quality'){
   prior.latest=e.day;prior.seq=e.seq;prior.advice='Repair before acceptance; then review rework cost and future pricing.';
  }
 }
 return [...records.values()].sort((a,b)=>a.seq-b.seq);
}
