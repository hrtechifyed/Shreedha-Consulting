import test from 'node:test';
import assert from 'node:assert/strict';
import {LEARNING_CASE, evaluateLearningChoice, PILOT_WORKSHEET, PILOT_ISSUE, mountLearning, mountPilot} from '../aria-chro-learning.mjs';

test('fictional executive case presents differentiated safety and operating outcomes', () => {
  assert.equal(LEARNING_CASE.choices.length, 3);
  assert.equal(new Set(LEARNING_CASE.choices.map(x => x.outcome)).size, 3);
  for (const c of LEARNING_CASE.choices) {
    assert.ok(c.people.length && c.operations.length && c.guidance.length);
    assert.deepEqual(evaluateLearningChoice(c.id), c);
  }
  assert.equal(evaluateLearningChoice('invalid'), null);
  assert.match(evaluateLearningChoice('bound').people, /human review/);
  assert.match(evaluateLearningChoice('expand').guidance, /Not recommended/);
  assert.match(evaluateLearningChoice('pause').guidance, /temporary/);
});

test('worksheet keeps day 0 and day 30 comparable, safety-led, and distinct from P7', () => {
  for (const phrase of ['Day 0','Day 30','Human owner role','employee','workload','cost','otherwise unknown','separate from formal workforce pilot protocol P7','Keep this file local']) {
    assert.ok(PILOT_WORKSHEET.includes(phrase), phrase);
  }
  assert.equal(PILOT_ISSUE, 'https://github.com/hrtechifyed/Shreedha-Consulting/issues/77');
  assert.equal(typeof mountLearning, 'function');
  assert.equal(typeof mountPilot, 'function');
});
