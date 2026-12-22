import test from 'node:test';
import assert from 'node:assert/strict';
import {scenarios,decide,auditControlPair} from '../phase2.mjs';
import {evaluateGovernance,policyRevision} from '../phase2-decision-v3.mjs';
const fixture=id=>structuredClone(scenarios.find(s=>s.id===id));
const run=id=>evaluateGovernance(fixture(id));
const blocked=(r,code,route)=>{
 assert.equal(r.execution_authorization,'blocked');
 assert.ok(r.blockers.includes(code));
 assert.ok(r.resolution_pathways.some(p=>p.kind===route));
 assert.equal(r.executed,false);
 assert.deepEqual(r.external_actions,[]);
};
test('shared SLA ownership blocks execution; missing target is not invented',()=>{
 const r=run('S1'); blocked(r,'ACCOUNTABILITY_UNRESOLVED','clarify_accountability');
 assert.equal(r.resolution_pathways[0].target,null);
 assert.equal(r.legacy.decision,'escalate');
});
test('single accountable owner with distinct contact passes; contact is contingency not a mandatory escalation',()=>{
 const r=run('S2'); assert.equal(r.execution_authorization,'permitted_in_model');
 assert.equal(r.accountability.owner,'vp-operations');assert.equal(r.accountability.escalation_contact,'COO');
 assert.deepEqual(r.resolution_pathways,[]);
 const s=fixture('S2');s.escalate_to=' VP-OPERATIONS ';
 blocked(evaluateGovernance(s),'ACCOUNTABILITY_UNRESOLVED','clarify_accountability');
});
test('missing approval blocks execution and recommends human approval; denial is not a request to override',()=>{
 const r=run('H3');blocked(r,'APPROVAL_MISSING','request_human_approval');
 assert.equal(r.resolution_pathways[0].target,null);
 const s=fixture('H3');s.approval='denied';
 blocked(evaluateGovernance(s),'APPROVAL_DENIED','do_not_proceed');
 assert.equal(run('H4').execution_authorization,'permitted_in_model');
});
test('independent review conflict blocks even with identical capacity and scope',()=>{
 const [a,b]=auditControlPair(); assert.equal(evaluateGovernance(a).execution_authorization,'permitted_in_model');
 const r=evaluateGovernance(b);blocked(r,'INDEPENDENT_REVIEW_CONFLICT','separate_review_from_execution');
 assert.equal(r.scope_status,'present');assert.equal(r.capacity.status,'fits');
});
test('approval never substitutes for delegation; simultaneous failures surfaced',()=>{
 blocked(run('H2'),'MISSING_SCOPE','confirm_delegation');
 const s=fixture('H2');delete s.approval;
 const r=evaluateGovernance(s);assert.deepEqual(r.blockers,['MISSING_SCOPE','APPROVAL_MISSING']);
 blocked(run('R1'),'MISSING_SCOPE','confirm_delegation');
});
test('routing at 129 percent keeps scope but requires capacity review before new work',()=>{
 const s=fixture('R2');s.workers.find(w=>w.worker_id===s.actor).utilization_pct=129;
 const r=evaluateGovernance(s);assert.equal(r.execution_authorization,'permitted_in_model');
 assert.equal(r.capacity.status,'over_capacity_review');
 assert.equal(r.resolution_pathways[0].kind,'review_capacity_before_new_work');
});
test('whole transfer shortfall denies assignment even though scope exists',()=>{
 const r=run('D3');blocked(r,'TRANSFER_CAPACITY_NOT_MET','review_capacity');
 assert.equal(r.scope_status,'present');assert.equal(r.capacity.status,'shortfall');
 assert.equal(run('D2').execution_authorization,'permitted_in_model');
});
test('draft permission is not execution authority; every original label remains exactly reproducible',()=>{
 const r=run('H1');assert.equal(r.execution_authorization,'permitted_in_model');
 assert.equal(r.resolution_pathways[0].kind,'separate_execution_review');
 for(const s of scenarios){const result=evaluateGovernance(s);assert.deepEqual(result.legacy,decide(s));assert.equal(result.policy_revision,policyRevision);assert.equal(result.executed,false);}
});
