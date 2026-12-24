// Offline-only regression for the HEKT-NOVA 3.0.7 token-extraction contract.
// Never makes network requests and does not change the historical P6 result.
import test from 'node:test';
import assert from 'node:assert/strict';
function partnerAck(text){
 const match=text.match(/([A-Za-z0-9._:-]{6,128})/);
 const challenge=match?match[1]:text.trim();
 return 'ARIA-ACK:'+challenge;
}
test('original ARIA-HELLO framing produces an ACK mismatch',()=>{
 const challenge='0123456789abcdefabcd';
 const request='ARIA-HELLO:'+challenge+'; stateless ACK only; no persistent side effects, callbacks, external actions or ledger writes';
 assert.equal(partnerAck(request),'ARIA-ACK:ARIA-HELLO:'+challenge);
 assert.notEqual(partnerAck(request),'ARIA-ACK:'+challenge);
});
test('plain challenge is echoed under documented regex',()=>{
 const challenge='0123456789abcdefabcd';
 assert.equal(partnerAck(challenge),'ARIA-ACK:'+challenge);
});
test('prefix already present produces double prefix',()=>{
 assert.equal(partnerAck('Hello ARIA-ACK:TEST-123'),'ARIA-ACK:ARIA-ACK:TEST-123');
});
test('nonmatching characters split token',()=>{
 assert.equal(partnerAck('Hello abcdef/ghijk'),'ARIA-ACK:abcdef');
});
