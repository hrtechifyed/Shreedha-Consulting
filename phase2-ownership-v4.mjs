// © 2026 HRTechify. See COPYRIGHT.md. Fictional offline advisory, no execution.
export const policyRevision='aria.phase2.ownership-authorization.v4';
const named=x=>typeof x==='string'&&x.trim().length>0&&x===x.trim();
const role=x=>x&&named(x.id)&&['business_leader','hr','service_owner','operator','governance'].includes(x.role);
const roster=x=>Array.isArray(x)&&x.every(role)&&new Set(x.map(p=>p.id)).size===x.length;
export function evaluateOwnership(c){
 if(!c||!named(c.id)||!['service','talent'].includes(c.kind)||!named(c.action)||!named(c.actor_id)||
 !roster(c.action_accountable)||!roster(c.decision_coowners)||!(c.process_owner===null||role(c.process_owner))||
 !(c.escalation_contact===null||role(c.escalation_contact))||
 ![c.escalation_required,c.scope_granted,c.approval_required,c.capacity_fits,c.independent_review_conflict].every(v=>typeof v==='boolean')||
 !['not_required','missing','simulated_valid','denied'].includes(c.approval_status))throw Error('Incomplete or invalid synthetic case');
 const identities=[...c.action_accountable,...c.decision_coowners,c.process_owner,c.escalation_contact].filter(Boolean);
 for(const p of identities)if(identities.some(q=>q.id===p.id&&q.role!==p.role))throw Error('Conflicting role claims');
 if(c.kind==='service'&&(c.decision_coowners.length||c.process_owner!==null))throw Error('Talent governance fields not applicable to service case');
 const blockers=[],resolution=[];
 const add=(code,path)=>{blockers.push(code);resolution.push(path)};
 if(c.kind==='talent'){
  if(c.decision_coowners.length!==2||!c.decision_coowners.some(p=>p.role==='business_leader')||!c.decision_coowners.some(p=>p.role==='hr'))
   add('TALENT_COOWNERS_MISSING','confirm_business_hr_coownership');
  if(c.process_owner?.role!=='hr')add('HR_PROCESS_OWNER_MISSING','assign_hr_process_owner');
 }
 const unique=c.action_accountable.length===1;
 if(!unique)add('ACTION_ACCOUNTABILITY_UNRESOLVED','assign_single_action_owner');
 else if(c.action_accountable[0].id!==c.actor_id)add('ACTOR_NOT_DESIGNATED','designate_or_reassign_actor');
 const contact=c.escalation_contact;
 if(!contact&&c.escalation_required)add('CONTACT_REQUIRED','identify_escalation_contact');
 if(contact&&c.action_accountable.some(p=>p.id===contact.id))
  add('CONTACT_NOT_DISTINCT','identify_distinct_escalation_contact');
 if(!c.scope_granted)add('SCOPE_MISSING','confirm_delegation');
 if(c.approval_status==='denied')add('APPROVAL_DENIED','do_not_proceed');
 else if(c.approval_required&&c.approval_status!=='simulated_valid')add('APPROVAL_MISSING','request_human_approval');
 if(!c.capacity_fits)add('CAPACITY_SHORTFALL','review_capacity');
 if(c.independent_review_conflict)add('REVIEW_CONFLICT','separate_review_from_execution');
 return {id:c.id,policy_revision:policyRevision,execution_authorization:blockers.length?'blocked':'permitted_in_model',
  blockers,resolution_pathways:resolution,accountability:{decision_coowners:c.decision_coowners,process_owner:c.process_owner,
  action_accountable:c.action_accountable,escalation_contact:contact,escalation_required:c.escalation_required},
  synthetic:true,executed:false,external_actions:[]};
}
