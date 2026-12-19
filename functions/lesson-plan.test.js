const { test } = require('node:test');
const assert = require('node:assert/strict');
const { occurrences } = require('./lesson-plan');
const NOW = Date.UTC(2026, 11, 19, 11, 0, 0); // 19 Dec 2026, 16:00 in Tashkent (Saturday)
test('weekly lesson today at 16:30 starts 30 minutes from now', () => {
  const o = occurrences([{ id: 'a', kind: 'weekly', days: [6], time: '16:30', dur: 80 }], NOW, 1);
  assert.equal(o.length, 1); assert.equal((o[0].start - NOW) / 60000, 30); assert.equal(o[0].to, '17:50'); assert.equal(o[0].date, '2026-12-19');
});
test('once lessons match only their date; other weekdays are skipped', () => {
  const items = [{ id: 'b', kind: 'once', date: '2026-12-20', time: '09:00' }, { id: 'c', kind: 'weekly', days: [1], time: '10:00' }];
  assert.equal(occurrences(items, NOW, 1).length, 0);
  assert.deepEqual(occurrences(items, NOW, 2).map(x => x.it.id), ['b']);
});
test('bad times are ignored and results are sorted', () => {
  const items = [{ id: 'x', kind: 'weekly', days: [6], time: '' }, { id: 'l', kind: 'weekly', days: [6], time: '19:00' }, { id: 'e', kind: 'weekly', days: [6], time: '08:00' }];
  assert.deepEqual(occurrences(items, NOW, 1).map(x => x.it.id), ['e', 'l']);
});
