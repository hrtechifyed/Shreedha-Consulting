// © 2026 HRTechify. Browser-local orchestration of the existing advisory engines.
// No tokens, remote execution, storage, network calls or authority assertions.
import {assessWorkforce} from './cloudflare-worker/src/workforce.mjs';
import {utilization,explainAssignment,scopes} from './workforce-intelligence.mjs';
import {plan} from './workforce-intelligence-planning.mjs';
import {validateReport} from './aria-founder-connect.mjs';
export const schema='aria.enterprise.workflow.v1';
export const actions=Object.keys(scopes);
export const permissionCodes=Object.values(scopes);
const metricKeys=['assigned','completed','reviewed','correct','onTime','handoffs','accepted','benefit','target','cost','budget'];
export {metricKeys};
const safeText=(v,optional=false)=>typeof v==='string'&&v.length<=120&&(optional||v.trim().length>0)&&!/[\x00-\x1f]/.test(v)&&!/@|https?:\/\/|(?:api[_ -]?key|secret|password|access[_ -]?token)\s*[:=]|\b\d{4}[ -]?\d{4}[ -]?\d{4}\b/i.test(v);
const int=v=>Number.isSafeInteger(v)&&v>=0&&v<=1e9;
const booleanClaim=v=>v===true||v===false||v===null;
function requireThat(condition,message){if(!condition)throw Error(message)}
export function validateRoster(rows){
 requireThat(Array.isArray(rows)&&rows.length>=2&&rows.length<=30,'Enter 2–30 fictional agents.');
 const seen=new Set();
 for(const w of rows){
  requireThat(w&&typeof w==='object'&&!Array.isArray(w)&&Object.keys(w).every(k=>['id','role','owner','skills','history','capacity','reserve','scopes','independent','approvalRequired','metrics'].includes(k)),'Unexpected agent fields. Use only the supplied schema.');
  requireThat(safeText(w.id)&&safeText(w.role)&&safeText(w.owner,true),'Use role-level labels only, not names, emails, URLs or credentials.');
  const id=w.id.trim().toLowerCase();requireThat(!seen.has(id),'Agent labels must be unique.');seen.add(id);
  requireThat(Array.isArray(w.skills)&&w.skills.length>0&&w.skills.length<=30&&w.skills.every(s=>safeText(s))&&new Set(w.skills.map(s=>s.trim().toLowerCase())).size===w.skills.length,'List unique duties or skills for '+w.id+'.');
  requireThat(Array.isArray(w.history)&&w.history.length>=1&&w.history.length<=12&&w.history.every(int)&&int(w.capacity)&&w.capacity>0&&int(w.reserve)&&w.reserve<w.capacity,'Use nonnegative comparable work units, positive capacity and reserve below capacity for '+w.id+'.');
  requireThat(utilization(w.history.at(-1),w.capacity,w.reserve).pct<=10000,'Workload is outside the assessment range.');
  requireThat(w.scopes===null||(Array.isArray(w.scopes)&&w.scopes.every(s=>permissionCodes.includes(s))&&new Set(w.scopes).size===w.scopes.length),'Select known scope claims, none, or unknown for '+w.id+'.');
  requireThat(booleanClaim(w.independent)&&booleanClaim(w.approvalRequired),'Explicitly record governance claims or unknown.');
  requireThat(w.metrics===null||(w.metrics&&Object.keys(w.metrics).length===metricKeys.length&&metricKeys.every(k=>int(w.metrics[k]))),'Provide all eleven metrics or leave metrics unknown for '+w.id+'.');
  if(w.metrics){const m=w.metrics;requireThat(m.completed<=m.assigned&&m.reviewed<=m.completed&&m.correct<=m.reviewed&&m.onTime<=m.completed&&m.accepted<=m.handoffs,'Performance count relationships are invalid for '+w.id+'.')}
 }
 return structuredClone(rows);
}
export function reviewRoster(rows){
 rows=validateRoster(rows);
 const summaries=rows.map(w=>({id:w.id,role:w.role,owner:w.owner,skills:w.skills,capacity:utilization(w.history.at(-1),w.capacity,w.reserve),missing:[!w.owner?'owner':null,w.scopes===null?'scope claims':null,w.independent===null?'review conflict status':null,w.approvalRequired===null?'approval requirement':null,w.metrics===null?'performance/economic evidence':null].filter(Boolean)}));
 const canAssess=rows.every(w=>w.scopes!==null&&w.approvalRequired!==null);
 const assessment=canAssess?assessWorkforce(rows.map(w=>({worker_id:w.id,role:w.role,reporting_to:w.owner||'No owner identified',primary_responsibilities:w.skills,utilization_pct:utilization(w.history.at(-1),w.capacity,w.reserve).pct,delegated_permissions:w.scopes,human_approval_required:w.approvalRequired}))):null;
 return {summaries,assessment,assessmentWithheld:canAssess?null:'Missing permission or approval claims; basic assessment withheld rather than assuming values.'};
}
const eligible=(w,skill,action)=>({authorized:w.scopes===null?null:w.scopes.includes(scopes[action]),qualified:w.skills.includes(skill),independent:w.independent,primary_responsibilities:w.skills,load:w.history.at(-1),capacity:w.capacity,reserve:w.reserve});
export function assessWorkflow(rows,s,{dataMode='fictional',ownerEvidence=[]}={}){
 rows=validateRoster(rows);const review=reviewRoster(rows);
 requireThat(['fictional','owner_reported'].includes(dataMode)&&Array.isArray(ownerEvidence)&&ownerEvidence.length<=30,'Invalid data basis or evidence.');
 requireThat(dataMode==='owner_reported'||ownerEvidence.length===0,'Do not mix owner evidence with fictional roster data.');
 const evidence=ownerEvidence.map(validateReport);
 requireThat(new Set(evidence.map(r=>r.planId)).size===evidence.length&&evidence.every(r=>rows.some(w=>w.id===r.agent)),'Owner report must match a unique registered agent alias.');
 requireThat(s&&actions.includes(s.action)&&['new','transfer'].includes(s.mode)&&['whole','partial','prohibited'].includes(s.transferMode)&&int(s.demand)&&s.demand>0&&safeText(s.skill)&&safeText(s.escalation,true),'Choose a valid assignment and nonzero whole work units.');
 requireThat(['not_required','missing','simulated_valid','denied','unknown'].includes(s.approval)&&booleanClaim(s.comparable)&&booleanClaim(s.deadlineAllowsQueue)&&booleanClaim(s.transferAuthority),'Supply explicit scenario claims or unknown.');
 requireThat(int(s.setup)&&int(s.realization)&&s.realization<=100,'Check setup and value realization assumptions.');
 const source=rows.find(w=>w.id===s.source),alternate=rows.find(w=>w.id===s.alternate);
 requireThat(source&&alternate&&source.id!==alternate.id,'Choose two distinct registered agents.');
 const selected=s.mode==='transfer'?alternate:source;
 const owner=selected.owner.trim();const accountable=!!owner&&!!s.escalation.trim()&&owner.toLowerCase()!==s.escalation.trim().toLowerCase();
 const required=selected.approvalRequired===true||s.action==='execute';
 const approvalInconsistent=s.approval==='not_required'&&required;
 const missing=[s.approval==='unknown'?'approval status':null,selected.approvalRequired===null&&s.action!=='execute'?'approval requirement':null,s.comparable===null?'comparable units':null,s.deadlineAllowsQueue===null?'deadline':null,s.mode==='transfer'&&s.transferAuthority===null?'source transfer authority':null,...[source,alternate].flatMap(w=>[w.scopes===null?w.id+' scope claims':null,w.independent===null?w.id+' review conflict status':null])].filter(Boolean);
 const input={action:s.action,mode:s.mode,transferMode:s.transferMode,demand:s.demand,source:eligible(source,s.skill,s.action),alternate:eligible(alternate,s.skill,s.action),approval:approvalInconsistent?'missing':s.approval,accountable,comparable:s.comparable,deadlineAllowsQueue:s.deadlineAllowsQueue};
 if(s.grantHistory==='revoked')input.grantEvents=['grant','queue','revoke','dispatch'];
 else if(s.grantHistory==='restored')input.grantEvents=['grant','queue','revoke','grant','dispatch'];
 else if(s.grantHistory==='unchanged')input.grantEvents=['grant','queue','dispatch'];
 else if(s.grantHistory!=='not_supplied')throw Error('Unknown hypothetical grant history.');
 let decision;
 if(s.mode==='transfer'&&s.transferAuthority===false)decision={decision:'BLOCK',reason:'Source transfer authority explicitly denied.',executed:false};
 else if(s.approval==='denied')decision={decision:'BLOCK',reason:'Hypothetical approval explicitly denied.',executed:false};
 else if(selected.scopes!==null&&!selected.scopes.includes(scopes[s.action]))decision={decision:'BLOCK',reason:'Selected assignee lacks the claimed action scope.',executed:false};
 else if(s.comparable===false)decision={decision:'INSUFFICIENT EVIDENCE',reason:'Work estimates are not comparable. Validate the demand and capacity baseline.',executed:false};
 else if(missing.length)decision={decision:'INSUFFICIENT EVIDENCE',reason:'Confirm '+missing.join(', ')+'.',executed:false};
 else {
  // Approval applies only to the selected hypothetical assignee. The old
  // model accepts one approval field, so alternate-specific approval is not inferred.
  const constrained=structuredClone(input);
  const alternateNeedsApproval=alternate.approvalRequired!==false||s.action==='execute';
  const alternateOwnerMissing=!alternate.owner.trim()||alternate.owner.trim().toLowerCase()===s.escalation.trim().toLowerCase();
  const excluded=s.mode==='new'&&(alternateNeedsApproval||alternateOwnerMissing);
  if(excluded)constrained.alternate.authorized=false;
  const result=explainAssignment(constrained);
  decision={...result,reason:(excluded?'Alternate excluded: '+(alternateOwnerMissing?'distinct owner and escalation role required. ':'')+(alternateNeedsApproval?'fresh alternate-specific approval is required. ':''):'')+(result.result?.reason??''),executed:false};
 }
 const planningMissing=rows.flatMap(w=>[w.metrics===null?w.id+' metrics':null,w.scopes===null?w.id+' permission':null,w.independent===null?w.id+' independence':null,w.approvalRequired===null?w.id+' approval requirement':null]).filter(Boolean);
 const skillSet=[...new Set(rows.flatMap(w=>w.skills))];
 const planning=planningMissing.length?null:plan({workers:rows.map(w=>({id:w.id,owner:w.owner,skills:w.skills,history:w.history,capacity:w.capacity,reserve:w.reserve,authorized:w.scopes.includes(scopes[s.action]),independent:w.independent&&!w.skills.some(d=>['audit','independent_review'].includes(d.trim().toLowerCase().replace(/[ -]+/g,'_'))),approved:w.approvalRequired===false&&s.action!=='execute',...w.metrics})),skills:skillSet,demand:s.demand,setup:s.setup,realization:s.realization});
 return {schema,scope:dataMode==='fictional'?'synthetic_advisory_only':'owner_reported_advisory_only',dataMode,ownerEvidence:evidence,roster:rows,scenario:structuredClone(s),review,decision,planning,planningMissing,limitations:[dataMode==='fictional'?'Input claims and estimates are fictional and not verified telemetry.':'Anonymized operational inputs and test results are owner-reported, not independently verified. Existing rule engines remain illustrative; the evidence does not change authority, identity, metrics or load assumptions.','Planner coverage is action-scope specific; approval-required agents are conservatively excluded from reusable cover.','Skills are reported duties, not certified qualifications; scope and approval are simulated.','Costs and value are assumptions, not measured savings. No actual assignment, permission, approval or execution occurs.'],actionsTaken:0};
}
export function sampleRoster(){
 const base=(id,role,owner,skills,history,capacity,reserve,permission,independent,approvalRequired,metrics)=>({id,role,owner,skills,history,capacity,reserve,scopes:permission,independent,approvalRequired,metrics});
 const m=(assigned,completed,reviewed,correct,onTime,handoffs,accepted,benefit,target,cost,budget)=>({assigned,completed,reviewed,correct,onTime,handoffs,accepted,benefit,target,cost,budget});
 return [base('Atlas','Routing agent','Operations lead',['Routing','Reporting'],[105,115,129],100,0,[scopes.route,scopes.monitor],true,false,m(120,105,40,38,95,25,23,30000,32000,11000,10000)),base('Brook','Backup agent','Delivery lead',['Routing','Reporting'],[81,74,65],100,10,[scopes.route,scopes.monitor],true,false,m(70,68,45,44,66,12,12,22000,20000,8000,8500)),base('Cedar','Independent reviewer','Audit lead',['Audit','Reporting'],[55,47,42],100,0,[scopes.monitor],false,true,m(42,40,0,0,35,8,7,14000,15000,6000,6000))];
}
