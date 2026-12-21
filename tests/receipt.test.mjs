import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkReceipt} from '../receipt-check.mjs';
import {sample} from '../receipt-sample.mjs';

const original = JSON.parse(sample);
const check = (patch, id) => checkReceipt(JSON.stringify({...original,...patch}),id);

test('Frozen unsigned fixture retains both external reference digests',async()=>{
  const r = await checkReceipt(sample);
  assert.equal(r.structural_verdict,'pass');
  assert.equal(r.byte_length,202);
  assert.equal(r.computed_output,'sha256:6d7c389a356c0a9b7177b6b413f016b7acdeb7c757caf60598e964f3eb4c3fb8');
  assert.equal(r.computed_metadata,'sha256:9da40d659459c8a606d5d0d692773e85a4c4a4a81b7c3e72f8bbd00cd25ce9f5');
  assert.equal(r.id_verdict,'unverified');
  assert.equal(r.anchor_review,'absent');
  assert.equal(r.completion,'not established');
  assert.equal(r.authorship,'not established');
});
for (const offset of [0,101,201]) test('Byte change at '+offset,async()=>{
  const b = Buffer.from(original.canonical_bytes,'base64');
  b[offset] ^= 1;
  const r = await check({canonical_bytes:b.toString('base64')},original.id);
  assert.equal(r.id_verdict,'matched');
  assert.equal(r.output_hash,'digest mismatch');
  assert.equal(r.metadata_hash,'pass');
  assert.equal(r.structural_verdict,'verification failed');
});
test('Metadata change leaves output intact',async()=>{
  for(const patch of [{metadata_hash:undefined},{tool:{...original.tool,scope:'other'}},{provenance_class:'OBSERVED VIA GATEWAY'}]){
    const r = await check(patch);
    assert.equal(r.output_hash,'pass');
    assert.equal(r.structural_verdict,'verification failed');
  }
});
test('Independent expected ID, untrusted producer status and anchors stay separate',async()=>{
  const r = await check({verification_status:'producer claim', anchors:[{digest:'unknown'}]},'ac000000-0000-4000-8000-000000000000');
  assert.equal(r.id_verdict,'mismatched');
  assert.equal(r.structural_verdict,'pass');
  assert.deepEqual(r.anchors,[{present:true,evaluated:false,outcome:'not checked'}]);
  assert.equal((await check({},'invalid')).id_verdict,'unverified');
});
for (const patch of [
  {id:original.id.toUpperCase()},{id:'00000000-0000-0000-0000-000000000000'},
  {created_at:'2026-02-29T00:00:00Z'},{created_at:'2026-12-21T23:59:60Z'},
  {tool:{...original.tool,extra:true}},{receipt_schema_version:'0.3'},
  {verification_status:undefined},{canonical_bytes:'/w=='},{canonical_bytes:'YR=='},
  {canonical_bytes:'YQ== '},{output_hash:'invalid'},{provenance_class:'LOGGED BY AGENT\n'}
]) test('Reject '+JSON.stringify(patch),async()=>{
  assert.match((await check(patch)).structural_verdict,/^rejected:/);
});
test('Reject ambiguous or oversized JSON',async()=>{
  for(const s of [sample.replace('{','{"id":0,'),sample.replace('"scope"',String.raw`"sc\u006fpe":0,"scope"`)]){
    assert.equal((await checkReceipt(s)).structural_verdict,'rejected: duplicate member name');
  }
  for(const s of ['','null',' '.repeat(131073), '['.repeat(33)+']'.repeat(33)])
    assert.match((await checkReceipt(s)).structural_verdict,/^rejected:/);
});
