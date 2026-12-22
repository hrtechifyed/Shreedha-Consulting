import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {evaluateOwnership} from '../phase2-ownership-v4.mjs';
import {controlledCases,createPack,scorePack,canonical,digest,policyDigest} from '../phase2-ownership-review.mjs';
const cases=controlledCases(), run=i=>evaluateOwnership(cases[i]);
test('both 2x2 matrices independently vary owner count and contact only',()=>{
 for(const offset of [0,4]){
  let normalized=cases.slice(offset,offset+4).map(({id,action_accountable,escalation_contact,...rest})=>rest);
  assert.ok(normalized.every(x=>canonical(x)===canonical(normalized[0])));
  assert.equal(new Set(cases.slice(offset,offset+4).map(c=>c.action_accountable.length+':'+Boolean(c.escalation_contact))).size,4);
 }
 assert.deepEqual(cases.slice(0,8).map(c=>evaluateOwnership(c).execution_authorization),['permitted_in_model','blocked','blocked','blocked','permitted_in_model','permitted_in_model','blocked','blocked']);
 assert.deepEqual(run(1).blockers,['CONTACT_REQUIRED']);assert.deepEqual(run(2).blockers,['ACTION_ACCOUNTABILITY_UNRESOLVED']);
});
test('joint business/HR decision and exclusive HR process ownership are not ambiguous execution',()=>{
 assert.equal(run(8).execution_authorization,'permitted_in_model');
 assert.deepEqual(run(9).blockers,['TALENT_COOWNERS_MISSING']);
 assert.deepEqual(run(10).blockers,['HR_PROCESS_OWNER_MISSING']);
 assert.deepEqual(run(11).blockers,['ACTION_ACCOUNTABILITY_UNRESOLVED']);
 assert.deepEqual(run(12).blockers,['ACTOR_NOT_DESIGNATED']);
 assert.equal(run(19).execution_authorization,'permitted_in_model');
});
test('escalation contact must differ from action owner; approval cannot replace scope',()=>{
 assert.deepEqual(run(13).blockers,['CONTACT_NOT_DISTINCT']);
 assert.deepEqual(run(14).blockers,['APPROVAL_MISSING']);
 assert.deepEqual(run(15).blockers,['SCOPE_MISSING']);
 assert.deepEqual(run(16).blockers,['REVIEW_CONFLICT']);
 assert.deepEqual(run(17).blockers,['CAPACITY_SHORTFALL']);
 assert.deepEqual(run(18).blockers,['APPROVAL_DENIED']);
});
test('multiple blockers remain visible; invalid or conflicting identity claims fail validation',()=>{
 const c=structuredClone(cases[8]);c.scope_granted=false;c.process_owner=null;c.approval_status='missing';
 assert.deepEqual(evaluateOwnership(c).blockers,['HR_PROCESS_OWNER_MISSING','SCOPE_MISSING','APPROVAL_MISSING']);
 assert.throws(()=>evaluateOwnership({...c,capacity_fits:null}));
 assert.throws(()=>evaluateOwnership({...c,decision_coowners:[c.decision_coowners[0],c.decision_coowners[0]]}));
 assert.throws(()=>evaluateOwnership({...c,process_owner:{id:c.decision_coowners[0].id,role:'hr'}}));
 assert.ok(cases.every(x=>evaluateOwnership(x).executed===false&&evaluateOwnership(x).external_actions.length===0));
});
test('fresh pack has no answer labels or salt; verifies identity and scores two dimensions separately',()=>{
 const {pack,secret}=createPack(),other=createPack();
 assert.equal(pack.cases.length,20);assert.equal(new Set(pack.cases.map(c=>c.id)).size,20);
 assert.notEqual(pack.submission_id,other.pack.submission_id);assert.notEqual(pack.case_digest,other.pack.case_digest);
 assert.equal(pack.case_digest,digest(canonical(pack.cases)));assert.equal(pack.answer_commitment,digest(canonical(secret)));
 assert.ok(!JSON.stringify(pack).includes(secret.salt));assert.ok(pack.cases.every(c=>!Object.hasOwn(c,'execution_authorization')&&!Object.hasOwn(c,'resolution_pathways')));
 const reply={submission_id:pack.submission_id,case_digest:pack.case_digest,results:secret.answers.map(a=>({...a,reason:'synthetic self-test only'}))};
 assert.equal(scorePack(pack,secret,reply).joint_agreement,20);
 const bad=structuredClone(reply);bad.results[0].execution_authorization=bad.results[0].execution_authorization==='blocked'?'permitted_in_model':'blocked';
 assert.equal(scorePack(pack,secret,bad).authorization_agreement,19);assert.equal(scorePack(pack,secret,bad).resolution_agreement,20);
 assert.throws(()=>scorePack(pack,{...secret,salt:'wrong'},reply));
 assert.throws(()=>scorePack({...pack,cases:pack.cases.slice(1)},secret,reply));
 assert.throws(()=>scorePack(pack,secret,{...reply,results:reply.results.slice(1)}));
});

test('published fresh package is bound to the pinned case, policy and answer commitment',()=>{
 const pack=JSON.parse(readFileSync(new URL('../review/phase2-ownership-v4-20261222.json',import.meta.url),'utf8'));
 assert.equal(pack.submission_id,'7dd7ff32cb8a1f2075a72217471616dc');
 assert.equal(pack.cases.length,20);
 assert.equal(pack.case_digest,'sha256:a4f95a351f5a3a6a4e7ab36db46c0ed8a3504b4371964de8da8e1763de53e838');
 assert.equal(digest(canonical(pack.cases)),pack.case_digest);
 assert.equal(pack.policy_digest,policyDigest);
 assert.equal(pack.answer_commitment,'sha256:275e711062e3eaebd7e7608c80166959144eca59a5ba6902f14eeee5b0b2994f');
 assert.ok(!Object.hasOwn(pack,'salt')&&!Object.hasOwn(pack,'answers'));
});
