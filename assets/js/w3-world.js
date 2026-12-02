/* «عالم شخصية أجيال» — world engine.
   INTRO: the coral ج dot of the logo drips a droplet that falls, bounces and becomes «نقطة أجيال».
   COMPANION: one character that travels between the page's perches (data-perch), talks, can be tapped and dragged.
   Needs window.Nuqta (rig), window.AJ2 (logo, optional here) and window.NUQTA_LINES (all words). No other dependencies. */
(function (W, D) {
  'use strict';
  if (!W.Nuqta || W.__nqWorld) return;
  W.__nqWorld = true;
  W.W3World = W.W3World || {}; // tells the page's static fallback intro that the engine is here
  var N = W.Nuqta;

  /* ------------------------------------------------------------------ basics */
  var mq = W.matchMedia ? W.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var REDUCE = !!(mq && mq.matches);
  var INK = '#3F1236', CORAL = '#F4574F', GLOVE = '#FFFDF8';
  var UNITS = 134, VB_TOP = 128;               // Nuqta viewBox [-67,-128,134,134], ground y = 0
  var TIMING = {
    introStart: 360, swell: 460, pinch: 600, regrow: 460, settle: 200, inflate: 320, pop: 560, waveDelay: 260,
    runOffAfter: 3000, bubble: 3600, scrollSettle: 170, idleAfter: 12000, blinkMin: 3000, blinkMax: 6000
  };
  function now() { return W.performance && performance.now ? performance.now() : Date.now(); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function eOut(t) { return 1 - Math.pow(1 - t, 3); }
  function eInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function eIn(t) { return t * t * t; }
  function eBack(t) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function rect(el) { return el.getBoundingClientRect(); }
  function vw() { return D.documentElement.clientWidth || W.innerWidth; }
  function vh() { return W.innerHeight || D.documentElement.clientHeight; }
  function overlap(a, b) {
    var w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return w > 0 && h > 0 ? w * h : 0;
  }
  function box(l, t, r, b) { return { left: l, top: t, right: r, bottom: b, width: r - l, height: b - t }; }

  /* ------------------------------------------------------------------ words (NUQTA_LINES is the one editable file) */
  var FALLBACK = {
    greet: ['هلا بيك بعالم أجيال! تعال أفرّجك شنو عدنا.'],
    tap: ['هلا بيك، آني نقطة أجيال!', 'إذا عندك سؤال، خلّينا نسأل دكتورك.'],
    idle: ['آني هنا!'], celebrate: ['خلصت جلستك؟ تستاهل احتفال!'], drag: ['رجعت لمكاني!'], sections: {}
  };
  function lines(key) {
    var L = W.NUQTA_LINES || {};
    var a = L[key];
    return (a && a.length) ? a : FALLBACK[key] || [];
  }
  function sectionLines(key) { var L = W.NUQTA_LINES || {}; return (L.sections && L.sections[key]) || []; }
  var lastPick = {};
  function pick(key) {
    var a = lines(key);
    if (!a.length) return '';
    if (a.length === 1) return a[0];
    var i;
    do { i = Math.floor(Math.random() * a.length); } while (i === lastPick[key]);
    lastPick[key] = i;
    return a[i];
  }

  /* ------------------------------------------------------------------ one rAF loop
     Nuqta controllers each request their own frames. Controllers created here are captured so that
     this engine's single loop drives them (and stops driving them when nothing is visible or the tab is hidden).
     Every other requestAnimationFrame call on the page passes straight through. */
  var nativeRAF = W.requestAnimationFrame ? W.requestAnimationFrame.bind(W) : function (f) { return setTimeout(function () { f(now()); }, 16); };
  var recs = [], capture = null;
  W.requestAnimationFrame = function (fn) {
    if (capture) { capture.fn = fn; capture.pending = true; return 0; }
    for (var i = 0; i < recs.length; i++) if (recs[i].fn === fn) { recs[i].pending = true; return 0; }
    return nativeRAF(fn);
  };
  function gated(container, opts) {
    var rec = { fn: null, pending: false, active: true, ctl: null };
    capture = rec;
    try { rec.ctl = N.create(container, opts); } finally { capture = null; }
    recs.push(rec);
    return rec;
  }

  var tasks = [], running = false, frameNo = 0, wakeUntil = 0, stats = { ticks: 0, drives: 0 };
  function addTask(fn) { var t = { fn: fn, dead: false }; tasks.push(t); kick(); return t; }
  function anim(ms, step, done) {
    var t0 = now();
    return addTask(function (t) {
      var p = ms > 0 ? clamp((t - t0) / ms, 0, 1) : 1;
      step(p, t - t0);
      if (p >= 1) { if (done) done(); return false; }
      return true;
    });
  }
  function cancel(t) { if (t) t.dead = true; }
  function wake(ms) { wakeUntil = Math.max(wakeUntil, now() + (ms || 400)); kick(); }
  function kick() { if (!running && !D.hidden) { running = true; nativeRAF(tick); } }
  function wantBreath() { return !REDUCE && actor && actor.shown && actor.op > 0; }
  function tick() {
    var t = now();
    frameNo++; stats.ticks++;
    var list = tasks.slice();
    for (var i = 0; i < list.length; i++) {
      var k = list[i];
      if (k.dead) continue;
      var keep;
      try { keep = k.fn(t); } catch (e) { keep = false; if (W.console) console.error(e); }
      if (!keep) k.dead = true;
    }
    tasks = tasks.filter(function (x) { return !x.dead; });
    if (actor) actor.render();
    var busy = tasks.length > 0 || t < wakeUntil;
    var breathe = wantBreath();
    if (actor && actor.shown && (busy || (breathe && frameNo % 2 === 0))) {
      for (var j = 0; j < recs.length; j++) {
        var r = recs[j];
        if (r.active && r.pending) { r.pending = false; stats.drives++; r.fn(); }
      }
    }
    if (!D.hidden && (busy || breathe)) nativeRAF(tick); else running = false;
  }
  D.addEventListener('visibilitychange', function () { if (!D.hidden) { wake(300); } });

  /* ------------------------------------------------------------------ sound (only when #nq-sound is on; synthesised, no files) */
  var Snd = {
    ctx: null, on: false,
    ensure: function () {
      if (!this.ctx) { var AC = W.AudioContext || W.webkitAudioContext; if (!AC) return null; try { this.ctx = new AC(); } catch (e) { return null; } }
      if (this.ctx.state === 'suspended' && this.ctx.resume) this.ctx.resume();
      return this.ctx;
    },
    tone: function (type, f0, f1, dur, vol, wob) {
      if (!this.on) return;
      var c = this.ensure(); if (!c) return;
      var t = c.currentTime + 0.005, o = c.createOscillator(), g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
      if (wob) {
        var l = c.createOscillator(), lg = c.createGain();
        l.frequency.value = wob; lg.gain.value = f0 * 0.12; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.02);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + dur + 0.03);
    },
    pop: function () { this.tone('sine', 480, 1100, 0.09, 0.14); },
    plip: function (v) { this.tone('sine', 1250, 520, 0.08, 0.1 * (v || 1)); },
    boing: function () { this.tone('triangle', 190, 560, 0.3, 0.1, 18); },
    thud: function () { this.tone('sine', 210, 70, 0.13, 0.16); },
    blip: function () { this.tone('sine', 880, 980, 0.05, 0.05); }
  };
  function bindSound() {
    var b = $('#nq-sound');
    if (!b) return;
    Snd.on = b.getAttribute('aria-pressed') === 'true';
    b.addEventListener('click', function () {
      var before = b.getAttribute('aria-pressed') === 'true';
      setTimeout(function () { // the page may toggle aria-pressed itself; toggle here only if nobody did
        if ((b.getAttribute('aria-pressed') === 'true') === before) b.setAttribute('aria-pressed', before ? 'false' : 'true');
        Snd.on = b.getAttribute('aria-pressed') === 'true';
        if (Snd.on) { Snd.ensure(); Snd.pop(); }
      }, 0);
    });
  }

  /* ------------------------------------------------------------------ CSS (low specificity where the page may style the same things) */
  function injectCSS() {
    if ($('#nq-world-css')) return;
    var s = D.createElement('style');
    s.id = 'nq-world-css';
    s.textContent = [
      '#nq-layer{position:absolute;left:0;top:0;width:100%;height:0;z-index:60;pointer-events:none;overflow:hidden;overflow:clip}',
      '#nq-layer,#nq-layer *,#intro-stage .nq-anchor,#intro-stage .nq-anchor *,#intro-bubble,#intro-bubble::after{transition:none!important}',
      '.nq-anchor{position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0;will-change:transform;pointer-events:none}',
      '.nq-fig{position:absolute;pointer-events:none}',
      '.nq-fig>svg{position:absolute;left:0;top:0;width:100%!important;height:100%!important;overflow:visible}',
      '.nq-hit{position:absolute;display:block;pointer-events:auto;background:transparent;border:0;padding:0;margin:0;border-radius:46% 46% 40% 40%;cursor:grab;touch-action:none;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}',
      '.nq-hit:active{cursor:grabbing}',
      '.nq-hit:focus{outline:none}',
      '.nq-hit:focus-visible{outline:3px dashed ' + INK + ';outline-offset:5px}',
      '.nq-drip{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}',
      ':where(.nq-bubble,#intro-bubble){position:absolute;max-width:min(280px,calc(100vw - 32px));padding:10px 14px 11px;background:' + GLOVE + ';color:' + INK + ';border:3px solid ' + INK + ';border-radius:18px;box-shadow:3px 4px 0 ' + INK + ';font:700 15px/1.5 Tajawal,system-ui,sans-serif;direction:rtl;text-align:start}',
      ':where(.nq-bubble,#intro-bubble)::after{content:"";position:absolute;width:16px;height:16px;background:' + GLOVE + ';border:solid ' + INK + ';border-width:0 3px 3px 0}',
      '.nq-bubble{left:0;top:0;pointer-events:none;width:max-content;z-index:2}',
      '.nq-bubble:not(.on){display:none}',
      /* tail aiming (position only; the look comes from the page's .bubble) */
      '#intro-bubble[data-tail]::after,.nq-bubble[data-tail]::after{inset-inline-start:auto;inset-inline-end:auto;right:auto;top:auto;bottom:auto;margin:0}',
      '#intro-bubble[data-tail=down]::after,.nq-bubble[data-tail=down]::after{left:var(--tx,50%);bottom:-11px;transform:translateX(-50%) rotate(45deg)}',
      '#intro-bubble[data-tail=up]::after,.nq-bubble[data-tail=up]::after{left:var(--tx,50%);top:-11px;transform:translateX(-50%) rotate(-135deg)}',
      '#intro-bubble[data-tail=left]::after,.nq-bubble[data-tail=left]::after{left:-11px;top:var(--ty,50%);transform:translateY(-50%) rotate(135deg)}',
      '#intro-bubble[data-tail=right]::after,.nq-bubble[data-tail=right]::after{right:-11px;top:var(--ty,50%);transform:translateY(-50%) rotate(-45deg)}'
    ].join('\n');
    (D.head || D.documentElement).appendChild(s);
  }

  /* ------------------------------------------------------------------ figure geometry (Nuqta units, ground-centred, not flipped) */
  var BOX = {
    idle: [-55, -102, 55, 3], wave: [-37, -104, 44, 3], run1: [-56, -108, 71, 3], run2: [-48, -112, 71, 3],
    jump: [-47, -118, 47, 3], land: [-50, -92, 50, 3], climb: [-48, -112, 47, 3], hang: [-37, -127, 37, 3],
    peek: [-50, -108, 30, 3], sit: [-58, -84, 58, 3], explain: [-38, -104, 60, 3], brush: [-59, -104, 53, 3],
    cheer: [-55, -112, 55, 3], celebrate: [-50, -117, 47, 3], photo: [-36, -104, 51, 3], think: [-53, -104, 35, 5],
    point: [-36, -104, 69, 3]
  };
  var HIT = [-37, -108, 37, 2];
  var GRIP_Y = 113;        // hang: hands hold an edge this far above the ground point
  var EYE_Y = 64;          // eye line height
  var STAND = { idle: 1, wave: 1, explain: 1, cheer: 1, point: 1, think: 1, sit: 1, photo: 1, celebrate: 1, brush: 1 };
  function fbox(pose, flip) { var b = BOX[pose] || BOX.idle; return flip ? [-b[2], b[1], -b[0], b[3]] : b; }

  /* ------------------------------------------------------------------ the character (two rigs: facing right / facing left) */
  var actor = null;
  function Actor(host, S) {
    this.host = host;
    this.anchor = D.createElement('div'); this.anchor.className = 'nq-anchor';
    this.fig = D.createElement('div'); this.fig.className = 'nq-fig';
    this.anchor.appendChild(this.fig);
    host.appendChild(this.anchor);
    this.flip = false; this.halo = false; this.poseName = 'idle';
    this.sets = {};
    this.mkSet(false);
    this.x = 0; this.y = 0; this.sx = 1; this.sy = 1; this.rot = 0; this.px = 0; this.py = 0; this.sc = 1; this.op = 1;
    this.shown = true; this.dirty = true;
    this.hostLeft = rect(host).left;
    this.setSize(S);
  }
  Actor.prototype = {
    setSize: function (S) {
      this.S = S; this.k = S / UNITS;
      var f = this.fig.style;
      f.width = S + 'px'; f.height = S + 'px'; f.left = (-S / 2) + 'px'; f.top = (-VB_TOP * this.k) + 'px';
      if (this.hit) this.placeHit();
      this.dirty = true;
    },
    placeHit: function () {
      var k = this.k, h = this.hit.style;
      h.left = HIT[0] * k + 'px'; h.top = HIT[1] * k + 'px'; h.width = (HIT[2] - HIT[0]) * k + 'px'; h.height = (HIT[3] - HIT[1]) * k + 'px';
    },
    /* rigs: plain / cream-halo (for dark grounds) x facing right / left; only the visible one is drawn */
    mkSet: function (halo) {
      var key = halo ? 'h' : 'p';
      if (this.sets[key]) return;
      var base = { pose: this.poseName, fx: true, blink: false, label: 'نقطة أجيال' };
      if (halo) base.halo = '#FEF3E2';
      var set = { A: gated(this.fig, Object.assign({}, base, { flip: false })), B: gated(this.fig, Object.assign({}, base, { flip: true })) };
      [set.A, set.B].forEach(function (r) { r.ctl.el.setAttribute('aria-hidden', 'true'); r.ctl.el.setAttribute('focusable', 'false'); });
      this.sets[key] = set;
      this.sync();
    },
    sync: function () {
      for (var key in this.sets) {
        var set = this.sets[key], on = (key === 'h') === this.halo;
        set.A.active = on && !this.flip; set.B.active = on && this.flip;
        set.A.ctl.el.style.display = set.A.active ? '' : 'none';
        set.B.ctl.el.style.display = set.B.active ? '' : 'none';
      }
      wake(60);
    },
    setHalo: function (v) {
      v = !!v;
      if (v === this.halo) return;
      this.halo = v;
      if (!this.sets[v ? 'h' : 'p']) this.mkSet(v); else this.sync();
    },
    each: function (fn) { for (var key in this.sets) { fn(this.sets[key].A.ctl, false); fn(this.sets[key].B.ctl, true); } },
    pose: function (name, ms) {
      ms = ms === undefined ? 260 : ms;
      this.poseName = name;
      this.each(function (c) { c.stop(); c.setPose(name, ms); });
      wake(ms + 80);
    },
    play: function (seq) { this.each(function (c) { c.play(seq); }); wake(300); },
    blink: function () { this.each(function (c) { c.blink(); }); wake(240); },
    squash: function (a, ms) { this.each(function (c) { c.squash(a, ms); }); wake((ms || 320) + 40); },
    look: function (dx, dy) { this.each(function (c, flipped) { c.look(flipped ? -dx : dx, dy); }); wake(500); },
    face: function (flip) {
      flip = !!flip;
      if (flip === this.flip) return;
      this.flip = flip;
      this.sync();
    },
    show: function (v) {
      v = !!v;
      if (v === this.shown) return;
      this.shown = v;
      this.anchor.style.display = v ? '' : 'none';
      if (v) wake(200);
    },
    render: function () {
      var st = this.anchor.style;
      if (this.hit) { // in the page layer: never wider than the screen (no sideways scroll)
        var half = 56 * this.k * this.sc * Math.max(1, this.sx), V = vw() - this.hostLeft;
        this.x = clamp(this.x, half - this.hostLeft, V - half);
      }
      var tr = 'translate3d(' + this.x.toFixed(2) + 'px,' + this.y.toFixed(2) + 'px,0)';
      if (this.rot) tr += ' translate(' + this.px.toFixed(1) + 'px,' + this.py.toFixed(1) + 'px) rotate(' + this.rot.toFixed(2) + 'deg) translate(' + (-this.px).toFixed(1) + 'px,' + (-this.py).toFixed(1) + 'px)';
      var a = this.sx * this.sc, b = this.sy * this.sc;
      if (a !== 1 || b !== 1) tr += ' scale(' + a.toFixed(4) + ',' + b.toFixed(4) + ')';
      if (tr !== this._tr) { st.transform = tr; this._tr = tr; }
      var o = this.op.toFixed(3);
      if (o !== this._op) { st.opacity = o; this._op = o; }
    },
    hostRect: function () { return rect(this.host); },
    /* ground point in viewport coordinates */
    vp: function () { var h = this.hostRect(); return { x: h.left + this.x, y: h.top + this.y }; },
    toHost: function (vx, vy) { var h = this.hostRect(); return { x: vx - h.left, y: vy - h.top }; },
    vbox: function (pose, flip) {
      var p = this.vp(), b = fbox(pose || this.poseName, flip === undefined ? this.flip : flip), k = this.k * this.sc;
      return box(p.x + b[0] * k, p.y + b[1] * k, p.x + b[2] * k, p.y + b[3] * k);
    },
    moveTo: function (host) { // keep the same screen position in a new host
      var p = this.vp();
      this.host = host; host.appendChild(this.anchor);
      this.hostLeft = rect(host).left;
      var q = this.toHost(p.x, p.y);
      this.x = q.x; this.y = q.y; this.render();
    }
  };

  /* ------------------------------------------------------------------ bubbles */
  function placeBubble(el, head, side, bounds, avoid, body) {
    // head: viewport point above her head; side: her half-width (px). Returns the viewport rect used;
    // r.clean is false when every slot touches copy (avoid rects without .soft), covers much of an illustration, or leaves the bounds.
    var m = 10, B = bounds || box(14, 8, vw() - 14, vh() - 8);
    avoid = avoid || [];
    el.style.maxWidth = '';
    var nat = el.offsetWidth, widths = [0];
    [240, 200, 168].forEach(function (x) { if (x < nat - 16 && x <= B.right - B.left) widths.push(x); });
    var best = null, bestClean = null;
    widths.forEach(function (mw, wi) {
      el.style.maxWidth = mw ? mw + 'px' : '';
      var w = el.offsetWidth, h = el.offsetHeight, up = head.y - h - 14;
      var cl = function (l) { return clamp(l, B.left, B.right - w); };
      var cands = [
        { l: cl(head.x - w * 0.25), t: up, tail: 'down' },
        { l: cl(head.x - w * 0.75), t: up, tail: 'down' },
        { l: cl(head.x - w * 0.5), t: up, tail: 'down' },
        { l: head.x + side + m, t: head.y + 4, tail: 'left' },
        { l: head.x - side - m - w, t: head.y + 4, tail: 'right' },
        { l: head.x + side + m, t: head.y - h * 0.5, tail: 'left' },
        { l: head.x - side - m - w, t: head.y - h * 0.5, tail: 'right' },
        { l: head.x + side + m, t: head.y + side * 1.6, tail: 'left' },
        { l: head.x - side - m - w, t: head.y + side * 1.6, tail: 'right' },
        { l: cl(head.x - w / 2), t: head.y + side * 3.7, tail: 'up' }
      ];
      if (body) { // clear of her whole figure (a pointing arm or a prop reaches past her head)
        cands.push({ l: body.right + m, t: body.top, tail: 'left' }, { l: body.left - m - w, t: body.top, tail: 'right' },
          { l: body.right + m, t: body.top + (body.height - h) / 2, tail: 'left' }, { l: body.left - m - w, t: body.top + (body.height - h) / 2, tail: 'right' });
      }
      cands.forEach(function (c, i) {
        var r = box(c.l, c.t, c.l + w, c.t + h);
        var out = Math.max(0, B.left - r.left) + Math.max(0, r.right - B.right) + Math.max(0, B.top - r.top) + Math.max(0, r.bottom - B.bottom);
        // a tail that cannot reach her head reads as a stray box
        if ((c.tail === 'down' || c.tail === 'up') && (head.x < r.left + 16 || head.x > r.right - 16)) out += 40;
        var hard = 0, soft = 0;
        avoid.forEach(function (a) { var o = overlap(r, a); if (!o) return; if (a.soft) soft += o * (a.w || 1); else hard += o; });
        var score = out * 50 + hard / (w * h) * 400 + soft / (w * h) * 100 + wi * 6 + i * 2;
        var cand = { c: c, r: r, score: score, mw: mw, w: w, h: h };
        if (!best || score < best.score) best = cand;
        if (out < 1 && hard < 1 && soft < w * h * 0.12 && (!bestClean || score < bestClean.score)) bestClean = cand;
      });
    });
    var pickd = bestClean || best;
    el.style.maxWidth = pickd.mw ? pickd.mw + 'px' : '';
    var c = pickd.c, r = pickd.r, w = pickd.w, h = pickd.h;
    if (c.tail === 'down' || c.tail === 'up') el.style.setProperty('--tx', clamp(head.x - r.left, 22, w - 22) + 'px');
    else el.style.setProperty('--ty', clamp(head.y + side * 0.35 - r.top, 18, h - 18) + 'px');
    el.setAttribute('data-tail', c.tail);
    r.clean = !!bestClean;
    return r;
  }
  /* illustrations she should not talk over (soft: a corner is fine, covering a real part of one is not) */
  function artRects(scope) {
    var V = box(0, 0, vw(), vh()), out = [];
    $$('svg,img,canvas', scope).forEach(function (el) {
      if ((layer && layer.contains(el)) || el.closest('button,a,.btn,.pill')) return;
      var q = rect(el);
      if (q.width * q.height < 3000 || !overlap(q, V)) return;
      var o = box(q.left, q.top, q.right, q.bottom); o.soft = true; o.w = 1; out.push(o);
    });
    return out;
  }
  function popIn(el, tail) {
    if (!el.animate) return;
    var origin = { down: '50% 100%', up: '50% 0', left: '0 50%', right: '100% 50%' }[tail] || '50% 100%';
    el.style.transformOrigin = origin;
    el.animate(REDUCE ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.04)', offset: 0.7 }, { opacity: 1, transform: 'scale(1)' }],
      { duration: REDUCE ? 160 : 300, easing: 'cubic-bezier(.2,.8,.3,1.2)' });
  }

  var Bub = {
    el: null, timer: 0, onFor: 0,
    make: function (host) {
      var el = D.createElement('div');
      el.className = 'bubble nq-bubble';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      host.appendChild(el);
      this.el = el;
    },
    say: function (text, ms) {
      if (!text || !actor || !this.el) return;
      var el = this.el;
      spoken[text] = true;
      el.textContent = text;
      el.classList.add('on');
      if (this.place() === false) return;
      popIn(el, el.getAttribute('data-tail'));
      Snd.blip();
      clearTimeout(this.timer);
      var self = this;
      this.timer = setTimeout(function () { self.hide(); }, ms || TIMING.bubble);
    },
    hide: function () {
      if (!this.el || !this.el.classList.contains('on')) return;
      var el = this.el;
      clearTimeout(this.timer);
      if (el.animate && !REDUCE) {
        var a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 });
        a.onfinish = function () { el.classList.remove('on'); };
      } else el.classList.remove('on');
    },
    visible: function () { return this.el && this.el.classList.contains('on'); },
    place: function () {
      if (!this.visible() || !actor) return;
      var p = actor.vp(), k = actor.k * actor.sc, b = actor.vbox();
      var head = { x: p.x, y: b.top + 6 * k };
      var sec = perchState && perchState.el ? sectionOf(perchState.el) : null;
      var scope = sec && sec.parentElement ? sec.parentElement : D.body;
      var avoid = obstacleRects(scope, true).concat(artRects(scope));
      avoid.push(b); // never over her own body
      var r = placeBubble(this.el, head, 30 * k, null, avoid, b);
      if (!r.clean) { this.el.classList.remove('on'); clearTimeout(this.timer); return false; } // no free slot: stay quiet rather than cover the copy
      var l = rect(layer);
      var s = this.el.style;
      s.left = (r.left - l.left).toFixed(1) + 'px'; s.top = (r.top - l.top).toFixed(1) + 'px';
    }
  };

  /* ------------------------------------------------------------------ obstacles: what she must never cover */
  var OBST = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,figcaption,a,button,input,select,textarea,label,nav,[role=button],summary,.wb,.btn,.step-no,.sec-no,.tag,.chip,.turn-v>span,.bad>span';
  var CTRL = /^(A|BUTTON|INPUT|SELECT|TEXTAREA|NAV|SUMMARY|HEADER)$/;
  var TEXTY = /^(H[1-6]|P|LI|DT|DD|FIGCAPTION|LABEL)$/;
  var obstCache = { key: '', t: 0, list: null }, txtRange = D.createRange ? D.createRange() : null;
  /* the ink a block really shows: its text lines (block boxes are much wider than their words) */
  function textRects(el, V, push) {
    var n = el.firstChild, any = false;
    for (; n; n = n.nextSibling) {
      var rs = null;
      if (n.nodeType === 3) {
        if (!txtRange || !/\S/.test(n.nodeValue)) continue;
        txtRange.selectNodeContents(n); rs = txtRange.getClientRects();
      } else if (n.nodeType === 1 && !/^(DIV|UL|OL|DL|SECTION|ARTICLE|FIGURE|TABLE|FORM|SVG|svg)$/.test(n.tagName) && !CTRL.test(n.tagName)) {
        rs = n.getClientRects(); // inline children: <b>, <small>, <span>…
      }
      if (!rs) continue;
      for (var i = 0; i < rs.length; i++) { var q = rs[i]; if (q.width > 1 && q.height > 1 && overlap(q, V)) { push(q); any = true; } }
    }
    return any;
  }
  function obstacleRects(scope, global, except) {
    var V = box(0, 0, vw(), vh());
    var key = (scope ? (scope.id || scope.tagName) : '-') + '|' + (global ? 1 : 0) + '|' + (W.scrollY || 0) + '|' + vw() + 'x' + vh();
    var raw;
    if (obstCache.list && obstCache.key === key && now() - obstCache.t < 60) raw = obstCache.list; // one evaluation asks many times
    else {
      raw = [];
      var list = scope ? $$(OBST, scope) : [];
      if (global) list = list.concat($$('.wb, header, nav, #nq-sound, #intro-logo svg'));
      list.forEach(function (el) {
        if (layer && layer.contains(el)) return;
        var r = rect(el);
        if (r.width < 2 || r.height < 2 || !overlap(r, V)) return;
        var w = /^(P|LI|LABEL|DD|FIGCAPTION)$/.test(el.tagName) ? 0.35 : 1; // running text matters less than headings and controls
        var add = function (q) { var o = box(q.left - 4, q.top - 4, q.right + 4, q.bottom + 4); o.w = w; o.el = el; raw.push(o); };
        if (TEXTY.test(el.tagName) && !(el.getAttribute('role') === 'button')) textRects(el, V, add);
        else add(r);
      });
      obstCache = { key: key, t: now(), list: raw };
    }
    if (!except) return raw.slice();
    return raw.filter(function (o) { return !o.el.contains(except); }); // the perch itself and what holds it
  }

  /* ------------------------------------------------------------------ perches */
  var layer = null, perchState = null, said = {}, spoken = {}, sections = [], activeSec = null, visH = new Map();
  function perchList() { return $$('[data-perch]').filter(function (el) { return !(layer && layer.contains(el)) && el.offsetParent !== null; }); }
  function sectionOf(el) { return el.closest('section') || el.closest('[data-section]') || el.parentElement; }

  function spec(el, variant) {
    var pos = (el.getAttribute('data-perch') || 'top-start').split('-');
    var type = pos[0], side = pos[1] || 'start';
    if (variant & 1) side = side === 'start' ? 'end' : 'start';           // mirrored corner / side
    var pose = el.getAttribute('data-pose') || '';
    if (variant & 2) { // last resort: no room beside it -> sit on top; top <-> bottom edge
      if (type === 'side') { type = 'top'; if (!STAND[pose]) pose = 'sit'; }
      else if (type === 'top') type = 'bottom';
      else { type = 'top'; pose = 'sit'; }
    }
    var rtl = getComputedStyle(el).direction === 'rtl';
    return { el: el, type: type, right: (side === 'start') === rtl, pose: pose, variant: variant };
  }

  /* where she stands for a perch: ground point, pose, facing and her box, all in viewport px */
  function resolve(sp, k) {
    var R = rect(sp.el), t = sp.type, right = sp.right, pose = sp.pose, g, gx, gy, flip = false, b;
    if (t === 'bottom') { pose = 'hang'; g = 'hang'; }
    else if (pose === 'climb') g = 'climb';
    else if (t === 'side') { if (STAND[pose] && pose !== 'sit') g = 'beside'; else { g = 'peek'; pose = 'peek'; } }
    else { if (!STAND[pose]) pose = 'sit'; g = 'stand'; }
    if (g === 'hang') {
      b = fbox('hang', false);
      gy = R.bottom + GRIP_Y * k;
      gx = right ? R.right - b[2] * k - 10 : R.left - b[0] * k + 10;
    } else if (g === 'climb') {
      gy = R.top + 52 * k;
      if (right) { gx = R.right + 20 * k; flip = true; } else { gx = R.left - 20 * k; }
    } else if (g === 'peek') {
      gy = clamp(R.top + R.height / 2 + 44 * k, R.top + 52 * k, R.top + 100 * k);
      // leaning toward the edge from just outside it (headings are often inline: never over the letters)
      if (right) { gx = R.right + 31 * k; flip = true; } else { gx = R.left - 31 * k; }
    } else if (g === 'beside') {
      flip = right; b = fbox(pose, flip);
      gy = R.bottom;
      gx = right ? R.right - b[0] * k + 8 : R.left - b[2] * k - 8;
    } else { // stand / sit on the top edge, inside the corner
      flip = right && pose !== 'sit'; b = fbox(pose, flip);
      gy = R.top - 1;
      gx = right ? R.right - b[2] * k - 8 : R.left - b[0] * k + 8;
    }
    b = fbox(pose, flip);
    var V = vw(), bx = box(gx + b[0] * k, gy + b[1] * k, gx + b[2] * k, gy + b[3] * k);
    // keep inside the screen width; a large shift means the place does not exist at this width
    var shift = 0;
    if (bx.left < 4) shift = 4 - bx.left; else if (bx.right > V - 4) shift = V - 4 - bx.right;
    var fits = Math.abs(shift) <= Math.max(14, 0.25 * (bx.right - bx.left));
    gx += shift; bx = box(bx.left + shift, bx.top, bx.right + shift, bx.bottom);
    return { el: sp.el, sp: sp, pose: pose, geo: g, flip: flip, gx: gx, gy: gy, box: bx, fits: fits, key: sp.el.getAttribute('data-say') || '' };
  }
  function inView(b, pad) { pad = pad || 0; return b.top >= -pad && b.bottom <= vh() + pad && b.left >= -2 && b.right <= vw() + 2; }
  function cover(res) {
    var sec = sectionOf(res.el), a = 0;
    // look in the parent too: a top-edge perch sits right under the previous block's text
    var scope = sec && sec.parentElement ? sec.parentElement : sec;
    obstacleRects(scope, true, res.el).forEach(function (r) { a += overlap(res.box, r) * r.w; });
    return a / Math.max(1, res.box.width * res.box.height);
  }
  function candidates(el) {
    var t = (el.getAttribute('data-perch') || '').split('-')[0];
    return [0, 1, 2, 3];
  }
  function chooseTarget() {
    var k = actor.k, list = perchList(), V = vh();
    if (!list.length) return null;
    var act = activeSec;
    var mine = list.filter(function (el) { return sectionOf(el) === act; });
    var rest = list.filter(function (el) { return sectionOf(el) !== act; }).sort(function (a, b) {
      var ra = rect(a), rb = rect(b);
      return Math.abs((ra.top + ra.bottom) / 2 - V / 2) - Math.abs((rb.top + rb.bottom) / 2 - V / 2);
    });
    var best = null, order = mine.concat(rest);
    for (var i = 0; i < order.length; i++) {
      var vs = candidates(order[i]), here = null;
      for (var j = 0; j < vs.length; j++) { // every corner of this perch: keep the one that covers least (the authored one wins ties)
        var r = resolve(spec(order[i], vs[j]), k);
        if (!r.fits || !inView(r.box)) continue;
        r.cov = cover(r) + vs[j] * 0.004;
        r.rank = i;
        if (!here || r.cov < here.cov) here = r;
        if (r.cov < 0.002) break;
      }
      if (here && here.cov < 0.04) return here;
      if (here && (!best || here.cov < best.cov)) best = here;
      if (best && i >= mine.length - 1 && best.cov < 0.12) return best;
    }
    return best && best.cov < 0.3 ? best : null;
  }

  /* ------------------------------------------------------------------ movement */
  var motion = null; // current travel/hop task
  function stopMotion() { if (motion) { cancel(motion); motion = null; } actor.rot = 0; actor.sx = actor.sy = 1; }

  /* landing squash with ease-out recovery */
  function landSquash(amt, ms, then) {
    if (REDUCE) { actor.sx = actor.sy = 1; if (then) then(); return; }
    motion = anim(ms || 240, function (p) {
      var s = amt * Math.sin(Math.PI * Math.min(1, p * 1.15)) * (1 - p * 0.4);
      actor.sx = 1 + s; actor.sy = 1 - s * 0.9;
    }, function () { actor.sx = actor.sy = 1; motion = null; if (then) then(); });
  }

  /* gravity arc from the current position to (x1,y1) host px, apex `lift` px above the higher end */
  function arcTo(x1, y1, opts, done) {
    opts = opts || {};
    var x0 = actor.x, y0 = actor.y;
    var dist = Math.hypot(x1 - x0, y1 - y0);
    var lift = opts.lift !== undefined ? opts.lift : clamp(36 + dist * 0.22, 46, 190);
    var apex = Math.min(y0, y1) - lift;
    var a0 = Math.max(0.5, y0 - apex), a1 = Math.max(0.5, y1 - apex);
    var T = opts.T || clamp(0.34 + dist / 1400, 0.42, 0.95);
    var g = 2 * Math.pow(Math.sqrt(a0) + Math.sqrt(a1), 2) / (T * T);
    var vy0 = -Math.sqrt(2 * g * a0);
    var landed = false;
    motion = anim(T * 1000, function (p) {
      var t = p * T;
      actor.x = lerp(x0, x1, opts.easeX ? eInOut(p) : p);
      actor.y = y0 + vy0 * t + 0.5 * g * t * t;
      var vy = vy0 + g * t, vx = (x1 - x0) / T;
      var st = clamp(Math.abs(vy) / 2600, 0, 0.16);
      actor.sy = 1 + st; actor.sx = 1 / Math.sqrt(1 + st);
      actor.rot = clamp(vx / 60, -12, 12) * (vy < 0 ? 1 : 0.6);
      actor.px = 0; actor.py = -50 * actor.k;
      if (!landed && p > 0.78 && opts.landPose !== false && vy > 0) { landed = true; actor.pose(opts.fallPose || 'land', 140); }
      if (opts.each) opts.each(p);
    }, function () {
      actor.x = x1; actor.y = y1; actor.rot = 0; actor.sx = actor.sy = 1; motion = null;
      if (done) done();
    });
  }

  /* travel to a resolved perch: anticipation, run or jump, landing, pose, line */
  function travelTo(res, opts) {
    opts = opts || {};
    stopMotion();
    Bub.hide();
    var tgt = actor.toHost(res.gx, res.gy);
    perchState = { res: res, el: res.el, variant: res.sp.variant, settled: false };
    var arrive = function () {
      actor.face(res.flip);
      actor.setHalo(darkBehind(res));
      if (res.geo === 'hang' && !REDUCE) {
        actor.pose('hang', 120);
        swing(10);
      } else {
        actor.pose(res.pose, REDUCE ? 0 : 280);
        if (!REDUCE) { landSquash(0.2, 230); Snd.thud(); }
      }
      perchState.settled = true;
      if (res.pose === 'wave' && !REDUCE) { // a short real wave, then hold the pose
        var ps = perchState;
        setTimeout(function () { if (perchState === ps && !motion && !dragging) actor.play('wave'); }, 300);
        setTimeout(function () { if (perchState === ps && !motion && !dragging) actor.pose('wave', 300); }, 2100);
      }
      if (opts.line) setTimeout(function () { Bub.say(opts.line); }, REDUCE ? 120 : 340);
      else sayFor(res);
      if (opts.done) opts.done();
    };
    actor.show(true);
    if (REDUCE) { // no travelling: fade out, appear at the perch
      var t0 = actor.op;
      motion = anim(t0 > 0 ? 140 : 0, function (p) { actor.op = t0 * (1 - p); }, function () {
        actor.x = tgt.x; actor.y = tgt.y; actor.sc = 1; actor.sx = actor.sy = 1; actor.rot = 0; actor.face(res.flip); actor.pose(res.pose, 0);
        motion = anim(220, function (p) { actor.op = p; }, function () { motion = null; arrive(); });
      });
      return;
    }
    actor.op = 1;
    // start from the screen edge if she is far away or off-screen
    var here = actor.vp(), V = vh(), k = actor.k;
    var hb = actor.vbox();
    var off = hb.bottom < 0 || hb.top > V || Math.abs(here.y - res.gy) > V * 1.1;
    if (off) {
      var fromAbove = here.y < res.gy;
      var sx = clamp(res.gx + (here.x < res.gx ? -1 : 1) * 70, 10, vw() - 10);
      var sy = fromAbove ? -6 : V + 120 * k;
      var s = actor.toHost(sx, sy);
      actor.x = s.x; actor.y = s.y; actor.sc = 1;
      actor.face(res.gx < sx);
      actor.pose('jump', 0);
      if (fromAbove) arcTo(tgt.x, tgt.y, { lift: 10, T: clamp(0.36 + (res.gy) / 2400, 0.4, 0.7) }, arrive);
      else { Snd.boing(); arcTo(tgt.x, tgt.y, { lift: 70 }, arrive); }
      return;
    }
    var dx = tgt.x - actor.x, dy = tgt.y - actor.y;
    actor.face(dx < 0);
    var sc0 = actor.sc;
    var scaleBack = function (p) { if (sc0 !== 1) actor.sc = lerp(sc0, 1, eInOut(p)); };
    if (Math.abs(dy) < 28 && Math.abs(dx) > 12 && res.geo !== 'hang' && res.geo !== 'climb') {
      // anticipation, then run
      actor.pose('land', 110); actor.squash(0.1, 200);
      motion = anim(130, function () {}, function () {
        actor.play('run');
        var x0 = actor.x, y0 = actor.y, T = clamp(Math.abs(dx) / 470, 0.38, 1.5) * 1000;
        motion = anim(T, function (p) {
          var e = eInOut(p); actor.x = x0 + dx * e; actor.y = y0 + dy * e; scaleBack(p);
        }, function () { motion = null; arrive(); });
      });
      return;
    }
    // anticipation crouch, take-off stretch, arc, landing
    actor.pose('land', 120);
    motion = anim(150, function (p) { var s = 0.14 * Math.sin(Math.PI * p * 0.5); actor.sx = 1 + s; actor.sy = 1 - s; }, function () {
      actor.sx = actor.sy = 1;
      actor.pose(res.geo === 'hang' ? 'hang' : 'jump', 160);
      Snd.boing();
      arcTo(tgt.x, tgt.y, { each: scaleBack, fallPose: res.geo === 'hang' ? 'hang' : 'land', landPose: res.geo !== 'hang' }, arrive);
    });
  }

  /* pendulum swing for hanging (pivot at the hands) */
  function swing(deg) {
    if (REDUCE) return;
    var k = actor.k;
    actor.px = 0; actor.py = -GRIP_Y * k;
    motion = anim(1100, function (p, ms) {
      actor.rot = deg * Math.exp(-ms / 340) * Math.sin(ms / 1000 * Math.PI * 2 * 1.3);
    }, function () { actor.rot = 0; motion = null; });
  }

  /* is the ground behind her dark? (then her ink limbs need the cream halo) */
  function lum(c) {
    var m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c || '');
    if (!m || (m[4] !== undefined && +m[4] < 0.5)) return -1;
    return (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255;
  }
  function darkBehind(res) {
    var b = res.box, x = (b.left + b.right) / 2, y = b.top + (b.bottom - b.top) * 0.6;
    var list = D.elementsFromPoint ? D.elementsFromPoint(clamp(x, 1, vw() - 1), clamp(y, 1, vh() - 1)) : [];
    for (var i = 0; i < list.length; i++) {
      for (var el = list[i]; el && el.nodeType === 1; el = el.parentElement) {
        if (layer && layer.contains(el)) break;
        var L = lum(getComputedStyle(el).backgroundColor);
        if (L >= 0) return L < 0.35;
      }
    }
    return false;
  }

  function sayFor(res) {
    var key = res.key;
    if (!key || said[key]) return;
    var line = sectionLines(key).filter(function (l) { return !spoken[l]; })[0];
    said[key] = true;
    if (!line) return;
    setTimeout(function () { if (perchState && perchState.el === res.el && !dragging) Bub.say(line); }, REDUCE ? 150 : 380);
  }

  /* ------------------------------------------------------------------ companion */
  var mode = 'none', dragging = false, aside = null, lastInput = now(), scrollTimer = 0, idleTimer = 0, blinkTimer = 0;

  function compSize() { return Math.round(clamp(vw() * 0.26, 92, 124)); }

  function ensureLayer() {
    if (layer) return layer;
    layer = D.createElement('div');
    layer.id = 'nq-layer';
    D.body.appendChild(layer);
    sizeLayer();
    Bub.make(layer);
    return layer;
  }

  /* the layer covers the whole document and clips: nothing she does can widen or lengthen the page */
  function sizeLayer() {
    if (!layer) return;
    layer.style.height = '0px';
    var de = D.documentElement, h = Math.max(de.scrollHeight, D.body ? D.body.scrollHeight : 0);
    layer.style.height = h + 'px';
  }

  function becomeCompanion() {
    ensureLayer();
    if (!actor) { actor = new Actor(layer, compSize()); actor.op = 0; actor.show(false); }
    else if (actor.host !== layer) {
      var S0 = actor.S * actor.sc;
      actor.moveTo(layer);
      var S1 = compSize();
      actor.setSize(S1); actor.sc = S0 / S1; // shrink smoothly to companion size while travelling
      actor.layer = true;
    }
    if (!actor.hit) {
      var h = D.createElement('button');
      h.type = 'button'; h.className = 'nq-hit';
      h.setAttribute('aria-label', 'نقطة أجيال — دوس عليها حتى تحكي');
      actor.anchor.insertBefore(h, actor.fig);
      actor.hit = h; actor.placeHit();
      bindPointer(h);
    }
    mode = 'companion';
    watchSections();
    scheduleBlink(); scheduleIdle();
    evaluate(true);
  }

  function evaluate(force) {
    if (mode !== 'companion' || dragging || !actor) return;
    var cur = perchState;
    if (cur && cur.el && D.contains(cur.el) && !force) {
      var r = resolve(spec(cur.el, cur.variant), actor.k);
      var actHas = perchList().some(function (el) { return sectionOf(el) === activeSec && el !== cur.el && inView(resolve(spec(el, 0), actor.k).box); });
      if (r.fits && inView(r.box, 40) && (sectionOf(cur.el) === activeSec || !actHas)) {
        reanchor(r);
        return;
      }
    }
    var t = chooseTarget();
    if (!t) { checkShown(); return; }
    if (cur && cur.el === t.el && cur.variant === t.sp.variant && (cur.settled || motion)) { reanchor(t); return; }
    travelTo(t);
  }

  /* layout moved under her (fonts, images, resize): follow the perch */
  function reanchor(r) {
    if (!perchState || motion || aside) return;
    perchState.res = r;
    var q = actor.toHost(r.gx, r.gy);
    if (Math.abs(q.x - actor.x) > 1 || Math.abs(q.y - actor.y) > 1) { actor.x = q.x; actor.y = q.y; actor.render(); Bub.place(); }
    if (actor.flip !== r.flip && perchState.settled) actor.face(r.flip);
    checkShown();
  }

  function checkShown() {
    if (!actor || mode !== 'companion' || dragging) return;
    if (motion) { actor.show(true); return; }
    var b = actor.vbox();
    var vis = b.bottom > 0 && b.top < vh();
    actor.show(vis && actor.op > 0);
    if (!vis) Bub.hide();
  }

  /* active section = the one covering most of the viewport */
  var io = null;
  function watchSections() {
    if (io) return;
    var set = [];
    perchList().forEach(function (el) { var s = sectionOf(el); if (s && set.indexOf(s) < 0) set.push(s); });
    sections = set;
    if (!('IntersectionObserver' in W)) { activeSec = set[0] || null; return; }
    var th = []; for (var i = 0; i <= 20; i++) th.push(i / 20);
    io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) { visH.set(e.target, e.isIntersecting ? e.intersectionRect.height : 0); });
      var best = null, bh = 0;
      sections.forEach(function (s) { var h = visH.get(s) || 0; if (h > bh + 1) { bh = h; best = s; } });
      if (best && best !== activeSec) { activeSec = best; if (!scrolling) evaluate(); }
    }, { threshold: th });
    set.forEach(function (s) { io.observe(s); });
  }

  var scrolling = false, scrollRaf = 0;
  function onScroll() {
    lastInput = now();
    if (mode === 'intro') { introScrolled(); return; }
    if (mode !== 'companion') return;
    scrolling = true;
    if (!scrollRaf) scrollRaf = nativeRAF(function () { scrollRaf = 0; checkShown(); });
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function () { scrolling = false; evaluate(); }, TIMING.scrollSettle);
  }
  var resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (mode !== 'companion' || !actor) return;
      var S = compSize();
      sizeLayer();
      if (S !== actor.S) { actor.setSize(S); actor.sc = 1; }
      actor.hostLeft = rect(actor.host).left;
      evaluate(true);
    }, 180);
  }

  /* ------------------------------------------------------------------ interaction */
  var pd = null, suppressClick = false;
  function bindPointer(h) {
    h.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button > 0) return;
      lastInput = now();
      pd = { id: e.pointerId, x: e.clientX, y: e.clientY, t: now(), moved: false, lx: e.clientX, lt: now(), vx: 0 };
      try { h.setPointerCapture(e.pointerId); } catch (er) {}
    });
    h.addEventListener('pointermove', function (e) {
      if (!pd || e.pointerId !== pd.id) return;
      var dx = e.clientX - pd.x, dy = e.clientY - pd.y;
      if (!pd.moved && Math.hypot(dx, dy) > 7) { pd.moved = true; startDrag(); }
      if (pd.moved) {
        var t = now(), dt = Math.max(8, t - pd.lt);
        pd.vx = pd.vx * 0.6 + ((e.clientX - pd.lx) / dt) * 0.4; pd.lx = e.clientX; pd.lt = t;
        dragTo(e.clientX, e.clientY);
        e.preventDefault();
      }
    });
    var end = function (e) {
      if (!pd || e.pointerId !== pd.id) return;
      var was = pd.moved; pd = null;
      try { h.releasePointerCapture(e.pointerId); } catch (er) {}
      if (was) { suppressClick = true; setTimeout(function () { suppressClick = false; }, 60); endDrag(); }
    };
    h.addEventListener('pointerup', end);
    h.addEventListener('pointercancel', end);
    h.addEventListener('click', function (e) {
      if (suppressClick) { e.preventDefault(); return; }
      lastInput = now();
      tap();
    });
    h.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  function tap() {
    if (!actor || dragging) return;
    Snd.pop();
    var line = pick('tap');
    if (REDUCE || motion) { Bub.say(line); actor.blink(); return; }
    var hang = perchState && perchState.res && perchState.res.geo === 'hang';
    if (hang) { Bub.say(line); swing(14); return; }
    Bub.hide(); // she talks once she has landed, so the bubble is placed where she really is
    var y0 = actor.y, back = actor.poseName;
    actor.pose('jump', 120); actor.squash(0.12, 160);
    motion = anim(120, function (p) { var s = 0.12 * Math.sin(Math.PI * p * 0.5); actor.sx = 1 + s; actor.sy = 1 - s; }, function () {
      actor.sx = actor.sy = 1;
      var H = 26 * actor.k + 8;
      motion = anim(420, function (p) {
        actor.y = y0 - H * 4 * p * (1 - p);
        var st = 0.1 * Math.cos(Math.PI * p); actor.sy = 1 + Math.abs(st); actor.sx = 1 / Math.sqrt(1 + Math.abs(st));
      }, function () {
        actor.y = y0; actor.sx = actor.sy = 1; motion = null;
        actor.pose(back === 'jump' ? 'idle' : back, 220);
        landSquash(0.16, 200);
        Bub.say(line);
      });
    });
  }

  function startDrag() {
    if (!actor) return;
    dragging = true;
    stopMotion();
    Bub.hide();
    actor.op = 1; actor.sc = 1; actor.show(true);
    actor.pose('hang', 140);
    actor.px = 0; actor.py = -GRIP_Y * actor.k;
    Snd.boing();
    var rot = 0, vr = 0;
    motion = addTask(function () { // pendulum lag while dangling from the finger
      if (!dragging) return false;
      var target = clamp(-(pd ? pd.vx : 0) * 22, -28, 28);
      vr += (target - rot) * 0.12; vr *= 0.82; rot += vr;
      actor.rot = rot;
      if (pd) pd.vx *= 0.9;
      return true;
    });
  }
  function dragTo(cx, cy) {
    var k = actor.k, V = vw();
    var gx = clamp(cx, 40 * k, V - 40 * k), gy = clamp(cy + (GRIP_Y - 4) * k, 130 * k, vh() + 10);
    var q = actor.toHost(gx, gy);
    actor.x = q.x; actor.y = q.y;
    wake(100);
  }
  function endDrag() {
    dragging = false;
    stopMotion();
    var res = null;
    if (perchState && perchState.el && D.contains(perchState.el)) {
      res = resolve(spec(perchState.el, perchState.variant), actor.k);
      if (!res.fits || !inView(res.box)) res = null;
    }
    if (!res) res = chooseTarget();
    var line = pick('drag');
    if (!res) { // nowhere to go on screen: just drop where she is
      actor.pose('land', 120); actor.rot = 0;
      landSquash(0.2, 240, function () { actor.pose('idle', 240); Bub.say(line); });
      return;
    }
    if (REDUCE) { travelTo(res, { line: line }); return; }
    var tgt = actor.toHost(res.gx, res.gy);
    perchState = { res: res, el: res.el, variant: res.sp.variant, settled: false };
    actor.rot = 0;
    actor.pose('jump', 160);
    // fall from the finger, then two small bounces into the perch
    var hang = res.geo === 'hang';
    arcTo(tgt.x, tgt.y, { lift: tgt.y > actor.y ? 4 : 40, T: clamp(0.3 + Math.abs(tgt.y - actor.y) / 1600, 0.34, 0.7), landPose: !hang, fallPose: 'land' }, function () {
      actor.face(res.flip);
      actor.setHalo(darkBehind(res));
      if (hang) { actor.pose('hang', 120); swing(12); perchState.settled = true; Bub.say(line); return; }
      Snd.thud();
      bounce(22 * actor.k, 0.26, function () {
        bounce(8 * actor.k, 0.18, function () {
          actor.pose(res.pose, 260);
          landSquash(0.12, 200);
          perchState.settled = true;
          Bub.say(line);
        });
      });
    });
  }
  function bounce(h, sq, done) {
    var y0 = actor.y;
    motion = anim(110, function (p) { var s = sq * Math.sin(Math.PI * p); actor.sx = 1 + s; actor.sy = 1 - s * 0.9; }, function () {
      actor.sx = actor.sy = 1;
      Snd.plip(0.6);
      var T = Math.max(180, Math.sqrt(h) * 46);
      motion = anim(T, function (p) { actor.y = y0 - h * 4 * p * (1 - p); }, function () { actor.y = y0; motion = null; done(); });
    });
  }

  /* desktop: pupils follow the cursor */
  var lookRaf = 0, lookPt = null;
  function onPointerMove(e) {
    lastInput = now();
    if (e.pointerType !== 'mouse' || !actor || dragging || !actor.shown) return;
    lookPt = { x: e.clientX, y: e.clientY };
    if (lookRaf) return;
    lookRaf = nativeRAF(function () {
      lookRaf = 0;
      if (!lookPt || !actor) return;
      var p = actor.vp(), k = actor.k * actor.sc;
      var ex = p.x, ey = p.y - EYE_Y * k;
      actor.look(clamp((lookPt.x - ex) / 280, -1, 1), clamp((lookPt.y - ey) / 240, -1, 1));
    });
  }

  /* focus: step aside if she covers a focused control */
  function onFocusIn(e) {
    var el = e.target;
    if (!actor || mode !== 'companion' || !el || !el.getBoundingClientRect || (actor.hit && el === actor.hit) || dragging) return;
    var r = rect(el), b = actor.vbox();
    if (!overlap(box(r.left - 6, r.top - 6, r.right + 6, r.bottom + 6), b)) return;
    var spaceL = r.left, spaceR = vw() - r.right, w = b.width;
    var dx = spaceR >= w + 8 || spaceR > spaceL ? (r.right + 8 - b.left) : (r.left - 8 - b.right);
    var p = actor.vp(), nx = clamp(p.x + dx, w / 2 + 4, vw() - w / 2 - 4);
    aside = { el: el, x: actor.x, y: actor.y };
    hopBy(nx - p.x);
    el.addEventListener('focusout', function back() {
      el.removeEventListener('focusout', back);
      if (!aside || aside.el !== el) return;
      var a = aside; aside = null;
      if (dragging) return;
      hopBy(a.x - actor.x);
    });
  }
  function hopBy(dx) {
    stopMotion();
    if (REDUCE) { actor.x += dx; actor.render(); checkShown(); return; }
    var x0 = actor.x, y0 = actor.y, back = actor.poseName;
    actor.face(dx < 0);
    actor.pose('jump', 120);
    motion = anim(360, function (p) { actor.x = x0 + dx * eInOut(p); actor.y = y0 - 20 * actor.k * 4 * p * (1 - p); }, function () {
      motion = null; actor.y = y0;
      actor.pose(back === 'jump' ? 'idle' : back, 200);
      if (perchState && perchState.res) actor.face(perchState.res.flip);
      landSquash(0.14, 200);
    });
  }

  /* idle life: blink every 3–6 s; after ~12 s without input a small action */
  function scheduleBlink() {
    clearTimeout(blinkTimer);
    blinkTimer = setTimeout(function () {
      if (!D.hidden && actor && actor.shown && actor.op > 0) actor.blink();
      scheduleBlink();
    }, rnd(TIMING.blinkMin, TIMING.blinkMax));
  }
  function scheduleIdle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
      var quiet = now() - lastInput >= TIMING.idleAfter - 50;
      if (quiet && !REDUCE && !D.hidden && actor && actor.shown && !motion && !dragging && !aside && perchState && perchState.settled) idleAction();
      scheduleIdle();
    }, Math.max(1500, TIMING.idleAfter - (now() - lastInput)) + rnd(0, 1500));
  }
  function idleAction() {
    stats.idle = (stats.idle || 0) + 1;
    var res = perchState.res, base = res.pose, standing = res.geo === 'stand' || res.geo === 'beside';
    var acts = ['look'];
    if (standing && base !== 'sit') acts.push('wave', 'stretch');
    if (base === 'sit') acts.push('stretch');
    var a = acts[Math.floor(Math.random() * acts.length)];
    lastInput = now();
    if (a === 'look') {
      actor.look(-0.9, -0.1);
      setTimeout(function () { actor.look(0.9, -0.2); }, 700);
      setTimeout(function () { actor.look(0, 0.1); actor.blink(); }, 1500);
    } else if (a === 'wave') {
      actor.play('wave');
      setTimeout(function () { if (!motion && !dragging) actor.pose(base, 300); }, 1800);
      if (Math.random() < 0.5) Bub.say(pick('idle'));
    } else {
      actor.squash(-0.14, 900); actor.look(0, -0.9);
      setTimeout(function () { actor.look(0, 0); actor.blink(); }, 1000);
    }
    wake(2000);
  }

  /* ------------------------------------------------------------------ intro: the dot drips, falls, bounces, becomes Nuqta */
  var intro = null;
  /* a drop standing on y = 0: round when tail = 0, pointed upward as tail grows */
  function teardrop(r, tail) {
    function n(v) { return v.toFixed(2); }
    var k = 0.5523, top = -2 * r - tail * r, cx = k * r * Math.max(0, 1 - tail * 1.4), cy = -r - k * r - tail * r * 0.45;
    return 'M' + n(-r) + ' ' + n(-r) +
      'C' + n(-r) + ' ' + n(-r + k * r) + ' ' + n(-k * r) + ' 0 0 0' +
      'C' + n(k * r) + ' 0 ' + n(r) + ' ' + n(-r + k * r) + ' ' + n(r) + ' ' + n(-r) +
      'C' + n(r) + ' ' + n(cy) + ' ' + n(cx) + ' ' + n(top) + ' 0 ' + n(top) +
      'C' + n(-cx) + ' ' + n(top) + ' ' + n(-r) + ' ' + n(cy) + ' ' + n(-r) + ' ' + n(-r) + 'Z';
  }
  /* metaball neck between circle 1 (above) and circle 2 */
  function neck(c1, r1, c2, r2, v) {
    var d = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]), maxD = r1 + r2 * 2.5;
    if (d > maxD || d <= Math.abs(r1 - r2)) return '';
    var u1 = 0, u2 = 0;
    if (d < r1 + r2) { u1 = Math.acos((r1 * r1 + d * d - r2 * r2) / (2 * r1 * d)); u2 = Math.acos((r2 * r2 + d * d - r1 * r1) / (2 * r2 * d)); }
    var ang = Math.atan2(c2[1] - c1[1], c2[0] - c1[0]), spread = Math.acos(clamp((r1 - r2) / d, -1, 1));
    var a1 = ang + u1 + (spread - u1) * v, a2 = ang - u1 - (spread - u1) * v;
    var a3 = ang + Math.PI - u2 - (Math.PI - u2 - spread) * v, a4 = ang - Math.PI + u2 + (Math.PI - u2 - spread) * v;
    function P(c, a, r) { return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; }
    var p1 = P(c1, a1, r1), p2 = P(c1, a2, r1), p3 = P(c2, a3, r2), p4 = P(c2, a4, r2);
    var hs = Math.min(v * 2.4, Math.hypot(p1[0] - p3[0], p1[1] - p3[1]) / (r1 + r2)) * Math.min(1, d * 2 / (r1 + r2));
    var h1 = P(p1, a1 - Math.PI / 2, r1 * hs), h2 = P(p2, a2 + Math.PI / 2, r1 * hs), h3 = P(p3, a3 + Math.PI / 2, r2 * hs), h4 = P(p4, a4 - Math.PI / 2, r2 * hs);
    function s(p) { return p[0].toFixed(2) + ' ' + p[1].toFixed(2); }
    return 'M' + s(p1) + 'C' + s(h1) + ' ' + s(h3) + ' ' + s(p3) + 'L' + s(p4) + 'C' + s(h4) + ' ' + s(h2) + ' ' + s(p2) + 'Z';
  }

  function planIntro() {
    var sec = $('#intro'), stage = $('#intro-stage'), logo = $('#intro-logo');
    var dot = logo && logo.querySelector('.aj-dot');
    if (!sec || !stage || !dot) return null;
    var Sr = rect(stage), Lr = rect(logo.querySelector('svg') || logo), Dr = rect(dot);
    if (Sr.width < 10 || Dr.width < 1) return null;
    var V = vw(), VH = vh();
    var ground = $('[data-nq-ground]', sec) || $('.intro-ground', sec);
    var avoid = obstacleRects(sec, true);
    avoid.push(Lr);
    var skip = $('#intro-skip'); if (skip) avoid.push(rect(skip));
    var best = null;
    var sizes = [], base;
    if (ground) {
      var Gr = rect(ground);
      base = clamp(Math.min((Gr.height - 16) / 0.82, V * 0.42), 104, 196);
      sizes = [base, base * 0.85];
    } else { base = clamp(Math.min(Lr.height * 0.6 / 0.8, V * 0.4), 104, 190); sizes = [base, base * 0.8]; }
    sizes.forEach(function (S) {
      var k = S / UNITS, b = BOX.wave, cands = [];
      if (ground) {
        var g = rect(ground), gy0 = g.bottom - Math.min(17, g.height * 0.1), half = 44 * k;
        // centred if a greeting bubble fits beside her; otherwise step off-centre to make room for it
        var off = Math.max(0, 220 - (g.width / 2 - half - 18));
        if (off <= 0) cands.push([g.left + g.width / 2, gy0]);
        else {
          var o2 = Math.min(off, g.width / 2 - half - 6);
          cands.push([g.left + g.width / 2 + o2, gy0], [g.left + g.width / 2 - o2, gy0]);
        }
      }
      cands.push([Lr.right - b[0] * k + 10, Lr.bottom]);
      cands.push([Lr.left - b[2] * k - 10, Lr.bottom]);
      cands.push([Dr.left + Dr.width / 2, Lr.bottom + 106 * k + 10]);
      cands.push([Sr.right - b[2] * k - 16, Math.min(Sr.bottom, VH) - 16]);
      cands.push([Sr.left - b[0] * k + 16, Math.min(Sr.bottom, VH) - 16]);
      cands.forEach(function (c, i) {
        var bx = box(c[0] + b[0] * k, c[1] + b[1] * k, c[0] + b[2] * k, c[1] + b[3] * k);
        if (bx.left < 2 || bx.right > V - 2 || bx.top < Sr.top || bx.bottom > Math.min(Sr.bottom, VH) + 2) return;
        var cov = 0; avoid.forEach(function (a) { cov += overlap(bx, a); });
        var sc = cov / (bx.width * bx.height) + i * 0.01 + (S < base ? 0.05 : 0);
        if (!best || sc < best.sc) best = { sc: sc, gx: c[0], gy: c[1], S: S };
      });
    });
    if (!best) return null;
    var fill = dot.getAttribute('fill') || CORAL;
    if (/var\(/.test(fill)) fill = getComputedStyle(dot).fill || CORAL;
    return {
      sec: sec, stage: stage, logo: logo, dot: dot, fill: fill,
      gx: best.gx - Sr.left, gy: best.gy - Sr.top, S: best.S,
      cx: Dr.left + Dr.width / 2 - Sr.left, cy: Dr.top + Dr.height / 2 - Sr.top, r: Dr.width / 2
    };
  }

  function startIntro() {
    var P = planIntro();
    if (!P) return false;
    mode = 'intro';
    $$('.nq-fallback', P.stage).forEach(function (n) { n.parentNode.removeChild(n); });
    intro = { P: P, timers: [], done: false, greeted: false, svg: null };
    var skip = $('#intro-skip');
    if (skip) {
      skip.hidden = false;
      skip.addEventListener('click', function () { skipIntro(); });
    }
    actor = new Actor(P.stage, P.S);
    actor.x = P.gx; actor.y = P.gy; actor.op = 0; actor.render();
    actor.pose('land', 0);
    if (REDUCE) { appearWaving(); return true; }

    var NS = 'http://www.w3.org/2000/svg';
    var Sr = rect(P.stage);
    var svg = D.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'nq-drip');
    svg.setAttribute('width', Sr.width); svg.setAttribute('height', Sr.height);
    svg.setAttribute('viewBox', '0 0 ' + Sr.width + ' ' + Sr.height);
    svg.setAttribute('aria-hidden', 'true');
    function mk(t, a) { var e = D.createElementNS(NS, t); for (var q in a) e.setAttribute(q, a[q]); svg.appendChild(e); return e; }
    var neckP = mk('path', { fill: P.fill });
    var main = mk('circle', { cx: P.cx, cy: P.cy, r: P.r, fill: P.fill, opacity: 0 });
    var drop = mk('path', { fill: P.fill, opacity: 0 });
    var sil = mk('path', { d: N.silhouette, fill: P.fill, opacity: 0 });
    P.stage.insertBefore(svg, P.stage.firstChild);
    intro.svg = svg;

    var r = P.r, cx = P.cx, cy = P.cy, rd = r * 0.8;
    var dropAt = function (x, yBottomOrCenter, rr, tail, sx, sy, rot) {
      drop.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + yBottomOrCenter.toFixed(2) + ') rotate(' + (rot || 0).toFixed(1) + ') scale(' + sx.toFixed(3) + ' ' + sy.toFixed(3) + ')');
      drop.setAttribute('d', teardrop(rr, tail));
    };
    var T = intro.timers;
    function later(ms, fn) { T.push(setTimeout(fn, ms)); }
    var steps = [];
    function track(t) { steps.push(t); return t; }
    intro.steps = steps;

    later(TIMING.introStart, function () {
      // A. swell
      main.setAttribute('opacity', 1);
      track(anim(TIMING.swell, function (p) {
        var w = Math.sin(p * Math.PI * 3) * 0.03 * (1 - p);
        main.setAttribute('r', (r * (1 + 0.24 * eInOut(p) + w)).toFixed(2));
      }, pinch));
    });
    function pinch() {
      // B. a droplet bulges out of the bottom and pinches off (metaball neck)
      drop.setAttribute('opacity', 1);
      track(anim(TIMING.pinch, function (p) {
        var ra = r * (1.24 - 0.14 * p), e = eIn(p) * 0.75 + p * 0.25;
        var rb = rd * (0.35 + 0.65 * eOut(Math.min(1, p * 1.4)));
        var d = r * 0.5 + (ra + rb * 2.6 - r * 0.5) * e;
        main.setAttribute('r', ra.toFixed(2));
        var c2 = [cx, cy + d];
        neckP.setAttribute('d', neck([cx, cy], ra, c2, rb, 0.55 - 0.15 * p));
        // the droplet hangs: slightly long while the neck holds it
        dropAt(cx, cy + d + rb, rb, 0, 1, 1, 0);
      }, function () {
        neckP.setAttribute('d', '');
        Snd.plip(1);
        regrow();
        fall();
      }));
    }
    function regrow() {
      // C. the logo dot springs back to its size (it never disappears)
      var r0 = r * 1.1;
      track(anim(TIMING.regrow, function (p) {
        var s = 1 + (r0 / r - 1) * Math.cos(p * Math.PI * 2.5) * Math.exp(-p * 4);
        main.setAttribute('r', (r * s).toFixed(2));
      }, function () { main.setAttribute('opacity', 0); main.setAttribute('r', r); }));
    }
    function fall() {
      // D. gravity fall with two decreasing bounces, drifting to the landing spot
      var x0 = cx, y0 = cy + r * 1.1 + rd * 2.6 + rd; // bottom of the droplet at pinch-off
      var gy = P.gy, H = Math.max(30, gy - y0), dx = P.gx - x0;
      var tf = clamp(Math.sqrt(H) / 26, 0.34, 0.62), g = 2 * H / (tf * tf);
      var h1 = clamp(0.28 * H, 26, 110), h2 = clamp(0.1 * H, 10, 38);
      var T1 = 2 * Math.sqrt(2 * h1 / g), T2 = 2 * Math.sqrt(2 * h2 / g), sq = 0.09;
      var segs = [
        { k: 'fall', d: tf, x0: x0, x1: x0 + dx * 0.5 },
        { k: 'sq', d: sq, a: 0.46 },
        { k: 'arc', d: T1, h: h1, x0: x0 + dx * 0.5, x1: x0 + dx * 0.86 },
        { k: 'sq', d: sq * 0.9, a: 0.32 },
        { k: 'arc', d: T2, h: h2, x0: x0 + dx * 0.86, x1: P.gx },
        { k: 'sq', d: sq * 0.9, a: 0.2 },
        { k: 'wob', d: TIMING.settle / 1000 }
      ];
      var total = 0; segs.forEach(function (s) { s.t0 = total; total += s.d; });
      var lastX = x0, contact = 0;
      track(anim(total * 1000, function (p) {
        var t = p * total, s = segs[0];
        for (var i = 0; i < segs.length; i++) if (t >= segs[i].t0) s = segs[i];
        var u = Math.min(1, (t - s.t0) / s.d), x, yb, sx = 1, sy = 1, tail = 0, rot = 0;
        if (s.k === 'fall') {
          var tt = u * s.d, vy = g * tt;
          x = lerp(s.x0, s.x1, u); yb = y0 + 0.5 * g * tt * tt;
          var st = clamp(vy / (g * tf) * 0.32, 0, 0.32); sy = 1 + st; sx = 1 / Math.sqrt(1 + st); tail = st * 1.6;
          rot = -Math.atan2(s.x1 - s.x0, vy * s.d + 1) * 180 / Math.PI * 0.6;
        } else if (s.k === 'arc') {
          var t2 = u * s.d, v0 = Math.sqrt(2 * g * s.h), vy2 = -v0 + g * t2;
          x = lerp(s.x0, s.x1, u); yb = gy - (v0 * t2 - 0.5 * g * t2 * t2);
          var st2 = clamp(Math.abs(vy2) / (g * tf) * 0.3, 0, 0.26); sy = 1 + st2; sx = 1 / Math.sqrt(1 + st2);
          tail = vy2 > 0 ? st2 * 1.4 : 0;
        } else if (s.k === 'sq') {
          x = lastX; yb = gy; var a = s.a * Math.sin(Math.PI * u); sx = 1 + a; sy = 1 - a * 0.85;
          if (u < 0.2 && contact !== s.t0) { contact = s.t0; Snd.plip(s.a * 2); }
        } else {
          x = lastX; yb = gy; var w = 0.08 * Math.sin(u * Math.PI * 3) * (1 - u); sx = 1 + w; sy = 1 - w;
        }
        lastX = x;
        dropAt(x, yb, rd, tail, sx, sy, rot);
      }, morph));
    }
    function morph() {
      // E. the droplet inflates into Nuqta's body, then limbs pop out
      var k = P.S / UNITS, R = 30.5 * k;
      Snd.boing();
      track(anim(TIMING.inflate, function (p) {
        var e = eBack(p), rr = lerp(rd, R, e), tail = 0.7 * eOut(p);
        var sq = 0.12 * Math.sin(Math.PI * p);
        dropAt(P.gx, P.gy, rr, tail, 1 - sq * 0.5, 1 + sq, 0);
      }, function () {
        drop.setAttribute('opacity', 0);
        sil.setAttribute('opacity', 1);
        sil.setAttribute('transform', 'translate(' + P.gx + ' ' + (P.gy + 18.5 * k) + ') scale(' + k + ')');
        actor.pose('land', 0); actor.op = 1; actor.sx = 1.06; actor.sy = 0.9;
        track(anim(110, function (p) { sil.setAttribute('opacity', (1 - p).toFixed(2)); }, function () { sil.setAttribute('opacity', 0); }));
        // pop: jump up with arms out, then land
        actor.pose('jump', 160);
        var y0 = P.gy, H = 34 * k;
        track(anim(TIMING.pop, function (p) {
          actor.y = y0 - H * 4 * p * (1 - p);
          var st = 0.12 * Math.cos(Math.PI * p); actor.sy = 1 + st * 0.8; actor.sx = 1 - st * 0.4;
          if (p > 0.72 && actor.poseName === 'jump') actor.pose('land', 120);
        }, function () {
          actor.y = y0; actor.sx = actor.sy = 1;
          Snd.thud();
          landSquash(0.2, 240, function () {
            actor.pose('idle', 220);
            later(TIMING.waveDelay, greet);
          });
        }));
      }));
    }
    kick();
    return true;
  }

  function appearWaving() {
    actor.pose('wave', 0); actor.play('wave');
    actor.op = 0;
    anim(REDUCE ? 260 : 200, function (p) { actor.op = p; }, function () { greet(); });
  }

  function greet() {
    if (!intro || intro.greeted) return;
    intro.greeted = true;
    actor.play('wave');
    var b = $('#intro-bubble');
    if (b) {
      b.textContent = lines('greet')[0] || '';
      spoken[b.textContent] = true;
      b.hidden = false;
      var P = intro.P, k = actor.k;
      var p = actor.vp(), bb = actor.vbox('wave');
      var head = { x: p.x, y: bb.top + 4 * k };
      var Sr = rect(P.sec);
      var avoid = obstacleRects(P.sec, false);
      avoid.push(rect(P.logo.querySelector('svg') || P.logo));
      $$('.card', P.sec).forEach(function (c) { var q = rect(c), o = box(q.left - 6, q.top - 6, q.right + 6, q.bottom + 6); o.w = 0.8; o.soft = true; avoid.push(o); });
      var cs = getComputedStyle(b);
      if (cs.position !== 'absolute' && cs.position !== 'fixed') b.style.position = 'absolute';
      if (getComputedStyle(P.sec).position === 'static') P.sec.style.position = 'relative';
      var r = placeBubble(b, head, 30 * k, box(Math.max(8, Sr.left + 8), Math.max(8, Sr.top + 8), Math.min(vw() - 8, Sr.right - 8), Math.min(vh() - 8, Sr.bottom - 8)), avoid);
      var op = b.offsetParent || P.sec, o = rect(op);
      b.style.left = (r.left - o.left - op.clientLeft) + 'px';
      b.style.top = (r.top - o.top - op.clientTop) + 'px';
      b.style.right = 'auto'; b.style.bottom = 'auto';
      popIn(b, b.getAttribute('data-tail'));
    }
    Snd.blip();
    var skip = $('#intro-skip');
    if (skip) { if (D.activeElement === skip && actor) { /* keep focus sensible */ skip.blur(); } skip.hidden = true; }
    intro.timers.push(setTimeout(afterGreet, TIMING.runOffAfter));
  }

  /* after the hello: go to a perch if one is on screen; otherwise stay on the ground, breathing and blinking, until the visitor scrolls */
  function perchOnScreen() {
    return perchList().some(function (el) { var q = rect(el); return q.height > 0 && q.bottom > 0 && q.top < vh() * 0.8; });
  }
  function afterGreet() {
    if (!intro || intro.done) return;
    if (perchOnScreen()) { runOff(); return; }
    intro.waiting = true;
    var b = $('#intro-bubble');
    if (b && !b.hidden) {
      if (b.animate && !REDUCE) { var a = b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 }); a.onfinish = function () { b.hidden = true; }; }
      else b.hidden = true;
    }
    actor.each(function (c) { c.stop(); });
    actor.pose('idle', REDUCE ? 0 : 420);
    scheduleBlink();
    wake(500);
  }

  function skipIntro() {
    if (!intro || intro.done) return;
    intro.timers.forEach(clearTimeout); intro.timers = [];
    (intro.steps || []).forEach(cancel);
    if (intro.svg && intro.svg.parentNode) intro.svg.parentNode.removeChild(intro.svg);
    intro.svg = null;
    stopMotion();
    actor.x = intro.P.gx; actor.y = intro.P.gy; actor.op = 1; actor.sx = actor.sy = 1; actor.render();
    if (!intro.greeted) { actor.pose('wave', 0); greet(); }
  }

  function introScrolled() {
    if (!intro || intro.done) return;
    if ((W.scrollY || D.documentElement.scrollTop) < 30) return;
    if (!intro.greeted) skipIntro();
    // nothing to go to yet and her ground is still on screen: keep standing there
    var g = $('#intro .intro-ground');
    if (g && !perchOnScreen()) { var q = rect(g); if (q.bottom > 60 && q.top < vh()) return; }
    runOff();
  }

  function runOff() {
    if (!intro || intro.done) return;
    intro.done = true;
    intro.timers.forEach(clearTimeout);
    (intro.steps || []).forEach(cancel);
    if (intro.svg && intro.svg.parentNode) intro.svg.parentNode.removeChild(intro.svg);
    var b = $('#intro-bubble');
    if (b && !b.hidden) {
      if (b.animate && !REDUCE) { var a = b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180 }); a.onfinish = function () { b.hidden = true; }; }
      else b.hidden = true;
    }
    var skip = $('#intro-skip'); if (skip) skip.hidden = true;
    var gr = $('#intro .intro-ground'); if (gr) gr.classList.add('is-left');
    actor.each(function (c) { c.stop(); });
    stopMotion();
    becomeCompanion();
    if (!perchState) exitDown();
  }

  /* no perch on screen yet: run toward the page and hop out of view; she drops in when a perch shows up */
  function exitDown() {
    if (REDUCE) {
      motion = anim(200, function (p) { actor.op = 1 - p; }, function () { motion = null; actor.show(false); });
      return;
    }
    var p = actor.vp(), V = vw(), dir = p.x > V / 2 ? 1 : -1;
    var tx = clamp(p.x + dir * Math.min(140, V * 0.25), 30, V - 30);
    actor.face(dir < 0);
    actor.pose('land', 110);
    motion = anim(130, function () {}, function () {
      actor.play('run');
      var x0 = actor.x, sc0 = actor.sc, dist = tx - p.x;
      motion = anim(Math.max(260, Math.abs(dist) / 0.45), function (q) { actor.x = x0 + dist * Math.pow(q, 1.5); actor.sc = lerp(sc0, 1, q); }, function () {
        actor.pose('jump', 140); Snd.boing();
        var q2 = actor.toHost(clamp(tx + dir * 40, 50, vw() - 50), vh() + 160 * actor.k);
        arcTo(q2.x, q2.y, { lift: 40, landPose: false }, function () {
          motion = null;
          actor.show(false); actor.op = 1;
          perchState = null;
          evaluate(true);
        });
      });
    });
  }

  /* ------------------------------------------------------------------ boot */
  function ready(fn) { if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', fn); else fn(); }
  ready(function () {
    injectCSS();
    bindSound();
    W.addEventListener('scroll', onScroll, { passive: true });
    W.addEventListener('resize', onResize);
    D.addEventListener('pointermove', onPointerMove, { passive: true });
    D.addEventListener('keydown', function () { lastInput = now(); });
    D.addEventListener('focusin', onFocusIn);
    if ('ResizeObserver' in W) {
      var rt = 0;
      new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(function () { sizeLayer(); if (mode === 'companion') evaluate(); }, 160); }).observe(D.body);
    }
    var t0 = now();
    var fontsReady = D.fonts && D.fonts.ready ? D.fonts.ready : null;
    var go = function () {
      var dot = $('#intro-logo .aj-dot');
      if (!dot && $('#intro-logo') && now() - t0 < 1600) { setTimeout(go, 60); return; }
      var sy = W.scrollY || D.documentElement.scrollTop;
      var introEl = $('#intro');
      var introVisible = introEl && rect(introEl).bottom > vh() * 0.45 && sy < 40;
      if (introVisible && startIntro()) return;
      var skip = $('#intro-skip'); if (skip) skip.hidden = true;
      becomeCompanion();
    };
    var started = false;
    var once = function () { if (!started) { started = true; go(); } };
    if (fontsReady) fontsReady.then(once, once);
    setTimeout(once, 700);
  });

  /* small public surface for the page (optional) */
  W.NqWorld = W.W3World = {
    say: function (text) { if (actor && mode === 'companion') Bub.say(text); },
    celebrate: function (ctx) { // ctx: a NUQTA_LINES group for this moment ('game', 'passport'…); falls back to 'celebrate'
      if (!actor || mode !== 'companion' || !actor.shown || dragging) return;
      Bub.say(pick(ctx && (W.NUQTA_LINES || {})[ctx] && W.NUQTA_LINES[ctx].length ? ctx : 'celebrate'));
      if (!REDUCE && perchState && perchState.res && perchState.res.pose === 'hang') swing(14); // hanging from a card: a happy swing, not a cheer that drops her legs over the copy
      else if (!REDUCE) { actor.play('cheer'); setTimeout(function () { if (perchState && perchState.res && !dragging) actor.pose(perchState.res.pose, 300); }, 2200); }
      Snd.boing();
    },
    skip: function () { skipIntro(); runOff(); },
    refresh: function () { evaluate(true); },
    candidates: function () {
      if (!actor) return [];
      var out = [];
      perchList().forEach(function (el) {
        candidates(el).forEach(function (v) {
          var r = resolve(spec(el, v), actor.k);
          out.push({ sec: (sectionOf(el) || {}).id, perch: el.getAttribute('data-perch'), v: v, geo: r.geo, pose: r.pose, fits: r.fits, inView: inView(r.box), cover: +cover(r).toFixed(3), box: [r.box.left, r.box.top, r.box.right, r.box.bottom].map(Math.round) });
        });
      });
      return out;
    },
    get state() { return { mode: mode, perch: perchState && perchState.el, pose: actor && actor.poseName, shown: actor && actor.shown, running: running, stats: stats, active: activeSec }; },
    TIMING: TIMING
  };
})(window, document);
