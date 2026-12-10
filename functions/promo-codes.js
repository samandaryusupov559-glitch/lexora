const CODE = /^[A-Z0-9_-]{4,24}$/;
const UID = /^[A-Za-z0-9_-]{1,128}$/;
const VALID_TYPES = new Set(['percent', 'fixed']);
const VALID_AUDIENCES = new Set(['all', 'new', 'existing']);

const cleanCode = value => String(value || '').trim().toUpperCase();
const isPaid = (balance, passes) => Number(balance?.totalPaid) > 0 ||
  ['study', 'news', 'speak'].some(k => (passes?.[k]?.hist || []).some(h => Number(h.amount) > 0));

function validCampaign(c, now = Date.now()) {
  return !!c && c.active === true && VALID_TYPES.has(c.type) && VALID_AUDIENCES.has(c.audience) &&
    Number.isSafeInteger(c.value) && c.value > 0 && (c.type !== 'percent' || c.value <= 100) &&
    Number.isSafeInteger(c.maxUses) && c.maxUses >= 1 && Number.isSafeInteger(c.used) && c.used >= 0 &&
    c.used < c.maxUses && typeof c.until === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.until) &&
    new Date(c.until + 'T23:59:59+05:00').getTime() >= now;
}

function discount(c, base) {
  if (!Number.isSafeInteger(base) || base <= 0 || base > 1000000000) return null;
  return Math.min(base, c.type === 'percent' ? Math.round(base * c.value / 100) : c.value);
}

module.exports = ({ db }) => {
  const get = async path => (await db.doc(path).get()).data() || {};
  const profile = async uid => {
    const [journal, balance, passes] = await Promise.all([
      get('journals/' + uid), get('balances/' + uid), get('passes/' + uid),
    ]);
    return { exists: !!journal.name, paid: isPaid(balance, passes) };
  };
  async function eligible(c, uid) {
    const p = await profile(uid);
    return p.exists && (c.audience === 'all' || (c.audience === 'new' ? !p.paid : p.paid));
  }
  async function check(uid, input) {
    const code = cleanCode(input);
    if (!UID.test(uid) || !CODE.test(code)) return { ok: false, error: 'invalid' };
    const c = await get('promoCodes/' + code);
    if (!validCampaign(c)) return { ok: false, error: 'unavailable' };
    if (!await eligible(c, uid)) return { ok: false, error: 'audience' };
    return { ok: true, code, type: c.type, value: c.value, until: c.until };
  }
  async function request(uid, input) {
    const status = await check(uid, input);
    if (!status.ok) return status;
    const code = status.code, ref = db.doc('promoClaims/' + uid + '_' + code);
    return db.runTransaction(async tx => {
      const [campaign, claim] = await Promise.all([tx.get(db.doc('promoCodes/' + code)), tx.get(ref)]);
      if (claim.exists) return { ok: false, error: 'already', status: claim.data()?.status };
      if (!validCampaign(campaign.data())) return { ok: false, error: 'unavailable' };
      tx.set(ref, { uid, code, status: 'pending', at: Date.now() });
      return { ok: true, status: 'pending', code };
    });
  }
  async function decide(owner, uid, input, approve, base) {
    const code = cleanCode(input);
    if (!owner || !UID.test(uid) || !CODE.test(code)) return { ok: false, error: 'auth' };
    const campaignRef = db.doc('promoCodes/' + code), claimRef = db.doc('promoClaims/' + uid + '_' + code);
    const c = await get('promoCodes/' + code);
    if (approve && (!validCampaign(c) || !await eligible(c, uid))) return { ok: false, error: 'unavailable' };
    return db.runTransaction(async tx => {
      const [campaign, claim] = await Promise.all([tx.get(campaignRef), tx.get(claimRef)]);
      const current = claim.data();
      if (!current || current.uid !== uid || current.code !== code || current.status !== 'pending') return { ok: false, error: 'claim' };
      if (!approve) { tx.update(claimRef, { status: 'rejected', decidedAt: Date.now() }); return { ok: true, status: 'rejected' }; }
      const p = campaign.data();
      if (!validCampaign(p)) return { ok: false, error: 'unavailable' };
      const reduction = discount(p, base);
      if (reduction === null) return { ok: false, error: 'amount' };
      tx.update(campaignRef, { used: p.used + 1 });
      tx.update(claimRef, { status: 'approved', base, discount: reduction, decidedAt: Date.now() });
      return { ok: true, status: 'approved', discount: reduction };
    });
  }
  return { check, request, decide };
};
module.exports.cleanCode = cleanCode;
module.exports.validCampaign = validCampaign;
module.exports.discount = discount;
