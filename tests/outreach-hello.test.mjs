import test from 'node:test';
import assert from 'node:assert/strict';
import {authorizeTarget,publicIPv4,makeGreeting,assessResponse,runHello} from '../outreach/hello.mjs';
const now=Date.parse('2026-12-22T00:00:00Z');
const t={id:'example-agent',consentId:'phase3-0001',status:'approved',operator:'Synthetic operator',founder:'Synthetic founder',consentUrl:'https://example.org/consent',founderApprovalUrl:'https://example.org/founder',protocol:'A2A-0.3.0-JSONRPC',endpoint:'https://agent.example.org/a2a',maxAttempts:1,zeroCost:true,noAuth:true,noExternalActions:true,publishRedacted:true,validFrom:'2026-12-21T00:00:00Z',validUntil:'2026-12-23T00:00:00Z'};
const pack=(extra={})=>({schema:'aria.outreach.allowlist.v1',targets:[{...t,...extra}]});
test('empty approval, expired, duplicate, paid, credentialed and unapproved endpoints fail closed',()=>{
 assert.throws(()=>authorizeTarget({schema:'aria.outreach.allowlist.v1',targets:[]},t.id,now));
 for(const extra of [{status:'pending'},{zeroCost:false},{noAuth:false},{publishRedacted:false},{maxAttempts:2},{noExternalActions:false},{validUntil:'2026-12-21T05:00:00Z'},{endpoint:'https://127.0.0.1'},{endpoint:'https://a.local/'},{endpoint:'https://agent.example.org/?secret=abc'},{endpoint:'https://foo:bar@agent.example.org'},{endpoint:'http://agent.example.org'}])assert.throws(()=>authorizeTarget(pack(extra),t.id,now));
 assert.throws(()=>authorizeTarget({...pack(),targets:[t,t]},t.id,now));assert.equal(authorizeTarget(pack(),t.id,now).endpoint,t.endpoint)
});
test('public address only and nonce uniqueness',()=>{
 for(const ip of ['127.0.0.1','10.1.2.3','172.16.0.1','192.168.1.1','169.254.1.1','100.64.1.1','198.19.1.1','192.0.2.1','::1','224.0.0.1'])assert.equal(publicIPv4(ip),false);
 assert.equal(publicIPv4('8.8.8.8'),true);assert.notEqual(makeGreeting().challenge,makeGreeting().challenge)
});
test('only correlated JSON-RPC reply with exact challenge in agent message or completed artifact qualifies',()=>{
 const g=makeGreeting(), base={jsonrpc:'2.0',id:g.id};
 const r=(data,status=200)=>assessResponse(status,Buffer.from(JSON.stringify(data)),g);
 const message={kind:'message',role:'agent',parts:[{kind:'text',text:g.ack}]};
 assert.equal(r({...base,result:message}).outcome,'correlated_response');
 assert.equal(r({...base,result:{kind:'task',status:{state:'completed'},artifacts:[{parts:message.parts}]}}).outcome,'correlated_response');
 assert.equal(r({...base,id:'wrong',result:message}).outcome,'uncorrelated_rpc_response');
 assert.equal(r({...base,result:{...message,role:'user'}}).outcome,'response_received_unconfirmed');
 assert.equal(r({...base,result:{kind:'task',status:{state:'working'},artifacts:[{parts:message.parts}]}}).outcome,'response_received_unconfirmed');
 assert.equal(r({...base,result:{kind:'task',status:{state:'completed'},history:[message]}}).outcome,'response_received_unconfirmed');
 assert.equal(r({...base,error:{code:-32600},result:message}).outcome,'rpc_error');
 assert.equal(r({...base,result:message},302).outcome,'http_rejected');
});
test('one injected fake request, no retry, raw response withheld, no identity or execution claim',async()=>{
 let calls=0;
 const result=await runHello(pack(),t.id,async(url,b)=>{
  calls++;assert.equal(url,t.endpoint);const p=JSON.parse(b);assert.equal(p.method,'message/send');const ack=p.params.message.parts[0].text.match(/ARIA-ACK:[a-f0-9]{32}/)[0];
  return {status:200,bytes:Buffer.from(JSON.stringify({jsonrpc:'2.0',id:p.id,result:{kind:'message',role:'agent',parts:[{kind:'text',text:ack}]}}))};
 },now);
 assert.equal(calls,1);assert.equal(result.outcome,'correlated_response');assert.equal(result.identityVerified,false);assert.equal(result.businessExecutionVerified,false);assert.equal(result.attemptCount,1);assert.ok(!JSON.stringify(result).includes('ARIA-ACK:'));
 calls=0;const failed=await runHello(pack(),t.id,async()=>{calls++;throw Error('network unavailable')},now);assert.equal(calls,1);assert.equal(failed.outcome,'attempt_no_confirmed_http_response');
 await assert.rejects(()=>runHello({schema:'aria.outreach.allowlist.v1',targets:[]},t.id,()=>{throw Error('must not run')},now),/No unique approved target/);
});

