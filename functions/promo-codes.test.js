const { test } = require('node:test');
const assert = require('node:assert/strict');
const promo = require('./promo-codes');

function database() {
  const store = new Map();
  const db = {
    doc(path) { return { path, get: async () => ({ exists: store.has(path), data: () => store.get(path) }) }; },
    async runTransaction(fn) {
      const tx = {
        get: ref => ref.get(),
        set: (ref, data) => store.set(ref.path, data),
        update: (ref, data) => store.set(ref.path, { ...store.get(ref.path), ...data }),
      };
      return fn(tx);
    },
  };
  return { db, store };
}

test('validates dates, limits, percentages and caps fixed discounts at payment amount', () => {
  const campaign = { active: true, type: 'percent', value: 20, audience: 'all', until: '2099-12-31', maxUses: 1, used: 0 };
  assert.equal(promo.validCampaign(campaign), true);
  assert.equal(promo.discount(campaign, 199000), 39800);
  assert.equal(promo.discount({ ...campaign, type: 'fixed', value: 50000 }, 30000), 30000);
  assert.equal(promo.validCampaign({ ...campaign, used: 1 }), false);
  assert.equal(promo.validCampaign({ ...campaign, value: 101 }), false);
  assert.equal(promo.validCampaign({ ...campaign, until: '2020-01-01' }), false);
});

test('requires an eligible student, one request per code, and owner approval within usage limit', async () => {
  const { db, store } = database(), service = promo({ db });
  store.set('journals/student', { name: 'Student' });
  store.set('promoCodes/START20', { active: true, type: 'percent', value: 20, audience: 'new', until: '2099-12-31', maxUses: 1, used: 0 });
  assert.equal((await service.check('student', 'start20')).ok, true);
  assert.equal((await service.request('student', 'START20')).status, 'pending');
  assert.equal((await service.request('student', 'START20')).error, 'already');
  assert.equal((await service.decide(false, 'student', 'START20', true, 100000)).error, 'auth');
  assert.deepEqual(await service.decide(true, 'student', 'START20', true, 100000), { ok: true, status: 'approved', discount: 20000 });
  assert.equal(store.get('promoCodes/START20').used, 1);
  assert.equal((await service.decide(true, 'student', 'START20', true, 100000)).ok, false);
  assert.equal((await service.check('student', 'START20')).error, 'unavailable');
});

test('paid student cannot request a new-student code', async () => {
  const { db, store } = database();
  store.set('journals/student', { name: 'Student' });
  store.set('balances/student', { totalPaid: 199000 });
  store.set('promoCodes/START20', { active: true, type: 'percent', value: 20, audience: 'new', until: '2099-12-31', maxUses: 10, used: 0 });
  assert.equal((await promo({ db }).check('student', 'START20')).error, 'audience');
});
