/* World 2 — «أجيال بحروفها» application mock-ups.
   window.W2MOCK(key, opts) -> SVG string. keys: post, story, card, sheet, folder, scrubs, polo, avatar
   (plus card-front, card-back, panel). opts.flat (post/story): artwork only, no staging.
   Every logo comes from window.AJ2; every decorative shape is a piece of the letters
   (alef bar, lam bowl, dots, hamza curl). Requires assets/js/aj2.js loaded first. */
(function (root) {
  'use strict';
  var C = { plum: '#44183D', coral: '#F4574F', sun: '#FDB022', teal: '#2FB0A2', cream: '#FCF6EF', white: '#FFFFFF',
    plumSoft: '#F1E7EC', sand: '#F3E9DD', line: '#E6D8CB' };
  var AR = "'Baloo Bhaijaan 2','Readex Pro',system-ui,sans-serif";
  var BODY = "'Readex Pro',system-ui,sans-serif";
  var EN = "'Fredoka','Readex Pro',system-ui,sans-serif";
  var uid = 0;
  function U(p) { uid += 1; return 'w2' + p + uid; }
  function A() { return root.AJ2; }

  /* custom colour maps on top of AJ2 tokens */
  var MAPS = {
    embCream: { ar: '#FCF6EF', hz: '#FDB022', dot: '#F4574F', dt: '#FCF6EF', a: '#F4574F', j: '#FDB022', yal: '#FCF6EF', ds: '#FCF6EF' },
    embTeal: { ar: '#FCF6EF', hz: '#FCF6EF', dot: '#F4574F', dt: '#FCF6EF', a: '#FCF6EF', j: '#FCF6EF', yal: '#FCF6EF', ds: '#FCF6EF' }
  };
  function paintMap(body, m) {
    return String(body).replace(/var\(--aj-([a-z]+),\s*(#[0-9A-Fa-f]{3,8})\)/g, function (s, k, fb) { return m[k] || fb; });
  }
  /* nested logo: id, treatment (name or map), x, y, width */
  function logo(id, t, x, y, w, extra) {
    var l = A().L[id], v = l.vb, h = w * v[3] / v[2];
    var body = typeof t === 'string' ? A().paint(l.b, t) : paintMap(l.b, t);
    return '<svg x="' + r(x) + '" y="' + r(y) + '" width="' + r(w) + '" height="' + r(h) + '" viewBox="' + v.join(' ') + '"' + (extra || '') + '>' + body + '</svg>';
  }
  function lh(id, w) { var v = A().L[id].vb; return w * v[3] / v[2]; }
  function r(n) { return Math.round(n * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  /* text. anchor: 'r' right edge (RTL start), 'm' middle, 'l' left edge */
  function tx(x, y, s, o) {
    o = o || {};
    var anc = o.a === 'm' ? 'middle' : o.a === 'l' ? 'end' : 'start';
    var ltr = o.ltr;
    if (ltr) anc = o.a === 'm' ? 'middle' : o.a === 'r' ? 'end' : 'start';
    return '<text x="' + r(x) + '" y="' + r(y) + '" font-family="' + (o.f || BODY) + '" font-size="' + (o.s || 20) + '" font-weight="' + (o.w || 400) + '" fill="' + (o.c || C.plum) + '" text-anchor="' + anc + '" direction="' + (ltr ? 'ltr' : 'rtl') + '"' + (o.ls ? ' letter-spacing="' + o.ls + '"' : '') + (o.op ? ' opacity="' + o.op + '"' : '') + '>' + esc(s) + '</text>';
  }

  /* ---------- letter pieces ---------- */
  function hamzaD() { return A().STROKES.ar[1].d; }
  /* piece(kind, x, y, size, color, rot): size = pen width in px */
  function piece(k, x, y, s, c, rot) {
    var g = '<g transform="translate(' + r(x) + ' ' + r(y) + ') rotate(' + (rot || 0) + ')">';
    var sw = 'stroke="' + c + '" stroke-width="' + r(s) + '" stroke-linecap="round" stroke-linejoin="round" fill="none"';
    if (k === 'bar') return g + '<path d="M0 ' + r(-s * 1.6) + 'V' + r(s * 1.6) + '" ' + sw + '/></g>';
    if (k === 'barL') return g + '<path d="M0 ' + r(-s * 2.6) + 'V' + r(s * 2.6) + '" ' + sw + '/></g>';
    if (k === 'bowl') { var R = s * 1.08; return g + '<path d="M' + r(-R) + ' ' + r(-R * 1.1) + 'V0A' + r(R) + ' ' + r(R) + ' 0 0 0 ' + r(R) + ' 0V' + r(-R * 0.45) + '" ' + sw + '/></g>'; }
    if (k === 'dot') return g + '<circle r="' + r(s * 0.53) + '" fill="' + c + '"/></g>';
    if (k === 'dots') return g + '<circle cx="' + r(-s * 0.62) + '" r="' + r(s * 0.46) + '" fill="' + c + '"/><circle cx="' + r(s * 0.62) + '" r="' + r(s * 0.46) + '" fill="' + c + '"/></g>';
    if (k === 'hamza') { var sc = s / 56.2; return g + '<g transform="scale(' + r(sc * 100) / 100 + ') translate(-946 -92)"><path d="' + hamzaD() + '" stroke="' + c + '" stroke-width="56.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g></g>'; }
    return '</g>';
  }
  /* seeded pattern of letter pieces in a box */
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function pattern(x, y, w, h, o) {
    o = o || {};
    var cell = o.cell || 120, s = o.s || cell * 0.22, cols = o.colors || [C.coral, C.sun, C.teal, C.plum];
    /* an ordered motif, not confetti: pieces keep the letters' own orientations
       (bowls open up or down, bars upright or lying on the baseline, the hamza never turns) */
    var MOTIF = o.motif || [['bowl', 0], ['dot', 0], ['bar', 90], ['hamza', 0], ['dots', 0], ['bowl', 180], ['bar', 0], ['dot', 0]];
    var seed = o.seed || 7, R = rng(seed), out = '', nx = Math.ceil(w / cell) + 1, ny = Math.ceil(h / cell) + 1;
    var shift = Math.floor(R() * MOTIF.length), cshift = Math.floor(R() * cols.length), skip = o.skip == null ? 0.12 : o.skip;
    for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
      if (R() < skip) continue;
      var m = MOTIF[(i + j * 3 + shift) % MOTIF.length], c = cols[(i * 2 + j + cshift) % cols.length];
      var px = x + i * cell + (j % 2 ? cell / 2 : 0), py = y + j * cell + cell * 0.1;
      out += piece(m[0], px, py, s, c, m[1]);
    }
    var id = U('pc');
    return '<defs><clipPath id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (o.rx ? ' rx="' + o.rx + '"' : '') + '/></clipPath></defs><g clip-path="url(#' + id + ')">' + out + '</g>';
  }
  /* divider: baseline stroke + the three dots */
  function divider(x, y, w, s, c, dotc) {
    return '<path d="M' + r(x) + ' ' + r(y) + 'H' + r(x + w) + '" stroke="' + c + '" stroke-width="' + s + '" stroke-linecap="round"/>' +
      '<circle cx="' + r(x + w * 0.62) + '" cy="' + r(y + s * 1.55) + '" r="' + r(s * 0.53) + '" fill="' + (dotc || C.coral) + '"/>' +
      '<circle cx="' + r(x + w * 0.38 - s * 0.62) + '" cy="' + r(y + s * 1.5) + '" r="' + r(s * 0.46) + '" fill="' + c + '"/>' +
      '<circle cx="' + r(x + w * 0.38 + s * 0.62) + '" cy="' + r(y + s * 1.5) + '" r="' + r(s * 0.46) + '" fill="' + c + '"/>';
  }
  /* lam-bowl frame path: flat top corners rounded small, U bottom */
  function bowlFrame(x, y, w, h, rt) {
    var R = w / 2; rt = rt || 28;
    return 'M' + r(x + rt) + ' ' + r(y) + 'H' + r(x + w - rt) + 'Q' + r(x + w) + ' ' + r(y) + ' ' + r(x + w) + ' ' + r(y + rt) + 'V' + r(y + h - R) +
      'A' + r(R) + ' ' + r(R) + ' 0 0 1 ' + r(x) + ' ' + r(y + h - R) + 'V' + r(y + rt) + 'Q' + r(x) + ' ' + r(y) + ' ' + r(x + rt) + ' ' + r(y) + 'Z';
  }
  function shadowDef(id, dy, blur, op) {
    return '<filter id="' + id + '" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="' + blur + '"/><feOffset dy="' + dy + '"/><feComponentTransfer><feFuncA type="linear" slope="' + op + '"/></feComponentTransfer><feFlood flood-color="#44183D"/><feComposite operator="in" in2="SourceAlpha"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
  }
  function svgOpen(vb, label, extra) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" role="img" aria-label="' + label + '"' + (extra || '') + '>';
  }
  var PH1 = '07718855443', PH2 = '07818855443';
  function phones(x, y, s, c, dc, a) {
    var o = { f: EN, s: s, w: 600, c: c, ltr: true, ls: 0.5 };
    var gap = s * 0.9, wNum = s * 6.1;
    var cx = a === 'm' ? x : x;
    return tx(cx - gap / 2, y, PH1, Object.assign({}, o, { a: 'r' })) +
      '<circle cx="' + r(cx) + '" cy="' + r(y - s * 0.34) + '" r="' + r(s * 0.17) + '" fill="' + (dc || C.coral) + '"/>' +
      tx(cx + gap / 2, y, PH2, Object.assign({}, o, { a: 'l' }));
  }

  /* ================= POST 1080×1350 ================= */
  function postArt() {
    var s = '';
    s += '<rect width="1080" height="1350" fill="' + C.cream + '"/>';
    s += piece('hamza', 150, 150, 46, C.sun, 0) + piece('bowl', 120, 1300, 60, C.teal, 0);
    s += '<rect x="660" y="118" width="340" height="68" rx="34" fill="' + C.sun + '"/>' + tx(830, 164, 'الزيارة الأولى', { f: AR, s: 36, w: 700, a: 'm' });
    s += tx(1000, 312, 'خطوة خطوة…', { f: AR, s: 96, w: 800 });
    s += tx(1000, 420, 'من الباب إلى الابتسامة', { f: AR, s: 74, w: 700, c: C.coral });
    var steps = [['الاستقبال', 'نرحّب بطفلك وبأهله أولاً', C.coral, C.white],
      ['التعارف', 'الطبيب يعرّف بنفسه ويشرح ما سيحدث', C.sun, C.plum],
      ['الطمأنينة', 'نحتوي الخوف بهدوء وصبر', C.teal, C.white],
      ['فرحة الخروج', 'يخرج طفلك مبتسماً', C.plum, C.white]];
    s += '<path d="M930 560V1010" stroke="' + C.line + '" stroke-width="10" stroke-linecap="round"/>';
    steps.forEach(function (st, i) {
      var y = 560 + i * 150;
      s += '<circle cx="930" cy="' + y + '" r="46" fill="' + st[2] + '"/>' + tx(930, y + 17, String(i + 1), { f: EN, s: 48, w: 700, c: st[3], a: 'm', ltr: true });
      s += tx(850, y - 6, st[0], { f: AR, s: 50, w: 700 }) + tx(850, y + 44, st[1], { s: 34, w: 400, c: '#6B4A63' });
    });
    s += divider(330, 1110, 420, 14, C.plum);
    s += logo('H', 'color', 330, 1180, 420);
    return s;
  }
  /* a child's drawing, assembled only from letter pieces (dots, bowls, bars) */
  function drawing(i) {
    var sw = function (d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 12) + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
    switch (i % 6) {
      case 0: /* smiling face */
        return '<circle cx="0" cy="6" r="62" fill="' + C.sun + '"/><circle cx="-22" cy="-8" r="8" fill="' + C.plum + '"/><circle cx="22" cy="-8" r="8" fill="' + C.plum + '"/>' + sw('M-26 22A26 26 0 0 0 26 22', C.plum, 10);
      case 1: /* rainbow of bowls */
        return sw('M-78 50A78 78 0 0 1 78 50', C.coral, 16) + sw('M-54 50A54 54 0 0 1 54 50', C.sun, 16) + sw('M-30 50A30 30 0 0 1 30 50', C.teal, 16);
      case 2: /* flower: dots round a dot, bar stem */
        return sw('M0 10V70', C.teal, 12) + [0, 72, 144, 216, 288].map(function (a) { var t = a * Math.PI / 180; return '<circle cx="' + r(Math.cos(t) * 26) + '" cy="' + r(-22 + Math.sin(t) * 26) + '" r="15" fill="' + C.coral + '"/>'; }).join('') + '<circle cx="0" cy="-22" r="13" fill="' + C.sun + '"/>';
      case 3: /* sun: dot + short bars */
        return '<circle cx="0" cy="0" r="34" fill="' + C.coral + '"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { var t = a * Math.PI / 180; return sw('M' + r(Math.cos(t) * 50) + ' ' + r(Math.sin(t) * 50) + 'L' + r(Math.cos(t) * 66) + ' ' + r(Math.sin(t) * 66), C.sun, 10); }).join('');
      case 4: /* two friends: dot heads, bowl arms, bar bodies */
        return [-40, 40].map(function (x, k) { var c = k ? C.teal : C.coral; return '<circle cx="' + x + '" cy="-34" r="18" fill="' + c + '"/>' + sw('M' + x + ' -8V44', c, 14) + sw('M' + (x - 26) + ' 0A26 22 0 0 0 ' + (x + 26) + ' 0', c, 10); }).join('') + '<circle cx="0" cy="62" r="7" fill="' + C.sun + '"/>';
      default: /* house of bars with a bowl door */
        return sw('M-60 60V-6L0 -58L60 -6V60Z', C.plum, 10) + sw('M-14 60V30A14 14 0 0 1 14 30V60', C.coral, 10) + '<circle cx="34" cy="10" r="9" fill="' + C.sun + '"/>';
    }
  }
  /* ================= STORY 1080×1920 ================= */
  function storyArt() {
    var s = '', fid = U('fr'), sh = U('sh');
    s += '<defs><clipPath id="' + fid + '"><path d="' + bowlFrame(150, 470, 780, 900, 36) + '"/></clipPath>' + shadowDef(sh, 10, 14, 0.25) + '</defs>';
    s += '<rect width="1080" height="1920" fill="' + C.plum + '"/>';
    s += logo('mark', 'rev', 380, 120, 320);
    s += '<path d="' + bowlFrame(150, 470, 780, 900, 36) + '" fill="' + C.cream + '"/>';
    s += '<g clip-path="url(#' + fid + ')">';
    /* a wall of children's drawings: small papers, each drawn with letter pieces */
    var papers = [[300, 640, -6, C.white], [620, 610, 5, '#FFF6E0'], [440, 900, 3, '#EAF7F5'], [770, 900, -4, C.white], [300, 1130, 4, '#FDECEA'], [640, 1160, -3, C.white]];
    papers.forEach(function (p, i) {
      s += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')"><rect x="-120" y="-100" width="240" height="200" rx="10" fill="' + p[3] + '" filter="url(#' + sh + ')"/>' +
        '<circle cx="0" cy="-92" r="9" fill="' + [C.coral, C.teal, C.sun][i % 3] + '"/>' + drawing(i) + '</g>';
    });
    s += '</g>';
    s += tx(540, 1500, 'رسومات أطفالنا', { f: AR, s: 92, w: 800, c: C.cream, a: 'm' });
    s += tx(540, 1572, 'تزيّن جدران العيادة', { f: AR, s: 56, w: 600, c: C.sun, a: 'm' });
    s += '<rect x="170" y="1650" width="740" height="170" rx="40" fill="' + C.white + '"/>';
    s += tx(540, 1712, 'ماذا سيرسم طفلك لنا؟', { f: AR, s: 42, w: 700, a: 'm' });
    s += '<rect x="220" y="1740" width="640" height="52" rx="26" fill="' + C.cream + '"/>' + tx(830, 1776, 'اكتب هنا…', { s: 28, c: '#8C6F84' });
    s += piece('dot', 900, 1660, 40, C.coral);
    return s;
  }
  /* ================= APPOINTMENT CARD 85×55 → 510×330 ================= */
  function cardFront(x, y) {
    var s = '<g transform="translate(' + x + ' ' + y + ')">', cid = U('cf');
    s += '<defs><clipPath id="' + cid + '"><rect width="510" height="330" rx="16"/></clipPath></defs><g clip-path="url(#' + cid + ')">';
    s += '<rect width="510" height="330" fill="' + C.cream + '"/>';
    s += '<rect y="282" width="510" height="48" fill="' + C.plum + '"/>';
    s += '</g>';
    s += logo('H', 'color', 288, 28, 196);
    s += tx(484, 128, 'موعدك القادم', { f: AR, s: 26, w: 800 });
    var rows = [['اسم البطل', 168], ['اليوم والتاريخ', 206], ['الساعة', 244]];
    rows.forEach(function (rw) { s += tx(484, rw[1], rw[0], { s: 14, w: 500, c: '#6B4A63' }) + '<path d="M60 ' + (rw[1] + 2) + 'H372" stroke="' + C.plum + '" stroke-opacity=".28" stroke-width="1.5" stroke-dasharray="2 5" stroke-linecap="round"/>'; });
    s += phones(255, 312, 15, C.cream, C.sun);
    return s + '</g>';
  }
  function cardBack(x, y) {
    var s = '<g transform="translate(' + x + ' ' + y + ')">', cid = U('cb');
    s += '<defs><clipPath id="' + cid + '"><rect width="510" height="330" rx="16"/></clipPath></defs><g clip-path="url(#' + cid + ')">';
    s += '<rect width="510" height="330" fill="' + C.coral + '"/>';
    s += pattern(0, 0, 510, 330, { cell: 64, s: 12, colors: ['#F87A72', '#EE4D45'], seed: 11, skip: 0.1 });
    s += '</g>';
    s += '<rect x="145" y="56" width="220" height="218" rx="34" fill="' + C.coral + '"/>';
    s += logo('markD', 'cream-on-coral', 180, 68, 150);
    return s + '</g>';
  }
  function cardScene() {
    var sh = U('sh');
    var s = svgOpen('0 0 880 600', 'بطاقة موعد — الوجه والظهر') + '<defs>' + shadowDef(sh, 14, 16, 0.22) + '</defs>';
    s += '<g filter="url(#' + sh + ')" transform="rotate(-5 280 190)">' + cardBack(20, 26) + '</g>';
    s += '<g filter="url(#' + sh + ')" transform="rotate(3 600 420)">' + cardFront(352, 250) + '</g>';
    return s + '</svg>';
  }
  /* ================= AFTER-VISIT SHEET A5 ================= */
  function sheetScene() {
    var sh = U('sh'), s = svgOpen('0 0 600 800', 'ورقة ما بعد الزيارة') + '<defs>' + shadowDef(sh, 12, 14, 0.2) + '</defs>';
    var X = 40, Y = 22, Wd = 520, Ht = 737;
    s += '<g filter="url(#' + sh + ')"><rect x="' + X + '" y="' + Y + '" width="' + Wd + '" height="' + Ht + '" rx="8" fill="' + C.white + '"/></g>';
    s += '<g transform="translate(' + X + ' ' + Y + ')">';
    s += logo('Hd', 'color', 298, 32, 190);
    s += tx(488, 150, 'بعد زيارة طفلك', { f: AR, s: 30, w: 800 });
    s += tx(488, 178, 'ورقة صغيرة تبقى معكم في البيت', { s: 13, c: '#6B4A63' });
    var f = function (lbl, x1, x2, y) { return tx(x1, y, lbl, { s: 13, w: 500, c: '#6B4A63' }) + '<path d="M' + x2 + ' ' + (y + 3) + 'H' + (x1 - lbl.length * 7.4 - 10) + '" stroke="' + C.plum + '" stroke-opacity=".25" stroke-dasharray="2 5" stroke-linecap="round" stroke-width="1.4"/>'; };
    s += f('اسم البطل', 488, 270, 222) + f('التاريخ', 250, 32, 222);
    var box = function (y, h, title, col) {
      var b = '<rect x="32" y="' + y + '" width="456" height="' + h + '" rx="18" fill="' + C.cream + '"/><circle cx="462" cy="' + (y + 26) + '" r="8" fill="' + col + '"/>' + tx(446, y + 32, title, { f: AR, s: 17, w: 700 });
      for (var ly = y + 62; ly < y + h - 10; ly += 30) b += '<path d="M56 ' + ly + 'H464" stroke="' + C.plum + '" stroke-opacity=".14" stroke-width="1.4" stroke-linecap="round"/>';
      return b;
    };
    s += box(246, 132, 'ما قمنا به اليوم', C.coral);
    s += box(392, 132, 'ملاحظات الطبيب', C.teal);
    s += '<rect x="32" y="538" width="214" height="104" rx="18" fill="' + C.cream + '"/><circle cx="220" cy="564" r="8" fill="' + C.sun + '"/>' + tx(204, 570, 'موعدنا القادم', { f: AR, s: 17, w: 700 });
    s += '<path d="M52 612H226" stroke="' + C.plum + '" stroke-opacity=".2" stroke-dasharray="2 5" stroke-width="1.4" stroke-linecap="round"/>';
    s += '<path d="' + bowlFrame(262, 538, 226, 150, 18) + '" fill="none" stroke="' + C.coral + '" stroke-width="2" stroke-dasharray="6 6"/>' + tx(375, 600, 'ارسم ابتسامتك هنا', { f: AR, s: 15, w: 700, c: C.coral, a: 'm' });
    s += '<rect y="697" width="520" height="40" fill="' + C.plum + '"/>';
    s += phones(260, 723, 13, C.cream, C.sun);
    s += '</g></svg>';
    return s;
  }
  /* ================= CHILD FILE FOLDER ================= */
  function folderScene() {
    var sh = U('sh'), cid = U('fo'), s = svgOpen('0 0 600 800', 'ملف الطفل') + '<defs>' + shadowDef(sh, 14, 16, 0.22) + '<clipPath id="' + cid + '"><rect x="50" y="70" width="500" height="700" rx="18"/></clipPath></defs>';
    s += '<g filter="url(#' + sh + ')"><path d="M70 70V52Q70 34 88 34H240Q256 34 262 48L272 70Z" fill="#5A2551"/><rect x="50" y="70" width="500" height="700" rx="18" fill="' + C.plum + '"/></g>';
    s += '<g clip-path="url(#' + cid + ')">' + pattern(50, 560, 500, 220, { cell: 74, s: 17, colors: [C.coral, C.sun, C.teal, '#6A3A61'], seed: 21, skip: 0.22 }) + '</g>';
    s += '<path d="M50 552H550" stroke="' + C.cream + '" stroke-opacity=".18" stroke-width="2"/>';
    s += logo('mark', 'rev', 210, 110, 180);
    s += '<rect x="110" y="320" width="380" height="196" rx="24" fill="' + C.cream + '"/>';
    s += tx(460, 364, 'ملف الطفل', { f: AR, s: 26, w: 800 });
    [['الاسم', 410], ['تاريخ الميلاد', 446], ['رقم الملف', 482]].forEach(function (rw) {
      s += tx(460, rw[1], rw[0], { s: 14, w: 500, c: '#6B4A63' }) + '<path d="M140 ' + (rw[1] + 3) + 'H' + (460 - rw[0].length * 8 - 12) + '" stroke="' + C.plum + '" stroke-opacity=".28" stroke-dasharray="2 5" stroke-linecap="round" stroke-width="1.5"/>';
    });
    s += '<circle cx="132" cy="350" r="10" fill="' + C.coral + '"/>';
    return s + '</svg>';
  }
  /* ================= SCRUBS TOP ================= */
  function fabric(id, base, dark) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + base + '"/><stop offset="1" stop-color="' + dark + '"/></linearGradient>';
  }
  function embroider(id) {
    return '<filter id="' + id + '" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.6 0.25" numOctaves="1" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .28 0" result="na"/><feComposite in="na" in2="SourceGraphic" operator="in" result="t"/><feMorphology in="SourceAlpha" operator="dilate" radius=".6" result="d"/><feFlood flood-color="#000" flood-opacity=".22"/><feComposite in2="d" operator="in" result="o"/><feOffset in="o" dy=".8" result="oo"/><feMerge><feMergeNode in="oo"/><feMergeNode in="SourceGraphic"/><feMergeNode in="t"/></feMerge></filter>';
  }
  function scrubsScene() {
    var g = U('fb'), e = U('em'), sh = U('sh'), s = svgOpen('0 0 600 600', 'زي الطاقم الطبي') + '<defs>' + fabric(g, '#36BFB0', '#23948A') + embroider(e) + shadowDef(sh, 12, 16, 0.2) + '</defs>';
    var body = 'M220 70L160 92Q120 108 100 140L40 260Q34 274 46 282L112 318Q124 324 130 312L162 254L160 540Q160 556 176 556H424Q440 556 440 540L438 254L470 312Q476 324 488 318L554 282Q566 274 560 260L500 140Q480 108 440 92L380 70Q350 60 300 60Q250 60 220 70Z';
    s += '<g filter="url(#' + sh + ')"><path d="' + body + '" fill="url(#' + g + ')"/></g>';
    s += '<path d="M222 70L300 196L378 70" fill="none" stroke="#1E8278" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>';
    s += '<path d="M222 70L300 196L378 70" fill="none" stroke="#3CCABB" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 4)" opacity=".6"/>';
    s += '<path d="M162 254L164 300M438 254L436 300" stroke="#1E8278" stroke-width="3" stroke-linecap="round" opacity=".5"/>';
    s += '<path d="M330 330H420V414Q420 430 404 430H346Q330 430 330 414Z" fill="#2AA99B" stroke="#1E8278" stroke-width="2"/><path d="M330 344H420" stroke="#1E8278" stroke-width="2" stroke-dasharray="3 4" opacity=".7"/>';
    s += '<path d="M184 556V500M416 556V500" stroke="#1E8278" stroke-width="2" stroke-dasharray="3 4" opacity=".5"/>';
    s += '<g filter="url(#' + e + ')">' + logo('icon', MAPS.embTeal, 218, 228, 64) + '</g>';
    s += '<g filter="url(#' + e + ')">' + logo('en', MAPS.embTeal, 344, 360, 62) + '</g>';
    return s + '</svg>';
  }
  /* ================= POLO ================= */
  function poloScene() {
    var g = U('fb'), e = U('em'), sh = U('sh'), s = svgOpen('0 0 600 600', 'قميص بولو مطرّز') + '<defs>' + fabric(g, '#55224D', '#3A1434') + embroider(e) + shadowDef(sh, 12, 16, 0.2) + '</defs>';
    var body = 'M228 64L160 90Q124 104 104 136L48 244Q42 258 54 266L120 300Q132 306 138 294L164 242L162 540Q162 556 178 556H422Q438 556 438 540L436 242L462 294Q468 306 480 300L546 266Q558 258 552 244L496 136Q476 104 440 90L372 64Z';
    s += '<g filter="url(#' + sh + ')"><path d="' + body + '" fill="url(#' + g + ')"/></g>';
    s += '<path d="M228 64Q300 96 372 64L380 92Q300 128 220 92Z" fill="#2E0F29"/>';
    s += '<path d="M228 64L200 116L272 150L300 102Z" fill="#5E2A56" stroke="#2E0F29" stroke-width="2" stroke-linejoin="round"/><path d="M372 64L400 116L328 150L300 102Z" fill="#5E2A56" stroke="#2E0F29" stroke-width="2" stroke-linejoin="round"/>';
    s += '<rect x="288" y="112" width="24" height="120" rx="4" fill="#4C1D45" stroke="#2E0F29" stroke-width="1.5"/><circle cx="300" cy="150" r="5" fill="' + C.cream + '"/><circle cx="300" cy="196" r="5" fill="' + C.cream + '"/>';
    s += '<path d="M114 296L168 270M486 296L432 270" stroke="#2E0F29" stroke-width="10" stroke-linecap="round" opacity=".55"/>';
    s += '<g filter="url(#' + e + ')">' + logo('H', 'rev', 318, 190, 132) + '</g>';
    return s + '</svg>';
  }
  /* ================= AVATAR / PROFILE ================= */
  function avatarScene() {
    var s = svgOpen('0 0 600 600', 'الصورة الشخصية وواجهة الحساب'), cid = U('av'), sh = U('sh');
    s += '<defs><clipPath id="' + cid + '"><circle cx="300" cy="170" r="92"/></clipPath>' + shadowDef(sh, 10, 14, 0.16) + '</defs>';
    s += '<g filter="url(#' + sh + ')"><rect x="40" y="30" width="520" height="540" rx="36" fill="' + C.white + '"/></g>';
    s += '<circle cx="300" cy="170" r="104" fill="none" stroke="' + C.sun + '" stroke-width="7"/>';
    s += '<circle cx="300" cy="170" r="92" fill="' + C.cream + '"/>';
    s += logo('icon', 'color', 232, 102, 136);
    s += tx(300, 320, 'أجيال | AJYAL', { f: AR, s: 30, w: 800, a: 'm' });
    s += tx(300, 352, 'طب أسنان الأطفال', { s: 17, c: '#6B4A63', a: 'm' });
    s += '<rect x="132" y="378" width="160" height="46" rx="23" fill="' + C.plum + '"/>' + tx(212, 408, 'تواصل', { f: AR, s: 18, w: 700, c: C.cream, a: 'm' });
    s += '<rect x="308" y="378" width="160" height="46" rx="23" fill="none" stroke="' + C.plum + '" stroke-width="2"/>' + tx(388, 408, 'الموقع', { f: AR, s: 18, w: 700, a: 'm' });
    var hl = [['الاستقبال', C.coral, 'dot'], ['الفريق', C.teal, 'bowl'], ['الرسومات', C.sun, 'hamza'], ['المواعيد', C.plum, 'bar']];
    hl.forEach(function (h, i) {
      var x = 465 - i * 110;
      s += '<circle cx="' + x + '" cy="478" r="34" fill="' + C.cream + '" stroke="' + h[1] + '" stroke-width="3"/>' + piece(h[2], x, h[2] === 'bowl' ? 484 : 478, 15, h[1], 0) + tx(x, 534, h[0], { s: 14, w: 500, a: 'm' });
    });
    return s + '</svg>';
  }
  /* ================= SIGN PANEL ART (980×690, cream back-print) ================= */
  function panelArt() {
    var s = svgOpen('0 0 980 690', 'لوحة العيادة') + '<rect width="980" height="690" fill="' + C.cream + '"/>';
    s += logo('Hd', 'color', 110, 112, 760);
    s += divider(330, 462, 320, 11, C.plum);
    s += phones(490, 572, 50, C.plum, C.coral);
    return s + '</svg>';
  }

  function wrap(art, vb, label, flat) {
    if (flat) return svgOpen(vb, label) + art + '</svg>';
    var p = vb.split(' ').map(Number), sh = U('sh'), cid = U('cl');
    return svgOpen(vb, label) + '<defs>' + shadowDef(sh, 18, 22, 0.22) + '<clipPath id="' + cid + '"><rect width="' + p[2] + '" height="' + p[3] + '" rx="' + Math.round(p[2] * 0.035) + '"/></clipPath></defs><g filter="url(#' + sh + ')"><rect width="' + p[2] + '" height="' + p[3] + '" rx="' + Math.round(p[2] * 0.035) + '" fill="#fff"/></g><g clip-path="url(#' + cid + ')">' + art + '</g></svg>';
  }
  var MAP = {
    post: function (o) { return wrap(postArt(), '0 0 1080 1350', 'منشور إنستغرام', o.flat); },
    story: function (o) { return wrap(storyArt(), '0 0 1080 1920', 'قصة إنستغرام', o.flat); },
    card: function () { return cardScene(); },
    'card-front': function () { return svgOpen('0 0 510 330', 'بطاقة موعد — الوجه') + cardFront(0, 0) + '</svg>'; },
    'card-back': function () { return svgOpen('0 0 510 330', 'بطاقة موعد — الظهر') + cardBack(0, 0) + '</svg>'; },
    sheet: function () { return sheetScene(); },
    folder: function () { return folderScene(); },
    scrubs: function () { return scrubsScene(); },
    polo: function () { return poloScene(); },
    avatar: function () { return avatarScene(); },
    panel: function () { return panelArt(); }
  };
  function W2MOCK(key, o) { var f = MAP[key]; if (!f) throw new Error('W2MOCK: ' + key); return f(o || {}); }
  W2MOCK.keys = ['post', 'story', 'card', 'sheet', 'folder', 'scrubs', 'polo', 'avatar'];
  W2MOCK.piece = piece;
  W2MOCK.pattern = pattern;
  W2MOCK.divider = divider;
  W2MOCK.bowlFrame = bowlFrame;
  W2MOCK.logo = logo;
  W2MOCK.C = C;
  root.W2MOCK = W2MOCK;
})(typeof window !== 'undefined' ? window : this);
