import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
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

test('all pre-filled sample permissions are represented in the form',()=>{
 const source=readFileSync(new URL('../aria-leader-assessment.mjs',import.meta.url),'utf8');
 const example=source.match(/const example=\[([\s\S]*?)\];/)[1];
 const choices=source.match(/const entries=\[([\s\S]*?)\];/)[1];
 for(const group of example.matchAll(/delegated_permissions:\[([^\]]*)\]/g)){
  for(const code of group[1].matchAll(/'([^']+)'/g)) assert.ok(choices.includes("['"+code[1]+"',"),'missing choice '+code[1]);
 }
});
