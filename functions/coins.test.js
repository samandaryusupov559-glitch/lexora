const { test } = require('node:test');
const assert = require('node:assert/strict');
const coins = require('./coins');

const DAY = 86400000, NOW = Date.UTC(2026, 11, 19, 6, 0, 0);   // 19 Dec 2026, 11:00 in Tashkent

function database(seed = {}) {
  const store = new Map(Object.entries(seed));
  const snap = path => ({ id: path.split('/').pop(), exists: store.has(path), data: () => (store.has(path) ? JSON.parse(JSON.stringify(store.get(path))) : undefined) });
  const doc = path => ({ path, get: async () => snap(path), set: async d => { store.set(path, JSON.parse(JSON.stringify(d))); } });
  const collection = path => {
    const q = fs => ({ where: (f, op, v) => q([...fs, [f, v]]), get: async () => { const docs = [...store.keys()].filter(k => k.slice(0, k.lastIndexOf('/')) === path && fs.every(([f, v]) => (store.get(k) || {})[f] === v)).map(snap); return { docs, empty: !docs.length }; } });
    return { doc: id => doc(path + '/' + id), ...q([]) };
  };
  const db = { doc, collection, runTransaction: async fn => fn({ get: r => r.get(), set: (r, d) => r.set(d) }) };
  return { db, store };
}
const acc = (store, uid) => store.get('coins/' + uid);
const lines = (store, uid) => [...store.keys()].filter(k => k.startsWith(`coinTx/${uid}/tx/`));
const entry = (n, over = {}) => ({ body: Array.from({ length: n }, () => 'word').join(' '), ...over });

test('level grows with xp and never goes down', () => {
  assert.equal(coins.level(0), 1); assert.equal(coins.level(24), 1); assert.equal(coins.level(25), 2);
  assert.equal(coins.level(100), 3); assert.equal(coins.level(400), 5); assert.equal(coins.level(-5), 1);
  assert.equal(coins.levelStart(3), 100);
});

test('config ignores bad overrides and keeps defaults', () => {
  const c = coins.config({ entry: 7, dailyCap: -1, word: 'x', vouchers: { shop10: { cost: 80 }, evil: { cost: 1 } } });
  assert.equal(c.entry, 7); assert.equal(c.dailyCap, 40); assert.equal(c.word, 2);
  assert.equal(c.vouchers.shop10.cost, 80); assert.equal(c.vouchers.shop10.percent, 10); assert.equal(c.vouchers.evil, undefined);
});

test('a journal entry pays only with enough words, once a day', async () => {
  const { db, store } = database();
  assert.deepEqual(coins.entryEvents(entry(29), NOW), []);
  const ev = coins.entryEvents(entry(30), NOW);
  assert.equal(await coins.award(db, 'u1', ev, NOW), 5);
  assert.equal(await coins.award(db, 'u1', ev, NOW + 3600e3), 0);               // the same day again: nothing
  assert.equal(acc(store, 'u1').balance, 5); assert.equal(acc(store, 'u1').xp, 5);
  assert.equal(await coins.award(db, 'u1', coins.entryEvents(entry(40), NOW + DAY), NOW + DAY), 5);   // next day pays again
  assert.equal(acc(store, 'u1').streak.n, 2);
});

test('the balance is always the sum of the ledger lines', async () => {
  const { db, store } = database();
  await coins.award(db, 'u1', coins.entryEvents(entry(30), NOW), NOW);
  await coins.award(db, 'u1', coins.reviewEvents('e1', null, { status: 'reviewed' }), NOW);
  await coins.spend(db, 'u1', { what: 'voucher', kind: 'shop10' }, NOW);        // not enough coins, nothing changes
  const sum = lines(store, 'u1').reduce((n, k) => n + store.get(k).amount, 0);
  assert.equal(acc(store, 'u1').recent.length, 2);
  assert.equal(sum, acc(store, 'u1').balance); assert.equal(sum, 15);
});

