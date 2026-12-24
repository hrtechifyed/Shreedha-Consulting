import test from 'node:test';
import assert from 'node:assert/strict';
import {assessInput,assessWorkforce} from '../cloudflare-worker/src/workforce.mjs';
const make=(i,overrides={})=>({worker_id:'agent-'+i,role:'Support',primary_responsibilities:['password reset'],utilization_pct:75,delegated_permissions:['READ_QUEUE'],human_approval_required:false,reporting_to:'service lead',...overrides});
test('ordinary password-reset duty is not mistaken for a secret',()=>{
 const result=assessInput('Synthetic fixture '+JSON.stringify([make(1)]));
 assert.equal(result.workers.length,1);
 assert.equal(result.findings.length,0);
});
test('thirty fully specified agents fit the form transport limit',()=>{
 const rows=Array.from({length:30},(_,i)=>make(i,{role:'Service coordinator with review duties',primary_responsibilities:['password reset','queue review','request routing']}));
 assert.ok(('Synthetic fixture '+JSON.stringify(rows)).length>6000);
 assert.equal(assessInput('Synthetic fixture '+JSON.stringify(rows)).workers.length,30);
});
test('capacity issues remain distinct from routine read-only permissions',()=>{
 assert.equal(assessWorkforce([make(1)]).findings.length,0);
 assert.ok(assessWorkforce([make(1,{utilization_pct:115})]).findings.some(f=>f.priority==='high'));
});
test('actual credential-like key value is blocked',()=>{
 assert.throws(()=>assessInput('Synthetic fixture '+JSON.stringify([make(1,{role:'api_key: abcdefghijk'})])),/credentials/);
});
test('non-read action is still flagged for review',()=>{
 assert.ok(assessWorkforce([make(1,{delegated_permissions:['SEND']})]).findings.length>0);
});
