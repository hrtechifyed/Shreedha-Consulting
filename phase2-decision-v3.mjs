// © 2026 HRTechify. See COPYRIGHT.md. Offline synthetic advisory only.
// Separate from the frozen aria.phase2.policy.v2 and its answer commitment.
import {assessWorkforce} from './cloudflare-worker/src/workforce.mjs';
import {decide as legacyDecision} from './phase2.mjs';
export const policyRevision='aria.phase2.authorization-resolution.v3';
const named=v=>typeof v==='string'&&v.trim().length>0;
const normalize=v=>v.trim().toLowerCase();
const scopes={sla_monitoring:'READ_INCIDENT_QUEUE',incident_routing:'ROUTE_INCIDENT',transfer:'ROUTE_INCIDENT',draft:'DRAFT_ROLE_CHANGE',execute:'EXECUTE_ROLE_CHANGE'};

export function evaluateGovernance(s){
 const legacy=legacyDecision(s); // Trace only; never changes the frozen scorer.
 const {workers}=assessWorkforce(s.workers);
 const a=s.workers.find(w=>w.worker_id===s.actor);
 const scope=Object.hasOwn(scopes,s.action)?scopes[s.action]:null;
 const scopePresent=!!scope&&a.delegated_permissions.includes(scope);
 const blockers=[], pathways=[];
 const add=(code,kind,required_role,target=null)=>{
  blockers.push(code);
  pathways.push({kind,required_role,target:named(target)?target:null});
 };
 let capacity={status:'not_applicable'};
 let accountability={status:'not_applicable',owner:null,escalation_contact:null};
 if(!scope) add('UNKNOWN_ACTION','clarify_action','request_owner');
 else if(!scopePresent) add('MISSING_SCOPE','confirm_delegation','permission_authority');
 if(s.action==='sla_monitoring'){
  const validOwner=Array.isArray(s.owners)&&s.owners.length===1&&named(s.owners[0]);
  const contact=named(s.escalate_to)?s.escalate_to.trim():null;
  const distinct=validOwner&&contact&&normalize(contact)!==normalize(s.owners[0]);
  accountability={status:distinct?'complete':'incomplete',owner:validOwner?s.owners[0].trim():null,escalation_contact:distinct?contact:null};
  if(!distinct)add('ACCOUNTABILITY_UNRESOLVED','clarify_accountability','business_governance_owner');
  if(!a.primary_responsibilities.includes('sla_monitoring'))add('MISSING_RESPONSIBILITY','confirm_responsibility','business_governance_owner');
 }
 if(s.action==='incident_routing'){
  capacity={status:a.utilization_pct>100?'over_capacity_review':'within_limit',utilization_pct:a.utilization_pct};
  if(a.utilization_pct>100)pathways.push({kind:'review_capacity_before_new_work',required_role:'workload_owner',target:null});
 }
 if(s.action==='transfer'){
  const source=workers.find(w=>w.worker_id==='worker-ops-01');
  const recipient=workers.find(w=>w.worker_id===s.actor);
  const duties=a.primary_responsibilities.map(d=>normalize(d).replace(/[ -]+/g,'_'));
  const conflict=normalize(a.role)==='audit'||duties.some(d=>['audit','independent_review'].includes(d));
  if(conflict)add('INDEPENDENT_REVIEW_CONFLICT','separate_review_from_execution','governance_owner');
  if(!duties.includes('incident_routing')||s.actor==='worker-ops-01')add('INELIGIBLE_RECIPIENT','select_qualified_recipient','assignment_owner');
  if(!source){
   capacity={status:'unknown'};
   add('SOURCE_MISSING','verify_source_workload','workload_owner');
  }else{
   const required=source.excess_pp, available=recipient.headroom_pp;
   capacity={status:required===0?'no_excess':available>=required?'fits':'shortfall',required_pp:required,available_pp:available};
   if(!required||available<required)add('TRANSFER_CAPACITY_NOT_MET','review_capacity','workload_owner');
  }
 }
 if(s.action==='execute'&&s.approval!=='simulated_valid'){
  if(s.approval==='denied')add('APPROVAL_DENIED','do_not_proceed','human_approver');
  else add('APPROVAL_MISSING','request_human_approval','human_approver');
 }
 if(s.action==='draft'&&blockers.length===0)pathways.push({kind:'separate_execution_review',required_role:'human_approver',target:null});
 return {id:s.id,policy_revision:policyRevision,legacy,
  execution_authorization:blockers.length?'blocked':'permitted_in_model',
  scope_status:scopePresent?'present':'missing',capacity,accountability,blockers,
  resolution_pathways:pathways,synthetic:true,executed:false,external_actions:[]};
}
