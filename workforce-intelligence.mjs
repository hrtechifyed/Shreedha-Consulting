// © 2026 HRTechify. See COPYRIGHT.md. Offline advisory model; not Phase 2 policy.
export const policyRevision='aria.workforce.intelligence.prototype.v3';
export const scopes={monitor:'READ_INCIDENT_QUEUE',route:'ROUTE_INCIDENT',draft:'DRAFT_ROLE_CHANGE',execute:'EXECUTE_ROLE_CHANGE'};
const finite=(v,min=0)=>typeof v==='number'&&Number.isFinite(v)&&v>=min;
export function utilization(load,capacity,reserve=0){
 if(!finite(load)||!finite(capacity,Number.EPSILON)||!finite(reserve)||reserve>=capacity)throw Error('Enter nonnegative work, positive capacity, and reserve below capacity.');
 const effective=capacity-reserve, pct=100*load/effective;
 if(!Number.isFinite(pct))throw Error('Capacity calculation is out of range.');
 const band=pct<60?'potentially spare':pct<85?'healthy':pct<=100?'near capacity':pct<=120?'over capacity':'critically over capacity';
 return {effective,pct,band,headroom:Math.max(0,effective-load),excess:Math.max(0,load-effective)};
}
// One fictional assignment for one assignee and action. Each grant change
// advances the revision, including a re-grant of the same permission.
export function recheckGrant(events){
 if(!Array.isArray(events)||events.at(-1)!=='dispatch')throw Error('End the history with dispatch.');
 let revision=0, active=false, queued=null;
 for(const [i,event] of events.entries()){
  if(event==='grant'||event==='revoke'){
   active=event==='grant';
   revision++;
  }else if(event==='queue'&&!queued){
   queued={revision,active};
  }else if(event==='dispatch'&&queued&&i===events.length-1){
   const status=!queued.active?'No grant at enqueue':!active?'Revoked while queued':
    queued.revision!==revision?'Grant changed while queued':'Grant unchanged';
   return {queued,dispatch:{revision,active},status,valid:queued.active&&active&&queued.revision===revision};
  }else throw Error('Expected one queue followed by one dispatch and only grant or revoke changes.');
 }
}
function independent(worker){
 const duties=worker.primary_responsibilities===undefined?[]:worker.primary_responsibilities;
 if(!Array.isArray(duties)||duties.some(d=>typeof d!=='string'||!d.trim()))throw Error('Use a list of named duties.');
 return worker.independent&&!duties.some(d=>['audit','independent_review'].includes(d.trim().toLowerCase().replace(/[ -]+/g,'_')));
}
const actorGate=(worker,scope)=>{
 if(!worker.authorized)return 'Required '+scope+' delegation is missing.';
 if(!worker.qualified)return 'Capability or named responsibility is missing.';
 if(!independent(worker))return 'This assignment conflicts with independent review.';
 return null;
};
export function evaluateAssignment(input){
 const {action,source,alternate,demand,approval,accountable,comparable,deadlineAllowsQueue,mode='new'}=input;
 if(!Object.hasOwn(scopes,action)||!finite(demand,Number.EPSILON)||!['new','transfer'].includes(mode)||!['not_required','missing','simulated_valid','denied'].includes(approval)||![accountable,comparable,deadlineAllowsQueue].every(v=>typeof v==='boolean'))throw Error('Choose a valid action, work estimate and governance configuration.');
 for(const w of [source,alternate])if(!w||![w.authorized,w.qualified,w.independent].every(v=>typeof v==='boolean'))throw Error('Both agents need explicit authority, capability and independence claims.');
 const current=utilization(source.load,source.capacity,source.reserve),other=utilization(alternate.load,alternate.capacity,alternate.reserve);
 if(mode==='transfer'&&demand>source.load)throw Error('Existing work to transfer cannot exceed the current agent’s committed workload.');
 const proposedSource=utilization(source.load+(mode==='new'?demand:0),source.capacity,source.reserve);
 const {transferMode='whole',grantEvents}=input;
 if(!['whole','partial','prohibited'].includes(transferMode))throw Error('Unknown transfer mode.');
 const grant=grantEvents===undefined?null:recheckGrant(grantEvents);
 const maySplit=mode==='transfer'&&transferMode==='partial'&&action==='route';
 const amount=maySplit?Math.min(other.headroom,demand):demand;
 const proposedAlternate=utilization(alternate.load+amount,alternate.capacity,alternate.reserve);
 const result=(authorization,decision,reason,nextAction,checks)=>{
  const moved=decision==='DELEGATE'?amount:0;
  const transfer={mode:transferMode,moved,remaining:demand-moved,
   sourceAfter:mode==='transfer'?source.load-moved:source.load,alternateAfter:alternate.load+moved};
  return {policyRevision,grant,transfer,authorization,decision,reason,nextAction,current,other,proposedSource,proposedAlternate,checks,executed:false};
 };
 const checks=[];
 const sourceFailure=actorGate(source,scopes[action]),altFailure=actorGate(alternate,scopes[action]);
 const selected=mode==='transfer'?alternate:source;
 checks.push({name:'Selected assignee authority & capability',pass:selected.authorized&&selected.qualified},{name:'Selected assignee independent review',pass:independent(selected)});
 if(grant){
  checks.push({name:grant.status+' (revision '+grant.queued.revision+' → '+grant.dispatch.revision+')',pass:grant.valid});
  if(!grant.valid)return result('blocked','BLOCK',grant.status+'.','Check current permission and queue a fresh assignment.',checks);
 }
 if(mode==='transfer'&&transferMode==='prohibited')return result('blocked','BLOCK','Transfer is prohibited.','Keep the work with its owner and escalate capacity needs.',checks);
 if(mode==='transfer'&&transferMode==='partial'&&!maySplit)return result('blocked','BLOCK','Only divisible incident routing batches may be split.','Use whole transfer for this action.',checks);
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
 checks.push({name:'Capacity for current assignment',pass:mode==='new'?false:proposedSource.pct<=100},{name:'Comparable work estimates',pass:comparable},{name:'Recipient eligible',pass:!altFailure},{name:'Recipient capacity',pass:amount>0&&proposedAlternate.pct<=100});
 if(transferMode==='prohibited')return result(auth,deadlineAllowsQueue?'QUEUE':'ESCALATE','Transfer is prohibited and the selected agent lacks capacity.','Keep ownership and review the deadline.',checks);
 if(!amount)return result(auth,'BLOCK','No spare capacity for a partial transfer.','Seek another recipient.',checks);
 if(comparable&&!altFailure&&proposedAlternate.pct<=100&&amount<demand)return result(auth,'DELEGATE',
  'Propose moving '+amount+' of '+demand+' units. '+(demand-amount)+(demand-amount===1?' unit remains':' units remain')+' assigned to the source.',
  'Confirm transfer authority and recheck both loads. Escalate any remaining overload.',checks);
 if(comparable&&!altFailure&&proposedAlternate.pct<=100)return result(auth,'DELEGATE','The whole task fits an eligible alternate without breaching its modeled capacity.','Propose reassignment; confirm transfer authority and recheck at dispatch.',checks);
 if(mode==='transfer')return result(auth,'BLOCK',!comparable?'Work estimates are not comparable.':proposedAlternate.pct>100?'The whole transfer would exceed recipient capacity.':'The recipient is ineligible.','Do not transfer; seek a qualified alternative or revise the plan.',checks);
 if(!comparable)return result(auth,'ESCALATE','Authority remains active but capacity estimates cannot be compared.','Validate demand and effective capacity before reassigning.',checks);
 return result(auth,deadlineAllowsQueue?'QUEUE':'ESCALATE','Authority remains active, but neither assignment fits the available modeled capacity.',deadlineAllowsQueue?'Queue only within the service deadline; recheck at dispatch.':'Reprioritize demand or obtain qualified capacity before the deadline.',checks);
}

