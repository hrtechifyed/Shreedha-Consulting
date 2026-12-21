// A single opt-in, fixed synthetic call. No arbitrary URLs, secrets or retries.
import {generateKeyPairSync,sign,createHash,randomUUID} from 'node:crypto';
import {checkReceipt} from '../receipt-check.mjs';
import assert from 'node:assert/strict';
const {GITHUB_RUN_ID:run,GITHUB_SHA:revision,GITHUB_RUN_ATTEMPT:attempt}=process.env;
assert.equal(process.env.GITHUB_REPOSITORY,'hrtechifyed/Shreedha-Consulting');
assert.ok(/^\d+$/.test(run) && /^\d+$/.test(attempt) && /^[a-f0-9]{40}$/.test(revision));
const {privateKey,publicKey}=generateKeyPairSync('ed25519');
const key=publicKey.export({type:'spki',format:'der'}).toString('base64');
const id=randomUUID();
const sha=b=>'sha256:'+createHash('sha256').update(b).digest('hex');
const origin='https://shreedha-a2a.hrtechifyed.workers.dev';
const endpoint=origin+'/public/try';
const request='{"choices":[1,0,0]}';
console.log('ARIA_PUBLIC_KEY',key);
console.log('ARIA_EXPECTED_ID',id);
const status=await fetch(origin+'/public/status',{redirect:'error',signal:AbortSignal.timeout(12000)});
assert.ok(status.ok);
const state=await status.json();
assert.equal(state.ready,true);
assert.equal(state.build,'0.7.0-workforce-intelligence');
const started=new Date().toISOString();
const response=await fetch(endpoint,{method:'POST',redirect:'error',signal:AbortSignal.timeout(55000),
 headers:{'Content-Type':'application/json'},body:request});
console.log('ARIA_HTTP_STATUS',response.status);
assert.equal(response.status,200);
const raw=Buffer.from(await response.arrayBuffer());
const created_at=new Date().toISOString();
assert.ok(raw.length<=16000);
const result=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
assert.ok(result.generated===true && result.mode==='live-ai' && result.build===state.build &&
 typeof result.report==='string' && result.report.trim().length>=95 &&
 result.scenario==='A fictional company uses AI agents for fictional onboarding checklists. The user wants to explore possibly duplicated tasks. Human oversight: a named person reviews important work.');
const meta={created_at,id,output_hash:sha(raw),provenance_class:'OBSERVED VIA GATEWAY',
 receipt_schema_version:'0.4',tool:{name:'aria.public.try',scope:'synthetic-public',version:state.build}};
const receipt={...meta,canonical_bytes:raw.toString('base64'),metadata_hash:sha(JSON.stringify(meta)),verification_status:'verified'};
assert.equal((await checkReceipt(JSON.stringify(receipt))).structural_verdict,'pass');
const statement={profile:'aria-http-witness-v1',run,attempt,revision,started,endpoint,method:'POST',request,status:response.status,receipt};
const bytes=Buffer.from(JSON.stringify(statement));
const signature=sign(null,bytes,privateKey).toString('base64');
console.log('ARIA_STATEMENT_DIGEST',sha(bytes));
// Only a fixed public synthetic response is included. No headers or runner environment.
console.log('ARIA_SIGNED',JSON.stringify({statement:bytes.toString('base64'),signature}));
