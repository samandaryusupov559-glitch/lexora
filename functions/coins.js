// Lexora Coins: students earn coins by studying and spend them on Speaking Buddy minutes and discount vouchers.
//
// Everything that moves coins runs here, on the server (firebase-admin ignores firestore.rules); the browser can only read.
//   coins/{uid}              {balance, earned, spent, xp, streak:{n,last}, best, day:{d, capped, words, hw}, month:{m, speak}, lastActive, updatedAt}
//   coinTx/{uid}/tx/{id}     {at, amount (+ earned / - spent), reason, ref, bal}   the ledger; balance is always the sum of these
//   coinVouchers/{id}        {uid, name, kind, applies:'shop'|'lesson', percent, at, until, used, usedAt}
//   coinConfig/main          the owner can override any number in DEFAULTS (prices, amounts, caps)
// Earning is idempotent: every award has a fixed ledger id (for example rev_<entryId>), so a repeated trigger pays nothing twice.
// Sources the browser reports itself (quizzes, flashcards, homework ticks, a journal entry) are limited by a daily cap and
// per-day counts; only a teacher-checked entry ("rev_") is verified by a person and is not capped.
// XP is earned together with coins but never spent: it only grows and sets the level.

const DAY = 86400000;
const DEFAULTS = {
  entryMinWords: 30, entry: 5,          // a journal entry of at least this many words, once a day
  review: 10,                           // the teacher checked an entry (verified by a person, not capped)
  homework: 8, homeworkPerDay: 3,       // a homework item ticked as done that the teacher really assigned
  quiz: 8, quizPass: 0.7, quizMin: 5,   // a practice-pack test passed (share of correct answers), once per set per day
  newsQuiz: 4,                          // one newspaper story quiz passed
  word: 2, wordsPerDay: 10,             // a flashcard that reached a 2+ day interval after a review on an earlier day
  dailyCap: 40,                         // the most coins one student can earn in a day from sources the browser reports
  streak7: 20, streak30: 100,           // bonus on the 7th day of a streak, and on every 30th
  speakCoinsPerMin: 60, speakMonthMins: 5,     // Speaking Buddy minutes bought with coins; the monthly limit protects the real cost
  vouchers: {
    shop10: { applies: 'shop', percent: 10, cost: 150, days: 60 },       // 10% off a Shop pack (newspaper, practice pack, bundle)
    lesson10: { applies: 'lesson', percent: 10, cost: 1200, days: 60 },  // 10% off the next monthly course payment
  },
};

const dayKey = (ms = Date.now()) => new Date(ms + 5 * 3600e3).toISOString().slice(0, 10);   // Tashkent day
const monthKey = ms => dayKey(ms).slice(0, 7);
const level = xp => 1 + Math.floor(Math.sqrt(Math.max(0, +xp || 0) / 25));
const levelStart = lv => 25 * (lv - 1) * (lv - 1);
const words = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const validUid = s => typeof s === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(s);
const safeId = s => String(s).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 120);

function config(over) {
  const o = over && typeof over === 'object' ? over : {}, c = { ...DEFAULTS };
  for (const k of Object.keys(DEFAULTS)) {
    if (k === 'vouchers') continue;
    if (typeof DEFAULTS[k] === 'number' && typeof o[k] === 'number' && Number.isFinite(o[k]) && o[k] >= 0) c[k] = o[k];
  }
  c.vouchers = { ...DEFAULTS.vouchers };
  for (const [k, v] of Object.entries(o.vouchers || {})) if (c.vouchers[k] && v && Number.isFinite(+v.cost) && +v.cost > 0) c.vouchers[k] = { ...c.vouchers[k], cost: +v.cost };
  return c;
}

/* ---------- what counts: read the change in a document and say which awards it earns ---------- */

