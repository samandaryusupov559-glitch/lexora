/* Lexora snow — soft, layered, depth-of-field snowfall on one fixed canvas.
 *
 * - Three depth layers (far / mid / near): size, speed, blur and opacity grow with depth.
 * - Flakes are pre-rendered sprites (soft bokeh discs and a few six-arm crystals), so each
 *   frame is only drawImage calls.
 * - Wind drifts slowly and gusts; every flake also sways on its own phase; the pointer adds
 *   a gentle parallax. Dark and light themes get different sprites so flakes read on cream.
 * - Pauses in hidden tabs, sleeps for prefers-reduced-motion, scales the count to the screen
 *   and backs off by itself on slow devices.
 *
 * Shown from 1 Dec to 20 Jan. ?snow=1 forces it on, ?snow=0 turns it off for this device,
 * localStorage 'lexora:snow' = 'on' | 'off' remembers the choice.
 */
(function () {
  'use strict';
  if (window.LexoraSnow) return;

  var KEY = 'lexora:snow';
  function readPref() {
    try {
      var q = new URLSearchParams(location.search).get('snow');
      if (q === '1' || q === '0') { localStorage.setItem(KEY, q === '1' ? 'on' : 'off'); }
      return localStorage.getItem(KEY);
    } catch (e) { return null; }
  }
  function inSeason() {
    var d = new Date(), m = d.getMonth(), day = d.getDate();
    return m === 11 || (m === 0 && day <= 20);
  }
  function wanted() {
    var p = readPref();
    if (p === 'off') return false;
    if (p === 'on') return true;
    return inSeason();
  }

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  var canvas, ctx, W = 0, H = 0, dpr = 1;
  var flakes = [], sprites = {}, raf = 0, running = false;
  var last = 0, time = 0, fadeIn = 0, slowFrames = 0, quality = 1;
  var px = 0, py = 0, tx = 0, ty = 0; // pointer parallax (-1..1)
  var dark = false;

  // depth layers: [share of flakes, size px, fall px/s, alpha, sway px, parallax px]
  var LAYERS = [
    { n: .46, s: [1.8, 3.2], v: [26, 42],  a: [.55, .85], sway: 10, par: 4,  blur: 0 },
    { n: .38, s: [3.4, 5.6], v: [44, 68],  a: [.65, .95], sway: 18, par: 10, blur: 0 },
    { n: .16, s: [7.0, 13],  v: [78, 118], a: [.40, .70], sway: 30, par: 22, blur: 1 }
  ];

  function rnd(a, b) { return a + Math.random() * (b - a); }

  function isDark() {
    var t = document.documentElement.getAttribute('data-theme');
    if (t === 'dark') return true;
    if (t === 'light') return false;
    return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  }

  /* ---------- sprites ---------- */
  function mk(size) {
    var c = document.createElement('canvas');
    c.width = c.height = size; return c;
  }
  function disc(size, soft) {
    var c = mk(size), g = c.getContext('2d'), r = size / 2;
    var core = dark ? '255,255,255' : '246,250,255';
    var edge = dark ? '200,222,255' : '96,138,205';
    var gr = g.createRadialGradient(r, r, 0, r, r, r);
    gr.addColorStop(0, 'rgba(' + core + ',1)');
    gr.addColorStop(soft ? .28 : .55, 'rgba(' + core + ',' + (soft ? .75 : .95) + ')');
    gr.addColorStop(soft ? .7 : .86, 'rgba(' + edge + ',' + (soft ? .3 : .55) + ')');
    gr.addColorStop(1, 'rgba(' + edge + ',0)');
    g.fillStyle = gr; g.beginPath(); g.arc(r, r, r, 0, 6.2832); g.fill();
    if (!dark) { // faint cool rim so white flakes still read on cream
      g.strokeStyle = 'rgba(86,126,196,.5)'; g.lineWidth = Math.max(1, size * .04);
      g.beginPath(); g.arc(r, r, r * (soft ? .5 : .62), 0, 6.2832); g.stroke();
    }
    return c;
  }
  function crystal(size, seed) {
    var c = mk(size), g = c.getContext('2d'), r = size / 2;
    g.translate(r, r);
    var ink = dark ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,1)';
    var rim = dark ? 'rgba(190,215,255,.9)' : 'rgba(78,118,190,.95)';
    var len = r * .86, branch = .42 + (seed % 3) * .08;
    function arm(stroke, w) {
      g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = 'round';
      for (var i = 0; i < 6; i++) {
        g.save(); g.rotate(i * Math.PI / 3);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -len);
        g.moveTo(0, -len * .5); g.lineTo(len * branch * .55, -len * (.5 + branch * .55));
        g.moveTo(0, -len * .5); g.lineTo(-len * branch * .55, -len * (.5 + branch * .55));
        g.moveTo(0, -len * .78); g.lineTo(len * .2, -len * .93);
        g.moveTo(0, -len * .78); g.lineTo(-len * .2, -len * .93);
        g.stroke(); g.restore();
      }
    }
    if (!dark) arm(rim, Math.max(2, size * .09));
    g.shadowColor = dark ? 'rgba(170,205,255,.9)' : 'rgba(255,255,255,0)';
    g.shadowBlur = dark ? size * .12 : 0;
    arm(ink, Math.max(1, size * (dark ? .05 : .04)));
    return c;
  }
  function buildSprites() {
    dark = isDark();
    sprites = {
      hard: disc(32, false), soft: disc(64, true), bokeh: disc(128, true),
      crystals: [crystal(96, 0), crystal(96, 1), crystal(96, 2)]
    };
  }

  /* ---------- flakes ---------- */
  function spawn(f, anywhere) {
    var L = LAYERS[f.layer], size = rnd(L.s[0], L.s[1]);
    f.size = size;
    f.v = rnd(L.v[0], L.v[1]);
    f.a = rnd(L.a[0], L.a[1]);
    f.x = rnd(-40, W + 40);
    f.y = anywhere ? rnd(-20, H + 20) : -size * 2 - rnd(0, 60);
    f.ph = rnd(0, 6.2832);
    f.fr = rnd(.35, 1.0);            // sway frequency
    f.rot = rnd(0, 6.2832);
    f.vr = rnd(-.9, .9);             // spin, rad/s
    f.tw = rnd(.6, 1.6);             // twinkle speed
    f.kind = 0;
    if (f.layer === 2) f.kind = Math.random() < .3 ? 2 : 3;               // bokeh or crystal
    else if (f.layer === 1) f.kind = Math.random() < .18 ? 2 : 1;          // some crystals
    else f.kind = 0;
    f.cr = (Math.random() * 3) | 0;
    if (f.kind === 2 && f.layer === 1) f.size = Math.max(f.size, 6.5);       // crystals need room
    return f;
  }
  function targetCount() {
    var area = W * H, base = Math.min(230, Math.max(50, area / 6200));
    var cores = navigator.hardwareConcurrency || 4;
    if (cores <= 2) base *= .65;
    if (W < 640) base *= .7;
    return Math.round(base * quality);
  }
  function populate() {
    var n = targetCount(), out = [];
    for (var l = 0; l < LAYERS.length; l++) {
      var k = Math.round(n * LAYERS[l].n);
      for (var i = 0; i < k; i++) out.push(spawn({ layer: l }, true));
    }
    flakes = out;
  }

  /* ---------- loop ---------- */
  function wind(t) { // px/s, slow drift + gusts
    return Math.sin(t * .11) * 14 + Math.sin(t * .37 + 1.3) * 9 + Math.max(0, Math.sin(t * .05 + .4)) * 22 - 6;
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!last) last = now;
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    if (dt <= 0) return;
    time += dt; fadeIn = Math.min(1, fadeIn + dt / 2.2);

    // adaptive quality: step down when frames stay slow
    if (dt > .026) { if (++slowFrames > 50 && quality > .45) { quality -= .18; slowFrames = 0; populate(); } }
    else if (slowFrames > 0) slowFrames--;

    px += (tx - px) * Math.min(1, dt * 3); py += (ty - py) * Math.min(1, dt * 3);
    var w = wind(time);

    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i], L = LAYERS[f.layer], depth = (f.layer + 1) / 3;
      f.y += f.v * dt;
      f.x += (w * (.35 + depth * .9)) * dt;
      f.rot += f.vr * dt;
      var sx = f.x + Math.sin(time * f.fr + f.ph) * L.sway - px * L.par;
      var sy = f.y - py * L.par * .5;
      if (f.y > H + f.size * 2 || sx < -80 || sx > W + 80) {
        if (sx < -80 || sx > W + 80) { f.x = sx < 0 ? W + 30 : -30; f.y = rnd(-20, H * .9); }
        else spawn(f, false);
        continue;
      }
      // twinkle + fade near the bottom so flakes melt instead of vanishing
      var tw = .86 + .14 * Math.sin(time * f.tw + f.ph);
      var melt = sy > H * .9 ? Math.max(0, (H - sy) / (H * .1)) : 1;
      var alpha = f.a * tw * melt * fadeIn;
      if (alpha < .01) continue;
      ctx.globalAlpha = alpha;
      var s = f.size, img;
      if (f.kind === 0) img = sprites.hard;
      else if (f.kind === 1) img = sprites.soft;
      else if (f.kind === 2) img = f.layer === 2 ? sprites.bokeh : sprites.crystals[f.cr];
      else img = sprites.crystals[f.cr];
      if (img === sprites.crystals[f.cr]) {
        var cs = f.layer === 2 ? s * 1.7 : s * 1.9;
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(f.rot);
        ctx.drawImage(img, -cs / 2, -cs / 2, cs, cs); ctx.restore();
      } else {
        var ds = img === sprites.bokeh ? s * 2.2 : s * 1.7;
        ctx.drawImage(img, sx - ds / 2, sy - ds / 2, ds, ds);
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- plumbing ---------- */
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    populate();
  }
  function onMove(e) {
    var p = e.touches ? e.touches[0] : e; if (!p) return;
    tx = (p.clientX / W) * 2 - 1; ty = (p.clientY / H) * 2 - 1;
  }
  function onVis() { if (document.hidden) halt(); else if (!held && wanted() && !(reduce && reduce.matches)) begin(); }
  function onTheme() { if (!canvas) return; buildSprites(); }

  function begin() {
    if (running) return;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      canvas.className = 'lexora-snow';
      canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40;contain:strict';
      ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) { canvas = null; return; }
      document.body.appendChild(canvas);
      buildSprites(); resize();
      window.addEventListener('resize', resize, { passive: true });
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('touchmove', onMove, { passive: true });
      new MutationObserver(onTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      if (window.matchMedia) {
        var mq = matchMedia('(prefers-color-scheme: dark)');
        (mq.addEventListener ? mq.addEventListener('change', onTheme) : mq.addListener && mq.addListener(onTheme));
      }
    }
    canvas.style.display = '';
    running = true; last = 0; raf = requestAnimationFrame(frame);
  }
  function halt() {
    running = false; cancelAnimationFrame(raf);
  }
  function stop() {
    halt();
    if (canvas) { canvas.style.display = 'none'; ctx.clearRect(0, 0, W, H); }
  }
  function start() { if (!(reduce && reduce.matches)) begin(); }
  // temporary rest (e.g. during a video lesson); does not change the saved choice
  var held = false;
  function suspend() { if (held) return; held = true; if (canvas) { halt(); canvas.style.display = 'none'; ctx.clearRect(0, 0, W, H); } }
  function resume() { if (!held) return; held = false; if (wanted() && !document.hidden && !(reduce && reduce.matches)) begin(); }

  function init() {
    document.addEventListener('visibilitychange', onVis);
    if (reduce) { var ch = function () { reduce.matches ? stop() : (wanted() && begin()); };
      reduce.addEventListener ? reduce.addEventListener('change', ch) : reduce.addListener && reduce.addListener(ch); }
    if (wanted() && !held && !(reduce && reduce.matches)) begin();
  }

  window.LexoraSnow = {
    start: function () { try { localStorage.setItem(KEY, 'on'); } catch (e) {} start(); },
    stop: function () { try { localStorage.setItem(KEY, 'off'); } catch (e) {} stop(); },
    suspend: suspend, resume: resume,
    toggle: function () { return running ? (this.stop(), false) : (this.start(), true); },
    get running() { return running; }
  };

  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