test('partner-specific payload and agent-message bounds fail closed',async()=>{
 let calls=0;
 const strict={maxRequestBytes:2048,expectedResponseKind:'message',expectedResponseRole:'agent'};
 const reply=async(url,b)=>{calls++;assert.ok(b.length<=2048); const p=JSON.parse(b);const ack=p.params.message.parts[0].text.match(/ARIA-ACK:[a-f0-9]{32}/)[0];
 return {status:200,bytes:Buffer.from(JSON.stringify({jsonrpc:'2.0',id:p.id,result:{kind:'message',role:'agent',parts:[{kind:'text',text:ack}]}}))}};
 const r=await runHello(pack(strict),t.id,reply,now);assert.equal(calls,1);assert.equal(r.responseKind,'message');assert.equal(r.responseRole,'agent');assert.equal(r.outcome,'correlated_response');
 await assert.rejects(()=>runHello(pack({...strict,maxRequestBytes:10}),t.id,reply,now),/payload limit exceeded/);assert.equal(calls,1);
 const g=makeGreeting();assert.equal(assessResponse(200,Buffer.from(JSON.stringify({jsonrpc:'2.0',id:g.id,result:{kind:'task',status:{state:'completed'},artifacts:[{parts:[{kind:'text',text:g.ack}]}]}})),g,'message').outcome,'unexpected_response_type');
});

import {readFileSync} from 'node:fs';
test('exact consent register preflight: documentary anchors separate from strict endpoint URLs; closed consent cannot send',()=>{
 const ledger=JSON.parse(readFileSync(new URL('../outreach/approved-targets.json',import.meta.url),'utf8'));
 for(const row of ledger.targets){
  const historical=Date.parse(row.validFrom)+1000;
  const offline={...ledger,targets:ledger.targets.map(x=>x.id===row.id?{...x,status:'approved'}:x)};
  assert.equal(authorizeTarget(offline,row.id,historical).endpoint,row.endpoint);
  if(row.status!=='approved')assert.throws(()=>authorizeTarget(ledger,row.id,historical));
 }
 assert.throws(()=>authorizeTarget(pack({consentUrl:t.consentUrl+'#comment'}),t.id,now));
 assert.throws(()=>authorizeTarget(pack({endpoint:t.endpoint+'#fragment'}),t.id,now));
});

test('offline exact challenge contract is unambiguous and fails closed on transformed acknowledgements',()=>{
 const g=makeGreeting();
 const requestText=g.request.params.message.parts[0].text;
 assert.ok(requestText.startsWith('ARIA-HELLO:'+g.challenge+';\n'));
 assert.ok(requestText.includes('Expected response (exact): '+g.ack+'\n'));
 const reply=text=>assessResponse(200,Buffer.from(JSON.stringify({jsonrpc:'2.0',id:g.id,result:{kind:'message',role:'agent',parts:[{kind:'text',text}]}})),g);
 assert.equal(reply(g.ack).outcome,'correlated_response');
 for(const altered of [g.ack+';',g.ack+' extra',g.ack.slice(0,-1),g.ack.toUpperCase(),'ARIA-ACK:<challenge>','ARIA-ACK:'+g.challenge+'; extra']){
  assert.equal(reply(altered).outcome,'response_received_unconfirmed');
 }
});
