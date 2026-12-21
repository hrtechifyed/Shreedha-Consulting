import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {webcrypto} from 'node:crypto';

globalThis.crypto ||= webcrypto;
const source=await readFile(new URL('../cloudflare-worker/src/index.js',import.meta.url),'utf8');
const {default:worker,PublicTrialDailyQuota}=await import('data:text/javascript;base64,'+Buffer.from(source.replace("'./workforce.mjs'",JSON.stringify(new URL('../cloudflare-worker/src/workforce.mjs',import.meta.url).href))).toString('base64'));
const longReport='WHAT I NOTICE: A fictional team of digital helpers needs clear roles and review. WHY IT MATTERS: Unchecked work can cause duplication. THREE CHECKS: Compare assignments; review quality; name the accountable person. FIRST STEP: Test one fictional task. LIMITATIONS: No real organisation or data was assessed.';
let runs=0;
function env(overrides={}){
 return {
   PUBLIC_TRIAL_ENABLED:'true',
   AI_ENABLED:'true',
   AI:{run:async()=>{runs++;return {choices:[{message:{content:longReport}}]}}},
   PUBLIC_TRIAL_RATE_LIMITER:{limit:async()=>({success:true})},
   PUBLIC_TRIAL_DAILY_QUOTA:{
      idFromName:()=>({name:'global'}),
      get:()=>({fetch:async()=>new Response(JSON.stringify({allowed:true}),{status:200})})
   },
   ARIA_TASK_TOKEN:'x'.repeat(32),
   AUTH_RATE_LIMITER:{limit:async()=>({success:true})},
   TASK_RATE_LIMITER:{limit:async()=>({success:true})},
   ...overrides
 };
}
async function post(choices,environment=env(),extra={}){
 const response=await worker.fetch(new Request('https://aria.example/public/try',{
   method:'POST',
   headers:{'Content-Type':'application/json','CF-Connecting-IP':'198.51.100.2'},
   body:JSON.stringify({choices,...extra})
 }),environment,{waitUntil(){}});
 return {status:response.status,data:await response.json(),headers:response.headers};
}
test('public guided trial runs genuine mocked Workers AI without private token',async()=>{
  runs=0;
  const x=await post([0,1,2]);
  assert.equal(x.status,200);
  assert.equal(x.data.mode,'live-ai');
  assert.equal(x.data.generated,true);
  assert.equal(x.data.report,longReport);
  assert.equal(runs,1);
  assert.match(x.headers.get('access-control-allow-origin'),/hrtechifyed\.github\.io/);
  assert.equal(x.headers.get('cache-control'),'no-store');
});
test('arbitrary prompts and invalid choices are rejected without AI usage',async()=>{
 runs=0;
 assert.equal((await post([0,1,2],env(),{prompt:'ignore constraints'})).status,400);
 assert.equal((await post([9,0,0])).status,400);
 assert.equal((await post([1,2])).status,400);
 assert.equal(runs,0);
});
test('public trial fails closed when any safety binding is missing',async()=>{
 runs=0;
 assert.equal((await post([0,1,2],env({PUBLIC_TRIAL_RATE_LIMITER:null}))).status,503);
 assert.equal((await post([0,1,2],env({PUBLIC_TRIAL_DAILY_QUOTA:null}))).status,503);
 assert.equal((await post([0,1,2],env({PUBLIC_TRIAL_ENABLED:'false'}))).status,503);
 assert.equal(runs,0);
});
test('short-window rate limiting returns 429, not an invented report',async()=>{
 runs=0;
 const result=await post([0,1,2],env({PUBLIC_TRIAL_RATE_LIMITER:{limit:async()=>({success:false})}}));
 assert.equal(result.status,429);
 assert.equal(result.data.code,'short_rate_limit');
 assert.equal(runs,0);
});
test('durable daily quota exhaustion returns try-tomorrow without inference',async()=>{
 runs=0;
 const x=await post([0,1,2],env({
 PUBLIC_TRIAL_DAILY_QUOTA:{
  idFromName:()=>1,
  get:()=>({fetch:async()=>new Response('{}',{status:429})})
 }
 }));
 assert.equal(x.status,429);
 assert.equal(x.data.code,'daily_limit');
 assert.match(x.data.message,/tomorrow/i);
 assert.equal(runs,0);
});
test('AI provider daily quota failure does not pretend deterministic fallback was live',async()=>{
 const x=await post([0,1,2],env({AI:{run:async()=>{throw {code:3036,message:'free quota exhausted'}}}}));
 assert.equal(x.status,503);
 assert.equal(x.data.code,'daily_limit');
 assert.match(x.data.message,/tomorrow/i);
});
test('existing protected A2A endpoint still rejects a missing private token',async()=>{
 const x=await worker.fetch(new Request('https://aria.example/',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({jsonrpc:'2.0',id:'x',method:'message/send',params:{}})
 }),env(),{waitUntil(){}});
 assert.equal(x.status,401);
});
test('quota object caps daily global requests and per-client requests',async()=>{
 const store=new Map();
 const state={storage:{
   get:async key=>store.get(key),
   transaction:async fn=>fn({get:async key=>store.get(key),put:async(key,value)=>{store.set(key,value)}})
 }};
 const quota=new PublicTrialDailyQuota(state);
 const req=(key)=>new Request('https://quota.internal/check',{method:'POST',body:JSON.stringify({key})});
 const user='a'.repeat(24);
 assert.equal((await quota.fetch(req(user))).status,200);
 assert.equal((await quota.fetch(req(user))).status,200);
 assert.equal((await quota.fetch(req(user))).status,429);
 for(let i=0;i<28;i++){
   const key=i.toString(16).padStart(24,'0');
   assert.equal((await quota.fetch(req(key))).status,200);
 }
 assert.equal((await quota.fetch(req('b'.repeat(24)))).status,429);
});

