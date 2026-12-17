import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';

const code = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const {default:worker} = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
const mockedAI = {AI_ENABLED:'true',AI:{run:async()=>({choices:[{message:{content:'Controlled mock output used solely to test the role-stage response parsing and routing.'},finish_reason:'stop'}]})}};
const example = 'Fictional agent workforce with increasing retries and weak context.';
async function call(path, body, env=mockedAI) {
  const res = await worker.fetch(new Request('https://example.test'+path, body ? {method:'POST',body:JSON.stringify(body)} : {}),env);
  return {status:res.status, data:await res.json()};
}
test('health and public card identify the current ARIA release',async()=>{
  const health=await call('/health'), card=await call('/.well-known/agent-card.json');
  assert.equal(health.status,200);assert.equal(health.data.version,card.data.version);assert.equal(card.data.name,'ARIA');
  assert.ok(card.data.skills.some(s=>s.id==='agent-resources-intelligence'));
  assert.ok(card.data.skills.some(s=>s.id==='synthetic-hr-consulting'));
});
test('ARIA direct workflow accepts mocked AI response',async()=>{
  const r=await call('/aria',{case:example});assert.equal(r.status,200);assert.equal(r.data.stages.length,3);assert.ok(r.data.stages.every(s=>s.mode==='workers-ai'));
});
test('ARIA labels deterministic fallback',async()=>{
  const r=await call('/aria',{case:example},{});assert.equal(r.status,200);assert.ok(r.data.stages.every(s=>s.mode==='deterministic'));
});
test('ARIA A2A routes by text prefix',async()=>{
  const r=await call('/',{jsonrpc:'2.0',id:'test',method:'message/send',params:{message:{parts:[{kind:'text',text:'ARIA: '+example}]}}});
  assert.equal(r.status,200);assert.equal(r.data.result.status.state,'completed');assert.equal(r.data.result.metadata.mode,'workers-ai');assert.equal(r.data.result.metadata.remoteEnforcement,false);
});
test('reject non-fictional scenarios',async()=>assert.equal((await call('/aria',{case:'Real company'})).status,400));
test('registry proxy rejects arbitrary URLs',async()=>assert.equal((await call('/registry?package=invalid%2Furl')).status,400));
test('legacy HR workflow is retained',async()=>{
 const r=await call('/workflow',{case:'Fictional onboarding challenge'});assert.equal(r.status,200);assert.ok(r.data.stages.every(s=>s.mode==='workers-ai'));
});
