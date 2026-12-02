/* World 2 — «أجيال بحروفها» presentation logic. Needs AJ2 (aj2.js), W2MOCK (w2-mocks.js); Nuqta optional. */
(function () {
'use strict';
var A = window.AJ2, M = window.W2MOCK, C = A.C;
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var NS = 'http://www.w3.org/2000/svg';
var uidN = 0; function uid(p) { uidN += 1; return 'w2' + p + uidN; }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
var ICON = {
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  yes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  no: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};

/* ---------------- toast · download · zip · lightbox ---------------- */
var toastT;
function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2200); }
function dl(name, data, type) {
  var b = data instanceof Blob ? data : new Blob([data], { type: type || 'image/svg+xml' });
  var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  toast('بدأ تنزيل الملف: ' + name);
}
function crc32(b) {
  var c, t = crc32.t;
  if (!t) { t = crc32.t = []; for (var n = 0; n < 256; n++) { c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } }
  var x = -1; for (var i = 0; i < b.length; i++) x = (x >>> 8) ^ t[(x ^ b[i]) & 255]; return (x ^ -1) >>> 0;
}
function zip(files) {
  var enc = new TextEncoder(), parts = [], cd = [], off = 0, cdl = 0;
  files.forEach(function (f) {
    var d = enc.encode(f[1]), n = enc.encode(f[0]), crc = crc32(d);
    var h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
    parts.push(new Uint8Array(h.buffer), n, d);
    var c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, n.length, true); c.setUint32(42, off, true);
    cd.push(new Uint8Array(c.buffer), n); cdl += 46 + n.length; off += 30 + n.length + d.length;
  });
  var e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdl, true); e.setUint32(16, off, true);
  return new Blob(parts.concat(cd, [new Uint8Array(e.buffer)]), { type: 'application/zip' });
}
var lastFocus;
function openLB(title, html) {
  var lb = $('#lb'); lastFocus = document.activeElement;
  $('#lbT', lb).textContent = title; $('.in', lb).innerHTML = html; lb.classList.add('open'); $('.x', lb).focus();
}
function closeLB() { var lb = $('#lb'); lb.classList.remove('open'); $('.in', lb).innerHTML = ''; if (lastFocus) lastFocus.focus(); }
$('#lb .x').onclick = closeLB;
$('#lb').addEventListener('click', function (e) { if (e.target.id === 'lb') closeLB(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#lb').classList.contains('open')) closeLB(); });

/* ---------------- static logos & pieces ---------------- */
$$('[data-logo]').forEach(function (el) { el.innerHTML = A.svg(el.dataset.logo, { t: el.dataset.t || 'color' }); });
function pieceSVG(kind, color, box) {
  box = box || 100;
  return '<svg viewBox="0 0 ' + box + ' ' + box + '" aria-hidden="true">' + M.piece(kind, box / 2, box / 2 + (kind === 'bowl' ? box * 0.06 : 0), box * (kind === 'dot' ? 0.62 : kind === 'dots' ? 0.34 : 0.24), color, 0) + '</svg>';
}
$$('[data-piece]').forEach(function (el) { el.innerHTML = pieceSVG(el.dataset.piece, C[el.dataset.c] || C.plum); });

/* ---------------- nav: active chapter + progress ---------------- */
var links = $$('.top .links a'), secs = links.map(function (a) { return $(a.getAttribute('href')); });
var bar = $('#prog i'), dot = $('#prog b'), linksBox = $('.top .links'), cur = -1;
function onScroll() {
  var h = document.documentElement, max = h.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  bar.style.width = (p * 100) + '%';
  dot.style.insetInlineStart = 'calc(' + (p * 100) + '% - 5px)';
  var y = scrollY + 140, idx = -1;
  secs.forEach(function (s, i) { if (s && s.offsetTop <= y) idx = i; });
  if (idx !== cur) {
    cur = idx;
    links.forEach(function (a, i) { a.classList.toggle('on', i === idx); if (i === idx) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (idx >= 0) {
      var a = links[idx], lr = linksBox.getBoundingClientRect(), ar = a.getBoundingClientRect();
      linksBox.scrollBy({ left: (ar.left + ar.width / 2) - (lr.left + lr.width / 2), behavior: RM ? 'auto' : 'smooth' });
    }
  }
}
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

/* ---------------- reveal (runs once every chapter has been built) ---------------- */
function setupReveal() {
  var els = $$('.rv:not(.in)');
  if (RM || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  els.forEach(function (e) { io.observe(e); });
}
function whenVisible(el, fn) {
  if (!('IntersectionObserver' in window)) return fn();
  var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: 0.35 });
  o.observe(el);
}

/* ================= DRAW-ON: the letters write themselves ================= */
/* Real outlines are revealed through a mask made of the pen skeleton (AJ2.STROKES),
   in writing order; the dots drop in last with one soft bounce. */
function buildDraw(el, id, t) {
  var L = A.L[id], v = L.vb, mid = uid('m'), st = A.STROKES[id] || [];
  var body = t ? A.paint(L.b, t) : L.b;
  var mk = '', dots = [];
  /* the ي tooth is written in the same breath as the jeem and its baseline: fold its short
     vertical stroke into the baseline stroke as an up-and-back spur at the tooth's x, so the
     tooth appears the moment the pen passes it (never after the final alef or the lam) */
  var list = st.map(function (s) { return { d: s.d, w: s.w, token: s.token, dot: s.dot }; });
  list.forEach(function (s, i) {
    var m = s.token === 'ar' && /^M([\d.]+) ([\d.]+)L\1 ([\d.]+)$/.exec(s.d || '');
    if (!m || i === 0) return;
    var x = +m[1], top = Math.min(+m[2], +m[3]);
    for (var k = i - 1; k >= 0; k--) {
      var p = list[k]; if (p.token !== 'ar' || !p.d) continue;
      var re = /([\d.]+) ([\d.]+)L([\d.]+) \2(?=[^\d.]|$)/g, hit;
      while ((hit = re.exec(p.d))) {
        var x0 = +hit[1], y = +hit[2], x1 = +hit[3];
        if (Math.min(x0, x1) < x && x < Math.max(x0, x1) && y > top) {
          p.d = p.d.slice(0, hit.index) + x0 + ' ' + y + 'L' + x + ' ' + y + 'L' + x + ' ' + top + 'L' + x + ' ' + y + 'L' + x1 + ' ' + y + p.d.slice(hit.index + hit[0].length);
          s.merged = true; break;
        }
      }
      if (s.merged) break;
    }
  });
  list.forEach(function (s, i) {
    if (s.dot) { dots.push(s); return; }
    if (s.merged) return;
    mk += '<path data-i="' + i + '" data-tk="' + s.token + '" d="' + s.d + '" fill="none" stroke="#fff" stroke-width="' + (s.w * 1.55).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1" opacity="0"/>';
  });
  el.innerHTML = '<svg viewBox="' + v.join(' ') + '" role="img" aria-label="' + esc(id === 'ar' ? 'أجيال' : 'أجيال AJYAL — طب أسنان الأطفال') + '"><defs><mask id="' + mid + '" maskUnits="userSpaceOnUse" x="' + (v[0] - 50) + '" y="' + (v[1] - 50) + '" width="' + (v[2] + 100) + '" height="' + (v[3] + 100) + '">' + mk + '</mask></defs><g class="ink" mask="url(#' + mid + ')">' + body + '</g><g class="dots"></g></svg>';
  var svg = el.firstChild, ink = $('.ink', svg), dg = $('.dots', svg);
  /* dots out of the mask: one group per dot so each can bounce on its own centre */
  var dotEls = [];
  var nq = $('.aj-dot', ink); if (nq) {
    var g = document.createElementNS(NS, 'g'); g.appendChild(nq); dg.appendChild(g);
    g.style.transformOrigin = nq.dataset.cx + 'px ' + nq.dataset.cy + 'px'; g._k = 'dot'; dotEls.push(g);
  }
  var dt = $('.aj-dt', ink);
  if (dt) {
    dots.filter(function (d) { return d.token === 'dt'; }).forEach(function (d) {
      var cid = uid('c'), g = document.createElementNS(NS, 'g');
      g.innerHTML = '<clipPath id="' + cid + '"><circle cx="' + d.dot[0] + '" cy="' + d.dot[1] + '" r="' + (d.dot[2] + 6) + '"/></clipPath>';
      var c = dt.cloneNode(true); c.setAttribute('clip-path', 'url(#' + cid + ')'); g.appendChild(c);
      g.style.transformOrigin = d.dot[0] + 'px ' + d.dot[1] + 'px'; g._k = 'dt'; dotEls.push(g); dg.appendChild(g);
    });
    dt.remove();
  }
  var ds = $('.aj-ds', ink); if (ds) { dg.appendChild(ds); }
  return { svg: svg, ink: ink, mask: $('#' + mid, svg), dots: dotEls, ds: ds, strokes: $$('mask path', svg) };
}
function drawOn(el, id, t, o) {
  o = o || {};
  if (RM) { el.innerHTML = A.svg(id, { t: t }); return { done: Promise.resolve() }; }
  var d = buildDraw(el, id, t), speed = o.speed || 1.05, at = o.delay || 0, anims = [];
  var ease = 'cubic-bezier(.5,.08,.3,1)';
  d.dots.forEach(function (g) { g.style.opacity = 0; });
  if (d.ds) d.ds.style.opacity = 0;
  var ar = d.strokes.filter(function (p) { return p.dataset.tk === 'ar' || p.dataset.tk === 'hz'; });
  var la = d.strokes.filter(function (p) { return !(p.dataset.tk === 'ar' || p.dataset.tk === 'hz'); });
  var lastStart = 0, lastDur = 0;
  function run(list, gapF, sp) {
    list.forEach(function (p) {
      var len = p.getTotalLength ? p.getTotalLength() : 300, dur = Math.max(180, len / sp);
      anims.push(p.animate([{ strokeDashoffset: '1', opacity: 1 }, { strokeDashoffset: '0', opacity: 1 }], { duration: dur, delay: at, easing: ease, fill: 'both' }));
      lastStart = at; lastDur = dur;
      at += dur * gapF;
    });
  }
  run(ar, 0.82, speed);
  /* the dots drop in while the lam is being finished, so the word is never left dotless for long */
  at = Math.max(lastStart + lastDur * 0.45, at - 120);
  d.dots.forEach(function (g, i) {
    anims.push(g.animate([{ opacity: 0, transform: 'translateY(-90px) scale(.6)' }, { opacity: 1, transform: 'translateY(0) scale(1.12,.86)', offset: 0.55 }, { transform: 'translateY(-16px) scale(.96,1.05)', offset: 0.78 }, { opacity: 1, transform: 'none' }], { duration: 620, delay: at + i * 110, easing: 'ease-out', fill: 'both' }));
  });
  at += 260;
  run(la, 0.55, speed * 1.5);
  if (d.ds) anims.push(d.ds.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: at + 200, easing: 'ease-out', fill: 'both' }));
  var total = at + 800;
  var done = new Promise(function (res) { setTimeout(function () { d.ink.removeAttribute('mask'); res(); }, total); });
  return { done: done, total: total };
}

/* ---------------- hero ---------------- */
(function hero() {
  var deco = $('#hero .deco');
  var pale = { coral: '#FCE1DC', sun: '#FEEBC6', teal: '#D3EFEA', plum: '#EEE1E8' };
  deco.innerHTML = '<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">' +
    M.piece('bowl', 120, 760, 64, pale.teal, 0) + M.piece('hamza', 1300, 170, 56, pale.sun, 0) + M.piece('dot', 1360, 640, 110, pale.coral) +
    M.piece('barL', 70, 230, 40, pale.plum, 0) + M.piece('dots', 1180, 820, 52, pale.plum) + M.piece('dot', 260, 120, 50, pale.sun) +
    M.piece('bowl', 1400, 420, 36, pale.coral, 90) + M.piece('bar', 210, 470, 30, pale.coral, 90) + '</svg>';
  var ins = $$('#hero .hero-in');
  function play() {
    ins.forEach(function (e) { e.classList.remove('in'); });
    var r = drawOn($('#heroMark'), 'markD', 'color', { delay: 250 });
    var showAt = RM ? 0 : Math.min(r.total - 400, 2600);
    ins.forEach(function (e, i) { setTimeout(function () { e.classList.add('in'); }, showAt + i * 140); });
  }
  play();
  $('#replayHero').onclick = function () { if (RM) { toast('الحركة متوقفة حسب إعدادات جهازك'); return; } play(); };
})();

/* ---------------- s1 story word ---------------- */
(function () {
  var el = $('#storyWord');
  el.innerHTML = A.svg('ar', { t: 'color' });
  if (!RM) { el.firstChild.style.opacity = 0; whenVisible(el, function () { drawOn(el, 'ar', 'color', { speed: 0.6, delay: 150 }); }); }
})();

/* ================= s2 ANATOMY ================= */
var LET = [
  { k: 'alef_h', g: 'أ', name: 'الألف والهمزة', role: 'أول ما يُكتب · البنفسجي الغامق والأصفر الدافي', clip: [860, 0, 200, 620], sk: [0, 1],
    p: 'قائمٌ عمودي بسماكة القلم كاملة، ارتفاعه أربعة أضعاف سماكته، بنهايتين دائريتين. فوقه همزة مفتوحة مرسومة بخطٍّ واحد متّصل: رأسٌ مستدير يفتح إلى اليمين ثم ذيلٌ مائل، بقلمٍ أخفّ قليلاً، وبينها وبين رأس الألف مسافة نصف سماكة.',
    m: [['السماكة', 'W'], ['الارتفاع', '4W'], ['قلم الهمزة', '0.78W'], ['فراغ الهمزة', '0.5W']] },
  { k: 'jeem', g: 'ج', name: 'الجيم ونقطة أجيال', role: 'قلب الشعار · البنفسجي الغامق والمرجاني', clip: [590, 0, 270, 620], sk: [2], dk: ['dot'],
    p: 'رأس الجيم ينحني من الأعلى وينزل بنهاية مستديرة إلى خطّ المنتصف، ثم يلتفّ ليمتدّ على خطّ القاعدة ويصل الحروف. تحته «نقطة أجيال» المرجانية: أكبر نقاط الكلمة، في مركز الكأس تماماً، ومنها وُلدت الشخصية.',
    m: [['نصف قطر النقطة', '0.53W'], ['بُعد الجيم عن الألف', '0.95W'], ['نهاية الرأس', 'خط المنتصف']] },
  { k: 'ya', g: 'ي', name: 'الياء', role: 'سنٌّ قصير ونقطتان', clip: [410, 0, 180, 620], sk: [3], dk: ['dt'],
    p: 'سنٌّ قصير ينتهي على خطّ المنتصف نفسه الذي تنتهي عليه الجيم واللام، فتتناغم القمم الثلاث. نقطتاه متساويتان ومتمركزتان تحت السن تماماً، وأصغر قليلاً من نقطة الجيم كي تبقى هي البطلة.',
    m: [['نصف قطر النقطتين', '0.46W'], ['المسافة إلى الجيم', '0.86W']] },
  { k: 'alef', g: 'ا', name: 'الألف الأخيرة', role: 'قائمٌ يخرج من القاعدة', clip: [290, 0, 120, 620], sk: [2],
    p: 'قائمٌ ثانٍ بارتفاع الألف الأولى، يخرج من خطّ القاعدة بزاوية داخلية مستديرة بنصف القطر نفسه في كل الكلمة. لا يتّصل باللام، وبينهما فراغ يساوي سماكة كاملة.',
    m: [['الارتفاع', '4W'], ['الفراغ إلى اللام', '1W'], ['نصف قطر الزوايا', '16']] },
  { k: 'lam', g: 'ل', name: 'اللام', role: 'آخر ما يُكتب · مصدر الإطارات', clip: [0, 0, 290, 620], sk: [4],
    p: 'ساقٌ طويلة تنتهي بكأس نصف دائري تام، يهبط تحت خطّ القاعدة خمس وحدات (تعويض بصري كي يبدو بالحجم نفسه) ثم يعود إلى خطّ المنتصف. هذا الكأس هو الشكل الذي تُبنى منه إطارات الصور في النظام.',
    m: [['الكأس', 'نصف دائرة'], ['التعويض البصري', '+5'], ['النهاية', 'خط المنتصف']] },
  { k: 'A', g: 'A', en: 1, name: 'حرف A الأول', role: 'المرجاني · بداية الكلمة اللاتينية', sel: '.aj-a', sk: [8, 9],
    p: 'قوسٌ بساقين مستقيمتين وعارضة منخفضة، فيبقى الفراغ الداخلي قبّةً مفتوحة لا مثلثاً مغلقاً. قمّته تتجاوز خطّ الأحرف الكبيرة قليلاً كي تبدو بالطول نفسه، وأخذ لون نقطة الجيم فربط اللغتين.',
    m: [['القلم اللاتيني', '0.87W'], ['تجاوز القمة', '+5']] },
  { k: 'J', g: 'J', en: 1, name: 'حرف J', role: 'الأصفر الدافي · بلون الهمزة', sel: '.aj-j', sk: [10],
    p: 'الحرف الوحيد الذي ينزل تحت السطر، بنحو نصف ارتفاع الحرف. خطّافه يلتفّ ويدخل تحت حرف A فيضمّه، وأخذ لون الهمزة.',
    m: [['النزول', '0.55'], ['المسافة A–J', '52']] },
  { k: 'Y', g: 'Y', en: 1, name: 'حرف Y', role: 'التركواز', sel: '.aj-yal[data-l="Y"]', sk: [11, 12],
    p: 'كأسٌ واسع مفتوح على ساقٍ قصيرة، يشبه كأس اللام العربية مقلوباً. فراغه الداخلي واسع كي يبقى مقروءاً في الأحجام الصغيرة.',
    m: [['المسافة J–Y', '40'], ['المسافة Y–A', '34']] },
  { k: 'A2', g: 'A', en: 1, name: 'حرف A الثاني', role: 'التركواز · تكرار الإيقاع', sel: '.aj-yal[data-l="A"]', sk: [13, 14],
    p: 'نسخة مطابقة للحرف A الأول في البناء، لكن بلون التركواز. التكرار نفسه يعطي الكلمة إيقاعاً مثل خطوتين متساويتين.',
    m: [['البناء', 'مطابق لـ A الأول']] },
  { k: 'L', g: 'L', en: 1, name: 'حرف L', role: 'التركواز · ختام الكلمة', sel: '.aj-yal[data-l="L"]', sk: [15],
    p: 'ساقٌ وذراع أفقي بزاوية داخلية مستديرة، فلا تظهر خطوة القلم في الزاوية. الذراع يوازن الكلمة ويختمها كما تختم اللام الكلمة العربية.',
    m: [['المسافة A–L', '42'], ['نصف قطر الزاوية', '14']] }
];
(function anatomy() {
  var stage = $('#anatStage'), info = $('#anatInfo'), bars = $$('#s2 .anat .bar');
  var L = A.L.mark, v = L.vb, st = A.STROKES.mark;
  var VX = -70, VY = -10, VW = v[2] + 150, VH = v[3] + 30;
  /* guides (mark coordinates) */
  var GA = [[202.4, 'قمة الألف واللام', C.coral], [302.4, 'خط المنتصف', C.teal], [418.4, 'خط القاعدة', C.plum], [490.4, '', C.plum], [554.6, 'خط النقاط', C.sun]];
  var GL = [[659.4, 'خط الأحرف الكبيرة', C.teal], [857.3, 'السطر', C.plum], [961.9, 'نزول J', C.sun]];
  var grid = '<g class="gl">';
  for (var gx = 54 - 72 * 2; gx < v[2] + 60; gx += 72) grid += '<path d="M' + gx.toFixed(1) + ' -10V' + (v[3] + 20) + '" stroke="#EDE2D6" stroke-width="1.5"/>';
  for (var gy = 454.4 - 72 * 7; gy < v[3] + 20; gy += 72) grid += '<path d="M' + VX + ' ' + gy.toFixed(1) + 'H' + (VX + VW) + '" stroke="#EDE2D6" stroke-width="1.5"/>';
  GA.concat(GL).forEach(function (g) {
    grid += '<path d="M' + VX + ' ' + g[0] + 'H' + (VX + VW) + '" stroke="' + g[2] + '" stroke-width="2.5" stroke-dasharray="10 8" opacity=".75"/>';
  });
  grid += '</g>';
  var skAll = '<g class="sk" opacity="0">' + st.map(function (s) {
    return s.dot ? '<circle cx="' + s.dot[0] + '" cy="' + s.dot[1] + '" r="5" fill="#FCF6EF"/>' : '<path d="' + s.d + '" fill="none" stroke="#FCF6EF" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 10"/>';
  }).join('') + '</g>';
  var clipDefs = LET.filter(function (l) { return l.clip; }).map(function (l) {
    return '<clipPath id="ac-' + l.k + '"><rect x="' + l.clip[0] + '" y="' + l.clip[1] + '" width="' + l.clip[2] + '" height="' + l.clip[3] + '"/></clipPath>';
  }).join('');
  /* annotations per letter */
  function dimV(x, y1, y2, lab, c) { return '<path d="M' + x + ' ' + y1 + 'V' + y2 + 'M' + (x - 12) + ' ' + y1 + 'H' + (x + 12) + 'M' + (x - 12) + ' ' + y2 + 'H' + (x + 12) + '" stroke="' + (c || C.coral) + '" stroke-width="4" stroke-linecap="round"/>' + lbl(x + 18, (y1 + y2) / 2 + 12, lab, 'start', c); }
  function dimH(y, x1, x2, lab, c, ly) { return '<path d="M' + x1 + ' ' + y + 'H' + x2 + 'M' + x1 + ' ' + (y - 12) + 'V' + (y + 12) + 'M' + x2 + ' ' + (y - 12) + 'V' + (y + 12) + '" stroke="' + (c || C.coral) + '" stroke-width="4" stroke-linecap="round"/>' + lbl((x1 + x2) / 2, ly || (y + 48), lab, 'middle', c); }
  function ring(cx, cy, rr, c) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="none" stroke="' + (c || C.coral) + '" stroke-width="4" stroke-dasharray="8 7"/>'; }
  function lbl(x, y, s, a, c) { return '<text x="' + x + '" y="' + y + '" font-family="Fredoka,Readex Pro,sans-serif" font-weight="600" font-size="36" fill="' + (c || C.coral) + '" text-anchor="' + a + '" direction="ltr">' + s + '</text>'; }
  var ANN = {
    alef_h: dimV(1030, 202.4, 490.4, '4W') + dimH(520, 905.6, 977.6, 'W'),
    jeem: ring(724.24, 554.63, 50) + lbl(724, 650, '0.53W', 'middle') + '<path d="M600 338.4H860" stroke="' + C.teal + '" stroke-width="4" stroke-linecap="round"/>',
    ya: ring(546.9, 549.5, 44) + ring(457.7, 549.5, 44) + lbl(502, 640, '0.46W', 'middle') + '<path d="M440 302.4H570" stroke="' + C.teal + '" stroke-width="4" stroke-linecap="round"/>',
    alef: dimH(250, 246, 318, '1W', C.coral, 230) ,
    lam: ring(132, 381.4, 78, C.teal) + '<path d="M40 495.4H230" stroke="' + C.coral + '" stroke-width="4" stroke-linecap="round"/>' + lbl(132, 545, '+5', 'middle'),
    A: '<path d="M-20 659.4H260" stroke="' + C.coral + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="10 8"/>' + lbl(125, 640, '+5', 'middle'),
    J: dimV(372, 857.3, 961.9, '0.55'),
    Y: ring(479.5, 700, 66, C.coral),
    A2: '<path d="M610 789.4H822" stroke="' + C.coral + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="10 8"/>',
    L: ring(925, 826, 30, C.coral) + lbl(925, 905, 'r', 'middle')
  };
  var ann = '<g class="ann">' + Object.keys(ANN).map(function (k) { return '<g data-k="' + k + '">' + ANN[k] + '</g>'; }).join('') + '</g>';
  stage.innerHTML = '<svg viewBox="' + [VX, VY, VW, VH].join(' ') + '" role="img" aria-label="تشريح حروف أجيال AJYAL على شبكة البناء"><defs>' + clipDefs + '</defs>' + grid +
    '<g class="base">' + L.b + '</g><g class="hl">' + L.b + '</g>' + skAll + '<g class="sksel"></g>' + ann + '</svg>';
  var svg = stage.firstChild, hl = $('.hl', svg), sksel = $('.sksel', svg), skg = $('.sk', svg);
  var legend = $('#anatLegend');
  legend.innerHTML = GA.concat(GL).filter(function (g) { return g[1]; }).map(function (g) { return '<span style="color:' + g[2] + '"><i></i><span style="color:var(--mute)">' + g[1] + '</span></span>'; }).join('');
  var btns = [];
  LET.forEach(function (l) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'chip l' + (l.en ? ' en' : ''); b.textContent = l.g;
    b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', l.name);
    b.onclick = function () { select(l.k); };
    btns.push(b);
  });
  /* Arabic chips read right-to-left; Latin chips are appended in reverse so they read A J Y A L left-to-right */
  btns.forEach(function (b, i) { if (!LET[i].en) bars[0].appendChild(b); });
  for (var bi = btns.length - 1; bi >= 0; bi--) if (LET[bi].en) bars[1].appendChild(btns[bi]);
  function select(k) {
    var l = LET.filter(function (x) { return x.k === k; })[0];
    btns.forEach(function (b, i) { b.setAttribute('aria-pressed', LET[i].k === k ? 'true' : 'false'); });
    svg.classList.add('sel');
    $$(':scope>*', hl).forEach(function (p) { p.style.opacity = 0; });
    if (l.clip) {
      hl.setAttribute('clip-path', 'url(#ac-' + l.k + ')');
      $$('.aj-ar', hl).forEach(function (p) { p.style.opacity = 1; });
      if (l.k === 'alef_h') $('.aj-hz', hl).style.opacity = 1;
      if (l.k === 'jeem') $('.aj-dot', hl).style.opacity = 1;
      if (l.k === 'ya') $('.aj-dt', hl).style.opacity = 1;
    } else {
      hl.removeAttribute('clip-path');
      $(l.sel, hl).style.opacity = 1;
    }
    sksel.innerHTML = (l.clip ? '<g clip-path="url(#ac-' + l.k + ')">' : '<g>') + l.sk.map(function (i) {
      var s = st[i]; return '<path d="' + s.d + '" fill="none" stroke="#FCF6EF" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 12"/>';
    }).join('') + '</g>';
    $$('.ann>g', svg).forEach(function (g) { g.classList.toggle('on', g.dataset.k === k); });
    var mt = l.m.map(function (m) { return '<span>' + m[0] + '<b dir="ltr">' + m[1] + '</b></span>'; }).join('');
    info.innerHTML = '<div class="big"><div class="g' + (l.en ? ' en' : '') + '">' + l.g + '</div><div><h3>' + l.name + '</h3><div class="role">' + l.role + '</div></div></div><p>' + l.p + '</p><div class="metrics">' + mt + '</div>';
  }
  select('jeem');
  var tg = $('#tgGrid'), ts = $('#tgSk');
  tg.onclick = function () { var on = tg.getAttribute('aria-pressed') !== 'true'; tg.setAttribute('aria-pressed', on); $('.gl', svg).style.opacity = on ? 1 : 0; };
  ts.onclick = function () { var on = ts.getAttribute('aria-pressed') !== 'true'; ts.setAttribute('aria-pressed', on); skg.style.opacity = on ? 1 : 0; };
})();

/* ================= s3 LOCKUPS ================= */
var LK = [['mark', 'الرئيسي', 'الاسمان متراكبان. للافتة والغلاف وكل مساحة مربّعة تقريباً.'],
  ['markD', 'الرئيسي مع الوصف', 'حين يرى الناس العيادة أول مرة: اللافتة والبطاقة والملف.'],
  ['H', 'الأفقي', 'للشرائط الضيقة: رأس الورقة، والتوقيع، والتطريز.'],
  ['Hd', 'الأفقي مع الوصف', 'للترويسة واللوحات العريضة والواجهات.'],
  ['V', 'العمودي', 'الرئيسي مع وصفٍ بمسافة أوسع، للملصقات والواجهات الطولية.'],
  ['ar', 'العربي', 'الاسم العربي وحده، حين تضيق المساحة والجمهور عربي.'],
  ['en', 'الإنكليزي', 'AJYAL وحدها، للاستخدامات الدولية والصغيرة.'],
  ['icon', 'الأيقونة', '«أجـ» مع النقطة: الصورة الشخصية، والأختام، والدبابيس.']];
var TR = [['color', 'الألوان الكاملة', 'على الكريمي أو الأبيض. الخيار الأول دائماً.'],
  ['plum', 'لون واحد', 'البنفسجي الغامق وحده، للطباعة الاقتصادية والأختام والحفر.'],
  ['black', 'الأسود', 'للطباعة الأحادية والوثائق الرسمية فقط.'],
  ['white', 'الأبيض', 'على الصور والأرضيات الداكنة حين لا تناسبها الألوان.'],
  ['rev', 'المعكوس', 'على البنفسجي الغامق: الحروف كريمية، والهمزة والنقطة واللاتينية بألوانها.'],
  ['cream-on-coral', 'كريمي على المرجاني', 'للحملات والهدايا والمساحات الاحتفالية.']];
(function lockups() {
  var ids = $('#lkIds'), ts = $('#lkTs'), stage = $('#lkStage'), cap = $('#lkCap'), sel = { id: 'markD', t: 'color' };
  function mk(box, list, key, role) {
    list.forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.v = x[0];
      if (role === 'tab') b.setAttribute('role', 'tab');
      if (key === 't') { var T = A.T[x[0]]; b.innerHTML = '<span class="sw tr" style="background:conic-gradient(' + T.ar + ' 0 50%,' + T.a + ' 0 66%,' + T.j + ' 0 83%,' + T.yal + ' 0) content-box,' + T.bg + '"></span>' + x[1]; }
      else b.textContent = x[1];
      b.onclick = function () { sel[key] = x[0]; render(); };
      box.appendChild(b);
    });
  }
  mk(ids, LK, 'id', 'tab'); mk(ts, TR, 't');
  function render() {
    $$('button', ids).forEach(function (b) { b.setAttribute('aria-selected', b.dataset.v === sel.id ? 'true' : 'false'); });
    $$('button', ts).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === sel.t ? 'true' : 'false'); });
    stage.style.background = A.T[sel.t].bg;
    stage.style.borderColor = sel.t === 'color' || sel.t === 'plum' ? 'var(--line)' : 'transparent';
    var lg = $('.lg', stage); lg.innerHTML = A.svg(sel.id, { t: sel.t });
    var tall = sel.id === 'icon' ? '220px' : sel.id === 'en' || sel.id === 'H' || sel.id === 'Hd' ? '' : '340px';
    lg.firstChild.style.maxHeight = tall || '';
    lg.firstChild.style.width = sel.id === 'H' || sel.id === 'Hd' || sel.id === 'en' ? 'min(100%,760px)' : '';
    var a = LK.filter(function (x) { return x[0] === sel.id; })[0], t = TR.filter(function (x) { return x[0] === sel.t; })[0];
    cap.innerHTML = '<span><b>' + a[1] + '</b> — ' + a[2] + '</span><span><b>' + t[1] + '</b> — ' + t[2] + '</span>';
    if (!RM) lg.firstChild.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  }
  render();
  var EX = [['markD', 'color', C.cream, 'على الكريمي', 'الأرضية الأساسية للهوية.'],
    ['markD', 'rev', C.plum, 'على البنفسجي الغامق', 'النسخة المعكوسة للداكن.'],
    ['markD', 'cream-on-coral', C.coral, 'على المرجاني', 'لون واحد كريمي للاحتفال.'],
    ['mark', 'white', C.teal, 'أبيض على التركواز', 'لون واحد على لون الهوية.'],
    ['mark', 'plum', C.sun, 'بنفسجي غامق على الأصفر الدافي', 'لون واحد بتباين مريح.'],
    ['mark', 'black', C.white, 'أسود على الأبيض', 'للطباعة الأحادية.']];
  $('#lkEx').innerHTML = EX.map(function (e) {
    return '<div class="ex rv"><div class="g" style="background:' + e[2] + '"><div class="lg">' + A.svg(e[0], { t: e[1] }) + '</div></div><div class="t"><b>' + e[3] + '</b>' + e[4] + '</div></div>';
  }).join('');
})();