// passScores/{uid}: {news:{[date]:{[story]:{s,n,at}}}, study:{['<setId>:<mode>']:{best,last,n,tries,at}}, cards:{[setId]:{[i]: card}}}
function scoreEvents(before, after, now, cfg = DEFAULTS) {
  const a = before || {}, b = after || {}, out = [], day = dayKey(now);
  for (const [key, r] of Object.entries(b.study || {})) {
    const p = (a.study || {})[key] || {};
    if (!r || !(+r.tries > (+p.tries || 0))) continue;
    const n = +r.n, last = +r.last;
    if (n >= cfg.quizMin && n <= 200 && last >= 0 && last <= n && last / n >= cfg.quizPass)
      out.push({ id: `quiz_${safeId(key)}_${day}`, reason: 'quiz', amount: cfg.quiz, capped: true, ref: key });
  }
  const today = Date.parse(day);
  for (const [date, stories] of Object.entries(b.news || {})) {
    const t = Date.parse(date);
    if (!Number.isFinite(t) || Math.abs(today - t) > 3 * DAY) continue;
    for (const [sid, r] of Object.entries(stories || {})) {
      if (((a.news || {})[date] || {})[sid] || !r) continue;
      const n = +r.n, s = +r.s;
      if (n >= 3 && n <= 50 && s >= 0 && s <= n && s / n >= cfg.quizPass)
        out.push({ id: `news_${date}_${safeId(sid)}`, reason: 'news', amount: cfg.newsQuiz, capped: true, ref: date + ':' + sid });
    }
  }
  for (const [setId, cards] of Object.entries(b.cards || {})) {
    for (const [i, c] of Object.entries(cards || {})) {
      const p = ((a.cards || {})[setId] || {})[i];
      if (!c || typeof c !== 'object' || !p || typeof p !== 'object') continue;      // old numeric "box" records and brand new cards earn nothing
      const fresh = +c.interval >= 2 && !(+p.interval >= 2) && +c.reps >= 2 && Math.abs((+c.last || 0) - now) < DAY && dayKey(+p.last || 0) !== dayKey(+c.last);
      if (fresh) out.push({ id: `word_${safeId(setId)}_${safeId(i)}`, reason: 'word', amount: cfg.word, capped: true, bucket: 'words', ref: setId + ':' + i });
    }
  }
  return out;
}

// journals/{uid}/entries/{eid}: the first entry of the day with enough words
function entryEvents(entry, now, cfg = DEFAULTS) {
  if (!entry || words(entry.body) < cfg.entryMinWords) return [];
  return [{ id: `entry_${dayKey(now)}`, reason: 'entry', amount: cfg.entry, capped: true, ref: 'entry' }];
}
// feedback/{uid}/reviews/{eid}: the teacher marked it "reviewed"
function reviewEvents(eid, before, after, cfg = DEFAULTS) {
  if (!after || after.status !== 'reviewed' || (before && before.status === 'reviewed')) return [];
  return [{ id: `rev_${safeId(eid)}`, reason: 'review', amount: cfg.review, capped: false, ref: eid }];
}
// hwFor/{uid}: {items:{[hid]:{...}}, done:{[hid]:true}}: only items the teacher really assigned
function homeworkEvents(before, after, cfg = DEFAULTS) {
  const a = (before || {}).done || {}, b = after || {}, done = b.done || {};
  return Object.keys(done).filter(h => done[h] && !a[h] && b.items && b.items[h])
    .map(h => ({ id: `hw_${safeId(h)}`, reason: 'homework', amount: cfg.homework, capped: true, bucket: 'hw', ref: h }));
}

/* ---------- the account ---------- */

