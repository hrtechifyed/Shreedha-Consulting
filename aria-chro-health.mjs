// Local, advisory workforce health check. No runtime control or evidence verification.
export const DIMENSIONS = Object.freeze([
  {id:'people',label:'People and well-being'},
  {id:'rights',label:'Privacy, fairness and voice'},
  {id:'governance',label:'Human accountability and safety'},
  {id:'value',label:'Sustainable workload and value'},
].map(Object.freeze));

export const QUESTIONS = Object.freeze([
  {id:'people_impact',dimension:'people',label:'Are risks to people assessed before agents take on new work?',help:'Consider physical and mental safety, service recipients and affected workers. Look for a documented review and mitigation.',critical:true,action:'Pause the affected rollout. Have a competent human review foreseeable harms, affected groups and mitigations.'},
  {id:'human_decisions',dimension:'people',label:'Do consequential people decisions stay with a responsible human?',help:'For example, hiring, promotion, discipline, pay, termination or access to essential services. Agent output must not decide the outcome on its own.',critical:true,action:'Do not rely on agent recommendations alone for consequential decisions. Establish a qualified decision-maker and meaningful review.'},
  {id:'change_support',dimension:'people',label:'Are affected employees supported through changes in how work is done?',help:'Consult affected workers and their representatives where applicable, communicate role changes, provide training and allow time to raise concerns before scaling.',critical:false,action:'Agree a transition plan with affected people and their representatives where applicable, including skills support and role clarity.'},
  {id:'speak_up',dimension:'rights',label:'Can people safely question or challenge an agent’s output?',help:'Provide a confidential route, protect against retaliation, and ensure a person handles complaints or appeals.',critical:true,action:'Provide a safe reporting and appeal route with explicit protection against retaliation; communicate it before expansion.'},
  {id:'privacy',dimension:'rights',label:'Is access to sensitive information limited, justified and reviewed?',help:'Use only necessary data, with authorized access, retention limits and no uncontrolled personal data sharing.',critical:true,action:'Restrict access and obtain privacy/security review of the data flows. Do not input sensitive records in this assessment.'},
  {id:'fairness',dimension:'rights',label:'Are outputs affecting people checked for unequal impact and errors?',help:'Use relevant, representative evidence and human challenge; do not infer fairness just from accuracy or model output.',critical:true,action:'Evaluate harms and unequal impact with qualified reviewers and affected people; hold affected uses until reviewed.'},
  {id:'accountable_owner',dimension:'governance',label:'Does each agent workflow have an accountable human owner?',help:'Define who owns outcomes, reviews exceptions, and is responsible for remediation.',critical:true,action:'Assign a named role accountable for each workflow and clarify who can approve or stop it.'},
  {id:'escalation_stop',dimension:'governance',label:'Can a responsible person safely stop, escalate or override an agent?',help:'Check tested stop controls, escalation routes, human authority and safe fallback; a policy statement alone is not a control test.',critical:true,action:'Review and test the pause/stop, fallback and escalation process in an authorized sandbox before expansion.'},
  {id:'decision_rights',dimension:'governance',label:'Are agent permissions bounded and reviewed when roles change?',help:'Separate advisory output from permission to act. Review least privilege, approval expiry and revoked access.',critical:true,action:'Review delegated authority at the point of action and remove stale or unnecessary permissions.'},
  {id:'capacity',dimension:'value',label:'Do workload plans protect human and agent capacity and avoid hidden rework?',help:'Account for demand, peak loads, human review effort, recovery capacity and duplicate work; do not assume recovered time is a saving.',critical:false,action:'Compare work demand with actual review and delivery capacity; address overload and rework with the affected team.'},
  {id:'outcomes',dimension:'value',label:'Are accepted work outcomes and failures tracked, not just activity?',help:'Separate completed and accepted outcomes from attempts, retries, blocked tasks and unverified claims.',critical:false,action:'Define acceptance criteria and track accepted work, failures, exceptions and evidence gaps separately.'},
  {id:'costs',dimension:'value',label:'Are total costs measured against realized, accepted business value?',help:'Include compute, human supervision, correction, enablement, and change costs. Do not extrapolate speculative savings.',critical:false,action:'Establish a cost and value baseline, including supervision and rework; review actual outcomes before claiming savings.'},
].map(Object.freeze));

// Fictional illustration only, deliberately includes gaps and uncertain evidence.
export const SAMPLE_ANSWERS = Object.freeze({
  people_impact:'yes',human_decisions:'yes',change_support:'unknown',
  speak_up:'no',privacy:'yes',fairness:'unknown',
  accountable_owner:'yes',escalation_stop:'yes',decision_rights:'unknown',
  capacity:'no',outcomes:'yes',costs:'unknown',
});

const allowed = new Set(['yes','no','unknown']);
// Do not echo arbitrary data or invoke property getters. Unsupported/missing values
// remain unknown. Explicit yes/no are supplied claims, not independent checks.
function answerFor(answers,id){
  try{
    if(!answers || typeof answers!=='object' || Array.isArray(answers))return 'unknown';
    const descriptor=Object.getOwnPropertyDescriptor(answers,id);
    return descriptor && Object.prototype.hasOwnProperty.call(descriptor,'value') && allowed.has(descriptor.value)
      ? descriptor.value : 'unknown';
  }catch{return 'unknown'}
}

const STATES = Object.freeze({
  pause:{label:'Pause affected expansion',summary:'A critical safeguard was reported absent. Ask an accountable human to address the gap before expanding affected use. Other positive answers cannot offset it.'},
  verify:{label:'Verify critical safeguards first',summary:'No critical gap was explicitly reported, but one or more critical safeguards remain unknown. Seek evidence before relying on or expanding affected use.'},
  review:{label:'Review improvement priorities',summary:'All critical safeguards were reported present; remaining gaps or unknowns still need attention. These are supplied claims, not verified controls.'},
  attested:{label:'All safeguards reported present',summary:'All questions were answered yes. This is a self-attested snapshot, not independent verification, certification, authority to act, or assurance of safety.'},
});

export function evaluateHealth(answers={}){
  const counts={yes:0,no:0,unknown:0};
  const dimensions=DIMENSIONS.map(d=>({...d,answered:0,yes:0,no:0,unknown:0}));
  const findings=[];
  for(const q of QUESTIONS){
    const a=answerFor(answers,q.id);
    const dim=dimensions.find(d=>d.id===q.dimension);
    counts[a]++;dim[a]++;if(a!=='unknown')dim.answered++;
    if(a==='yes')continue;
    const severity=q.critical?(a==='no'?'critical':'critical_unknown'):(a==='no'?'gap':'unknown');
    findings.push({
      id:q.id,dimension:q.dimension,severity,title:q.label,
      action:a==='unknown'? 'Evidence not supplied. '+q.action:q.action,
    });
  }
  const rank={critical:0,critical_unknown:1,gap:2,unknown:3};
  findings.sort((a,b)=>rank[a.severity]-rank[b.severity]);
  const status=findings.some(f=>f.severity==='critical')?'pause':
    findings.some(f=>f.severity==='critical_unknown')?'verify':
    findings.length?'review':'attested';
  return {
    status,...STATES[status],dimensions,findings,counts,
    evidence:'owner_attested',
    limitations:'Answers are user-supplied or fictional. No independent evidence was checked; no HR decisions, live authorization, employee monitoring or agent actions are performed.',
    actionsTaken:0,
  };
}
