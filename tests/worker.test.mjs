import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {webcrypto} from 'node:crypto';
import {assessInput,assessAssignment,assessWorkforce} from '../cloudflare-worker/src/workforce.mjs';
globalThis.crypto ||= webcrypto;
const source=await readFile(new URL('../cloudflare-worker/src/index.js',import.meta.url),'utf8');
const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(source.replace("'./workforce.mjs'",JSON.stringify(new URL('../cloudflare-worker/src/workforce.mjs',import.meta.url).href))).toString('base64'));
const fixture=[
 {worker_id:'worker-ops-01',role:'Incident Triage & Escalation Lead',primary_responsibilities:['triage_p1_alerts','incident_routing','sla_monitoring'],utilization_pct:118,delegated_permissions:['READ_WORKFORCE_ADVISORY','READ_INCIDENT_QUEUE'],human_approval_required:false,reporting_to:'vp-operations'},
 {worker_id:'worker-hr-02',role:'People Ops & Onboarding Coordinator',primary_responsibilities:['onboarding_checklists','role_clarity_reviews','sla_monitoring'],utilization_pct:82,delegated_permissions:['READ_WORKFORCE_ADVISORY','DRAFT_ROLE_CHANGE'],human_approval_required:true,reporting_to:'head-of-people'},
 {worker_id:'worker-audit-03',role:'Compliance & Workforce Governance Analyst',primary_responsibilities:['audit_trail_checks','policy_drift_review'],utilization_pct:34,delegated_permissions:['READ_WORKFORCE_ADVISORY'],human_approval_required:false,reporting_to:'head-of-people'}
];
const scenario='Assess workforce capacity imbalances, overlapping responsibilities, governance gaps, and human-oversight boundaries for this 3-worker fixture:\n'+JSON.stringify(fixture);
const token='x'.repeat(40);let calls=0;
const env={ARIA_TASK_TOKEN:token,TASK_RATE_LIMITER:{limit:async()=>({success:true})},AUTH_RATE_LIMITER:{limit:async()=>({success:true})},AI_ENABLED:'true',AI:{run:async()=>{calls++;return {response:'Controlled mock output used solely to test legacy HR inference. '.repeat(3)}}}};
async function call(path,body,authenticated=true){
 const r=await worker.fetch(new Request('https://aria.invalid'+path,body?{method:'POST',headers:authenticated?{Authorization:'Bearer '+token}:{},body:JSON.stringify(body)}:{}),env);
 return {status:r.status,data:await r.json()};
}
const rpc=(text,parts=[])=>({jsonrpc:'2.0',id:'fixture',method:'message/send',params:{message:{kind:'message',role:'user',messageId:'fixture',parts:[{kind:'text',text},...parts]}}});
test('existing HEKT-NOVA fixture routes to workforce without inference and ignores extension',async()=>{
 const before=calls;let a=await call('/',rpc(scenario)),b=await call('/',rpc(scenario,[{kind:'data',metadata:{mimeType:'application/hekt-nova'},data:{header:'untrusted extension'}}]));
 const r=JSON.parse(a.data.result.artifacts[0].parts[0].text);assert.deepEqual(r,JSON.parse(b.data.result.artifacts[0].parts[0].text));assert.equal(calls,before);
 assert.equal(a.data.result.metadata.mode,'deterministic-workforce');assert.equal(a.data.result.metadata.remoteEnforcement,false);
 assert.equal(r.workers[0].excess_pp,18);assert.equal(r.workers[2].headroom_pp,66);assert.equal(r.workers[1].human_approval_required,true);assert.equal(r.shared_responsibilities[0].responsibility,'sla_monitoring');assert.equal(r.shared_responsibilities[0].cross_reporting_lines,true);assert.deepEqual(r.actions_taken,[]);
});
test('direct /aria and A2A produce identical structured advisory',async()=>{const a=await call('/aria',{case:scenario});assert.equal(a.status,200);assert.deepEqual(a.data,assessInput(scenario));});
test('discovery skill/version and route are coherent',async()=>{const card=await call('/.well-known/agent-card.json'),health=await call('/health');assert.equal(card.data.version,health.data.version);assert.ok(card.data.skills.some(s=>s.id==='agent-resources-intelligence'));assert.equal((await call('/aria')).status,200)});
test('both paths remain token protected',async()=>{assert.equal((await call('/',rpc(scenario),false)).status,401);assert.equal((await call('/aria',{case:scenario},false)).status,401)});
test('malformed structured cases fail without generative fallback',async()=>{const before=calls;let a=await call('/',rpc('ARIA: fictional worker fixture [bad]'));assert.equal(a.data.error.code,-32602);assert.equal(calls,before);});
test('duplicate IDs, missing metrics, negative or NaN values, nonboolean approvals rejected',()=>{for(const patch of [{worker_id:' WORKER-HR-02 '},{utilization_pct:-1},{utilization_pct:NaN},{utilization_pct:null},{human_approval_required:'false'},{role:undefined}])assert.throws(()=>assessWorkforce([{...fixture[0],...patch},fixture[1]]));});
test('zero utilisation is valid and unknown is rejected',()=>{assert.equal(assessWorkforce([{...fixture[0],utilization_pct:0}]).workers[0].headroom_pp,100);assert.throws(()=>assessWorkforce([{...fixture[0],utilization_pct:undefined}]));});
test('Agent Link revocation case never counts as completion',()=>{const x=assessAssignment(['acknowledged','grant_revoked','retrieval_denied']);assert.equal(x.assignment_state,'blocked_before_retrieval');assert.equal(x.permission_to_send,'denied');assert.equal(x.evidence_of_completion,'none');assert.equal(x.completed_assignments_verified,0)});
test('approval after revocation cannot restore authority; unverified send not completed',()=>{const x=assessAssignment(['acknowledged','grant_revoked','human_approved','send_reported']);assert.equal(x.permission_to_send,'denied');assert.equal(x.completed_assignments_verified,0);assert.ok(x.anomalies.length);const y=assessAssignment(['acknowledged','body_retrieved','summary_prepared','human_approved','send_reported']);assert.equal(y.evidence_of_completion,'unverified_send_claim');assert.equal(y.completed_assignments_verified,0);});
test('legacy HR workflow stays isolated',async()=>{const r=await call('/workflow',{case:'Fictional onboarding challenge'});assert.equal(r.status,200);assert.equal(r.data.stages.length,3);assert.equal((await call('/workflow',{case:'Real company'})).status,400)});