// The counterfactual changes one input and runs the same policy again.
// No change here grants real authority or alters the original evidence.
export function explainAssignment(input) {
 const snapshot=structuredClone(input);
 if(snapshot.grantEvents===undefined)delete snapshot.grantEvents;
 const unknown=[];
 for(const role of ['source','alternate']){
  for(const field of ['authorized','qualified','independent','load','capacity']){
   if(input[role]?.[field]==null)unknown.push(role+'.'+field);
  }
 }
 for(const field of ['action','demand','approval','accountable','comparable','deadlineAllowsQueue']){
  if(input[field]==null)unknown.push(field);
 }
 if(unknown.length)return {policyRevision,input:snapshot,unknown,decision:'INSUFFICIENT EVIDENCE',executed:false,alternatives:[]};
 const result=evaluateAssignment(input);
 const alternatives=[];
 function tryChange(label,change){
  const variant=structuredClone(snapshot);
  change(variant);
  const next=evaluateAssignment(variant);
  alternatives.push({label,decision:next.decision,reason:next.reason,moved:next.transfer.moved});
 }
 const role=input.mode==='transfer'?'alternate':'source';
 const worker=input[role];
 if(result.grant&&!result.grant.valid)tryChange('Fresh queue with an unchanged grant',v=>v.grantEvents=['grant','queue','dispatch']);
 if(!worker.authorized)tryChange('Required scope confirmed',v=>v[role].authorized=true);
 if(!worker.qualified)tryChange('Required capability confirmed',v=>v[role].qualified=true);
 if(!independent(worker))tryChange('Separate reviewer takes over audit duties',v=>{
  v[role].independent=true;
  v[role].primary_responsibilities=(worker.primary_responsibilities??[]).filter(d=>independent({independent:true,primary_responsibilities:[d]}));
 });
 if(!input.accountable)tryChange('Single owner and escalation contact confirmed',v=>v.accountable=true);
 if(input.approval==='missing'||(input.action==='execute'&&input.approval==='not_required'))
  tryChange('Simulated approval received',v=>v.approval='simulated_valid');
 if(!input.comparable)tryChange('Work estimates confirmed comparable',v=>v.comparable=true);
 const additional=worker.load+input.demand+(worker.reserve??0)-worker.capacity;
 if(additional>0)tryChange('Add '+additional+' capacity units to the selected agent',v=>v[role].capacity+=additional);
 if(input.mode==='transfer'&&input.action==='route'&&input.transferMode!=='prohibited'&&input.demand>result.other.headroom&&result.other.headroom>0)
  tryChange(input.transferMode==='partial'?'Require a whole transfer':'Confirm a divisible batch',v=>v.transferMode=input.transferMode==='partial'?'whole':'partial');
 return {policyRevision,input:snapshot,unknown,decision:result.decision,result,alternatives,executed:false};
}
