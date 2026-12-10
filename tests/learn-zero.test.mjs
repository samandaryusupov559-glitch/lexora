import test from 'node:test';
import assert from 'node:assert/strict';
import {ZERO_LESSONS, zeroCanOpen, zeroProgress} from '../learn-zero.js';

test('Level 0 starts with exactly one open lesson, including for an empty profile', () => {
  assert.equal(zeroProgress(null).completed, 0);
  assert.equal(zeroCanOpen(null, ZERO_LESSONS[0].id), true);
  assert.equal(zeroCanOpen(null, ZERO_LESSONS[1].id), false);
  assert.equal(zeroCanOpen(null, 'unknown'), false);
});

test('passing opens the next lesson, while a score below three does not', () => {
  const id=ZERO_LESSONS[0].id, next=ZERO_LESSONS[1].id;
  assert.equal(zeroCanOpen({scores:{[id]:2}},next),false);
  assert.equal(zeroCanOpen({scores:{[id]:3}},next),true);
  assert.equal(zeroCanOpen({scores:{[id]:3}},ZERO_LESSONS[2].id),false);
});

test('every question has a valid answer and a useful explanation', () => {
  for(const lesson of ZERO_LESSONS) for(const q of lesson.questions){
    assert.ok(q.choices.length>=3);
    assert.ok(q.answer>=0 && q.answer<q.choices.length);
    assert.ok(q.explain.length>15);
  }
});