/* ================= s4 COLOURS ================= */
function hex2rgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
/* press builds for coated stock, converted from sRGB with an ICC profile (relative colorimetric),
   not the naive RGB→CMYK formula */
var CMYK = { '#44183D': [68, 85, 51, 71], '#F4574F': [0, 85, 76, 0], '#FDB022': [0, 36, 100, 0], '#2FB0A2': [76, 7, 46, 0], '#FCF6EF': [1, 3, 5, 0], '#FFFFFF': [0, 0, 0, 0] };
function cmyk(rgb) {
  var h = '#' + rgb.map(function (c) { return ('0' + c.toString(16)).slice(-2); }).join('').toUpperCase();
  if (CMYK[h]) return CMYK[h];
  var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255, k = 1 - Math.max(r, g, b);
  if (k >= 1) return [0, 0, 0, 100];
  return [(1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k].map(function (x) { return Math.round(x * 100); });
}
function lum(h) { return hex2rgb(h).map(function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }).reduce(function (s, c, i) { return s + c * [0.2126, 0.7152, 0.0722][i]; }, 0); }
function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
var SW = [['plum', 'البنفسجي الغامق', 'Dark Purple', 'الحروف العربية، والعناوين، والنصوص كلها.'],
  ['coral', 'المرجاني', 'Coral', '«نقطة أجيال» وحرف A، واللمسات الأهم.'],
  ['sun', 'الأصفر الدافي', 'Warm Yellow', 'الهمزة وحرف J، والفرح في التفاصيل.'],
  ['teal', 'التركواز', 'Turquoise', 'YAL، والأشكال الهادئة والإطارات.'],
  ['cream', 'الكريمي', 'Cream', 'الأرضية الأساسية لكل التطبيقات.']];