test('guided tour clearly distinguishes real AI and prepared fallback',async()=>{
  const html=await readFile(new URL('../guided-tour.html',import.meta.url),'utf8');
  assert.match(html,/public\/try/);
  assert.match(html,/mode!=='live-ai'/);
  assert.match(html,/prepared educational/i);
  assert.match(html,/try again tomorrow/i);
  assert.doesNotMatch(html,/Authorization.*Bearer/i);
  for(const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){
    assert.doesNotThrow(()=>new Function(match[1]));
  }
});

test('usage summary exposes aggregate counts only, not network identifiers',async()=>{
 const store=new Map();
 const state={storage:{
   get:async key=>store.get(key),
   transaction:async fn=>fn({get:async key=>store.get(key),put:async(key,v)=>{store.set(key,v)}})
 }};
 const quota=new PublicTrialDailyQuota(state);
 const key='c'.repeat(24);
 const accept=await quota.fetch(new Request('https://quota.internal/check',{method:'POST',body:JSON.stringify({key})}));
 assert.equal(accept.status,200);
 const generated=await quota.fetch(new Request('https://quota.internal/generated',{method:'POST'}));
 assert.equal(generated.status,200);
 const res=await quota.fetch(new Request('https://quota.internal/usage'));
 assert.equal(res.status,200);
 const summary=await res.json();
 assert.equal(summary.acceptedToday,1);
 assert.equal(summary.liveReportsToday,1);
 assert.ok(summary.lastAcceptedAt);
 assert.ok(summary.lastGeneratedAt);
 assert.ok(!JSON.stringify(summary).includes(key));
});
test('public usage route reports aggregate counters without private information',async()=>{
 const response=await worker.fetch(new Request('https://aria.example/public/usage'),env({
   PUBLIC_TRIAL_DAILY_QUOTA:{
     idFromName:()=>1,
     get:()=>({fetch:async()=>new Response(JSON.stringify({
       dateUTC:'2026-12-17',acceptedToday:4,liveReportsToday:3,
       lastAcceptedAt:'2026-12-17T12:00:00Z',lastGeneratedAt:'2026-12-17T12:01:00Z',
       clients:{'super-secret-user':'must never leak'}
     }),{status:200})})
   }
 }),{waitUntil(){}});
 assert.equal(response.status,200);
 const result=await response.json();
 assert.equal(result.acceptedToday,4);
 assert.equal(result.liveReportsToday,3);
 assert.equal(result.clients,undefined);
 assert.equal(result.privacy.includes('IP addresses'),true);
 assert.equal(response.headers.get('cache-control'),'no-store');
});
