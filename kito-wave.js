// One greeting per page load. Button presses can replay it at any time.
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clips = new Map();
  let welcomed = false, observer, timer, stop, request = 0;

  function unwatch() {
    observer?.disconnect();
    observer = null;
    clearTimeout(timer);
  }

  function clipFor(path) {
    if (!clips.has(path)) {
      clips.set(path, fetch(path).then(response => {
        if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw new Error('Kito clip unavailable');
        return response.blob();
      }).catch(() => { clips.delete(path); return null; }));
    }
    return clips.get(path);
  }

  async function play(container, welcome = false) {
    if (!container || reduced.matches) return;
    stop?.();
    const still = container.querySelector('img');
    if (!still || still.closest('.is-care')) return;
    const id = ++request;
    unwatch();
    if (!welcome) welcomed = true;
    // Use the matching wave for the displayed outfit, including the legacy PNG fallback.
    const src = still.getAttribute('src');
    const path = src.replace(/happy(?:-640)?\.(?:webp|png)$/, 'wave.webp');
    if (path === src) return;
    const blob = await clipFor(path);
    if (!blob || id !== request || !still.isConnected || reduced.matches || document.hidden) return;

    // A fresh URL restarts the single-play WebP, even on a rapid second tap.
    // Keep the static image in place until the animation is ready.
    const url = URL.createObjectURL(blob);
    const wave = new Image();
    wave.alt = '';
    wave.className = 'kito-waving';
    let end;
    stop = () => {
      clearTimeout(end);
      wave.onload = wave.onerror = null;
      if (wave.isConnected) wave.replaceWith(still);
      URL.revokeObjectURL(url);
      stop = null;
    };
    wave.onerror = () => { clips.delete(path); stop(); };
    wave.onload = () => {
      if (!still.isConnected || reduced.matches || document.hidden) return stop();
      welcomed = true;
      unwatch();
      still.replaceWith(wave);
      end = setTimeout(stop, 2450); // 59 frames at 25 fps, ending in the idle pose
    };
    wave.src = url;
  }

  function watch(root) {
    unwatch();
    if (welcomed || reduced.matches || document.hidden || !('IntersectionObserver' in window)) return;
    const targets = root.querySelectorAll('#b2-kito, button.new-year-kito, .kito-home:not(.care) .kito-wave');
    if (!targets.length) return;
    const visible = new Set();
    const io = observer = new IntersectionObserver(entries => {
      if (io !== observer || welcomed) return;
      for (const e of entries) {
        if (e.intersectionRatio >= .6) visible.add(e.target);
        else visible.delete(e.target);
      }
      clearTimeout(timer);
      // Let the guest slide-in and initial dashboard updates settle first.
      const first = [...targets].find(el => visible.has(el));
      if (first) timer = setTimeout(() => {
        if (first.isConnected && !document.hidden && !welcomed) play(first, true);
      }, 500);
    }, {threshold: .6});
    targets.forEach(el => io.observe(el));
  }

  function sync() {
    if (document.hidden || reduced.matches) {
      ++request;
      unwatch();
      stop?.();
    } else if (!welcomed) watch(document);
  }
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener?.('change', sync);
  window.KitoWave = {watch, play};
})();