const blank = () => ({ balance: 0, earned: 0, spent: 0, xp: 0, streak: { n: 0, last: '' }, best: 0, day: { d: '', capped: 0, words: 0, hw: 0 }, month: { m: '', speak: 0 }, recent: [] });
// the last few ledger lines are kept on the account too, so the app can show the history without reading the whole ledger
const note = (a, line) => { a.recent = [...(a.recent || []), { at: line.at, amount: line.amount, reason: line.reason, ref: line.ref }].slice(-15); };
function fresh(acc, now) {
  const a = { ...blank(), ...(acc || {}) }, d = dayKey(now), m = monthKey(now);
  a.streak = { ...blank().streak, ...(a.streak || {}) };
  a.day = a.day && a.day.d === d ? { ...blank().day, ...a.day } : { d, capped: 0, words: 0, hw: 0 };
  a.month = a.month && a.month.m === m ? { ...blank().month, ...a.month } : { m, speak: 0 };
  return a;
}

// Adds a list of awards in one transaction. Returns the coins actually paid.
async function award(db, uid, events, now = Date.now(), cfg = DEFAULTS) {
  if (!validUid(uid) || !events || !events.length) return 0;
  const accRef = db.doc('coins/' + uid);
  return db.runTransaction(async tx => {
    const accSnap = await tx.get(accRef), refs = events.map(e => db.doc(`coinTx/${uid}/tx/${e.id}`));
    const seen = await Promise.all(refs.map(r => tx.get(r)));
    const a = fresh(accSnap.data(), now), day = dayKey(now), writes = [];
    let paid = 0, yesterday = dayKey(now - DAY);
    const pay = (e, amount) => {
      a.balance += amount; a.earned += amount; a.xp += amount; paid += amount;
      const line = { at: now, amount, reason: e.reason, ref: String(e.ref || ''), bal: a.balance };
      writes.push({ id: e.id, line }); note(a, line);
    };
    events.forEach((e, i) => {
      if (seen[i].exists) return;
      let amount = Math.max(0, Math.floor(+e.amount || 0));
      if (e.capped) amount = Math.min(amount, Math.max(0, cfg.dailyCap - a.day.capped));
      if (e.bucket === 'words' && a.day.words >= cfg.wordsPerDay) amount = 0;
      if (e.bucket === 'hw' && a.day.hw >= cfg.homeworkPerDay) amount = 0;
      if (amount <= 0) return;
      if (e.capped) a.day.capped += amount;
      if (e.bucket === 'words') a.day.words += 1;
      if (e.bucket === 'hw') a.day.hw += 1;
      pay(e, amount);
    });
    if (!paid) return 0;
    if (a.streak.last !== day) {                                      // the first award of a new day moves the streak
      a.streak = { n: a.streak.last === yesterday ? (+a.streak.n || 0) + 1 : 1, last: day };
      a.best = Math.max(a.best || 0, a.streak.n);
      const bonus = a.streak.n % 30 === 0 ? cfg.streak30 : a.streak.n === 7 ? cfg.streak7 : 0;
      if (bonus) { const id = 'streak_' + day; if (!(await tx.get(db.doc(`coinTx/${uid}/tx/${id}`))).exists) pay({ id, reason: 'streak', ref: 'd' + a.streak.n }, bonus); }
    }
    a.lastActive = now; a.updatedAt = now;
    tx.set(accRef, a);
    for (const w of writes) tx.set(db.doc(`coinTx/${uid}/tx/${w.id}`), w.line);
    return paid;
  });
}

/* ---------- spending ---------- */