(function colours() {
  $('#sws').innerHTML = SW.map(function (s) {
    var h = C[s[0]], rgb = hex2rgb(h), k = cmyk(rgb);
    return '<div class="sw rv"><button class="b" type="button" data-hex="' + h + '" style="background:' + h + (s[0] === 'cream' ? ';box-shadow:inset 0 -1px 0 var(--line)' : '') + '" aria-label="انسخ ' + h + '"><span>انسخ</span></button><div class="t"><h3>' + s[1] + '</h3><div class="role">' + s[3] + '</div><dl><dt>HEX</dt><dd>' + h + '</dd><dt>RGB</dt><dd>' + rgb.join(' ') + '</dd><dt>CMYK</dt><dd>' + k.join(' ') + '</dd></dl></div></div>';
  }).join('');
  $$('#sws .b').forEach(function (b) {
    b.onclick = function () {
      var h = b.dataset.hex;
      var ok = function () { toast('نُسخ اللون ' + h); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(h).then(ok, ok); else ok();
    };
  });
  var P = [['cream', 56], ['plum', 22], ['coral', 9], ['teal', 8], ['sun', 5]];
  $('#prop').innerHTML = P.map(function (p) { var dark = p[0] === 'plum'; return '<div style="flex:' + p[1] + ';background:' + C[p[0]] + ';color:' + (dark ? C.cream : C.plum) + '">' + p[1] + '%</div>'; }).join('');
  var PAIRS = [['plum', 'cream'], ['plum', 'white'], ['cream', 'plum'], ['plum', 'sun'], ['sun', 'plum'], ['plum', 'teal'], ['white', 'coral'], ['white', 'teal'], ['coral', 'cream'], ['teal', 'cream'], ['sun', 'cream'], ['coral', 'plum']];
  var NM = { plum: 'البنفسجي الغامق', cream: 'الكريمي', white: 'الأبيض', sun: 'الأصفر الدافي', teal: 'التركواز', coral: 'المرجاني' };
  /* the small «على …» line is body-size text: always set it in the best-contrast ink for that ground */
  function smallInk(bg) { var g = C[bg]; if (ratio(C.plum, g) >= 4.5) return C.plum; if (ratio(C.cream, g) >= 4.5) return C.cream; return '#33122E'; }
  $('#contrast').innerHTML = PAIRS.map(function (p) {
    var r = ratio(C[p[0]], C[p[1]]), v = r >= 7 ? 'كل النصوص · AAA' : r >= 4.5 ? 'كل النصوص · AA' : r >= 3 ? 'عناوين كبيرة فقط' : 'أشكال فقط';
    return '<div class="cp rv" style="background:' + C[p[1]] + ';color:' + C[p[0]] + (p[1] === 'cream' || p[1] === 'white' ? ';border:1px solid var(--line)' : '') + '"><div class="s">' + NM[p[0]] + '<small style="color:' + smallInk(p[1]) + '">على ' + NM[p[1]] + '</small></div><div class="r"><b dir="ltr">' + r.toFixed(1) + ':1</b><span>' + v + '</span></div></div>';
  }).join('');
})();

/* ================= s5 TYPE TESTER ================= */
(function tester() {
  var F = [['ar', 'Baloo Bhaijaan 2', "'Baloo Bhaijaan 2'", 800], ['body', 'Readex Pro', "'Readex Pro'", 400], ['en', 'Fredoka', "'Fredoka','Readex Pro'", 600]];
  var box = $('#tFonts'), out = $('#tOut'), inp = $('#tIn'), sz = $('#tSz'), cur = F[0];
  F.forEach(function (f, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = f[1]; b.style.fontFamily = f[2];
    b.onclick = function () { cur = f; draw(); }; box.appendChild(b);
  });
  function draw() {
    $$('button', box).forEach(function (b, i) { b.setAttribute('aria-pressed', F[i] === cur ? 'true' : 'false'); });
    out.style.fontFamily = cur[2] + ',sans-serif'; out.style.fontWeight = cur[3]; out.style.fontSize = sz.value + 'px';
    out.textContent = inp.value || ' ';
  }
  inp.oninput = draw; sz.oninput = draw; draw();
})();

/* ================= s6 RULES ================= */
/* paint body with a custom token map */
function paintMap(body, m) { return String(body).replace(/var\(--aj-([a-z]+),\s*(#[0-9A-Fa-f]{3,8})\)/g, function (s, k, fb) { return m[k] || fb; }); }
function rawSVG(id, inner, pad, extra) {
  var v = A.L[id].vb, p = (pad || 0);
  return '<svg viewBox="' + [v[0] - p, v[1] - p, v[2] + 2 * p, v[3] + 2 * p].join(' ') + '" role="img" aria-label="أجيال AJYAL"' + (extra || '') + '>' + inner + '</svg>';
}
(function rules() {
  /* clear space diagram */
  var id = 'markD', v = A.L[id].vb, cl = A.CLEAR, P = cl * 1.9;
  var s = '<rect x="' + (-cl) + '" y="' + (-cl) + '" width="' + (v[2] + 2 * cl) + '" height="' + (v[3] + 2 * cl) + '" rx="10" fill="#FDECEA" />';
  s += '<rect x="0" y="0" width="' + v[2] + '" height="' + v[3] + '" fill="' + C.cream + '"/>';
  s += '<rect x="' + (-cl) + '" y="' + (-cl) + '" width="' + (v[2] + 2 * cl) + '" height="' + (v[3] + 2 * cl) + '" rx="10" fill="none" stroke="' + C.coral + '" stroke-width="4" stroke-dasharray="14 10"/>';
  s += '<rect x="0" y="0" width="' + v[2] + '" height="' + v[3] + '" fill="none" stroke="' + C.plum + '" stroke-opacity=".25" stroke-width="3"/>';
  [[v[2] / 2, -cl / 2], [v[2] / 2, v[3] + cl / 2], [-cl / 2, v[3] / 2], [v[2] + cl / 2, v[3] / 2]].forEach(function (c) { s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (cl / 2) + '" fill="' + C.coral + '"/>'; });
  s += A.L[id].b;
  var D = A.DOT(id);
  s += '<circle cx="' + D.cx + '" cy="' + D.cy + '" r="' + (D.r + 14) + '" fill="none" stroke="' + C.coral + '" stroke-width="4" stroke-dasharray="8 7"/>';
  s += '<text x="' + (v[2] + cl / 2) + '" y="' + (v[3] / 2 + cl + 40) + '" font-family="Fredoka,sans-serif" font-weight="600" font-size="52" fill="' + C.coral + '" text-anchor="middle">x</text>';
  s += '<text x="' + (v[2] / 2) + '" y="' + (-cl - 26) + '" font-family="Fredoka,sans-serif" font-weight="600" font-size="52" fill="' + C.coral + '" text-anchor="middle">x</text>';
  s += '<text x="' + (D.cx + D.r + 30) + '" y="' + (D.cy + 16) + '" font-family="Fredoka,sans-serif" font-weight="600" font-size="52" fill="' + C.coral + '">x</text>';
  $('#clearD').innerHTML = '<svg viewBox="' + [-P, -P - 30, v[2] + 2 * P, v[3] + 2 * P + 30].join(' ') + '" role="img" aria-label="المساحة الآمنة حول الشعار تساوي قطر نقطة أجيال">' + s + '</svg>';
  /* minimum sizes */
  var MS = [['markD', 96, 'الرئيسي', '25 مم · 96 بكسل'], ['H', 140, 'الأفقي', '35 مم · 140 بكسل'], ['icon', 32, 'الأيقونة', '8 مم · 32 بكسل'], ['icon', 24, 'الأيقونة صغيرة', '6 مم · 24 بكسل']];
  $('#minsz').innerHTML = MS.map(function (m) { return '<figure><div style="width:' + m[1] + 'px;margin:0 auto">' + A.svg(m[0], { t: 'color', w: m[1] }) + '</div><figcaption><b>' + m[3].split(' · ')[1] + '</b>' + m[2] + ' · ' + m[3].split(' · ')[0] + '</figcaption></figure>'; }).join('');

  /* do / don't */
  var mk = A.L.mark, body = mk.b, mv = mk.vb;
  /* a busy, logo-free "photo" (soft out-of-focus colour blobs), drawn here so no other mark ever sits behind the logo */
  function busy(seed) {
    var R = seed, rnd = function () { R = (R * 1664525 + 1013904223) % 4294967296; return R / 4294967296; };
    var cols = ['#3F7FC9', '#E9C46A', '#7BB661', '#D9486B', '#5B3A8C', '#F29E4C', '#2A9D8F', '#B5D2EE', '#8C5A3C', '#F2F2F2'], fid = uid('bz'), out = '';
    for (var i = 0; i < 34; i++) out += '<circle cx="' + Math.round(rnd() * 400) + '" cy="' + Math.round(rnd() * 330) + '" r="' + Math.round(18 + rnd() * 62) + '" fill="' + cols[i % cols.length] + '" opacity="' + (0.55 + rnd() * 0.45).toFixed(2) + '"/>';
    return '<svg class="bz" viewBox="0 0 400 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><filter id="' + fid + '" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7"/></filter></defs><rect width="400" height="330" fill="#9A8F86"/><g filter="url(#' + fid + ')">' + out + '</g></svg>';
  }
  var photo = 'background:#9A8F86';
  var DD = [
    [1, 'على الكريمي', 'الألوان الكاملة على أرضيتها.', C.cream, A.svg('mark', { t: 'color' })],
    [1, 'معكوس على البنفسجي الغامق', 'الحروف كريمية والألوان كما هي.', C.plum, A.svg('mark', { t: 'rev' })],
    [1, 'لون واحد على لون', 'الأبيض على التركواز.', C.teal, A.svg('mark', { t: 'white' })],
    [1, 'على صورة داخل لوح', 'لوح كريمي يحمي الشعار من الصورة.', '', '<div style="background:' + C.cream + ';border-radius:18px;padding:12%">' + A.svg('mark', { t: 'color' }) + '</div>', photo],
    [0, 'لا تمطّ الشعار', 'النِّسَب ثابتة دائماً.', C.cream, rawSVG('mark', '<g transform="translate(' + mv[2] / 2 + ' ' + mv[3] / 2 + ') scale(1.24 .72) translate(' + (-mv[2] / 2) + ' ' + (-mv[3] / 2) + ')">' + A.paint(body, 'color') + '</g>', Math.round(mv[2] * 0.14))],
    [0, 'لا تغيّر الألوان', 'لكل حرف لونه المحدّد.', C.cream, rawSVG('mark', paintMap(body, { ar: C.teal, hz: C.coral, dot: C.sun, dt: C.teal, a: C.plum, j: C.teal, yal: C.coral }))],
    [0, 'لا تُدِر الشعار', 'يبقى على خطّ أفقي.', C.cream, rawSVG('mark', '<g transform="rotate(-14 ' + mv[2] / 2 + ' ' + mv[3] / 2 + ')">' + A.paint(body, 'color') + '</g>', 70)],
    [0, 'لا تحوّله إلى خطوط', 'الحروف مصمتة دائماً.', C.cream, rawSVG('mark', A.paint(body, 'color').replace(/fill="(#[0-9A-Fa-f]{6})"/g, 'fill="none" stroke="$1" stroke-width="9"'), 10)],
    [0, 'لا تضف مؤثرات', 'لا ظلال ولا تدرّجات ولا بروز.', C.cream, rawSVG('mark', '<defs><filter id="w2fx" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="14" dy="16" stdDeviation="2" flood-color="#000" flood-opacity=".45"/><feDropShadow dx="0" dy="0" stdDeviation="16" flood-color="#FDB022" flood-opacity=".9"/></filter><linearGradient id="w2gr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4574F"/><stop offset="1" stop-color="#2FB0A2"/></linearGradient></defs><g filter="url(#w2fx)">' + paintMap(body, { ar: 'url(#w2gr)' }) + '</g>', 40)],
    [0, 'لا تضعه على صورة مزدحمة', 'من دون لوحٍ هادئ يضيع الاسم.', '', A.svg('mark', { t: 'color' }), photo],
    [0, 'لا تحرّك النقاط', 'نقطة فوق الجيم تجعلها «خاء».', C.cream, rawSVG('mark', A.paint(body, 'color').replace(/(<path class="aj-dot")/, '<path transform="translate(-10 -292)" class="aj-dot-moved"').replace(/<path class="aj-dt"/, '<path transform="translate(0 -40)" class="aj-dt"'))],
    [0, 'لا تفكّك الكلمة', 'الحروف المتصلة تبقى متصلة.', C.cream, rawSVG('mark', breakWord(body), 40)]
  ];
  function breakWord(b) {
    var p = A.paint(b, 'color'), out = '<defs>', cuts = [[0, 300, -70], [300, 500, -30], [500, 590, 0], [590, 860, 40], [860, 1100, 80]];
    cuts.forEach(function (c, i) { out += '<clipPath id="w2bk' + i + '"><rect x="' + c[0] + '" y="0" width="' + (c[1] - c[0]) + '" height="640"/></clipPath>'; });
    out += '<clipPath id="w2bkL"><rect x="0" y="640" width="1100" height="400"/></clipPath></defs>';
    cuts.forEach(function (c, i) { out += '<g transform="translate(' + c[2] + ' ' + (i % 2 ? 18 : -10) + ')"><g clip-path="url(#w2bk' + i + ')">' + p + '</g></g>'; });
    return out + '<g clip-path="url(#w2bkL)">' + p + '</g>';
  }
  $('#dd').innerHTML = DD.map(function (d) {
    return '<figure class="' + (d[0] ? 'yes' : 'no') + ' rv"><div class="g" style="' + (d[5] || 'background:' + d[3]) + '">' + (d[5] ? busy(d[0] ? 11 : 29) : '') + '<div class="lg">' + d[4] + '</div></div><figcaption><i>' + (d[0] ? ICON.yes : ICON.no) + '</i><span><b>' + d[1] + '</b>' + d[2] + '</span></figcaption></figure>';
  }).join('');
  /* the "moved dots" tile: make the coral dot visible again with its colour */
  $$('#dd .aj-dot-moved').forEach(function (p) { p.setAttribute('fill', C.coral); });
})();

/* ================= s7 SYSTEM ================= */
(function system() {
  /* pattern */
  var G = [['cream', 'كريمي', C.cream, [C.coral, C.sun, C.teal, C.plum]], ['plum', 'بنفسجي غامق', C.plum, [C.coral, C.sun, C.teal, C.cream]], ['coral', 'مرجاني', C.coral, [C.cream, '#FBB0A9', C.sun]], ['teal', 'تركواز', C.teal, [C.cream, '#8FD9CF', C.sun]]];
  var ps = $('#patStage'), pg = $('#patGround'), gsel = G[0], seed = 7;
  function drawPat() {
    ps.style.background = gsel[2];
    var narrow = ps.clientWidth < 600, W = narrow ? 600 : 1200, H = 420;
    ps.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + M.pattern(0, 0, W, H, { cell: narrow ? 92 : 110, s: narrow ? 22 : 26, colors: gsel[3], seed: seed, skip: 0.16 }) + '</svg>';
    $$('button', pg).forEach(function (b, i) { b.setAttribute('aria-pressed', G[i] === gsel ? 'true' : 'false'); });
    if (!RM) $$('svg>g>g', ps).forEach(function (g, i) { g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center'; g.animate([{ opacity: 0, scale: '0.3' }, { opacity: 1, scale: '1' }], { duration: 520, delay: (i % 23) * 18, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' }); });
  }
  G.forEach(function (g) { var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.innerHTML = '<span class="sw" style="background:' + g[2] + ';box-shadow:inset 0 0 0 1px rgba(68,24,61,.2)"></span>' + g[1]; b.onclick = function () { gsel = g; drawPat(); }; pg.appendChild(b); });
  $('#patNew').onclick = function () { seed = (seed * 7 + 13) % 997 + 1; drawPat(); };
  drawPat();
  var rT; addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(drawPat, 200); });

  /* helper shapes, each traced back to its letter */
  var src = A.L.ar, sv = src.vb;
  var PC = [['bar', C.plum, 'قائم الألف', 'للخطوط العمودية والأعمدة والإيقاع.', [860, 0, 200, 520], ['aj-ar']],
    ['bowl', C.teal, 'كأس اللام', 'للإطارات والأقواس وحواف البطاقات.', [0, 0, 290, 620], ['aj-ar']],
    ['dots', C.coral, 'النقاط', 'للتعداد والفواصل والتفاصيل الصغيرة.', [400, 500, 400, 120], ['aj-dt', 'aj-dot']],
    ['hamza', C.sun, 'انحناءة الهمزة', 'للمسات المرحة واتجاه الحركة.', [860, 0, 200, 200], ['aj-hz']]];
  $('#pieces').innerHTML = PC.map(function (p, i) {
    var cid = 'w2pcs' + i, hlBody = src.b.replace(/<path class="(aj-[a-z]+)"/g, function (m, c) { return '<path class="' + c + '"' + (p[5].indexOf(c) < 0 ? ' opacity="0"' : ''); });
    var mini = '<svg viewBox="' + sv.join(' ') + '" style="height:44px;width:auto;margin:10px auto 0" aria-hidden="true"><defs><clipPath id="' + cid + '"><rect x="' + p[4][0] + '" y="' + p[4][1] + '" width="' + p[4][2] + '" height="' + p[4][3] + '"/></clipPath></defs><g opacity=".16">' + A.paint(src.b, 'plum') + '</g><g clip-path="url(#' + cid + ')">' + A.paint(hlBody, 'color') + '</g></svg>';
    return '<div class="card rv">' + pieceSVG(p[0], p[1], 120) + '<h3>' + p[2] + '</h3><p>' + p[3] + '</p>' + mini + '</div>';
  }).join('');

  /* dividers */
  var DV = [['الفاصل الرئيسي', M.divider(10, 14, 380, 12, C.plum, C.coral)], ['فاصل ملوّن', M.divider(10, 14, 380, 8, C.teal, C.sun)], ['فاصل النقاط', '<circle cx="160" cy="18" r="7" fill="' + C.plum + '"/><circle cx="182" cy="18" r="7" fill="' + C.plum + '"/><circle cx="216" cy="18" r="9" fill="' + C.coral + '"/><path d="M10 18H130M260 18H390" stroke="#E6D8CB" stroke-width="3" stroke-linecap="round"/>']];
  $('#divs').innerHTML = DV.map(function (d) { return '<div class="card rv"><b style="font-family:var(--ar);font-size:16px">' + d[0] + '</b><svg viewBox="0 0 400 40" aria-hidden="true">' + d[1] + '</svg></div>'; }).join('');

  /* image frames */
  var f1 = uid('f'), f2 = uid('f'), f3 = uid('f');
  var FR = [
    ['<svg viewBox="0 0 300 380" role="img" aria-label="إطار الكأس"><defs><clipPath id="' + f1 + '"><path d="' + M.bowlFrame(10, 10, 280, 360, 24) + '"/></clipPath></defs><g clip-path="url(#' + f1 + ')"><rect width="300" height="380" fill="#F6EDE2"/><image href="assets/img/sign-identity-2.jpg" x="-150" y="0" width="560" height="420" preserveAspectRatio="xMidYMid slice"/></g><path d="' + M.bowlFrame(10, 10, 280, 360, 24) + '" fill="none" stroke="' + C.teal + '" stroke-width="10"/></svg>', 'إطار الكأس', 'للصور الرئيسية والفريق'],
    ['<svg viewBox="0 0 180 380" role="img" aria-label="إطار القائم"><defs><clipPath id="' + f2 + '"><rect x="10" y="10" width="160" height="360" rx="80"/></clipPath></defs><g clip-path="url(#' + f2 + ')"><rect width="180" height="380" fill="' + C.sun + '"/>' + M.pattern(0, 0, 180, 380, { cell: 60, s: 13, colors: [C.cream, '#FFD57F', C.coral], seed: 4, skip: 0.3 }) + '</g></svg>', 'إطار القائم', 'للصور الطولية والقصص'],
    ['<svg viewBox="0 0 220 380" role="img" aria-label="إطار النقطة"><defs><clipPath id="' + f3 + '"><circle cx="110" cy="270" r="100"/></clipPath></defs><g clip-path="url(#' + f3 + ')"><rect width="220" height="380" fill="' + C.teal + '"/>' + M.pattern(0, 160, 220, 220, { cell: 56, s: 12, colors: [C.cream, '#8FD9CF', C.sun], seed: 9, skip: 0.3 }) + '</g><circle cx="110" cy="270" r="100" fill="none" stroke="' + C.coral + '" stroke-width="8"/></svg>', 'إطار النقطة', 'للوجوه والصور الشخصية']];
  $('#frames').innerHTML = FR.map(function (f) { return '<figure class="rv">' + f[0] + '<figcaption><b>' + f[1] + '</b>' + f[2] + '</figcaption></figure>'; }).join('');

  /* motion demo */
  var ms = $('.lg', $('#mStage')), mb = $('#mBtns');
  /* the Arabic word always moves as ONE connected unit (never sliced); AJYAL letters hop one by one;
     when a demo ends the stage is swapped back to the clean lockup */
  function lettered() {
    var L = A.L.mark, b = A.paint(L.b, 'rev'), v = L.vb, out = '<svg viewBox="' + v.join(' ') + '" role="img" aria-label="أجيال AJYAL" style="overflow:visible">';
    var noDots = b.replace(/<path class="aj-dot"[^>]*\/>/, '').replace(/<path class="aj-dt"[^>]*\/>/, '');
    var arOnly = noDots.replace(/<path class="aj-(a|j|yal)"[^>]*\/>/g, '');
    var dm = b.match(/<path class="aj-dot"[^>]*\/>/), tm = b.match(/<path class="aj-dt"[^>]*\/>/);
    out += '<g class="arw" style="transform-origin:' + (v[2] / 2) + 'px 500px">' + arOnly + '<g class="dt" style="transform-box:fill-box;transform-origin:50% 50%">' + (tm ? tm[0] : '') + '</g><g class="dt" style="transform-box:fill-box;transform-origin:50% 50%">' + (dm ? dm[0] : '') + '</g></g>';
    (b.match(/<path class="aj-(a|j|yal)"[^>]*\/>/g) || []).forEach(function (p) { out += '<g class="lt" style="transform-box:fill-box;transform-origin:50% 100%">' + p + '</g>'; });
    return out + '</svg>';
  }
  var MODES = [['write', 'الكتابة'], ['bounce', 'القفزة'], ['dots', 'النقطة']], cm = 'write', runId = 0;
  function settle(id, anims) {
    Promise.all(anims.map(function (a) { return a.finished; })).then(function () { if (id === runId) ms.innerHTML = A.svg('mark', { t: 'rev' }); }, function () {});
  }
  function play(m) {
    cm = m; runId += 1; var id = runId, anims = [];
    $$('button', mb).forEach(function (b, i) { b.setAttribute('aria-pressed', MODES[i][0] === m ? 'true' : 'false'); });
    if (RM) { ms.innerHTML = A.svg('mark', { t: 'rev' }); return; }
    if (m === 'write') { drawOn(ms, 'mark', 'rev', { speed: 1.1 }); return; }
    ms.innerHTML = lettered();
    if (m === 'bounce') {
      anims.push($('.arw', ms).animate([{ transform: 'translateY(0)' }, { transform: 'translateY(0) scale(1.03,.95)', offset: 0.14 }, { transform: 'translateY(-64px) scale(.98,1.03)', offset: 0.42 }, { transform: 'translateY(0) scale(1.04,.94)', offset: 0.66 }, { transform: 'translateY(-10px)', offset: 0.82 }, { transform: 'translateY(0)' }], { duration: 760, delay: 120, easing: 'ease-in-out' }));
      $$('.lt', ms).forEach(function (g, i) {
        anims.push(g.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-60px) scale(1.04,.97)', offset: 0.35 }, { transform: 'translateY(0) scale(1.08,.9)', offset: 0.62 }, { transform: 'translateY(-10px)', offset: 0.8 }, { transform: 'translateY(0)' }], { duration: 600, delay: 560 + i * 95, easing: 'ease-in-out' }));
      });
    } else {
      $$('.dt', ms).forEach(function (g, i) {
        /* the dots appear just under the baseline (never above a letter, where they would spell ت or خ) */
        anims.push(g.animate([{ transform: 'translateY(-150px) scale(.6)', opacity: 0 }, { transform: 'translateY(-118px) scale(.7)', opacity: 0, offset: 0.25 }, { transform: 'translateY(0) scale(1.12,.86)', opacity: 1, offset: 0.6, easing: 'ease-out' }, { transform: 'translateY(-46px) scale(.96,1.05)', offset: 0.8, easing: 'ease-in' }, { transform: 'translateY(0)' }], { duration: 820, delay: 150 + i * 240, easing: 'ease-in', fill: 'backwards' }));
      });
    }
    settle(id, anims);
  }
  MODES.forEach(function (m) { var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = m[1]; b.style.background = ''; b.onclick = function () { play(m[0]); }; mb.appendChild(b); });
  ms.innerHTML = A.svg('mark', { t: 'rev' });
  $$('button', mb).forEach(function (b, i) { b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false'); });
  if (!RM) whenVisible($('#mStage'), function () { play('write'); });
})();

/* ================= s8 APPLICATIONS ================= */
(function apps() {
  /* before / after slider */
  var ba = $('#ba'), rng = $('input', ba), aft = $('.after', ba), h = $('.h', ba);
  /* range runs left-to-right (direction:ltr in css) so the handle follows the finger; reading
     right-to-left, «قبل» sits on the right and the new sign is revealed from the left */
  function set(v) { v = +v; aft.style.clipPath = 'inset(0 ' + (100 - v) + '% 0 0)'; h.style.left = v + '%'; }
  rng.oninput = function () { set(rng.value); }; set(50);
  var AP = [
    ['post', 'منشور إنستغرام', 'رحلة الزيارة خطوة خطوة: عنوان كبير بخطّ العناوين، ونقاط ملوّنة للتعداد، والشعار الأفقي في الأسفل.', '<bdi dir="ltr">1080×1350</bdi> بكسل · <bdi dir="ltr">4:5</bdi>', ''],
    ['story', 'قصة إنستغرام', 'أرضية بنفسجية غامقة وإطار الكأس يحمل رسومات الأطفال، مع سؤال يدعو الأهل للمشاركة.', '<bdi dir="ltr">1080×1920</bdi> بكسل · <bdi dir="ltr">9:16</bdi>', 'tall'],
    ['avatar', 'الصورة الشخصية', 'الأيقونة «أجـ» على الكريمي داخل حلقة بالأصفر الدافي، وأغلفة القصص المثبّتة من قطع الحروف.', '<bdi dir="ltr">400×400</bdi> بكسل · دائرة', ''],
    ['card', 'بطاقة موعد — الوجه والظهر', 'الوجه كريمي للكتابة بخط اليد، والظهر مرجاني بنمط الحروف والشعار الكريمي.', '<bdi dir="ltr">85×55</bdi> مم · ورق 350 غ مطفي · زوايا 3 مم', 'wide'],
    ['sheet', 'ورقة ما بعد الزيارة A5', 'مساحات يكتب فيها الطبيب ما قام به وملاحظاته، وإطار كأس صغير يرسم فيه الطفل ابتسامته.', '<bdi dir="ltr">148×210</bdi> مم · ورق 120 غ', ''],
    ['folder', 'ملف الطفل', 'غلاف بنفسجي غامق بنمط الحروف في الأسفل، وبطاقة كريمية للاسم ورقم الملف.', 'A4 · كرتون 300 غ · سلوفان مطفي', ''],
    ['scrubs', 'زي الطاقم الطبي', 'قميص تركواز بتطريز الأيقونة على الصدر، وAJYAL على الجيب بخيط كريمي ونقطة مرجانية.', 'تطريز 60 مم · خيطان', ''],
    ['polo', 'قميص البولو', 'بنفسجي غامق بتطريز الشعار الأفقي المعكوس على الصدر الأيسر، لفريق الاستقبال.', 'تطريز عرض 80 مم · 4 خيوط', '']
  ];
  $('#apps').innerHTML = AP.map(function (a) {
    return '<article class="app rv' + (a[4] === 'wide' ? ' wide' : '') + '"><div class="v' + (a[4] === 'tall' ? ' tall' : '') + '">' + M(a[0]) + '</div><div class="t"><h3>' + a[1] + '</h3><p>' + a[2] + '</p><div class="spec"><b>المواصفات: </b>' + a[3] + '</div></div></article>';
  }).join('');
})();

/* ================= s9 FILES ================= */
function paletteSVG() {
  var s = '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 640" width="1200" height="640" direction="ltr"><title>أجيال — لوحة الألوان</title><rect width="1200" height="640" fill="#FFFFFF"/>';
  s += '<text x="1140" y="80" font-family="Baloo Bhaijaan 2, sans-serif" font-weight="800" font-size="40" fill="#44183D" text-anchor="start" direction="rtl">أجيال بحروفها — الألوان</text>';
  SW.forEach(function (w, i) {
    var x = 1140 - (i + 1) * 216 + 16, h = C[w[0]], rgb = hex2rgb(h), k = cmyk(rgb);
    s += '<rect x="' + x + '" y="120" width="200" height="300" rx="24" fill="' + h + '"' + (w[0] === 'cream' ? ' stroke="#EBDFD3" stroke-width="2"' : '') + '/>';
    s += '<text x="' + (x + 200) + '" y="470" font-family="Baloo Bhaijaan 2, sans-serif" font-weight="700" font-size="26" fill="#44183D" text-anchor="start" direction="rtl">' + w[1] + '</text>';
    s += '<text x="' + x + '" y="510" font-family="Fredoka, sans-serif" font-size="18" direction="ltr" text-anchor="start" fill="#44183D">' + h + '</text>';
    s += '<text x="' + x + '" y="540" font-family="Fredoka, sans-serif" font-size="16" direction="ltr" text-anchor="start" fill="#6E4D66">RGB ' + rgb.join(' ') + '</text>';
    s += '<text x="' + x + '" y="568" font-family="Fredoka, sans-serif" font-size="16" direction="ltr" text-anchor="start" fill="#6E4D66">CMYK ' + k.join(' ') + '</text>';
  });
  s += '<text x="1140" y="616" font-family="Readex Pro, sans-serif" font-size="16" fill="#6E4D66" text-anchor="start" direction="rtl">قيم CMYK للطباعة على الورق المطلي.</text>';
  return s + '</svg>\n';
}
function asFile(svgStr) { return '<?xml version="1.0" encoding="UTF-8"?>\n' + svgStr.replace(/ role="img"/, '').replace(/ aria-label="[^"]*"/, '') + '\n'; }
(function files() {
  var NM = { mark: 'main', markD: 'main-descriptor', H: 'horizontal', Hd: 'horizontal-descriptor', V: 'vertical', ar: 'arabic', en: 'latin', icon: 'icon', dot: 'nuqta-dot' };
  function pack() {
    var fs = [];
    A.ids.forEach(function (id) { A.treatments.forEach(function (t) { fs.push(['ajyal-identity-2/logo/' + (NM[id] || id) + '/ajyal-2_' + id + '_' + t + '.svg', A.file(id, t)]); }); });
    fs.push(['ajyal-identity-2/colours/ajyal-2_palette.svg', paletteSVG()]);
    return zip(fs);
  }
  var FL = [
    ['pack', 'حزمة الشعار الكاملة', 'الصيغ الثماني ونقطة أجيال وحدها بكل المعالجات الست، مع لوحة الألوان. ملفات SVG بألوان ثابتة.', A.svg('markD', { t: 'color' }), function () { dl('ajyal-identity-2_logo-pack.zip', pack()); }, function () {
      openLB('حزمة الشعار الكاملة', '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px">' + A.ids.map(function (id) { return A.treatments.map(function (t) { return '<div style="background:' + A.T[t].bg + ';border:1px solid #EBDFD3;border-radius:14px;padding:14px;display:grid;place-items:center;aspect-ratio:1">' + A.svg(id, { t: t }) + '</div>'; }).join(''); }).join('') + '</div>');
    }, (A.ids.length * A.treatments.length + 1) + ' ملفاً · ZIP'],
    ['main', 'الشعار الرئيسي', 'الرئيسي مع الوصف بالألوان الكاملة.', A.svg('markD', { t: 'color' }), function () { dl('ajyal-2_markD_color.svg', A.file('markD', 'color')); }, function () { openLB('الشعار الرئيسي', A.svg('markD', { t: 'color', pad: 1 })); }, 'SVG'],
    ['hz', 'الشعار الأفقي', 'للترويسة واللافتات العريضة.', A.svg('Hd', { t: 'color' }), function () { dl('ajyal-2_Hd_color.svg', A.file('Hd', 'color')); }, function () { openLB('الشعار الأفقي', A.svg('Hd', { t: 'color', pad: 1 })); }, 'SVG'],
    ['icon', 'الأيقونة', 'للصورة الشخصية وأيقونة التطبيق.', A.svg('icon', { t: 'rev', bg: true }), function () { dl('ajyal-2_icon_rev.svg', A.file('icon', 'rev')); }, function () { openLB('الأيقونة', '<div style="max-width:360px;margin:0 auto">' + A.svg('icon', { t: 'rev', bg: true }) + '</div>'); }, 'SVG'],
    ['pal', 'لوحة الألوان', 'الألوان الخمسة مع HEX وRGB وCMYK.', paletteSVG().replace(/^<\?xml[^>]*>\n/, ''), function () { dl('ajyal-2_palette.svg', paletteSVG()); }, function () { openLB('لوحة الألوان', paletteSVG().replace(/^<\?xml[^>]*>\n/, '')); }, 'SVG'],
    ['post', 'قالب المنشور', 'منشور 4:5 جاهز للتعديل.', M('post', { flat: true }), function () { dl('ajyal-2_post-template.svg', asFile(M('post', { flat: true }))); }, function () { openLB('قالب المنشور', '<div style="max-width:480px;margin:0 auto">' + M('post', { flat: true }) + '</div>'); }, 'SVG · <bdi dir="ltr">1080×1350</bdi>'],
    ['story', 'قالب القصة', 'قصة 9:16 جاهزة للتعديل.', M('story', { flat: true }), function () { dl('ajyal-2_story-template.svg', asFile(M('story', { flat: true }))); }, function () { openLB('قالب القصة', '<div style="max-width:380px;margin:0 auto">' + M('story', { flat: true }) + '</div>'); }, 'SVG · <bdi dir="ltr">1080×1920</bdi>'],
    ['card', 'بطاقة الموعد', 'الوجه والظهر في ملفين.', M('card-front'), function () { dl('ajyal-2_card-front.svg', asFile(M('card-front'))); setTimeout(function () { dl('ajyal-2_card-back.svg', asFile(M('card-back'))); }, 600); }, function () { openLB('بطاقة الموعد', '<div style="display:grid;gap:16px;max-width:560px;margin:0 auto">' + M('card-front') + M('card-back') + '</div>'); }, 'SVG · <bdi dir="ltr">85×55</bdi> مم']
  ];
  var box = $('#files');
  FL.forEach(function (f) {
    var el = document.createElement('article'); el.className = 'file rv in';
    el.innerHTML = '<div class="v">' + f[3] + '</div><div class="t"><span class="tag">' + f[6] + '</span><h3>' + f[1] + '</h3><p>' + f[2] + '</p><div class="b"><button type="button" class="pv">' + ICON.eye + 'معاينة</button><button type="button" class="p dlb">' + ICON.down + 'تنزيل</button></div></div>';
    $('.pv', el).onclick = f[5]; $('.dlb', el).onclick = f[4];
    box.appendChild(el);
  });
})();

/* ================= finale ================= */
(function finale() {
  var el = $('#finNq'); if (!el || !window.Nuqta) return;
  try {
    if (RM) el.innerHTML = Nuqta.svg('wave', { size: 64 });
    else {
      var nq = Nuqta.create(el, { size: 64, pose: 'idle' });
      whenVisible(el, function () { if (nq.play) nq.play('wave'); });
    }
  } catch (e) { el.innerHTML = ''; }
})();
/* on narrow screens the fixed world bar steps aside while the hero buttons are on screen, so it never covers them */
(function () {
  var cta = $('#hero .cta'); if (!cta || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) { document.body.classList.toggle('w2-cta-on', es[0].isIntersecting); }, { threshold: 0 }).observe(cta);
})();
setupReveal();
})();
