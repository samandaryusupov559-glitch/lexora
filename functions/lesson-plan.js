// Occurrences of the teacher's lesson plan (lessonPlan/{tid}.items) in Tashkent time (UTC+5, no DST).
// item = {id,title,kind:'weekly'|'once',days:[0-6],date:'YYYY-MM-DD',time:'HH:MM',dur,uids,lgName}
const TZ_MS = 5 * 3600e3;
const pad = n => String(n).padStart(2, '0');
function occurrences(items, now, days = 1) {
  const out = [], base = new Date(now + TZ_MS);
  for (let i = 0; i < days; i++) {
    const d = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate() + i));
    const date = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`, wd = d.getUTCDay();
    for (const it of items || []) {
      if (!it || !/^\d{1,2}:\d{2}$/.test(it.time || '')) continue;
      const hit = it.kind === 'once' ? it.date === date : Array.isArray(it.days) && it.days.includes(wd);
      if (!hit) continue;
      const [h, m] = it.time.split(':').map(Number), start = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m) - TZ_MS;
      const dur = Math.max(15, Math.min(240, +it.dur || 60)), e = new Date(start + dur * 60000 + TZ_MS);
      out.push({ it, date, start, end: start + dur * 60000, from: `${pad(h)}:${pad(m)}`, to: `${pad(e.getUTCHours())}:${pad(e.getUTCMinutes())}` });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}
module.exports = { occurrences };
