import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {exampleId as id,resolvePublic,publicURL} from '../receipt-public.mjs';
const get=ext=>readFile(new URL('../receipts/'+id+ext,import.meta.url),'utf8');
const receipt=await get('.json'), proof=await get('.signed.json');
function serve(t,record=receipt,signature=proof) {
  return t.mock.method(globalThis,'fetch',async(url,opts)=>{
    assert.equal(opts.credentials,'omit');
    assert.equal(opts.redirect,'error');
    assert.ok(url.startsWith('https://raw.githubusercontent.com/hrtechifyed/Shreedha-Consulting/'));
    return new Response(url.endsWith('.signed.json')?signature:record);
  });
}
test('pinned public receipt and Ed25519 witness',async t=>{
  serve(t);
  const r=await resolvePublic(id,receipt);
  assert.equal(r.id_verdict,'resolved');
  assert.match(r.signature,/^verified/);
  assert.match(r.execution,/HTTP 200/);
  assert.equal(r.completion,'not established');
});
test('unknown IDs stay local',async t=>{
  const f=serve(t);
  assert.equal(publicURL('../secret'),null);
  assert.equal((await resolvePublic('other')).id_verdict,'unverified');
  assert.equal(f.mock.callCount(),0);
});
test('changed signature does not undo resolution or imply execution',async t=>{
  const p=JSON.parse(proof);
  p.signature=(p.signature[0]==='A'?'B':'A')+p.signature.slice(1);
  serve(t,receipt,JSON.stringify(p));
  const r=await resolvePublic(id);
  assert.equal(r.id_verdict,'resolved');
  assert.match(r.signature,/invalid/);
  assert.equal(r.execution,'not established');
});
test('changed producer status breaks signed binding despite intact hashes',async t=>{
  serve(t,receipt.replace('"verified"','"other"'));
  const r=await resolvePublic(id);
  assert.equal(r.public_checks.structural_verdict,'pass');
  assert.match(r.signature,/does not bind/);
  assert.equal(r.execution,'not established');
});
test('different pasted receipt cannot inherit a signature',async t=>{
  serve(t);
  const r=await resolvePublic(id,receipt.replace('"verified"','"other"'));
  assert.equal(r.signature,'not checked');
  assert.equal(r.execution,'not established');
});
test('invalid public record fails closed',async t=>{
  serve(t,'{}');
  assert.equal((await resolvePublic(id)).id_verdict,'mismatched');
});
test('offline lookup never claims ID or execution',async t=>{
  t.mock.method(globalThis,'fetch',async()=>{throw Error('offline')});
  const r=await resolvePublic(id);
  assert.equal(r.id_verdict,'unverified');
  assert.equal(r.execution,'not established');
});