test('a teacher-checked entry pays once and is not limited by the daily cap', async () => {
  const { db, store } = database();
  assert.deepEqual(coins.reviewEvents('e1', { status: 'reviewed' }, { status: 'reviewed' }), []);
  assert.deepEqual(coins.reviewEvents('e1', null, { status: 'revise' }), []);
  const hw = Array.from({ length: 10 }, (_, i) => ({ id: 'x' + i, reason: 'quiz', amount: 8, capped: true }));
  assert.equal(await coins.award(db, 'u1', hw, NOW), 40);                       // capped sources stop at 40 a day
  assert.equal(await coins.award(db, 'u1', coins.reviewEvents('e1', null, { status: 'reviewed' }), NOW), 10);
  assert.equal(await coins.award(db, 'u1', coins.reviewEvents('e1', null, { status: 'reviewed' }), NOW), 0);
  assert.equal(acc(store, 'u1').balance, 50);
});

test('the daily cap resets the next day', async () => {
  const { db, store } = database();
  const big = Array.from({ length: 8 }, (_, i) => ({ id: 'a' + i, reason: 'quiz', amount: 8, capped: true }));
  assert.equal(await coins.award(db, 'u1', big, NOW), 40);
  assert.equal(await coins.award(db, 'u1', [{ id: 'late', reason: 'quiz', amount: 8, capped: true }], NOW + 3600e3), 0);
  assert.equal(await coins.award(db, 'u1', [{ id: 'next', reason: 'quiz', amount: 8, capped: true }], NOW + DAY), 8);
  assert.equal(acc(store, 'u1').balance, 48);
});

test('homework pays only for items the teacher assigned, three a day', async () => {
  const { db, store } = database();
  const items = { h1: {}, h2: {}, h3: {}, h4: {} };
  assert.deepEqual(coins.homeworkEvents({ items, done: {} }, { items, done: { ghost: true } }), []);
  const ev = coins.homeworkEvents({ items, done: {} }, { items, done: { h1: true, h2: true, h3: true, h4: true } });
  assert.equal(ev.length, 4);
  assert.equal(await coins.award(db, 'u1', ev, NOW), 24);                       // the fourth one waits for another day
  assert.deepEqual(coins.homeworkEvents({ items, done: { h1: true } }, { items, done: { h1: true } }), []);
});

test('quizzes: a pass pays once per set per day; a fail or a tiny quiz pays nothing', () => {
  const before = { study: { 's1:quiz': { best: 6, last: 6, n: 10, tries: 1 } } };
  const win = { study: { 's1:quiz': { best: 8, last: 8, n: 10, tries: 2 } } };
  const fail = { study: { 's1:quiz': { best: 6, last: 3, n: 10, tries: 2 } } };
  const tiny = { study: { 's2:quiz': { best: 1, last: 1, n: 1, tries: 1 } } };
  assert.equal(coins.scoreEvents(before, win, NOW).length, 1);
  assert.equal(coins.scoreEvents(before, win, NOW)[0].id, 'quiz_s1_quiz_2026-12-19');
  assert.deepEqual(coins.scoreEvents(before, fail, NOW), []);
  assert.deepEqual(coins.scoreEvents({}, tiny, NOW), []);
  assert.deepEqual(coins.scoreEvents(win, win, NOW), []);                       // no new try
});

test('newspaper quiz: only fresh stories from the last days, passed', () => {
  const a = { news: {} }, today = '2026-12-19';
  const b = { news: { [today]: { n1: { s: 3, n: 4 }, n2: { s: 1, n: 4 } }, '2026-10-01': { old: { s: 4, n: 4 } } } };
  const ev = coins.scoreEvents(a, b, NOW);
  assert.deepEqual(ev.map(e => e.id), ['news_2026-12-19_n1']);
  assert.deepEqual(coins.scoreEvents(b, b, NOW), []);
});

test('a word counts after a review on an earlier day reaches a 2+ day interval', () => {
  const day1 = NOW - DAY, mk = (interval, reps, last) => ({ interval, reps, last });
  const a = { cards: { s1: { 0: mk(1, 1, day1), 1: mk(0, 0, day1), 2: 3 } } };
  const b = { cards: { s1: { 0: mk(2, 2, NOW), 1: mk(1, 1, NOW), 2: 4 } } };
  const ev = coins.scoreEvents(a, b, NOW);
  assert.deepEqual(ev.map(e => e.id), ['word_s1_0']);
  const same = { cards: { s1: { 0: mk(2, 2, NOW) } } };
  assert.deepEqual(coins.scoreEvents({ cards: { s1: { 0: mk(1, 1, NOW - 3600e3) } } }, same, NOW), []);   // two reviews on the same day are not two days
  assert.deepEqual(coins.scoreEvents({ cards: { s1: { 0: mk(1, 1, day1) } } }, { cards: { s1: { 0: mk(2, 2, NOW + 5 * DAY) } } }, NOW), []);   // a made-up future time
  assert.deepEqual(coins.scoreEvents({}, b, NOW), []);                          // a brand new card is not "learned"
});

