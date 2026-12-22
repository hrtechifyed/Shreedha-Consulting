import test, {before, after} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createInterface} from 'node:readline';
import {runHello, makeGreeting, assessResponse} from '../outreach/hello.mjs';

const sdk = process.env.ARIA_REFERENCE_SDK === '1';
const target={id:'local-reference',consentId:'synthetic-local',status:'approved',operator:'Local fixture',founder:'Local fixture',consentUrl:'https://example.org/consent',founderApprovalUrl:'https://example.org/founder',endpoint:'https://reference.example.org/',protocol:'A2A-0.3.0-JSONRPC',maxAttempts:1,zeroCost:true,noAuth:true,noExternalActions:true,publishRedacted:true,validFrom:'2026-12-21T00:00:00Z',validUntil:'2026-12-23T00:00:00Z'};
const now=Date.parse('2026-12-22T00:00:00Z');
const pack={schema:'aria.outreach.allowlist.v1',targets:[target]};
let child, url;
before(async()=>{
 child=spawn('python3',['-u','outreach/reference/agent.py',...(sdk?['--sdk']:[])],{stdio:['ignore','pipe','inherit']});
 const lines=createInterface({input:child.stdout});
 const port=await Promise.race([once(lines,'line').then(([s])=>Number(s)),once(child,'exit').then(()=>{throw Error('Reference process exited')}),new Promise((_,reject)=>{const timer=setTimeout(()=>reject(Error('Reference startup timeout')),10000);timer.unref()})]);
 assert.ok(Number.isInteger(port)&&port>0&&port<65536);
 url='http://127.0.0.1:'+port+'/';
 // SDK server announces its bound socket before its ASGI event loop starts.
 if(sdk) await new Promise(resolve=>setTimeout(resolve,1000));
});
after(async()=>{if(child&&child.exitCode===null){child.kill();await once(child,'exit')}});
async function transport(_syntheticTarget,body){
 // Never resolve or contact the synthetic public hostname; production postOnce is unchanged.
 const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body,redirect:'error',signal:AbortSignal.timeout(4000)});
 return {status:r.status,bytes:Buffer.from(await r.arrayBuffer())};
}
test('actual HTTP round trip, one send, correlated ACK, redacted record',async()=>{
 let calls=0;
 const result=await runHello(pack,target.id,(endpoint,body)=>{calls++;return transport(endpoint,body)},now);
 assert.equal(calls,1);assert.equal(result.outcome,'correlated_response');
 assert.equal(result.rpcIdMatched,true);assert.equal(result.challengeMatched,true);
 assert.equal(result.identityVerified,false);assert.equal(result.businessExecutionVerified,false);
 assert.match(result.responseDigest,/^sha256:[a-f0-9]{64}$/);
 assert.ok(!JSON.stringify(result).includes('ARIA-ACK:'));
});
test('unsupported method returns a correlated JSON-RPC error',async()=>{
 const g=makeGreeting();g.request.method='unavailable/operation';
 const r=await transport(null,JSON.stringify(g.request));
 const body=JSON.parse(r.bytes);assert.equal(body.id,g.id);assert.equal(body.error.code,-32601);
 assert.notEqual(assessResponse(r.status,r.bytes,g).outcome,'correlated_response');
});
test('malformed message is not acknowledged',async()=>{
 const g=makeGreeting();g.request.params.message.parts=[];
 const r=await transport(null,JSON.stringify(g.request));
 assert.notEqual(assessResponse(r.status,r.bytes,g).outcome,'correlated_response');
});
test('unapproved and expired consent cause zero HTTP requests',async()=>{
 let calls=0; const send=()=>{calls++;throw Error('should never send')};
 await assert.rejects(()=>runHello({schema:pack.schema,targets:[]},target.id,send,now));
 await assert.rejects(()=>runHello(pack,target.id,send,Date.parse('2026-12-24T00:00:00Z')));
 assert.equal(calls,0);
});
test('transport failure has no retry',async()=>{
 let calls=0;
 const result=await runHello(pack,target.id,async()=>{calls++;throw Error('fixture unavailable')},now);
 assert.equal(calls,1);assert.equal(result.outcome,'attempt_no_confirmed_http_response');
});