async function spend(db, uid, body, now = Date.now(), cfg = DEFAULTS) {
  const what = body && body.what;
  if (!validUid(uid)) return { code: 400, body: { ok: false, error: 'input' } };
  const j = await db.doc('journals/' + uid).get();
  if (!j.exists) return { code: 403, body: { ok: false, error: 'student' } };
  if ((j.data() || {}).trial === true) return { code: 403, body: { ok: false, error: 'trial' } };   // coins are spent after the teacher accepts the student
  const name = String((j.data() || {}).name || '').slice(0, 80);
  if (what === 'speak') {
    const mins = Math.floor(+body.mins);
    if (!(mins >= 1 && mins <= cfg.speakMonthMins)) return { code: 400, body: { ok: false, error: 'input' } };
    const prem = (await db.doc('premium/main').get()).data() || {};
    if (prem.speak && prem.speak.on === false) return { code: 409, body: { ok: false, error: 'off' } };
    return db.runTransaction(async tx => {
      const accRef = db.doc('coins/' + uid), passRef = db.doc('passes/' + uid);
      const [accSnap, passSnap] = await Promise.all([tx.get(accRef), tx.get(passRef)]);
      const a = fresh(accSnap.data(), now), cost = mins * cfg.speakCoinsPerMin;
      if (a.month.speak + mins > cfg.speakMonthMins) return { code: 409, body: { ok: false, error: 'limit', left: Math.max(0, cfg.speakMonthMins - a.month.speak) } };
      if (a.balance < cost) return { code: 402, body: { ok: false, error: 'balance', need: cost, balance: a.balance } };
      const pass = passSnap.data() || {}, st = { ...(pass.speak || {}) }, secs = mins * 60, txId = 'spend_speak_' + now;
      st.quota = (typeof st.quota === 'number' ? st.quota : (+st.until > 0 ? 3600 : 0)) + secs;   // the same rule the owner's page uses when money arrives
      st.until = Math.max(+st.until || 0, now + 3650 * DAY);
      st.hist = [...(st.hist || []).slice(-23), { oid: 'coins_' + now, at: now, amount: 0, days: 0, secs, perMin: 0, coins: cost }];
      a.balance -= cost; a.spent += cost; a.month.speak += mins; a.updatedAt = now;
      tx.set(passRef, { ...pass, speak: st });
      const line = { at: now, amount: -cost, reason: 'speak', ref: mins + ' min', bal: a.balance }; note(a, line);
      tx.set(accRef, a);
      tx.set(db.doc(`coinTx/${uid}/tx/${txId}`), line);
      return { code: 200, body: { ok: true, balance: a.balance, mins, monthLeft: cfg.speakMonthMins - a.month.speak } };
    });
  }
  if (what === 'voucher') {
    const kind = String(body.kind || ''), v = cfg.vouchers[kind];
    if (!v) return { code: 400, body: { ok: false, error: 'input' } };
    const open = await db.collection('coinVouchers').where('uid', '==', uid).get();
    if (open.docs.some(d => { const x = d.data(); return x.kind === kind && !x.used && +x.until > now; })) return { code: 409, body: { ok: false, error: 'have' } };
    return db.runTransaction(async tx => {
      const accRef = db.doc('coins/' + uid), accSnap = await tx.get(accRef), a = fresh(accSnap.data(), now);
      if (a.balance < v.cost) return { code: 402, body: { ok: false, error: 'balance', need: v.cost, balance: a.balance } };
      const vid = 'v' + now + '_' + uid.slice(0, 8);
      a.balance -= v.cost; a.spent += v.cost; a.updatedAt = now;
      const line = { at: now, amount: -v.cost, reason: 'voucher', ref: kind, bal: a.balance }; note(a, line);
      tx.set(accRef, a);
      tx.set(db.doc('coinVouchers/' + vid), { uid, name, kind, applies: v.applies, percent: v.percent, at: now, until: now + v.days * DAY, used: false });
      tx.set(db.doc(`coinTx/${uid}/tx/spend_${vid}`), line);
      return { code: 200, body: { ok: true, balance: a.balance, voucher: vid } };
    });
  }
  return { code: 400, body: { ok: false, error: 'input' } };
}

/* ---------- the activity indicator for the owner and the teachers ---------- */