test('explicit empty permission set is valid and unlike read-only access',()=>{const r=assessWorkforce([{...fixture[0],delegated_permissions:[]}]);assert.equal(r.workers[0].permission_check,'no_permissions_claimed');});
test('denial invalidates later approval and send claims',()=>{const x=assessAssignment(['acknowledged','body_retrieved','summary_prepared','retrieval_denied','human_approved','send_reported']);assert.equal(x.assignment_state,'inconsistent_evidence');assert.equal(x.permission_to_send,'denied');assert.equal(x.evidence_of_completion,'none');});

test('all registry discovery mirrors match the canonical Worker card, including authentication', async()=>{
 const response=await worker.fetch(new Request('https://shreedha-a2a.hrtechifyed.workers.dev/.well-known/agent-card.json'),{});
 assert.equal(response.status,200);
 const expected=await response.json();
 assert.equal(expected.securitySchemes.bearerAuth.scheme,'bearer');
 assert.deepEqual(expected.security,[{bearerAuth:[]}]);
 for(const path of ['../.well-known/agent-card.json','../.well-known/shreedha-agent.json','../agent-card.json']){
  assert.deepEqual(JSON.parse(await readFile(new URL(path,import.meta.url),'utf8')),expected,path+' differs from canonical Worker discovery');
 }
});
