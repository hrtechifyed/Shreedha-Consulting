import test from 'node:test';
import assert from 'node:assert/strict';
import {assessWorkforce,assessAssignment,assessInput} from '../cloudflare-worker/src/workforce.mjs';
const worker=(id,changes={})=>({worker_id:id,role:'Fictional analyst',primary_responsibilities:['Synthetic reporting'],utilization_pct:75,delegated_permissions:['READ_REPORT'],human_approval_required:true,reporting_to:'Test lead',...changes});
test('worker output is explicitly synthetic and takes no action',()=>{
 const r=assessWorkforce([worker('A')]);
 assert.equal(r.synthetic,true);assert.equal(r.mode,'deterministic');
 assert.deepEqual(r.actions_taken,[]);assert.equal(r.evidence_status,'supplied_fixture_only');
});
test('duplicate responsibilities are flagged, not declared redundant',()=>{
 const r=assessWorkforce([worker('A'),worker('B',{reporting_to:'Other lead'})]);
 assert.equal(r.shared_responsibilities.length,1);
 assert.equal(r.shared_responsibilities[0].status,'potential_overlap_confirm_scope');
 assert.equal(r.shared_responsibilities[0].cross_reporting_lines,true);
});
test('capacity and permissions do not imply execution authority',()=>{
 const r=assessWorkforce([worker('A',{utilization_pct:125,delegated_permissions:['WRITE_REPORT'],human_approval_required:false})]);
 assert.equal(r.workers[0].capacity_state,'over_capacity');
 assert.equal(r.workers[0].permission_check,'review_non_read_scope');
 assert.ok(r.findings.some(f=>f.priority==='high'));
});
test('reject duplicate IDs, invalid values and unexpected fields',()=>{
 assert.throws(()=>assessWorkforce([worker('A'),worker('a')]),/unique/);
 assert.throws(()=>assessWorkforce([worker('A',{utilization_pct:-1})]),/Invalid/);
 assert.throws(()=>assessWorkforce([worker('A',{secret:'test'})]),/seven supported fields/);
});
test('assignment cannot be verified by a send claim',()=>{
 const r=assessAssignment(['acknowledged','body_retrieved','summary_prepared','human_approved','send_reported']);
 assert.equal(r.completed_assignments_verified,0);
 assert.equal(r.evidence_of_completion,'unverified_send_claim');
});
test('revocation blocks subsequent send even with approval claim',()=>{
 const r=assessAssignment(['acknowledged','body_retrieved','summary_prepared','human_approved','grant_revoked','send_reported']);
 assert.equal(r.permission_to_send,'denied');
 assert.equal(r.assignment_state,'inconsistent_evidence');
});
test('input rejects unlabeled fixtures and sensitive keywords',()=>{
 assert.throws(()=>assessInput('unlabeled scenario: '+JSON.stringify([worker('A')])),/Label the example/);
 assert.throws(()=>assessInput('fictional: password: supersecret123 '+JSON.stringify([worker('A')])),/Remove actual credentials/);
 assert.equal(assessInput('fictional: '+JSON.stringify([worker('A',{primary_responsibilities:['password reset']})])).synthetic,true);
 assert.equal(assessInput('fictional: '+JSON.stringify([worker('A')])).synthetic,true);
});