const ON_TIME = 48 * 3600e3;
const median = xs => { if (!xs.length) return null; const s = [...xs].sort((p, q) => p - q), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

// One student's numbers: how fast the teacher checked their entries in the last 30 days, and when the student was last active.
function studentRow(uid, journal, reviews, account, now) {
  const idx = (journal && journal.index) || {}, since = now - 30 * DAY;
  let checked = 0, onTime = 0, late = 0, waiting = 0; const hours = [];
  for (const [eid, e] of Object.entries(idx)) {
    const at = +e.submittedAt || 0; if (!at || at < since) continue;
    const r = reviews[eid], done = r && (r.status === 'reviewed' || r.status === 'revise') ? +r.reviewedAt || 0 : 0;
    if (done) { checked++; hours.push((done - at) / 3600e3); if (done - at <= ON_TIME) onTime++; else late++; }
    else { waiting++; if (now - at > ON_TIME) late++; }
  }
  const lastActive = Math.max(+(account && account.lastActive) || 0, +(journal && journal.updatedAt) || 0, +(journal && journal.lastSeen) || 0);   // coins earned, journal saved, or the student opened the site (lastSeen, at most once an hour)
  const sk = (account && account.streak) || {}, streak = sk.last === dayKey(now) || sk.last === dayKey(now - DAY) ? +sk.n || 0 : 0;   // a streak that was not extended yesterday or today is over
  return { uid, name: String((journal && journal.name) || '').slice(0, 60), lastActive, streak,
    level: level(account && account.xp), xp: +(account && account.xp) || 0, earned: +(account && account.earned) || 0, waiting, checked, onTime, late, hours };
}

// A teacher's summary from their students' rows.
function teacherSummary(tid, rows, now) {
  const week = now - 7 * DAY;
  const students = rows.length, active7 = rows.filter(r => r.lastActive >= week).length;
  const onTime = rows.reduce((n, r) => n + r.onTime, 0), total = rows.reduce((n, r) => n + r.onTime + r.late, 0);
  const hours = rows.flatMap(r => r.hours), waiting = rows.reduce((n, r) => n + r.waiting, 0);
  const onTimePct = total ? Math.round(100 * onTime / total) : null, activePct = students ? Math.round(100 * active7 / students) : null;
  let health = 'new';
  if (students && onTimePct != null) health = onTimePct >= 80 && activePct >= 50 ? 'good' : onTimePct >= 50 && activePct >= 25 ? 'watch' : 'low';
  else if (students && !total) health = activePct >= 50 ? 'good' : 'watch';
  return { tid, students, active7, activePct, onTimePct, medianHours: hours.length ? Math.round(median(hours) * 10) / 10 : null, waiting, checked30: rows.reduce((n, r) => n + r.checked, 0), health, updatedAt: now };
}

// Recomputes teacherStats/{tid} for every teacher (the owner is 'main'). Rows hold only what a teacher sees about their own students.
async function refreshStats(db, now = Date.now()) {
  const js = await db.collection('journals').get(), byTid = {};
  for (const d of js.docs) {
    const j = d.data() || {}; if (j.trial === true && !j.index) continue;
    const tid = String(j.teacher || 'main');
    const [acc, rv] = await Promise.all([db.doc('coins/' + d.id).get(), db.collection(`feedback/${d.id}/reviews`).get()]);
    const reviews = {}; rv.docs.forEach(r => { reviews[r.id] = r.data(); });
    (byTid[tid] = byTid[tid] || []).push(studentRow(d.id, j, reviews, acc.data(), now));
  }
  const tids = new Set([...Object.keys(byTid), 'main']);
  for (const tid of tids) {
    const rows = byTid[tid] || [], sum = teacherSummary(tid, rows, now);
    const slim = rows.map(({ hours, ...r }) => r).sort((p, q) => q.waiting - p.waiting || p.lastActive - q.lastActive).slice(0, 300);
    await db.doc('teacherStats/' + safeId(tid)).set({ ...sum, rows: slim });
  }
  return tids.size;
}

module.exports = { DEFAULTS, config, dayKey, level, levelStart, scoreEvents, entryEvents, reviewEvents, homeworkEvents, award, spend, studentRow, teacherSummary, refreshStats, fresh, words };
