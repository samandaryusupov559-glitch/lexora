import test from 'node:test';
import assert from 'node:assert/strict';
import { scheduleCard, dueCardIndices, nextCardDue } from '../spaced-repetition.js';

const t = Date.UTC(2026, 11, 1, 12);
const day = 86400000;

test('remembered cards return later while forgotten cards return soon', () => {
  const good = scheduleCard(null, 'good', t);
  const easy = scheduleCard(null, 'easy', t);
  const again = scheduleCard(good, 'again', t + day);
  assert.equal(good.due, t + day);
  assert.equal(easy.due, t + 4 * day);
  assert.equal(again.due, t + day + 60000);
  assert.deepEqual(dueCardIndices(3, {0: good, 1: easy, 2: again}, t + day + 30000), [0]);
  assert.deepEqual(dueCardIndices(3, {0: good, 1: easy, 2: again}, t + day + 60000), [0, 2]);
});

test('repeated successful reviews grow the interval and Hard grows it less', () => {
  const first = scheduleCard(null, 'good', t);
  const second = scheduleCard(first, 'good', t + day);
  const hard = scheduleCard(second, 'hard', second.due);
  const good = scheduleCard(second, 'good', second.due);
  assert.ok(second.interval > first.interval);
  assert.ok(hard.interval < good.interval);
  assert.ok(hard.ease < second.ease);
  assert.equal(nextCardDue(2, {0: hard, 1: good}, second.due), hard.due);
});

test('old numeric progress is due once and upgrades without losing other cards', () => {
  const records = {0: 3, 1: scheduleCard(null, 'easy', t)};
  assert.deepEqual(dueCardIndices(2, records, t), [0]);
  records[0] = scheduleCard(records[0], 'good', t);
  assert.deepEqual(dueCardIndices(2, records, t), []);
  assert.equal(records[1].due, t + 4 * day);
});
