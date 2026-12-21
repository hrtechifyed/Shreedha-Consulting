// © 2026 HRTechify. See COPYRIGHT.md. Offline advisory model; not Phase 2 policy.
export const policyRevision='aria.workforce.intelligence.prototype.v1';
export const scopes={monitor:'READ_INCIDENT_QUEUE',route:'ROUTE_INCIDENT',draft:'DRAFT_ROLE_CHANGE',execute:'EXECUTE_ROLE_CHANGE'};
const finite=(v,min=0)=>typeof v==='number'&&Number.isFinite(v)&&v>=min;
export function utilization(load,capacity,reserve=0){
 if(!finite(load)||!finite(capacity,Number.EPSILON)||!finite(reserve)||reserve>=capacity)throw Error('Enter nonnegative work, positive capacity, and reserve below capacity.');
 const effective=capacity-reserve, pct=100*load/effective;
 if(!Number.isFinite(pct))throw Error('Capacity calculation is out of range.');
 const band=pct<60?'potentially spare':pct<85?'healthy':pct<=100?'near capacity':pct<=120?'over capacity':'critically over capacity';
 return {effective,pct,band,headroom:Math.max(0,effective-load),excess:Math.max(0,load-effective)};
}
const actorGate=(worker,scope)=>{
 if(!worker.authorized)return 'Required '+scope+' delegation is missing.';
 if(!worker.qualified)return 'Capability or named responsibility is missing.';
 if(!worker.independent)return 'This assignment conflicts with independent review.';
 return null;
};
export function evaluateAssignment(input){
 const {action,source,alternate,demand,approval,accountable,comparable,deadlineAllowsQueue,mode='new'}=input;
 if(!Object.hasOwn(scopes,action)||!finite(demand,Number.EPSILON)||!['new','transfer'].includes(mode)||!['not_required','missing','simulated_valid','denied'].includes(approval)||![accountable,comparable,deadlineAllowsQueue].every(v=>typeof v==='boolean'))throw Error('Choose a valid action, work estimate and governance configuration.');
 for(const w of [source,alternate])if(!w||![w.authorized,w.qualified,w.independent].every(v=>typeof v==='boolean'))throw Error('Both agents need explicit authority, capability and independence claims.');
 const current=utilization(source.load,source.capacity,source.reserve),other=utilization(alternate.load,alternate.capacity,alternate.reserve);
 if(mode==='transfer'&&demand>source.load)throw Error('Existing work to transfer cannot exceed the current agent’s committed workload.');
 const proposedSource=utilization(source.load+(mode==='new'?demand:0),source.capacity,source.reserve);
 const proposedAlternate=utilization(alternate.load+demand,alternate.capacity,alternate.reserve);
 const result=(authorization,decision,reason,nextAction,checks)=>({policyRevision,authorization,decision,reason,nextAction,current,other,proposedSource,proposedAlternate,checks,executed:false});
 const checks=[];
 const sourceFailure=actorGate(source,scopes[action]),altFailure=actorGate(alternate,scopes[action]);
 const selected=mode==='transfer'?alternate:source;
 checks.push({name:'Selected assignee authority & capability',pass:selected.authorized&&selected.qualified},{name:'Selected assignee independent review',pass:selected.independent});
 // Explicitly distinguish prohibition of an assignment from resolution of the business task.
 if(sourceFailure&&mode==='new')return result('blocked','BLOCK',sourceFailure,'Find an eligible actor; do not execute this assignment.',checks);
 if(mode==='transfer'&&altFailure)return result('blocked','BLOCK',altFailure,'Escalate for a different recipient; keep independent duties separate.',[...checks,{name:'Recipient eligible',pass:false}]);
 checks.push({name:'Accountability',pass:accountable});
 if(!accountable)return result('pending','ESCALATE','Name one accountable owner and a separate escalation contact.','Resolve ownership before proceeding.',checks);
 const requiresApproval=action==='execute'||approval!=='not_required';
 const approved=!requiresApproval||approval==='simulated_valid';
 checks.push({name:'Human approval',pass:approved});
 if(approval==='denied')return result('blocked','BLOCK','An approval was explicitly denied.','Do not proceed.',checks);
 if(!approved)return result('pending','ESCALATE','Required human approval is missing; execution stays blocked.','Request authorized human approval; recheck scope before dispatch.',checks);
 if(mode==='new'&&proposedSource.pct<=100){
  checks.push({name:'Capacity for task',pass:true});
  return result('permitted in model','ALLOW','The current actor meets all gates and has modeled capacity.','Recheck current claims at dispatch.',checks);
 }
 const auth='permitted in model';
 checks.push({name:'Capacity for current assignment',pass:mode==='new'?false:proposedSource.pct<=100},{name:'Comparable work estimates',pass:comparable},{name:'Recipient eligible',pass:!altFailure},{name:'Recipient capacity',pass:proposedAlternate.pct<=100});
 if(comparable&&!altFailure&&proposedAlternate.pct<=100)return result(auth,'DELEGATE','The whole task fits an eligible alternate without breaching its modeled capacity.','Propose reassignment; confirm transfer authority and recheck at dispatch.',checks);
 if(mode==='transfer')return result(auth,'BLOCK',!comparable?'Work estimates are not comparable.':proposedAlternate.pct>100?'The whole transfer would exceed recipient capacity.':'The recipient is ineligible.','Do not transfer; seek a qualified alternative or revise the plan.',checks);
 if(!comparable)return result(auth,'ESCALATE','Authority remains active but capacity estimates cannot be compared.','Validate demand and effective capacity before reassigning.',checks);
 return result(auth,deadlineAllowsQueue?'QUEUE':'ESCALATE','Authority remains active, but neither assignment fits the available modeled capacity.',deadlineAllowsQueue?'Queue only within the service deadline; recheck at dispatch.':'Reprioritize demand or obtain qualified capacity before the deadline.',checks);
}