test('words are limited to ten a day', async () => {
  const { db } = database();
  const ev = Array.from({ length: 14 }, (_, i) => ({ id: 'w' + i, reason: 'word', amount: 2, capped: true, bucket: 'words' }));
  assert.equal(await coins.award(db, 'u1', ev, NOW), 20);
});

test('a 7-day streak earns a bonus and a missed day restarts it', async () => {
  const { db, store } = database();
  let total = 0;
  for (let i = 0; i < 7; i++) total += await coins.award(db, 'u1', [{ id: 'd' + i, reason: 'entry', amount: 5, capped: true }], NOW + i * DAY);
  assert.equal(total, 35 + 20); assert.equal(acc(store, 'u1').streak.n, 7); assert.equal(acc(store, 'u1').best, 7);
  await coins.award(db, 'u1', [{ id: 'gap', reason: 'entry', amount: 5, capped: true }], NOW + 9 * DAY);
  assert.equal(acc(store, 'u1').streak.n, 1); assert.equal(acc(store, 'u1').best, 7);
});

test('spending Speaking Buddy minutes adds seconds to the pass and obeys the monthly limit', async () => {
  const { db, store } = database({ 'journals/u1': { name: 'Aziza' }, 'coins/u1': { ...coins.fresh({ balance: 500 }, NOW) }, 'passes/u1': { speak: { quota: 600, until: NOW + 99 * DAY, hist: [] } } });
  const r = await coins.spend(db, 'u1', { what: 'speak', mins: 2 }, NOW);
  assert.equal(r.code, 200); assert.equal(r.body.balance, 380);
  assert.equal(store.get('passes/u1').speak.quota, 600 + 120);
  assert.equal(store.get('passes/u1').speak.hist.at(-1).amount, 0);             // this is not money, so it must never count as a payment
  assert.equal((await coins.spend(db, 'u1', { what: 'speak', mins: 4 }, NOW)).body.error, 'limit');
  assert.equal((await coins.spend(db, 'u1', { what: 'speak', mins: 3 }, NOW)).code, 200);
  assert.equal(acc(store, 'u1').month.speak, 5);
  assert.equal((await coins.spend(db, 'u1', { what: 'speak', mins: 1 }, NOW)).body.error, 'limit');
  assert.equal((await coins.spend(db, 'u1', { what: 'speak', mins: 1 }, NOW + 40 * DAY)).code, 200);   // a new month
  assert.equal((await coins.spend(db, 'u1', { what: 'speak', mins: 0 }, NOW)).code, 400);
});

test('spending needs enough coins and an accepted student', async () => {
  const { db, store } = database({ 'journals/u1': { name: 'A' }, 'journals/t1': { name: 'T', trial: true }, 'coins/u1': coins.fresh({ balance: 20 }, NOW), 'coins/t1': coins.fresh({ balance: 999 }, NOW) });
  assert.equal((await coins.spend(db, 'u1', { what: 'speak', mins: 1 }, NOW)).body.error, 'balance');
  assert.equal((await coins.spend(db, 'u1', { what: 'voucher', kind: 'lesson10' }, NOW)).code, 402);
  assert.equal((await coins.spend(db, 'ghost', { what: 'speak', mins: 1 }, NOW)).code, 403);   // no journal: not a student
  assert.equal((await coins.spend(db, 't1', { what: 'speak', mins: 1 }, NOW)).body.error, 'trial');
  assert.equal(acc(store, 't1').balance, 999); assert.equal(acc(store, 'u1').balance, 20);
});

