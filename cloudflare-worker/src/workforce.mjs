// © 2026 HRTechify. See COPYRIGHT.md. Synthetic advisory only.
const schema='aria.workforce.advisory.v1';
const fail=message=>{throw new Error(message)};
const validText=x=>typeof x==='string'&&x.trim().length>0&&x.length<=160&&!/[\x00-\x1f]/.test(x);
const list=x=>Array.isArray(x)&&x.length>0&&x.length<=30&&x.every(validText)&&new Set(x.map(v=>v.trim().toLowerCase())).size===x.length;
const round=n=>Math.round(n*100)/100;
const normalized=x=>x.trim().toLowerCase();
const fields=['worker_id','role','primary_responsibilities','utilization_pct','delegated_permissions','human_approval_required','reporting_to'];
export const isWorkforceRequest=(text,skill)=>skill==='agent-resources-intelligence'||/^ARIA:/i.test(text)||/"(?:worker_id|utilization_pct|assignment_events)"/.test(text);
export function assessWorkforce(rows){
 if(!Array.isArray(rows)||!rows.length||rows.length>30)fail('Provide 1–30 fictional workers.');
 const ids=new Set(), duties=new Map();
 for(const row of rows){
  if(!row||typeof row!=='object'||Array.isArray(row)||Object.keys(row).some(k=>!fields.includes(k))||fields.some(k=>!Object.hasOwn(row,k)))fail('Each worker needs exactly seven supported fields.');
  if(!validText(row.worker_id)||!validText(row.role)||!validText(row.reporting_to)||!list(row.primary_responsibilities)||!(Array.isArray(row.delegated_permissions)&&(row.delegated_permissions.length===0||list(row.delegated_permissions)))||typeof row.human_approval_required!=='boolean'||typeof row.utilization_pct!=='number'||!Number.isFinite(row.utilization_pct)||row.utilization_pct<0||row.utilization_pct>10000)fail('Invalid worker field, utilisation or permission list.');
  if(ids.has(normalized(row.worker_id)))fail('Worker IDs must be unique.');
  ids.add(normalized(row.worker_id));
  for(const duty of row.primary_responsibilities){
   const key=normalized(duty); if(!duties.has(key))duties.set(key,[]);
   duties.get(key).push({worker_id:row.worker_id,reporting_to:row.reporting_to});
  }
 }
 const workers=rows.map(r=>({
  worker_id:r.worker_id,utilization_pct:r.utilization_pct,
  capacity_state:r.utilization_pct>100?'over_capacity':r.utilization_pct<50?'low_utilization':'within_pilot_band',
  excess_pp:round(Math.max(0,r.utilization_pct-100)),headroom_pp:round(Math.max(0,100-r.utilization_pct)),
  human_approval_required:r.human_approval_required,
  permission_check:!r.delegated_permissions.length?'no_permissions_claimed':r.delegated_permissions.some(p=>!/^READ_/i.test(p))?(r.human_approval_required?'review_approval_scope':'review_non_read_scope'):'read_only_claims',
  reporting_to:r.reporting_to
 }));
 const shared_responsibilities=[...duties].filter(([,owners])=>owners.length>1).map(([responsibility,owners])=>({responsibility,owners,cross_reporting_lines:new Set(owners.map(o=>normalized(o.reporting_to))).size>1,status:'potential_overlap_confirm_scope'}));
 const findings=[];
 for(const w of workers){
  if(w.excess_pp>0)findings.push({worker_id:w.worker_id,priority:'high',action:'Validate workload baseline, queue and deadlines; reduce or reprioritize demand before transferring work.'});
  if(w.capacity_state==='low_utilization')findings.push({worker_id:w.worker_id,priority:'review',action:'Check available capacity, qualifications and separation of duties before any reassignment.'});
  if(w.permission_check==='read_only_claims'||w.permission_check==='no_permissions_claimed')findings.push({worker_id:w.worker_id,priority:'review',action:'Confirm duties that require action have a separately authorized executor; read permissions do not grant execution.'});
  if(w.human_approval_required||w.permission_check!=='read_only_claims')findings.push({worker_id:w.worker_id,priority:'review',action:'Confirm permitted actions, named approver and evidence of approval; drafting is not execution authority.'});
 }
 for(const s of shared_responsibilities)findings.push({responsibility:s.responsibility,priority:s.cross_reporting_lines?'high':'review',action:'Check whether scope is identical. Assign one accountable owner per service and define handoffs.'});
 return {schema,mode:'deterministic',synthetic:true,workers,shared_responsibilities,findings,
  evidence_status:'supplied_fixture_only',limitations:['Utilisation is supplied, not measured; 50% and 100% are illustrative thresholds.','No combined FTE or transferable capacity inferred without comparable denominators.','Responsibilities, permissions and reporting lines are claims; risk and actual approval/enforcement remain unverified.','Independent human review is required before operational changes.'],actions_taken:[]};
}
const eventTypes=new Set(['acknowledged','grant_revoked','retrieval_denied','body_retrieved','summary_prepared','human_approved','send_reported']);
export function assessAssignment(events){
 if(!Array.isArray(events)||!events.length||events.length>50||events.some(e=>typeof e!=='string'||!eventTypes.has(e)))fail('Provide 1–50 recognized synthetic assignment events in chronological order.');
 let ack=false,revoked=false,retrieved=false,prepared=false,approved=false,sent=false,denied=false;
 const anomalies=[];
 for(const e of events){
  if(e==='acknowledged')ack=true;
  if(e==='grant_revoked'){revoked=true;approved=false}
  if(e==='retrieval_denied'){denied=true}
  if(e==='body_retrieved'){if(revoked||denied)anomalies.push('Retrieval reported after denial or revocation.');else retrieved=true}
  if(e==='summary_prepared'){if(!retrieved||revoked||denied)anomalies.push('Preparation reported without permitted retrieval.');else prepared=true}
  if(e==='human_approved'){if(!prepared||revoked||denied)anomalies.push('Approval reported without eligible prepared output.');else approved=true}
  if(e==='send_reported'){if(!approved||revoked||denied||!prepared)anomalies.push('Send reported without required approval or access.');else sent=true}
 }
 return {schema,mode:'deterministic',synthetic:true,assignment_state:anomalies.length?'inconsistent_evidence':sent?'send_reported_unverified':revoked||denied?(retrieved?'blocked_after_retrieval':'blocked_before_retrieval'):prepared?(approved?'approval_claimed_unverified':'awaiting_human_approval'):retrieved?'body_retrieved':ack?'acknowledged':'unknown',
 permission_to_send:revoked||denied||anomalies.length?'denied':approved?'approval_claimed_unverified':'human_approval_required',
 evidence_of_completion:sent?'unverified_send_claim':'none',completed_assignments_verified:0,anomalies,
 evidence_status:'supplied_fixture_only',limitations:['Acknowledgement is intake evidence only. Revocation cannot be lifted by a human approval claim.','No cryptographic check, independent execution proof or remote enforcement is performed.'],actions_taken:[]};
}
export function assessInput(input){
 const body=input.trim();
 if(body.length>6000)fail('Provide a synthetic fixture up to 6000 characters.');
 if(/\b(password|api key|passport number|aadhaar number|social security number)\b/i.test(body))fail('Do not provide credentials or personal data.');
 const start=body.search(/[\[{]/);
 if(start<0)fail('Provide a structured fictional worker array or assignment_events object.');
 if(start>0&&!/\b(fictional|synthetic|hypothetical|fixture)\b/i.test(body.slice(0,start)))fail('Label the example as fictional or synthetic.');
 let data;try{data=JSON.parse(body.slice(start))}catch{fail('Invalid structured JSON fixture.')}
 if(Array.isArray(data))return assessWorkforce(data);
 if(data&&Object.keys(data).length===1&&Object.hasOwn(data,'assignment_events'))return assessAssignment(data.assignment_events);
 fail('Expected a worker array or an assignment_events object.');
}
