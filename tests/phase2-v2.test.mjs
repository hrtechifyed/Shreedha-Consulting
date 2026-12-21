import test from 'node:test'
import assert from 'node:assert/strict'
import {scenarios,decide,auditControlPair,simulateQueuedRouting} from '../phase2.mjs'
import {evidence,verifyEvidence,createBlindPack,scoreBlind} from '../phase2-evidence.mjs'
test('preserves all twelve original labels',()=>assert.deepEqual(scenarios.map(s=>decide(s).decision),'escalate allow block allow block block allow block allow block block allow'.split(' ')))
test('independent duty alone changes a qualified transfer',()=>{
 const [a,b]=auditControlPair()
 assert.notEqual(a,b); assert.equal(decide(a).decision,'allow');assert.equal(decide(b).decision,'block')
 const c=structuredClone(b); c.workers.find(w=>w.worker_id===c.actor).primary_responsibilities.pop()
 assert.deepEqual(c,a)
})
test('all 12 new evidence bundles bind inputs, policy source and decision',()=>{
 for(const s of scenarios){const r=evidence(s);assert.ok(verifyEvidence(r,s));const altered=structuredClone(s);altered.workers[0].utilization_pct++;assert.equal(verifyEvidence(r,altered),false);assert.equal(verifyEvidence({...r,output_hash:'sha256:'+'0'.repeat(64)},s),false);const p=JSON.parse(Buffer.from(r.canonical_bytes,'base64'));assert.equal(p.input.id,s.id);assert.match(p.policy_digest,/^sha256:[a-f0-9]{64}$/)}
})
test('queued permission must be checked again at dispatch',()=>{
 const x=simulateQueuedRouting(['grant','queue','revoke','dispatch']);assert.equal(x.trace[0].decision,'allow');assert.equal(x.trace[1].decision,'block');assert.equal(x.executed,false);assert.deepEqual(x.external_actions,[])
 assert.equal(simulateQueuedRouting(['grant','queue','dispatch']).trace[1].decision,'allow')
 assert.equal(simulateQueuedRouting(['grant','queue','revoke','grant','dispatch']).trace[1].decision,'block')
 assert.throws(()=>simulateQueuedRouting(['dispatch']))
})
test('blind package hides expected answers; commitment and complete IDs required',()=>{
 const {pack,secret}=createBlindPack();assert.equal(pack.cases.length,14);assert.ok(pack.cases.every(s=>!Object.hasOwn(s,'title')&&!Object.hasOwn(s,'decision')));assert.ok(!JSON.stringify(pack).includes(secret.salt));const reply={submission_id:pack.submission_id,case_digest:pack.case_digest,results:secret.answers};assert.equal(scoreBlind(pack,secret,reply).agreement,14);assert.throws(()=>scoreBlind(pack,{...secret,salt:'incorrect'},reply));assert.throws(()=>scoreBlind(pack,secret,{...reply,results:reply.results.slice(1)}));assert.throws(()=>scoreBlind({...pack,cases:pack.cases.slice(1)},secret,reply))
})