test('a voucher costs coins, expires, and only one of a kind can be open', async () => {
  const { db, store } = database({ 'journals/u1': { name: 'Aziza' }, 'coins/u1': coins.fresh({ balance: 250 }, NOW) });
  const r = await coins.spend(db, 'u1', { what: 'voucher', kind: 'shop10' }, NOW);
  assert.equal(r.code, 200); assert.equal(r.body.balance, 100);
  const v = store.get('coinVouchers/' + r.body.voucher);
  assert.equal(v.uid, 'u1'); assert.equal(v.percent, 10); assert.equal(v.applies, 'shop'); assert.equal(v.used, false); assert.equal(v.until, NOW + 60 * DAY);
  assert.equal((await coins.spend(db, 'u1', { what: 'voucher', kind: 'shop10' }, NOW + 1000)).body.error, 'have');
  assert.equal((await coins.spend(db, 'u1', { what: 'voucher', kind: 'nope' }, NOW)).code, 400);
  assert.equal(acc(store, 'u1').spent, 150);
});

test('teacher summary: on-time checks, active students and the traffic light', () => {
  const h = 3600e3, journal = (idx, updatedAt) => ({ name: 'S', updatedAt, index: idx });
  const reviews = { a: { status: 'reviewed', reviewedAt: NOW - 5 * DAY + 10 * h }, b: { status: 'reviewed', reviewedAt: NOW - 3 * DAY + 100 * h } };
  const idx = { a: { submittedAt: NOW - 5 * DAY }, b: { submittedAt: NOW - 3 * DAY }, c: { submittedAt: NOW - 10 * h }, d: { submittedAt: NOW - 4 * DAY } };
  const r1 = coins.studentRow('u1', journal(idx, NOW - DAY), reviews, { lastActive: NOW - 2 * h, xp: 120, streak: { n: 3, last: coins.dayKey(NOW) } }, NOW);
  assert.equal(r1.checked, 2); assert.equal(r1.onTime, 1); assert.equal(r1.waiting, 2); assert.equal(r1.late, 2);   // b was slow; d is waiting for over 48 hours; c is fresh
  assert.equal(r1.streak, 3); assert.equal(r1.level, 3);
  const r2 = coins.studentRow('u2', journal({}, NOW - 20 * DAY), {}, null, NOW);
  assert.equal(r2.streak, 0); assert.equal(r2.checked, 0);
  const s = coins.teacherSummary('main', [r1, r2], NOW);
  assert.equal(s.students, 2); assert.equal(s.active7, 1); assert.equal(s.activePct, 50); assert.equal(s.onTimePct, 33); assert.equal(s.health, 'low');
  const empty = coins.teacherSummary('t9', [], NOW);
  assert.equal(empty.health, 'new'); assert.equal(empty.onTimePct, null);
  const good = coins.teacherSummary('t1', [{ ...r1, onTime: 5, late: 0, checked: 5, waiting: 0, hours: [3, 5] }], NOW);
  assert.equal(good.health, 'good'); assert.equal(good.medianHours, 4);
});

test('refreshStats writes one summary per teacher with only their own students', async () => {
  const { db, store } = database({
    'journals/u1': { name: 'A', teacher: 'main', updatedAt: NOW - DAY, index: {} },
    'journals/u2': { name: 'B', teacher: 't7', updatedAt: NOW - 30 * DAY, index: {} },
    'journals/u3': { name: 'C', trial: true },                                  // a trial sign-up who never wrote: not counted
  });
  await coins.refreshStats(db, NOW);
  assert.equal(store.get('teacherStats/main').students, 1); assert.equal(store.get('teacherStats/main').rows[0].uid, 'u1');
  assert.equal(store.get('teacherStats/t7').students, 1); assert.equal(store.get('teacherStats/t7').active7, 0);
  assert.ok(!JSON.stringify(store.get('teacherStats/main')).includes('"u2"'));
});

test('studentRow: opening the site (journal.lastSeen) counts as last activity', () => {
  const NOW = Date.UTC(2026, 11, 19), h = 3600e3;
  const r = coins.studentRow('u1', { name: 'A', updatedAt: NOW - 30 * 24 * h, lastSeen: NOW - 2 * h, index: {} }, {}, { lastActive: NOW - 20 * 24 * h }, NOW);
  assert.strictEqual(r.lastActive, NOW - 2 * h);
});
