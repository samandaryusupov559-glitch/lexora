// Anki-style review scheduling. Each card has an independent due date and ease.
// This intentionally does not claim to implement Anki's FSRS optimizer.
function scheduleCard(previous, grade, now = Date.now()) {
  const p = previous && typeof previous === 'object' ? previous : {};
  const ease = Math.max(1.3, Math.min(3.0, Number(p.ease) || 2.5));
  const interval = Math.max(0, Number(p.interval) || 0); // days; 0 = learning
  const reps = Math.max(0, Number(p.reps) || 0);
  const lapses = Math.max(0, Number(p.lapses) || 0);
  const day = 86400000;
  let nextEase = ease, nextInterval = interval, delay;
  if (grade === 'again') {
    nextEase = Math.max(1.3, ease - .2);
    nextInterval = 0;
    delay = 60 * 1000;
  } else if (grade === 'hard') {
    nextEase = Math.max(1.3, ease - .15);
    if (interval) { nextInterval = Math.max(1, Math.round(interval * 1.2)); delay = nextInterval * day; }
    else { nextInterval = 0; delay = 10 * 60 * 1000; }
  } else if (grade === 'good' || grade === 'easy') {
    nextEase = grade === 'easy' ? Math.min(3, ease + .15) : ease;
    nextInterval = interval ? Math.max(interval + 1, Math.round(interval * nextEase * (grade === 'easy' ? 1.3 : 1))) : (grade === 'easy' ? 4 : 1);
    nextInterval = Math.min(nextInterval, 36500);
    delay = nextInterval * day;
  } else throw new Error('Invalid flashcard grade');
  return { due: now + delay, interval: nextInterval, ease: nextEase,
    reps: reps + (grade === 'again' ? 0 : 1), lapses: lapses + (grade === 'again' ? 1 : 0), last: now };
}

function dueCardIndices(count, records, now = Date.now()) {
  return Array.from({length: count}, (_, i) => i).filter(i => {
    const card = records?.[i];
    // Previous releases stored a numeric 'box'. Give those cards a first scheduled review.
    return !card || typeof card !== 'object' || !Number.isFinite(+card.due) || +card.due <= now;
  });
}

function nextCardDue(count, records, now = Date.now()) {
  const dates = Array.from({length: count}, (_, i) => +records?.[i]?.due).filter(t => Number.isFinite(t) && t > now);
  return dates.length ? Math.min(...dates) : null;
}

module.exports={scheduleCard,dueCardIndices,nextCardDue};
