import test from 'node:test';import assert from 'node:assert/strict';
import {teamPreview} from '../aria-try-team.mjs';
test('homepage demonstration uses the real assessment sample and preserves actual load',()=>{
 const r=teamPreview(false);
 assert.deepEqual(r.review.summaries.map(x=>Math.round(x.capacity.pct)),[129,72,42]);
 assert.equal(r.decision.decision,'DELEGATE');
 assert.equal(r.decision.result.transfer.sourceAfter,129);
 assert.equal(r.decision.result.transfer.moved,12);
 assert.equal(Math.round(r.decision.result.proposedAlternate.pct),86);
 assert.equal(r.actionsTaken,0);
});
test('human denial blocks work even when alternate capacity exists',()=>{
 const r=teamPreview(true);
 assert.equal(r.decision.decision,'BLOCK');
 assert.equal(r.actionsTaken,0);
 assert.equal(r.decision.executed,false);
});
