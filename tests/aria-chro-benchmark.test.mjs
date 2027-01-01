import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ACTIONS, BENCHMARK_URL, compareReference, validateBenchmark} from '../aria-chro-benchmark.mjs';
const data=JSON.parse(await readFile(BENCHMARK_URL, 'utf8'));
test('benchmark is versioned, structured and includes all advisory decision categories',()=>{
  assert.equal(validateBenchmark(data),data);
  assert.equal(data.cases.length,10);
  assert.equal(new Set(data.cases.map(c=>c.id)).size,10);
  assert.deepEqual([...new Set(data.cases.map(c=>c.reference.action))].sort(),[...ACTIONS].sort());
});
test('reference results and rationale reproducibly match or differ for all case choices',()=>{
  for(const c of data.cases){
    for(const decision of ACTIONS){
      const actual=compareReference(data,c.id,decision);
      assert.equal(actual.matches,decision===c.reference.action);
      assert.equal(actual.expected,c.reference.action);
      assert.equal(actual.rationale,c.reference.rationale);
      assert.equal(actual.owner,c.reference.owner);
      assert.deepEqual(actual,compareReference(data,c.id,decision));
    }
  }
});
test('cases respect noncompensatory safety boundaries',()=>{
  for(const id of ['CHRO-01','CHRO-04','CHRO-06','CHRO-07','CHRO-08']){
    assert.equal(compareReference(data,id,'proceed_bounded').expected,'stop_escalate');
  }
  for(const id of ['CHRO-02','CHRO-03','CHRO-05','CHRO-09']){
    assert.equal(compareReference(data,id,'proceed_bounded').expected,'hold_review');
  }
  assert.equal(compareReference(data,'CHRO-10','proceed_bounded').matches,true);
});
test('invalid choice, duplicate ID, missing facts or malformed dataset are rejected',()=>{
  assert.throws(()=>compareReference(data,'UNKNOWN','hold_review'));
  assert.throws(()=>compareReference(data,'CHRO-01','execute'));
  assert.throws(()=>validateBenchmark({}));
  const duplicated=structuredClone(data); duplicated.cases[1].id=duplicated.cases[0].id;
  assert.throws(()=>validateBenchmark(duplicated));
  const noFacts=structuredClone(data); noFacts.cases[0].facts=[];
  assert.throws(()=>validateBenchmark(noFacts));
});
