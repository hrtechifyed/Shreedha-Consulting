import test from 'node:test';
import assert from 'node:assert/strict';
import {QUESTIONS,DIMENSIONS,SAMPLE_ANSWERS,evaluateHealth} from '../aria-chro-health.mjs';

const yes=()=>Object.fromEntries(QUESTIONS.map(q=>[q.id,'yes']));

test('questions and dimensions have unique IDs and sample complete',()=>{
  assert.equal(new Set(QUESTIONS.map(q=>q.id)).size,QUESTIONS.length);
  assert.equal(new Set(DIMENSIONS.map(d=>d.id)).size,DIMENSIONS.length);
  assert.ok(QUESTIONS.every(q=>Object.hasOwn(SAMPLE_ANSWERS,q.id)&&DIMENSIONS.some(d=>d.id===q.dimension)));
});
test('entirely unknown response requires verification not approval',()=>{
  const r=evaluateHealth();
  assert.equal(r.status,'verify');
  assert.deepEqual(r.counts,{yes:0,no:0,unknown:QUESTIONS.length});
  assert.equal(r.actionsTaken,0);
});
test('every critical no overrides all yes and critical unknown',()=>{
  for(const q of QUESTIONS.filter(q=>q.critical)){
    const a=yes();a[q.id]='no';
    const r=evaluateHealth(a);
    assert.equal(r.status,'pause');
    assert.deepEqual(r.findings.map(f=>[f.id,f.severity]),[[q.id,'critical']]);
    assert.equal(evaluateHealth({...a,costs:'unknown'}).status,'pause');
  }
});
test('every missing or unknown critical response blocks all-positive attestation',()=>{
  for(const q of QUESTIONS.filter(q=>q.critical)){
    const a=yes();delete a[q.id];assert.equal(evaluateHealth(a).status,'verify');
    a[q.id]='unknown';const r=evaluateHealth(a);
    assert.equal(r.status,'verify');
    assert.equal(r.findings[0].severity,'critical_unknown');
  }
});
test('non-critical gaps and unknowns remain visible without implying authorization',()=>{
  for(const q of QUESTIONS.filter(q=>!q.critical)){
    const a=yes();a[q.id]='no';
    assert.equal(evaluateHealth(a).status,'review');
    assert.equal(evaluateHealth(a).findings[0].severity,'gap');
    a[q.id]='unknown';
    assert.equal(evaluateHealth(a).status,'review');
    assert.equal(evaluateHealth(a).findings[0].severity,'unknown');
  }
});
test('all yes is self-attestation only, not certification, no execution',()=>{
  const r=evaluateHealth(yes());
  assert.equal(r.status,'attested');
  assert.equal(r.evidence,'owner_attested');
  assert.match(r.summary,/not independent verification/);
  assert.equal(r.actionsTaken,0);
  assert.equal(r.findings.length,0);
  assert.deepEqual(r.counts,{yes:QUESTIONS.length,no:0,unknown:0});
});
test('unsupported answers, inherited values and accessors are unknown and never echoed',()=>{
  const a=yes();a.privacy='<script>secret</script>';a.costs=true;a.capacity={value:'yes'};
  delete a.speak_up;Object.setPrototypeOf(a,{speak_up:'yes'});
  Object.defineProperty(a,'fairness',{get(){throw Error('not invoked')},enumerable:true});
  a.unrecognized_private_data='private-data-never-echoed';
  const r=evaluateHealth(a);
  assert.equal(r.status,'verify');assert.equal(r.counts.unknown,5);
  const output=JSON.stringify(r);
  assert.doesNotMatch(output,/script|private-data-never-echoed|not invoked/);
  for(const bad of [null,42,[], 'yes',new Proxy({}, {getOwnPropertyDescriptor(){throw Error('unsafe')}})]){
    assert.equal(evaluateHealth(bad).counts.unknown,QUESTIONS.length);
  }
});
test('sample preserves distinct missing and negative evidence with deterministic severity order',()=>{
  const snapshot=JSON.stringify(SAMPLE_ANSWERS);
  const r=evaluateHealth(SAMPLE_ANSWERS);
  assert.equal(r.status,'pause');
  assert.equal(r.findings[0].id,'speak_up');
  assert.deepEqual(r,evaluateHealth({...SAMPLE_ANSWERS}));
  assert.equal(JSON.stringify(SAMPLE_ANSWERS),snapshot);
  for(const d of r.dimensions){
    assert.equal(d.answered,d.yes+d.no);
    assert.equal(d.yes+d.no+d.unknown,QUESTIONS.filter(q=>q.dimension===d.id).length);
  }
  assert.equal(r.counts.yes+r.counts.no+r.counts.unknown,QUESTIONS.length);
});
