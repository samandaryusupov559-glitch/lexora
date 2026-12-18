/* Lexora guest page, night and day: motion, letters sky, lesson demo, reviews and Kito.
   index.html calls initGuestB2(root, tr, mode) after it draws the page and b2Teardown() when the page is left. */
(function () {
  'use strict';

  /* Real reviews. To add one, copy a block and fill in name, role and text. Four or more start a slow marquee. */
  const REVIEWS = [
    {
      name: 'Feruzbek',
      role: 'Ingliz tili o‘rganuvchisi, A2',
      text: 'Lexora platformasidan foydalanish menga juda yoqdi. Ingliz tilini o‘rganish uchun barcha kerakli imkoniyatlar bir joyda jamlangan. Ayniqsa, kundalik yozish, xatolarim bo‘yicha batafsil tavsiyalar olish, yangi so‘zlarni o‘rganish va testlar orqali bilimlarimni mustahkamlash imkoniyatlari menga ma’qul keldi. Platforma sodda, qulay va o‘qishga bo‘lgan motivatsiyani oshiradi. O‘z natijalarimni kuzatib borishim ham juda foydali. Lexora jamoasiga katta rahmat! Platformaning kelajakda yanada rivojlanishiga tilakdoshman va ingliz tilini o‘rganmoqchi bo‘lganlarga tavsiya qilaman.'
    },
    {
      name: 'Vazira',
      role: 'Ingliz tili o‘rganuvchisi',
      text: 'Lexora orqali ingliz tilini o‘rganish men uchun ancha qiziqarli va samarali bo‘lib bormoqda. Menga ayniqsa darsdan tashqari vaqtlarda ham mustaqil shug‘ullanish, topshiriqlarni bajarish va ustozimdan tavsiyalar olish imkoniyati yoqdi. Platformadan foydalanish davomida o‘zimga bo‘lgan ishonchim ortib, ingliz tilini o‘rganishga bo‘lgan qiziqishim yanada oshdi. Lexora o‘z ustimda muntazam ishlashimga yordam bermoqda. Bunday qulay imkoniyatlarni yaratganingiz uchun katta rahmat!'
    },
    {
      name: 'Dilso‘z',
      role: 'Ingliz tili o‘qituvchisi',
      text: 'O‘qituvchi sifatida Lexora platformasining ta’lim jarayonini samarali tashkil etish uchun yaratgan imkoniyatlarini yuqori baholayman. O‘quvchilarga individual topshiriqlar berish, ularning natijalarini kuzatish va zaif tomonlarini aniqlash ancha qulay. Ayniqsa, platformaning o‘qituvchilarga mustaqil ishlash va o‘z ta’lim uslublaridan foydalanish imkoniyatini berishi menga yoqdi. Lexora nafaqat o‘quvchilar, balki o‘z faoliyatini zamonaviy tarzda tashkil etishni istagan o‘qituvchilar uchun ham foydali platforma, deb hisoblayman.'
    }
    // { name: 'Ism Familiya', role: 'B1, IELTS tayyorlov', text: 'Fikr matni…' },
  ];

  let down = [];
  let played = false;
  let onMode = null;

  window.b2Teardown = function () {
    down.splice(0).forEach(f => { try { f(); } catch (e) { /* ignore */ } });
    onMode = null;
    document.body.classList.remove('b2-page');
    delete document.body.dataset.b2;
  };

  window.b2Refresh = function (mode) {
    document.querySelectorAll('.b2').forEach(e => { e.dataset.mode = mode; });
    if (document.body.classList.contains('b2-page')) document.body.dataset.b2 = mode;
    if (onMode) onMode();
  };

  window.initGuestB2 = function (root, tr, mode) {
    window.b2Teardown();
    const b2 = root.querySelector('.b2');
    if (!b2) return;
    const d = document;
    const q = s => b2.querySelector(s);
    const qa = s => [...b2.querySelectorAll(s)];
    const ac = new AbortController();
    const sig = { signal: ac.signal };
    const timers = new Set();
    let alive = true;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    down.push(() => { alive = false; ac.abort(); timers.forEach(clearTimeout); timers.clear(); });

    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    const resume = played; played = true;

    d.body.classList.add('b2-page');
    d.body.dataset.b2 = mode;
    b2.dataset.mode = mode;
    b2.classList.add('b2-js');
    if (resume) b2.classList.add('b2-resume');
    const cs = getComputedStyle(b2);
    const tok = n => cs.getPropertyValue(n).trim();

    /* the page is full width even though the app wraps it in a margin */
    function bleed() {
      const p = b2.parentElement; if (!p) return;
      b2.style.marginLeft = '0'; b2.style.marginRight = '0';
      const r = p.getBoundingClientRect(), cw = d.documentElement.clientWidth;
      b2.style.marginLeft = (-r.left) + 'px'; b2.style.marginRight = (-(cw - r.right)) + 'px';
    }
    bleed(); addEventListener('resize', bleed, sig);

    /* reviews */
    const box = q('#b2-revs');
    if (box && REVIEWS.length) {
      REVIEWS.forEach(r => {
        const f = d.createElement('figure'); f.className = 'b2-rev b2-rv';
        const bq = d.createElement('blockquote'); bq.textContent = r.text;
        const c = d.createElement('figcaption'), av = d.createElement('span');
        av.className = 'b2-av'; av.setAttribute('aria-hidden', 'true'); av.textContent = (r.name || '?').trim().charAt(0).toUpperCase();
        const w = d.createElement('span'), b = d.createElement('b'), s = d.createElement('small');
        b.textContent = r.name; s.textContent = r.role || ''; w.append(b, s); c.append(av, w); f.append(bq, c); box.append(f);
      });
      if (REVIEWS.length < 3) box.dataset.n = REVIEWS.length;
      const rs = [...box.children]; rs.forEach((r, i) => r.style.setProperty('--k', i));
      if (REVIEWS.length >= 4 && !calm) {
        const vp = d.createElement('div'); vp.className = 'b2-revs-vp'; box.before(vp); vp.append(box);
        box.classList.add('b2-run'); box.style.setProperty('--dur', (rs.length * 9) + 's');
        rs.forEach(r => { const c = r.cloneNode(true); c.setAttribute('aria-hidden', 'true'); box.append(c); });
      }
    } else if (box) { box.closest('section')?.remove(); }

    /* headline: letters blur in one by one */
    const h1 = q('#b2-h1');
    if (h1 && !calm && !resume) {
      h1.setAttribute('aria-label', h1.textContent); let i = 0;
      const walk = n => { [...n.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const frag = d.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(tk => {
            if (!tk) return;
            if (/^\s+$/.test(tk)) { frag.append(' '); return; }
            const w = d.createElement('span'); w.className = 'b2-w'; w.setAttribute('aria-hidden', 'true');
            [...tk].forEach(ch => { const s = d.createElement('span'); s.className = 'b2-ch'; s.style.setProperty('--i', i++); s.textContent = ch; w.append(s); });
            frag.append(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1) walk(c);
      }); };
      walk(h1);
    }

    /* greeting belt */
    const trk = q('#b2-tr1');
    if (trk) { const words = ['Salom', 'Hello', 'Привет', 'Hola', 'Bonjour', 'Hallo', 'Ciao', '你好', 'こんにちは', 'Merhaba', 'Olá', '안녕하세요'];
      for (let k = 0; k < 2; k++) words.forEach(w => { const s = d.createElement('span'); s.textContent = w; trk.append(s); }); }

    /* reveal on scroll */
    const items = qa('.b2-rv');
    if (calm || resume || !('IntersectionObserver' in window)) items.forEach(e => e.classList.add('b2-in'));
    else {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('b2-in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
      items.forEach((e, i) => { e.style.setProperty('--d', (i % 4) * 90 + 'ms'); io.observe(e); });
      down.push(() => io.disconnect());
    }

    /* progress bar and the three-step story */
    const bar = q('#b2-bar');
    const steps = q('#b2-steps');
    let stepEls = [], scenes = [];
    if (steps) {
      stepEls = [...steps.querySelectorAll('.b2-step')]; scenes = qa('#b2-vis .b2-scene');
      stepEls.forEach((st, i) => { const m = scenes[i].cloneNode(true); m.className = scenes[i].className.replace(' b2-on', '') + ' b2-scene-m b2-on'; st.append(m); });
    }
    let tick = false;
    function onScroll() {
      const y = scrollY, max = d.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
      if (steps) {
        const r = steps.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * .62 - r.top) / r.height)); steps.style.setProperty('--p', p.toFixed(3));
        let ci = -1; stepEls.forEach((s, i) => { const b = s.getBoundingClientRect(); if (b.top + b.height / 2 < innerHeight * .62) ci = i; });
        if (ci < 0 && stepEls[0] && stepEls[0].getBoundingClientRect().top < innerHeight * .8) ci = 0;
        stepEls.forEach((s, i) => { s.classList.toggle('b2-on', i <= ci); s.classList.toggle('b2-cur', i === ci); });
        scenes.forEach((sc, i) => sc.classList.toggle('b2-on', i === Math.max(ci, 0)));
      }
      tick = false;
    }
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true, signal: ac.signal });
    addEventListener('resize', onScroll, sig); onScroll();

    /* sliding pill behind the student / teacher tabs (the app switches the tabs itself) */
    const tabs = qa('[role=tab]'), pill = q('#b2-pill');
    if (pill && tabs.length) {
      const sel = () => tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0];
      const place = () => { const t = sel(), w0 = tabs[0].offsetWidth; if (!w0) return; pill.style.width = w0 + 'px'; pill.style.transform = 'translateX(' + (t.offsetLeft - 4) + 'px) scaleX(' + (t.offsetWidth / w0) + ')'; };
      const mo = new MutationObserver(place); tabs.forEach(t => mo.observe(t, { attributes: true, attributeFilter: ['aria-selected'] }));
      down.push(() => mo.disconnect());
      place(); addEventListener('resize', place, sig); d.fonts && d.fonts.ready && d.fonts.ready.then(() => alive && place());
    }

    /* live lesson card: types, corrects, repeats */
    const msgs = q('#b2-msgs');
    if (msgs) {
      const script = [
        { w: 't', h: 'How was your weekend?' },
        { w: 's', h: 'I <s>go</s> to the park.', fix: true },
        { w: 't', h: 'Nice! Try the past tense.' },
        { w: 's', h: 'I <ins>went</ins> to the park.' }
      ];
      const sleep = ms => new Promise(r => later(r, ms));
      const bubble = o => { const m = d.createElement('div'); m.className = 'b2-msg b2-' + o.w; msgs.append(m); return m; };
      if (calm) { script.forEach(o => { const m = bubble(o); m.innerHTML = o.h; m.classList.add('b2-show'); }); }
      else {
        msgs.style.transition = 'opacity .5s';
        (async function loop() {
          while (alive) {
            msgs.textContent = '';
            for (const o of script) {
              if (!alive) return;
              const m = bubble(o); m.innerHTML = '<span class="b2-dots"><i></i><i></i><i></i></span>'; requestAnimationFrame(() => m.classList.add('b2-show'));
              await sleep(o.w === 't' ? 900 : 1200);
              m.innerHTML = o.h;
              if (o.fix) { await sleep(500); if (!alive) return; const f = d.createElement('div'); f.className = 'b2-fix'; f.textContent = tr('b2.fix'); m.after(f); requestAnimationFrame(() => f.classList.add('b2-show')); await sleep(1300); }
              else await sleep(900);
            }
            await sleep(3600); if (!alive) return; msgs.style.opacity = 0; await sleep(500); msgs.style.opacity = 1;
          }
        })();
      }
    }

    /* sky of letters from many alphabets: drift and scatter away from the cursor */
    const cv = q('#b2-sky'), mouse = { x: -9999, y: -9999 };
    if (cv && !calm) {
      const cx = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, gl = [], cols = [];
      const readCols = () => { cols = [tok('--b2-brand-word'), tok('--b2-violet'), tok('--b2-coral-2'), tok('--b2-mint')]; gl.forEach(g => { g.c = cols[(Math.random() * cols.length) | 0]; }); };
      const bank = ['A', 'B', 'Ö', 'Ğ', 'ß', 'Ñ', 'É', 'Ç', 'Ø', 'Å', 'Я', 'Ж', 'Ш', 'Ю', 'あ', 'ア', '你', '好', '한', 'ق', 'ع', 'अ', 'Σ', 'Ω', 'Hello', 'Salom', 'Hola', 'Ciao', 'Привет', 'Merhaba', 'Bonjour', 'Hallo', '你好', 'Olá', '?', '!', '“', '”'];
      const size = () => { dpr = Math.min(Math.max(devicePixelRatio || 1, 1), 3); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = Math.round(Math.min(46, Math.max(18, W * H / 26000)));
        gl = Array.from({ length: n }, () => { const z = Math.random(); return { t: bank[(Math.random() * bank.length) | 0], x: Math.random() * W, y: Math.random() * H, z, sz: 14 + z * 34, vy: -(.12 + z * .42), ph: Math.random() * 6.28, sw: .3 + Math.random() * .6, rot: (Math.random() - .5) * .5, vx: 0, c: '' }; });
        readCols(); };
      size(); addEventListener('resize', size, sig);
      onMode = readCols;
      let run = !d.hidden, tt = 0;
      d.addEventListener('visibilitychange', () => { run = !d.hidden; if (run) frame(); }, sig);
      const font = () => tok('--b2-f-display');
      function frame() {
        if (!alive || !run) return;
        tt += .016; cx.clearRect(0, 0, W, H); cx.textAlign = 'center'; cx.textBaseline = 'middle';
        const f = font(), hot = tok('--b2-coral-2'), glow = tok('--b2-coral');
        for (const g of gl) {
          const dx = g.x - mouse.x, dy = g.y - mouse.y, dd = dx * dx + dy * dy, R = 26000;
          let heat = 0; if (dd < R) { heat = 1 - dd / R; const m = Math.sqrt(dd) + 1; g.vx += dx / m * heat * .9; g.y += dy / m * heat * 1.4; }
          g.vx *= .94; g.x += g.vx + Math.sin(tt * g.sw + g.ph) * .25; g.y += g.vy;
          if (g.y < -60) { g.y = H + 60; g.x = Math.random() * W; } if (g.x < -80) g.x = W + 80; if (g.x > W + 80) g.x = -80;
          cx.save(); cx.translate(g.x, g.y); cx.rotate(g.rot + Math.sin(tt * g.sw + g.ph) * .12 + heat * .6);
          cx.font = (g.t.length > 2 ? 700 : 800) + ' ' + (g.t.length > 2 ? g.sz * .62 : g.sz) + 'px ' + f;
          const day = b2.dataset.mode === 'day';
          cx.globalAlpha = day ? (.07 + g.z * .2) * .5 + heat * .45 : .07 + g.z * .2 + heat * .6;
          cx.fillStyle = heat > .08 ? hot : g.c; if (heat > .08) { cx.shadowColor = glow; cx.shadowBlur = 18 * heat; }
          cx.fillText(g.t, 0, 0); cx.restore();
        }
        cx.globalAlpha = 1; requestAnimationFrame(frame);
      }
      frame();
    } else if (cv) { cv.remove(); }

    /* pointer: glow, stage tilt, magnetic buttons, spotlight cards */
    const glowEl = q('#b2-glow'); let gx = 0, gy = 0, tx = 0, ty = 0;
    addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; tx = e.clientX; ty = e.clientY; if (glowEl) glowEl.classList.add('b2-on'); }, { passive: true, signal: ac.signal });
    d.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; }, sig);
    if (glowEl && fine && !calm) (function gloop() { if (!alive) return; gx += (tx - gx) * .12; gy += (ty - gy) * .12; glowEl.style.transform = 'translate3d(' + gx + 'px,' + gy + 'px,0)'; requestAnimationFrame(gloop); })();
    const stage = q('#b2-stage'), tilt = q('#b2-tilt');
    if (stage && tilt) {
      if (fine) {
        stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          tilt.style.setProperty('--ry', (x * 16) + 'deg'); tilt.style.setProperty('--rx', (-y * 14) + 'deg'); tilt.style.setProperty('--mx', (x * -1).toFixed(3)); tilt.style.setProperty('--my', (y * -1).toFixed(3)); }, sig);
        stage.addEventListener('pointerleave', () => { ['--rx', '--ry', '--mx', '--my'].forEach(k => tilt.style.setProperty(k, 0)); }, sig);
      } else if (!calm) {
        (function sway(t) { if (!alive) return; const s = Math.sin(t / 1800), c = Math.cos(t / 2300), k = innerWidth < 700 ? .25 : 1;
          tilt.style.setProperty('--ry', (s * 9 * k) + 'deg'); tilt.style.setProperty('--rx', (c * 5 * k) + 'deg');
          tilt.style.setProperty('--mx', innerWidth < 700 ? 0 : s.toFixed(3)); tilt.style.setProperty('--my', innerWidth < 700 ? 0 : c.toFixed(3)); requestAnimationFrame(sway); })(0);
      }
    }
    if (fine) {
      d.addEventListener('pointermove', e => { const c = e.target.closest && e.target.closest('.b2-rev'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--px', ((e.clientX - r.left) / r.width * 100) + '%'); c.style.setProperty('--py', ((e.clientY - r.top) / r.height * 100) + '%'); }, { passive: true, signal: ac.signal });
      qa('[data-fx]').forEach(c => {
        c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          c.style.setProperty('--px', (x * 100) + '%'); c.style.setProperty('--py', (y * 100) + '%'); c.style.setProperty('--ry', ((x - .5) * 8) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 8) + 'deg'); }, sig);
        c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); }, sig);
      });
      qa('[data-mag]').forEach(b => {
        b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .22) + 'px,' + ((e.clientY - r.top - r.height / 2) * .3) + 'px)'; }, sig);
        b.addEventListener('pointerleave', () => { b.style.transform = ''; }, sig);
      });
    }

    /* Kito: a guide fox who says something for each part of the page */
    const k = q('#b2-kito'), say = q('#b2-kSay');
    if (k && say) {
      const msg = [['lx-how', 'b2.kYol'], ['lx-feat', 'b2.kImkon'], ['lx-who', 'b2.kKim'], ['teachers', 'b2.kUstoz'], ['lx-rev', 'b2.kFikr'], ['lx-faq', 'b2.kSavol'], ['b2-boshla', 'b2.kBoshla']];
      const bank = ['Hello', 'Salom', 'Hola', 'Ciao', 'Привет', '你好', 'Merhaba', 'Hallo', 'Bonjour', 'Olá'];
      let cur = '', hideT = 0, typeT = 0;
      const speak = (t, ms) => { clearTimeout(hideT); clearInterval(typeT); k.classList.add('b2-talk'); say.textContent = ''; let i = 0;
        if (calm) say.textContent = t; else typeT = setInterval(() => { say.textContent = t.slice(0, ++i); if (i >= t.length) clearInterval(typeT); }, 24);
        hideT = later(() => k.classList.remove('b2-talk'), ms || 4800); };
      down.push(() => { clearInterval(typeT); clearTimeout(hideT); });
      const hero = q('.b2-hero');
      const where = () => {
        if (!hero) return;
        const hb = hero.getBoundingClientRect().bottom;
        if (hb < innerHeight * .35) k.classList.add('b2-in'); else { k.classList.remove('b2-in', 'b2-talk'); cur = ''; return; }
        let now = ''; msg.forEach(([id]) => { const e = d.getElementById(id); if (e && e.getBoundingClientRect().top < innerHeight * .5) now = id; });
        if (now && now !== cur) { const key = msg.find(m => m[0] === now)[1]; const first = !cur; cur = now; later(() => speak(tr(key)), first ? 900 : 200); }
      };
      let tk = false; addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { where(); tk = false; }); } }, { passive: true, signal: ac.signal }); where();
      if (!calm) addEventListener('pointermove', e => { const r = k.getBoundingClientRect(); const dx = (e.clientX - (r.left + r.width / 2)) / innerWidth; k.style.setProperty('--lean', Math.max(-8, Math.min(8, dx * 14)) + 'deg'); }, { passive: true, signal: ac.signal });
      k.addEventListener('click', () => {
        k.classList.remove('b2-hop'); void k.offsetWidth; k.classList.add('b2-hop'); later(() => k.classList.remove('b2-hop'), 850);
        const n = calm ? 0 : 3;
        for (let i = 0; i < n; i++) { const w = d.createElement('span'); w.className = 'b2-k-word'; w.textContent = bank[(Math.random() * bank.length) | 0];
          w.style.setProperty('--dx', ((Math.random() - .9) * 140) + 'px'); w.style.setProperty('--r', ((Math.random() - .5) * 30) + 'deg'); w.style.animationDelay = (i * .18) + 's'; k.append(w); later(() => w.remove(), 2500); }
        const lines = ['b2.kc1', 'b2.kc2', 'b2.kc3', 'b2.kc4']; speak(tr(lines[(Math.random() * lines.length) | 0]), 3600);
      }, sig);
    }
  };
})();
