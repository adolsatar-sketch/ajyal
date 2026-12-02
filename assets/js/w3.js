/* World 3 page widgets: renders every Nuqta / AJ2 illustration, the pose gallery, kids cards and game,
   the visits passport, the marketing mock-ups and the after-session photo frame.
   The intro animation and the travelling companion live in w3-world.js; this file works without it. */
(function () {
  'use strict';
  var N = window.Nuqta, A = window.AJ2, LINES = window.NUQTA_LINES || {};
  if (!N || !A) return;
  var C = { paper: '#FEF3E2', paper2: '#FBE6C6', ink: '#3F1236', coral: '#F4574F', sun: '#FDB022', teal: '#2FB0A2', blush: '#F7A1A0', glove: '#FFFDF8',
    sunL: '#FFE7B5', tealL: '#D3EFE9', coralL: '#FDDAD3', blushL: '#FDE4E0', white: '#FFFFFF', ink2: '#6A4762' };
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ------------------------------------------------------------ art helpers */
  var uid = 0;
  // Nuqta as a standalone svg string
  function nq(pose, o) { o = o || {}; o.id = 'w3n' + (++uid); return N.svg(pose, o); }
  // Nuqta nested in a parent svg: cx = centre, gy = ground line, h = character height (curl top to ground)
  function nqAt(pose, cx, gy, h, o) {
    var size = h * 1.34, s = nq(pose, Object.assign({ props: false }, o || {}));
    var x = cx - size / 2, y = gy - size * (128 / 134);
    return s.replace('<svg ', '<svg x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + size.toFixed(1) + '" height="' + size.toFixed(1) + '" ');
  }
  // AJ2 lockup nested at x,y with width w
  function ajAt(id, t, x, y, w, extra) {
    var vb = A.L[id].vb, h = w * vb[3] / vb[2];
    return A.svg(id, { t: t, w: w.toFixed(1), h: h.toFixed(1) }).replace('<svg ', '<svg x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" ' + (extra || ''));
  }
  function ajH(id, w) { var vb = A.L[id].vb; return w * vb[3] / vb[2]; }
  function T(x, y, s, size, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-family="' + (o.f === 'b' ? 'Tajawal' : 'Lalezar') + '" font-weight="' + (o.w || (o.f === 'b' ? 700 : 400)) +
      '" font-size="' + size + '" fill="' + (o.fill || C.ink) + '" text-anchor="' + (o.a || 'middle') + '" direction="rtl"' +
      (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="' + (o.sw || 4) + '" stroke-linejoin="round" paint-order="stroke"' : '') +
      (o.op ? ' opacity="' + o.op + '"' : '') + (o.extra || '') + '>' + esc(s) + '</text>';
  }
  function svgOpen(w, h, o) { o = o || {}; return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (o.vb || ('0 0 ' + w + ' ' + h)) + '"' + (o.par ? ' preserveAspectRatio="' + o.par + '"' : '') + ' role="img" aria-label="' + esc(o.label || '') + '">'; }
  function rr(x, y, w, h, r, fill, o) { o = o || {}; return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + fill + '"' + (o.sw !== 0 ? ' stroke="' + (o.stroke || C.ink) + '" stroke-width="' + (o.sw || 6) + '"' : '') + (o.extra || '') + '/>'; }
  function dot(cx, cy, r, fill, sw) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '"' + (sw ? ' stroke="' + C.ink + '" stroke-width="' + sw + '"' : '') + '/>'; }
  function confetti(list) { return list.map(function (c) { return dot(c[0], c[1], c[2], c[3], c[4] || 0); }).join(''); }
  function bubble(x, y, w, h, text, size, tail) {
    // speech bubble; tail: 'bl' (bottom-left) | 'br'
    var tx = tail === 'br' ? x + w - 46 : x + 46;
    return '<g>' + '<path d="M' + (tx - 14) + ' ' + (y + h - 4) + 'L' + (tail === 'br' ? tx + 18 : tx - 18) + ' ' + (y + h + 28) + 'L' + (tx + 16) + ' ' + (y + h - 4) + 'Z" fill="' + C.glove + '" stroke="' + C.ink + '" stroke-width="6" stroke-linejoin="round"/>' +
      rr(x, y, w, h, h / 2.4, C.glove) + '<path d="M' + (tx - 11) + ' ' + (y + h - 3) + 'H' + (tx + 13) + '" stroke="' + C.glove + '" stroke-width="8"/>' +
      T(x + w / 2, y + h / 2 + size * 0.36, text, size) + '</g>';
  }
  function dotsPattern(id, col, op) { return '<defs><pattern id="' + id + '" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="2.2" fill="' + col + '" opacity="' + (op || 0.16) + '"/></pattern></defs>'; }
  function toothbrush(x, y, len, rot, o) {
    o = o || {}; var w = len * 0.13;
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' +
      '<path d="M' + (-w / 2) + ' 0V' + (-len * 0.62) + 'Q' + (-w / 2) + ' ' + (-len * 0.7) + ' ' + (-w * 0.3) + ' ' + (-len * 0.74) + 'L' + (-w * 0.3) + ' ' + (-len * 0.97) + 'Q0 ' + (-len * 1.02) + ' ' + (w * 0.3) + ' ' + (-len * 0.97) + 'L' + (w * 0.3) + ' ' + (-len * 0.74) + 'Q' + (w / 2) + ' ' + (-len * 0.7) + ' ' + (w / 2) + ' ' + (-len * 0.62) + 'V0Q' + (w / 2) + ' ' + (w * 0.6) + ' 0 ' + (w * 0.6) + 'Q' + (-w / 2) + ' ' + (w * 0.6) + ' ' + (-w / 2) + ' 0Z" fill="' + (o.handle || C.teal) + '" stroke="' + C.ink + '" stroke-width="' + (o.sw || 6) + '" stroke-linejoin="round"/>' +
      '<rect x="' + (-w * 0.3 - w * 0.85) + '" y="' + (-len * 0.97) + '" width="' + (w * 0.85) + '" height="' + (len * 0.21) + '" rx="' + (w * 0.18) + '" fill="' + C.glove + '" stroke="' + C.ink + '" stroke-width="' + (o.sw || 6) + '"/>' +
      '<path d="M' + (-w * 0.3 - w * 0.85) + ' ' + (-len * 0.9) + 'h' + (w * 0.85) + 'M' + (-w * 0.3 - w * 0.85) + ' ' + (-len * 0.83) + 'h' + (w * 0.85) + '" stroke="' + C.sun + '" stroke-width="' + (o.sw || 6) * 0.8 + '" stroke-linecap="round"/>' +
      dot(0, -len * 0.3, w * 0.16, C.glove) + '</g>';
  }
  function tooth(cx, cy, s, fill) {
    var p = 'M-70 -55C-70 -98 -28 -100 0 -84C28 -100 70 -98 70 -55C70 -18 58 2 52 40C47 82 28 92 21 58C16 36 9 28 0 28C-9 28 -16 36 -21 58C-28 92 -47 82 -52 40C-58 2 -70 -18 -70 -55Z';
    return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')"><path d="' + p + '" fill="' + (fill || C.white) + '" stroke="' + C.ink + '" stroke-width="' + (6 / s) + '" stroke-linejoin="round"/><path d="M-44 -62Q-40 -76 -26 -78" fill="none" stroke="' + C.tealL + '" stroke-width="' + (8 / s) + '" stroke-linecap="round"/></g>';
  }
  function sparkle(x, y, s, col) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 -14Q2 -2 14 0Q2 2 0 14Q-2 2 -14 0Q-2 -2 0 -14Z" fill="' + (col || C.sun) + '" stroke="' + C.ink + '" stroke-width="' + (2.5 / s) + '" stroke-linejoin="round"/>'; }
  function childSil(cx, by, s, o) {
    o = o || {};
    return '<g transform="translate(' + cx + ' ' + by + ') scale(' + s + ')" fill="' + (o.fill || '#BFE5DE') + '" stroke="' + C.ink + '" stroke-width="' + (5 / s) + '"' + (o.dash ? ' stroke-dasharray="' + (14 / s) + ' ' + (10 / s) + '"' : '') + '>' +
      '<path d="M-100 0C-100 -70 -70 -110 -36 -118C-14 -124 14 -124 36 -118C70 -110 100 -70 100 0Z"/>' +
      '<circle cx="0" cy="-185" r="62"/></g>';
  }
  // HTML composition: a background svg plus absolutely positioned Nuqta layers (which can come alive)
  function comp(bg, vbW, vbH, layers) {
    return bg + layers.map(function (L, i) {
      var size = L.h * 1.34, left = (L.cx - size / 2) / vbW * 100, top = (L.gy - size * 128 / 134) / vbH * 100, w = size / vbW * 100;
      return '<div class="layer-nq" data-layer="' + i + '" data-pose="' + L.pose + '"' + (L.expr ? ' data-expr="' + L.expr + '"' : '') + (L.props ? ' data-props="1"' : '') + ' style="left:' + left.toFixed(2) + '%;top:' + top.toFixed(2) + '%;width:' + w.toFixed(2) + '%">' +
        nq(L.pose, { expr: L.expr, props: !!L.props, flip: !!L.flip }) + '</div>';
    }).join('');
  }

  /* ------------------------------------------------------------ illustrations */
  var ART = {};
  ART.storyDot = function () {
    var d = A.DOT('ar');
    return svgOpen(0, 0, { vb: '-80 -140 1190 1035', label: 'كلمة أجيال ونقطة الجيم' }) +
      ajAt('ar', 'color', 0, 0, 1032.9) +
      '<circle class="pulse-ring" cx="' + d.cx + '" cy="' + d.cy + '" r="' + (d.r * 2.3) + '" fill="none" stroke="' + C.coral + '" stroke-width="12" stroke-dasharray="26 18" stroke-linecap="round"/>' +
      '<path d="M' + (d.cx + 150) + ' ' + (d.cy + 210) + 'Q' + (d.cx + 120) + ' ' + (d.cy + 110) + ' ' + (d.cx + 82) + ' ' + (d.cy + 70) + '" fill="none" stroke="' + C.ink + '" stroke-width="12" stroke-linecap="round"/>' +
      '<path d="M' + (d.cx + 60) + ' ' + (d.cy + 92) + 'L' + (d.cx + 78) + ' ' + (d.cy + 62) + 'L' + (d.cx + 112) + ' ' + (d.cy + 70) + '" fill="none" stroke="' + C.ink + '" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>' +
      T(d.cx + 170, d.cy + 290, 'هاي آني!', 92, { fill: C.ink }) + '</svg>';
  };
  ART.storyJump = function () {
    return svgOpen(0, 0, { vb: '0 0 230 200', label: 'النقطة تنط من الشعار' }) +
      dot(46, 156, 14, C.coral, 3.2) +
      '<path d="M58 140Q86 52 132 54" fill="none" stroke="' + C.ink + '" stroke-width="3.5" stroke-dasharray="7 7" stroke-linecap="round"/>' +
      '<ellipse cx="152" cy="186" rx="32" ry="4" fill="' + C.ink + '" opacity=".12"/>' +
      nqAt('jump', 152, 176, 128, { expr: 'wow' }) + '</svg>';
  };
  ART.storyDoor = function () {
    return svgOpen(0, 0, { vb: '0 0 230 200', label: 'نقطة عند باب العيادة' }) +
      '<path d="M120 190V46Q120 18 148 18H190Q218 18 218 46V190" fill="' + C.tealL + '" stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M132 190V52Q132 30 152 30H186Q206 30 206 52V190" fill="' + C.teal + '" stroke="' + C.ink + '" stroke-width="3.5"/>' +
      dot(194, 112, 5, C.sun, 2.5) + '<path d="M8 190H222" stroke="' + C.ink + '" stroke-width="4" stroke-linecap="round"/>' +
      nqAt('wave', 70, 188, 140, { expr: 'grin' }) + '</svg>';
  };
  ART.climbLetters = function () {
    // fist on top of the lam stem, a foot against the outside of the lam bowl (1 rig unit = 3.2 lettering units)
    var bg = svgOpen(0, 0, { vb: '-150 -40 1335 651', label: 'نقطة تتسلّق حروف أجيال' }) + ajAt('ar', 'color', 0, 0, 1032.9) + '</svg>';
    return comp(bg, 1335, 651, [{ pose: 'climb', expr: 'grin', cx: 68 + 150, gy: 368 + 40, h: 320 }]);
  };
  ART.brushBoard = function () {
    var bg = svgOpen(0, 0, { vb: '0 0 1000 488', label: 'نقطة تشرح تفريش السنون' }) +
      '<path d="M560 440L520 486M880 440L920 486" stroke="' + C.ink + '" stroke-width="10" stroke-linecap="round"/>' +
      rr(480, 30, 480, 410, 30, C.paper) + rr(480, 30, 480, 76, 30, C.sun, { sw: 0 }) + '<path d="M486 106H954" stroke="' + C.ink + '" stroke-width="6"/>' +
      rr(480, 30, 480, 410, 30, 'none') +
      T(720, 84, 'دوائر صغيرة', 46) +
      tooth(640, 280, 1.25) +
      '<g fill="none" stroke="' + C.teal + '" stroke-width="9" stroke-linecap="round"><path d="M560 196A90 90 0 1 1 556 330"/></g><path d="M540 318L556 336L578 322" fill="none" stroke="' + C.teal + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
      toothbrush(860, 400, 270, 28) +
      sparkle(770, 170, 1.4) + sparkle(560, 400, 1) +
      T(720, 425, 'الصبح وقبل النوم', 28, { f: 'b', w: 800 }) + '</svg>';
    return comp(bg, 1000, 488, [{ pose: 'brush', expr: 'grin', cx: 240, gy: 470, h: 330 }]);
  };
  ART.photoWithChild = function () {
    var bg = svgOpen(0, 0, { vb: '0 0 1000 488', label: 'صورة تذكارية لنقطة ويا طفل' }) +
      '<g transform="rotate(-2 500 244)">' + rr(130, 22, 740, 440, 18, C.glove) +
      rr(160, 50, 680, 330, 10, C.sunL, { sw: 4 }) +
      '<path d="M160 330Q330 290 500 318T840 300V370Q840 380 830 380H170Q160 380 160 370Z" fill="' + C.tealL + '" stroke="' + C.ink + '" stroke-width="4"/>' +
      childSil(640, 378, 0.98, { dash: true }) +
      T(500, 432, 'ذكرى أول زيارة', 38) + '</g>' +
      '<g stroke="' + C.sun + '" stroke-width="9" stroke-linecap="round"><path d="M112 40L80 16M100 86L62 84M150 12L144 -16"/><path d="M890 40L922 16M902 86L940 84"/></g></svg>';
    return comp(bg, 1000, 488, [{ pose: 'photo', expr: 'wink', cx: 360, gy: 366, h: 250 }]);
  };
  ART.gameScene = function () {
    // wide scene; on narrow boards the sides are cropped and the ground stays
    function flower(x, y, col) { var p = ''; for (var i = 0; i < 5; i++) p += '<ellipse rx="16" ry="24" transform="rotate(' + i * 72 + ') translate(0 -22)" fill="' + col + '" stroke="' + C.ink + '" stroke-width="5"/>'; return '<path d="M' + x + ' ' + y + 'V' + (y + 90) + '" stroke="' + C.ink + '" stroke-width="6"/><g transform="translate(' + x + ' ' + y + ')">' + p + dot(0, 0, 12, C.sun, 5) + '</g>'; }
    function cloud(x, y, k) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="M0 40a40 40 0 0 1 70 -30a50 50 0 0 1 90 20a32 32 0 0 1 -6 62H20a34 34 0 0 1 -20 -52Z" fill="' + C.glove + '" stroke="' + C.ink + '" stroke-width="' + (6 / k) + '"/>'; }
    return svgOpen(0, 0, { vb: '0 0 1360 620', par: 'xMidYMax slice', label: '' }) + dotsPattern('gp', C.ink, 0.1) +
      '<rect width="1360" height="620" fill="url(#gp)"/>' +
      '<g transform="translate(1010 150)">' + [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return '<path transform="rotate(' + a + ')" d="M0 -74V-96" stroke="' + C.sun + '" stroke-width="12" stroke-linecap="round"/>'; }).join('') + dot(0, 0, 56, C.sun, 6) + '</g>' +
      cloud(330, 110, 1) + cloud(760, 70, 0.75) + cloud(90, 200, 0.7) + cloud(1180, 250, 0.6) +
      '<path d="M-20 470Q240 380 520 450T1040 420T1380 430V640H-20Z" fill="' + C.tealL + '" stroke="' + C.ink + '" stroke-width="6"/>' +
      '<path d="M-20 545Q300 480 640 530T1380 505V640H-20Z" fill="' + C.teal + '" stroke="' + C.ink + '" stroke-width="6"/>' +
      flower(390, 470, C.coral) + flower(1000, 440, C.blush) + flower(470, 525, C.sun) + flower(160, 480, C.sun) + flower(1230, 470, C.coral) +
      '<g transform="translate(880 470)">' + rr(-36, -110, 72, 110, 30, C.coralL) + rr(-36, -110, 72, 24, 12, C.coral, { sw: 5 }) + '</g>' +
      '<g transform="translate(540 330) rotate(-8)">' + rr(-50, -40, 100, 80, 18, C.sunL) + '<path d="M-30 -10H30M-30 10H14" stroke="' + C.ink + '" stroke-width="6" stroke-linecap="round"/></g>' +
      '</svg>';
  };

  ART.statueDims = function () {
    var g = 470, k = 2.6; // 1 cm = 2.6 units
    var baseT = g - 8 * k, top = baseT - 120 * k, bx = 390, br = 35 * k, dx = 600;
    return svgOpen(0, 0, { vb: '0 0 700 540', label: 'مقاسات مجسم نقطة مع طفل للمقارنة' }) +
      '<defs><pattern id="sgrid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="' + C.ink + '" stroke-opacity=".08" stroke-width="1.5"/></pattern><marker id="arw" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="' + C.ink + '"/></marker></defs>' +
      '<rect width="700" height="540" fill="url(#sgrid)"/>' +
      '<path d="M10 ' + g + 'H690" stroke="' + C.ink + '" stroke-width="4" stroke-linecap="round"/>' +
      childSil(130, g, 110 * k / 247, { fill: C.tealL, dash: true }) +
      T(135, g + 50, 'طفل عمره ٥ سنين', 27, { f: 'b', w: 800 }) +
      '<path d="M' + (bx - br) + ' ' + baseT + 'V' + g + 'A' + br + ' 18 0 0 0 ' + (bx + br) + ' ' + g + 'V' + baseT + '" fill="' + C.paper2 + '" stroke="' + C.ink + '" stroke-width="5"/>' +
      '<ellipse cx="' + bx + '" cy="' + baseT + '" rx="' + br + '" ry="18" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="5"/>' +
      nqAt('idle', bx, baseT + 3, 120 * k, { fx: false }) +
      '<path d="M' + dx + ' ' + (top + 2) + 'V' + (baseT - 2) + '" stroke="' + C.ink + '" stroke-width="3.5" marker-start="url(#arw)" marker-end="url(#arw)"/>' +
      '<path d="M' + (dx - 40) + ' ' + top + 'H' + (dx + 20) + 'M' + (dx - 40) + ' ' + baseT + 'H' + (dx + 20) + '" stroke="' + C.ink + '" stroke-width="2.5" stroke-dasharray="6 6"/>' +
      rr(dx - 52, (top + baseT) / 2 - 26, 104, 52, 26, C.sun, { sw: 4 }) + T(dx, (top + baseT) / 2 + 9, '١٢٠ سم', 26, { f: 'b', w: 800 }) +
      '<path d="M' + (bx - br + 2) + ' ' + (g + 24) + 'H' + (bx + br - 2) + '" stroke="' + C.ink + '" stroke-width="3.5" marker-start="url(#arw)" marker-end="url(#arw)"/>' +
      T(bx, g + 64, 'قاعدة ٧٠ سم', 27, { f: 'b', w: 800 }) + '</svg>';
  };

  ART.plush = function () {
    return svgOpen(0, 0, { vb: '0 0 300 260', label: 'دمية نقطة الناعمة' }) +
      '<ellipse cx="150" cy="232" rx="110" ry="12" fill="' + C.ink + '" opacity=".1"/>' +
      nqAt('sit', 150, 236, 200, { fx: false }) +
      '<g transform="translate(226 170) rotate(12)">' + rr(0, 0, 44, 30, 6, C.glove, { sw: 3.5 }) + dot(10, 15, 4, C.coral) + '<path d="M18 11H36M18 19H30" stroke="' + C.ink + '" stroke-width="3" stroke-linecap="round"/></g>' +
      '<path d="M40 50V220" stroke="' + C.ink + '" stroke-width="3" stroke-dasharray="5 6"/><path d="M30 50H50M30 220H50" stroke="' + C.ink + '" stroke-width="3"/>' +
      T(26, 140, '٣٠ سم', 20, { f: 'b', w: 800, extra: ' transform="rotate(-90 26 140)"' }) + '</svg>';
  };

  /* ------------------------------------------------------------ marketing mock-ups */
  ART.mockPost = function () {
    var W = 1080, H = 1350;
    return svgOpen(W, H, { label: 'منشور إنستغرام لنقطة أجيال' }) + dotsPattern('pp1', C.ink, 0.12) +
      rr(3, 3, W - 6, H - 6, 36, C.paper, { sw: 6 }) + '<rect x="6" y="6" width="' + (W - 12) + '" height="' + (H - 12) + '" rx="34" fill="url(#pp1)"/>' +
      dot(540, 760, 330, C.sunL, 6) +
      '<path d="M120 1110Q540 1040 960 1110" fill="none" stroke="' + C.ink + '" stroke-width="6" stroke-linecap="round" opacity=".25"/>' +
      T(540, 190, 'تعرّفوا على صديقتنا', 92) +
      '<path d="M300 236H780Q800 236 798 256L792 300Q790 318 770 318H312Q292 318 290 298L284 256Q282 236 300 236Z" fill="' + C.sun + '" stroke="' + C.ink + '" stroke-width="6" transform="rotate(-1.5 540 280)"/>' +
      T(540, 300, 'الجديدة: نقطة!', 88) +
      nqAt('wave', 520, 1110, 640, { expr: 'grin' }) +
      bubble(690, 400, 300, 110, 'هلا بيك!', 54, 'bl') +
      confetti([[150, 520, 16, C.teal, 5], [930, 640, 12, C.coral, 5], [180, 900, 10, C.sun, 4], [880, 980, 18, C.sun, 5]]) +
      ajAt('H', 'color', 330, 1170, 420) + '</svg>';
  };
  ART.mockStory = function () {
    var W = 1080, H = 1920;
    return svgOpen(W, H, { label: 'ستوري إنستغرام لنقطة أجيال' }) +
      rr(3, 3, W - 6, H - 6, 50, C.teal, { sw: 6 }) +
      '<g fill="' + C.glove + '" opacity=".9">' + rr(60, 50, 300, 10, 5, C.glove, { sw: 0 }) + rr(390, 50, 300, 10, 5, C.glove, { sw: 0, extra: ' opacity=".5"' }) + rr(720, 50, 300, 10, 5, C.glove, { sw: 0, extra: ' opacity=".5"' }) + '</g>' +
      rr(80, 120, 920, 260, 40, C.paper, { sw: 6 }) + ajAt('H', 'color', 220, 170, 640) +
      T(540, 560, 'أول زيارة؟', 150, { fill: C.glove, stroke: C.ink, sw: 14 }) +
      T(540, 670, 'نقطة تنتظرك عند الباب', 66, { fill: C.ink }) +
      dot(540, 1210, 330, C.sunL, 6) +
      nqAt('jump', 540, 1540, 600, { expr: 'open' }) +
      '<ellipse cx="540" cy="1570" rx="170" ry="18" fill="' + C.ink + '" opacity=".18"/>' +
      '<g transform="rotate(-3 540 1720)">' + rr(250, 1660, 580, 120, 60, C.glove) + T(540, 1740, 'احجز موعد', 58) + '</g>' +
      confetti([[140, 900, 22, C.sun, 6], [950, 980, 16, C.coral, 6], [180, 1400, 14, C.glove, 5], [920, 1360, 24, C.sun, 6]]) + '</svg>';
  };
  ART.mockReel = function () {
    var fw = 360, fh = 640, gap = 70, W = fw * 3 + gap * 2 + 20, H = fh + 20, d = A.DOT('ar');
    function frame(i, inner, no) { var x = 10 + i * (fw + gap); return '<g transform="translate(' + x + ' 10)"><clipPath id="rc' + i + '"><rect width="' + fw + '" height="' + fh + '" rx="30"/></clipPath><g clip-path="url(#rc' + i + ')">' + inner + '</g>' + rr(0, 0, fw, fh, 30, 'none') + T(fw - 34, 52, arNum(no), 40, { fill: C.ink }) + '</g>'; }
    var lw = 290, sc = lw / 1032.9, lx = 35, ly = 110;
    var f1 = '<rect width="' + fw + '" height="' + fh + '" fill="' + C.paper + '"/>' + ajAt('ar', 'color', lx, ly, lw) +
      dot(lx + d.cx * sc, ly + d.cy * sc, d.r * sc * 2.2, 'none') +
      '<path d="M' + (lx + d.cx * sc) + ' ' + (ly + d.cy * sc + 30) + 'q-8 20 0 30q8 -10 0 -30Z" fill="' + C.coral + '" stroke="' + C.ink + '" stroke-width="3"/>' +
      '<g transform="translate(' + (lx + d.cx * sc) + ' ' + (ly + d.cy * sc + 150) + ')"><path d="M0 -26C10 -10 18 2 18 12A18 18 0 0 1 -18 12C-18 2 -10 -10 0 -26Z" fill="' + C.coral + '" stroke="' + C.ink + '" stroke-width="4"/></g>' +
      '<path d="M' + (lx + d.cx * sc - 30) + ' ' + (ly + d.cy * sc + 70) + 'v40M' + (lx + d.cx * sc + 30) + ' ' + (ly + d.cy * sc + 80) + 'v30" stroke="' + C.ink + '" stroke-width="4" stroke-linecap="round" opacity=".5"/>' +
      rr(30, 470, 300, 120, 24, C.sun, { sw: 5 }) + T(180, 522, 'شلون صارت', 40) + T(180, 570, 'نقطة؟', 40) +
      '<g transform="translate(46 30)">' + dot(14, 14, 20, C.coral, 4) + '<path d="M8 5L24 14L8 23Z" fill="' + C.ink + '"/></g>';
    var f2 = '<rect width="' + fw + '" height="' + fh + '" fill="' + C.sunL + '"/>' +
      '<ellipse cx="180" cy="470" rx="120" ry="14" fill="' + C.ink + '" opacity=".15"/>' +
      nqAt('land', 180, 466, 220, { expr: 'grin' }) +
      '<g stroke="' + C.ink + '" stroke-width="5" stroke-linecap="round"><path d="M50 470H80M280 470H310M70 430L90 444M290 430L270 444"/></g>' +
      T(180, 560, 'نطّت!', 64);
    var f3 = '<rect width="' + fw + '" height="' + fh + '" fill="' + C.tealL + '"/>' +
      nqAt('wave', 170, 520, 250, { expr: 'open' }) +
      bubble(60, 110, 240, 90, 'هلا بيك!', 44, 'br') + T(180, 600, 'تعال نتعرّف!', 40);
    var arrows = [0, 1].map(function (i) { var x = 10 + (i + 1) * fw + i * gap + gap / 2; return '<path d="M' + (x + 22) + ' ' + (fh / 2 + 10) + 'H' + (x - 18) + 'M' + (x - 4) + ' ' + (fh / 2 - 4) + 'L' + (x - 20) + ' ' + (fh / 2 + 10) + 'L' + (x - 4) + ' ' + (fh / 2 + 24) + '" fill="none" stroke="' + C.ink + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'; }).join('');
    // reading order is right-to-left: frame 1 on the right
    return svgOpen(W, H, { label: 'غلاف ريلز بثلاث لقطات' }) + frame(0, f3, 3) + frame(1, f2, 2) + frame(2, f1, 1) + arrows + '</svg>';
  };
  ART.mockStickers = function () {
    var W = 800, H = 1000;
    var items = [['wave', 'هلا!', C.sun, 'grin'], ['photo', 'شاطر!', C.teal, 'wink'], ['brush', 'يلا نفرّش', C.sun, 'grin'], ['cheer', 'بطل اليوم', C.coral, 'laugh'], ['sit', 'سوا', C.teal, 'calm'], ['celebrate', 'برافو!', C.sun, 'laugh']];
    var s = svgOpen(W, H, { label: 'ورقة ملصقات نقطة' }) + rr(3, 3, W - 6, H - 6, 30, C.glove, { sw: 6 }) +
      T(400, 76, 'ملصقات نقطة', 52) + '<path d="M40 104H760" stroke="' + C.ink + '" stroke-width="3" stroke-dasharray="10 10" opacity=".4"/>';
    items.forEach(function (it, i) {
      var cx = 205 + (i % 2) * 390, cy = 250 + Math.floor(i / 2) * 270;
      s += '<g transform="rotate(' + ((i % 3) - 1) * 4 + ' ' + cx + ' ' + cy + ')">' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="128" fill="none" stroke="' + C.ink + '" stroke-width="3" stroke-dasharray="8 8" opacity=".45"/>' +
        dot(cx, cy, 116, C.paper, 5) + nqAt(it[0], cx, cy + 66, 150, { expr: it[3], fx: false }) +
        rr(cx - 82, cy + 58, 164, 52, 26, it[2], { sw: 5 }) + T(cx, cy + 95, it[1], 32) + '</g>';
    });
    return s + '</svg>';
  };
  ART.mockCert = function () {
    var W = 1400, H = 990, sc = '', cx = 700;
    for (var i = 0; i < 26; i++) sc += dot(60 + i * 51.2, 34, 15, i % 2 ? C.sun : C.teal) + dot(60 + i * 51.2, H - 34, 15, i % 2 ? C.teal : C.sun);
    var seal = '<g transform="translate(240 250)">' + [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(function (a) { return '<ellipse transform="rotate(' + a + ')" cx="0" cy="-82" rx="22" ry="30" fill="' + C.sun + '" stroke="' + C.ink + '" stroke-width="4"/>'; }).join('') +
      dot(0, 0, 80, C.coral, 5) + '<circle r="62" fill="none" stroke="' + C.glove + '" stroke-width="4" stroke-dasharray="8 8"/>' + T(0, 16, 'بطل', 52, { fill: C.glove }) + '</g>';
    return svgOpen(W, H, { label: 'شهادة أول زيارة' }) + rr(3, 3, W - 6, H - 6, 30, C.glove, { sw: 6 }) + sc +
      rr(60, 70, W - 120, H - 140, 26, C.paper, { sw: 5 }) +
      ajAt('markD', 'color', 1110, 100, 190) + seal +
      T(cx, 235, 'شهادة أول زيارة', 108) +
      '<path d="M' + (cx - 260) + ' 268Q' + cx + ' 244 ' + (cx + 260) + ' 268" fill="none" stroke="' + C.coral + '" stroke-width="10" stroke-linecap="round"/>' +
      T(cx, 360, 'هاي الشهادة مقدّمة إلى', 42, { f: 'b', w: 700 }) +
      T(cx, 452, 'اسم البطل', 56, { op: 0.22 }) +
      '<path d="M' + (cx - 260) + ' 474H' + (cx + 260) + '" stroke="' + C.ink + '" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round"/>' +
      T(cx, 560, 'على أول زيارة لعيادة أجيال.', 42, { f: 'b', w: 700 }) + T(cx, 620, 'شكراً لشجاعتك وضحكتك الحلوة!', 42, { f: 'b', w: 700 }) +
      T(1160, 780, 'التاريخ', 28, { f: 'b', w: 800 }) + '<path d="M1040 830H1280" stroke="' + C.ink + '" stroke-width="4" stroke-linecap="round"/>' +
      T(830, 780, 'توقيع نقطة', 28, { f: 'b', w: 800 }) + '<path d="M710 830H950" stroke="' + C.ink + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M740 816q30 -40 60 -6t60 -10q20 -12 40 4" fill="none" stroke="' + C.coral + '" stroke-width="6" stroke-linecap="round"/>' + dot(924, 808, 9, C.coral) +
      nqAt('celebrate', 245, 885, 235, { expr: 'laugh' }) + '</svg>';
  };

  ART.mockAppt = function () {
    var W = 1000, H = 330, cw = 480, ch = 300;
    var front = '<g transform="translate(' + (W - cw - 6) + ' 12)"><clipPath id="apf"><rect width="' + cw + '" height="' + ch + '" rx="24"/></clipPath><g clip-path="url(#apf)"><rect width="' + cw + '" height="' + ch + '" fill="' + C.paper + '"/>' +
      '<rect y="' + (ch - 56) + '" width="' + cw + '" height="56" fill="' + C.coral + '"/><path d="M0 ' + (ch - 56) + 'H' + cw + '" stroke="' + C.ink + '" stroke-width="5"/>' +
      ajAt('Hd', 'color', 150, 70, 300) + nqAt('point', 78, ch - 44, 170, { expr: 'grin' }) + '</g>' + rr(0, 0, cw, ch, 24, 'none') + '</g>';
    var back = '<g transform="translate(6 12)">' + rr(0, 0, cw, ch, 24, C.sunL) + T(cw - 36, 70, 'موعدك الجاي ويا نقطة', 38, { a: 'start' }) +
      [['اليوم', 130], ['التاريخ', 190], ['الساعة', 250]].map(function (r) { return T(cw - 36, r[1], r[0], 26, { a: 'start', f: 'b', w: 800 }) + '<path d="M' + (cw - 150) + ' ' + (r[1] + 4) + 'H150" stroke="' + C.ink + '" stroke-width="3.5" stroke-dasharray="3 9" stroke-linecap="round"/>'; }).join('') +
      nqAt('wave', 72, 280, 120, { expr: 'grin', fx: false }) + '</g>';
    return svgOpen(W, H + 24, { label: 'بطاقة موعد: الوجه والظهر' }) + back + front + '</svg>';
  };
  function colourise(s) { return s.replace(/fill="#(F4574F|FDB022|FF8C80|2FB0A2|23978A|F7A1A0|FFFDF8)"/g, 'fill="#FFFFFF"').replace(/stroke="#(FF8C80|F7A1A0|FDB022)"/g, 'stroke="none"').replace(/stroke="#(F4574F|2FB0A2|23978A)"/g, 'stroke="#3F1236"'); }
  ART.mockColour = function () {
    var W = 800, H = 1000, nqs = colourise(nqAt('cheer', 400, 690, 380, { expr: 'laugh', fx: false }));
    var lw = 300, letters = A.svg('ar', { w: lw, h: (lw * 610.8 / 1032.9).toFixed(1) }).replace('<svg ', '<svg x="' + (400 - lw / 2) + '" y="712" ').replace(/fill="var\(--aj-[a-z]+,#[0-9A-Fa-f]+\)"/g, 'fill="#FFFFFF" stroke="#3F1236" stroke-width="14"');
    var crayon = function (x, y, r, col) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')"><path d="M0 0H150V34H0Z" fill="' + col + '" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/><path d="M150 0L190 17L150 34Z" fill="' + col + '" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/><path d="M30 0V34M120 0V34" stroke="' + C.ink + '" stroke-width="4"/></g>'; };
    function sparkleOutline(x, y) { return '<path transform="translate(' + x + ' ' + y + ') scale(2.4)" d="M0 -14Q2 -2 14 0Q2 2 0 14Q-2 2 -14 0Q-2 -2 0 -14Z" fill="#fff" stroke="' + C.ink + '" stroke-width="2.2" stroke-linejoin="round"/>'; }
    return svgOpen(W, H, { label: 'ورقة تلوين نقطة' }) + '<rect width="' + W + '" height="' + H + '" fill="' + C.paper2 + '"/>' +
      '<g transform="rotate(-2 400 500)">' + '<rect x="78" y="50" width="640" height="900" rx="8" fill="' + C.ink + '" opacity=".16"/>' + rr(70, 40, 640, 900, 8, '#FFFFFF', { sw: 4 }) +
      T(400, 148, 'لوّن نقطة!', 84, { fill: '#FFFFFF', stroke: C.ink, sw: 5 }) +
      '<path d="M170 186H630" stroke="' + C.ink + '" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>' +
      nqs + sparkleOutline(170, 310) + sparkleOutline(630, 290) + sparkleOutline(640, 600) + '<circle cx="160" cy="580" r="22" fill="#fff" stroke="' + C.ink + '" stroke-width="5"/>' +
      letters + '</g>' +
      crayon(500, 930, -8, C.coral) + crayon(600, 880, -26, C.teal) + crayon(30, 905, 10, C.sun) + '</svg>';
  };

  ART.mockWall = function () {
    var W = 1400, H = 720, floor = 600;
    var ruler = '<g transform="translate(1200 0)">' + rr(-48, 110, 96, floor - 110, 20, C.glove, { sw: 6 }) + '<path d="M-28 116V' + (floor - 6) + '" stroke="' + C.teal + '" stroke-width="22"/>' + rr(-48, 110, 96, floor - 110, 20, 'none', { sw: 6 });
    for (var c = 60; c <= 150; c += 10) { var y = floor - (c - 40) * 4.4; ruler += '<path d="M-14 ' + y + 'H' + (c % 20 === 0 ? 22 : 6) + '" stroke="' + C.ink + '" stroke-width="5" stroke-linecap="round"/>' + (c % 20 === 0 ? T(80, y + 9, arNum(c), 26, { f: 'b', w: 800 }) : ''); }
    ruler += '</g>';
    return svgOpen(W, H, { label: 'جدار داخل العيادة مع ملصقات نقطة' }) +
      '<rect width="' + W + '" height="' + floor + '" fill="' + C.paper + '"/>' + dotsPattern('wp', C.ink, 0.1) + '<rect width="' + W + '" height="' + floor + '" fill="url(#wp)"/>' +
      '<rect y="' + (floor - 120) + '" width="' + W + '" height="120" fill="' + C.sunL + '"/><path d="M0 ' + (floor - 120) + 'H' + W + '" stroke="' + C.ink + '" stroke-width="5"/>' +
      '<rect y="' + floor + '" width="' + W + '" height="' + (H - floor) + '" fill="#E9C99A"/><path d="M0 ' + floor + 'H' + W + '" stroke="' + C.ink + '" stroke-width="6"/>' +
      '<g stroke="' + C.ink + '" stroke-opacity=".18" stroke-width="3">' + [80, 300, 520, 740, 960, 1180].map(function (x) { return '<path d="M' + x + ' ' + floor + 'L' + (x - 60) + ' ' + H + '"/>'; }).join('') + '</g>' +
      ajAt('mark', 'color', 90, 70, 380) +
      nqAt('hang', 610, 420, 230, { expr: 'laugh', props: true }) +
      '<g transform="translate(790 110)">' + rr(0, 0, 220, 280, 18, C.glove) + rr(16, 16, 188, 160, 10, C.tealL, { sw: 4 }) + nqAt('brush', 104, 172, 118, { fx: false }) + T(110, 222, 'نفرّش سوا', 32) + T(110, 256, 'الصبح وقبل النوم', 20, { f: 'b', w: 800 }) + '</g>' +
      ruler + nqAt('climb', 1128, 360, 150, { expr: 'grin', fx: false }) +
      T(1200, 84, 'شكد صرت طويل؟', 30) +
      '<g>' + rr(150, 520, 420, 40, 14, C.coral) + '<path d="M190 560V' + (floor + 40) + 'M530 560V' + (floor + 40) + '" stroke="' + C.ink + '" stroke-width="12" stroke-linecap="round"/></g>' +
      '</svg>';
  };

  ART.mockSign = function () {
    var W = 1400, H = 1050;
    // decal about 30 cm high beside a sign of roughly 120 cm (about 8.2 px per cm in this photo)
    return svgOpen(W, H, { label: 'ملصق نقطة على الجدار جنب لوحة العيادة' }) +
      '<defs><filter id="decal" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="3" stdDeviation="2.5" flood-color="#3F1236" flood-opacity=".22"/></filter>' +
      '<linearGradient id="lit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".06"/></linearGradient></defs>' +
      '<image href="assets/img/sign-current.jpg" x="0" y="0" width="' + W + '" height="' + H + '" preserveAspectRatio="xMidYMid slice"/>' +
      '<g filter="url(#decal)" style="mix-blend-mode:multiply" opacity=".97">' + nqAt('wave', 1290, 992, 225, { expr: 'grin', fx: false, flip: true }) + '</g>' +
      '<g filter="url(#decal)" style="mix-blend-mode:multiply" opacity=".97">' + bubble(1200, 650, 180, 76, 'هلا بيك!', 36, 'bl') + '</g>' +
      '</svg>';
  };
  ART.mockGifts = function () {
    var W = 600, H = 760;
    function sticker(cx, cy, r, pose, rot) { return '<g transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')">' + dot(cx + 4, cy + 6, r, C.ink) + dot(cx, cy, r, C.glove, 5) + nqAt(pose, cx, cy + r * 0.62, r * 1.25, { fx: false }) + '</g>'; }
    var pack = '<g transform="translate(24 330) scale(.9)"><path d="M0 40Q0 0 40 0H260Q300 0 300 40V400Q300 430 270 430H30Q0 430 0 400Z" fill="' + C.tealL + '" stroke="' + C.ink + '" stroke-width="6"/>' +
      rr(0, 0, 300, 90, 30, C.teal) + dot(150, 40, 14, C.paper, 5) + T(150, 150, 'ملصقات نقطة', 40) +
      rr(40, 180, 220, 210, 24, C.glove, { sw: 5 }) + nqAt('cheer', 150, 372, 150, { fx: false }) + '</g>';
    var key = '<g transform="translate(360 10)"><path d="M90 0V36" stroke="#9A8A95" stroke-width="6"/><circle cx="90" cy="66" r="30" fill="none" stroke="#9A8A95" stroke-width="10"/><circle cx="90" cy="66" r="30" fill="none" stroke="' + C.ink + '" stroke-width="3" opacity=".45"/>' +
      '<path d="M90 96V148" stroke="#9A8A95" stroke-width="8" stroke-linecap="round"/>' + nqAt('wave', 92, 290, 150, { halo: '#FFFFFF', fx: false, expr: 'grin' }) + '</g>';
    var cup = '<g transform="translate(318 470) scale(.9)">' + toothbrush(80, 40, 210, -14, { handle: C.coral }) + toothbrush(200, 40, 190, 12, { handle: C.sun }) +
      '<path d="M0 40H280L262 270Q260 290 240 290H40Q20 290 18 270Z" fill="' + C.glove + '" stroke="' + C.ink + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M8 110H272" stroke="' + C.teal + '" stroke-width="14"/>' + nqAt('brush', 140, 272, 130, { fx: false }) + '</g>';
    return svgOpen(W, H, { label: 'هدايا نقطة' }) + '<rect width="' + W + '" height="' + H + '" fill="' + C.paper + '"/><path d="M0 734H' + W + '" stroke="' + C.ink + '" stroke-width="5" opacity=".2"/>' +
      sticker(120, 130, 72, 'wave', -8) + sticker(240, 236, 58, 'photo', 10) +
      '<ellipse cx="160" cy="730" rx="140" ry="12" fill="' + C.ink + '" opacity=".12"/><ellipse cx="448" cy="733" rx="110" ry="10" fill="' + C.ink + '" opacity=".12"/>' + pack + key + cup + '</svg>';
  };



  /* ------------------------------------------------------------ fill placeholders */
  $$('[data-aj]').forEach(function (el) {
    var id = el.getAttribute('data-aj'), t = el.getAttribute('data-t') || 'color', h = el.getAttribute('data-h');
    el.innerHTML = A.svg(id, { t: t, h: h || null });
  });
  $$('[data-nq]').forEach(function (el) {
    el.innerHTML = nq(el.getAttribute('data-nq'), { expr: el.getAttribute('data-expr') || undefined, view: el.getAttribute('data-view') || 'front', props: el.hasAttribute('data-props'), halo: el.hasAttribute('data-halo') ? C.paper : undefined });
  });
  $$('[data-art]').forEach(function (el) {
    var f = ART[el.getAttribute('data-art')];
    if (f) { try { el.innerHTML = f(); } catch (e) { if (window.console) console.warn(e); } }
  });
  // the intro logo the companion engine animates
  var il = $('#intro-logo');
  if (il && !il.firstChild) il.innerHTML = A.svg('mark', { t: 'color' });

  /* ------------------------------------------------------------ sound toggle (the engine reads aria-pressed) */
  var snd = $('#nq-sound');
  if (snd) snd.addEventListener('click', function () {
    var before = snd.getAttribute('aria-pressed');
    setTimeout(function () { // only toggle if nobody else did in this click
      if (snd.getAttribute('aria-pressed') === before) snd.setAttribute('aria-pressed', before === 'true' ? 'false' : 'true');
    }, 0);
  });

  /* ------------------------------------------------------------ pose gallery: tap to play */
  function liveIn(holder, pose, expr, props) {
    holder.innerHTML = '';
    return N.create(holder, { pose: pose, expr: expr || undefined, props: !!props });
  }
  $$('.pose-card').forEach(function (card) {
    var busy = false;
    card.addEventListener('click', function () {
      if (busy) return; busy = true;
      var kind = card.getAttribute('data-play');
      var host = card.querySelector('.layer-nq') || card.querySelector('.pose-art');
      var basePose = host.getAttribute('data-pose') || host.getAttribute('data-nq');
      var baseExpr = host.getAttribute('data-expr');
      var staticHTML = host.innerHTML;
      var ctl = liveIn(host, basePose, baseExpr, host.hasAttribute('data-props'));
      card.classList.add('is-playing');
      var T0 = 3400, timers = [];
      function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
      if (kind === 'wave') ctl.play('wave');
      else if (kind === 'run') ctl.play('run', { speed: 1.1 });
      else if (kind === 'cheer') ctl.play('cheer');
      else if (kind === 'celebrate') { ctl.play('cheer'); burst(card.querySelector('.pose-art')); }
      else if (kind === 'climb') {
        if (!REDUCE && host.animate) host.animate([{ transform: 'translateY(26%)' }, { transform: 'translateY(0)' }], { duration: 1500, easing: 'cubic-bezier(.3,.7,.3,1)' });
        [300, 700, 1100].forEach(function (t) { later(function () { ctl.squash(0.08, 220); }, t); });
        later(function () { ctl.setPose('cheer', 300).setExpr('laugh'); }, 1700);
        later(function () { ctl.setPose('climb', 400).setExpr('grin'); }, 2800);
      } else if (kind === 'brush') {
        var n = 0;
        (function tick() { if (n > 7) return; ctl.setPose(n % 2 ? 'explain' : 'brush', 260); ctl.setExpr(n % 2 ? 'talk' : 'grin'); n++; later(tick, 420); })();
      } else if (kind === 'photo') {
        ctl.setExpr('grin');
        later(function () { flash(card.querySelector('.pose-art')); ctl.setExpr('wink').squash(0.06, 200); }, 600);
        later(function () { ctl.setPose('cheer', 300).setExpr('laugh'); }, 1500);
        later(function () { ctl.setPose('photo', 300).setExpr('wink'); }, 2600);
      }
      later(function () {
        ctl.stop(); ctl.setPose(basePose, 300);
        later(function () { ctl.destroy(); host.innerHTML = staticHTML; card.classList.remove('is-playing'); busy = false; }, 420);
      }, T0);
    });
  });
  function burst(box) {
    if (!box || REDUCE) return;
    var b = document.createElement('div'); b.className = 'game-burst'; box.appendChild(b);
    var cols = [C.coral, C.sun, C.teal, C.blush];
    for (var i = 0; i < 16; i++) {
      var d = document.createElement('i'); d.style.background = cols[i % 4]; d.style.left = '50%'; d.style.top = '45%'; b.appendChild(d);
      var a = Math.random() * Math.PI * 2, r = 70 + Math.random() * 90;
      d.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * r + 'px,' + (Math.sin(a) * r - 30) + 'px) scale(1)', opacity: 1, offset: .7 }, { transform: 'translate(' + Math.cos(a) * r * 1.1 + 'px,' + (Math.sin(a) * r + 30) + 'px) scale(.8)', opacity: 0 }], { duration: 1200 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
    }
    setTimeout(function () { b.remove(); }, 1900);
  }
  function flash(box) {
    if (!box) return;
    var f = document.createElement('div'); f.style.cssText = 'position:absolute;inset:0;background:#fff;border-radius:16px;pointer-events:none;opacity:0';
    box.appendChild(f);
    if (f.animate && !REDUCE) f.animate([{ opacity: 0 }, { opacity: .9, offset: .15 }, { opacity: 0 }], { duration: 500 }).onfinish = function () { f.remove(); };
    else f.remove();
  }

  /* ------------------------------------------------------------ flip cards */
  $$('.flip').forEach(function (b) {
    b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); });
  });

  /* ------------------------------------------------------------ game: find the hidden dots */
  (function () {
    var board = $('#game-board'), host = $('#game-nq'), dotsBox = $('#game-dots'), count = $('#game-count'), reset = $('#game-reset');
    if (!board) return;
    var SPOTS = [[24, 22, C.glove], [80, 34, C.coral], [69, 72, C.sun], [30, 82, C.coral], [42, 46, C.teal]];
    var found = 0, ctl = null, visible = false;
    function staticNq() { host.innerHTML = nq('idle', { expr: 'smile' }); }
    function wake() { if (ctl || !visible) return; host.innerHTML = ''; ctl = N.create(host, { pose: 'idle', expr: found >= 5 ? 'laugh' : 'smile' }); }
    function sleep() { if (!ctl) return; ctl.destroy(); ctl = null; staticNq(); }
    staticNq();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) wake(); else sleep(); }, { threshold: 0.15 }).observe(board);
    function say(t) { count.textContent = t; }
    function build() {
      dotsBox.innerHTML = ''; found = 0; say('لقيت ' + arNum(0) + ' من ' + arNum(5));
      SPOTS.forEach(function (s, i) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'gdot'; b.style.left = s[0] + '%'; b.style.top = s[1] + '%'; b.style.setProperty('--c', s[2]);
        b.setAttribute('aria-label', 'نقطة مخفية رقم ' + arNum(i + 1)); b.innerHTML = '<i></i>';
        b.addEventListener('click', function () {
          b.classList.add('found'); b.disabled = true; found++;
          if (ctl) { var r = board.getBoundingClientRect(), hr = host.getBoundingClientRect(); ctl.look(((s[0] / 100 * r.width + r.left) - (hr.left + hr.width / 2)) / (r.width / 2), ((s[1] / 100 * r.height + r.top) - (hr.top + hr.height * 0.4)) / (r.height / 2)); ctl.setExpr(found % 2 ? 'wow' : 'grin').squash(0.08, 260); }
          if (found >= 5) {
            say('هههه! لقيتهن كلهن، شاطر!');
            if (ctl) { ctl.setExpr('laugh'); ctl.play('cheer'); setTimeout(function () { if (ctl) { ctl.stop(); ctl.setPose('celebrate', 300); } }, 3300); }
            burst(board);
            if (window.W3World && W3World.celebrate) W3World.celebrate('game'); // the companion cheers too
          } else say('لقيت ' + arNum(found) + ' من ' + arNum(5));
        });
        dotsBox.appendChild(b);
      });
      if (ctl) { ctl.stop(); ctl.setPose('idle', 300); ctl.setExpr('smile'); ctl.look(0, 0); }
    }
    host.addEventListener('click', function () {
      if (ctl) { ctl.setExpr('laugh').squash(0.12, 300); setTimeout(function () { if (ctl && found < 5) ctl.setExpr('smile'); }, 1100); }
      if (found < 5) say('هههه، دغدغتني! دوّر على النقاط.');
    });
    reset.addEventListener('click', build);
    build();
  })();

  /* ------------------------------------------------------------ passport stamps */
  (function () {
    var list = $('#pp-stamps'), btn = $('#pp-stamp');
    if (!list) return;
    var poses = ['wave', 'cheer', 'photo', 'celebrate', 'jump', 'sit'], n = 2;
    function render(fresh) {
      list.innerHTML = poses.map(function (p, i) {
        return '<li class="' + (i < n ? 'on' + (fresh && i === n - 1 ? ' new' : '') : '') + '">' + (i < n ? nq(p, { size: 64, fx: false }) : arNum(i + 1)) + '</li>';
      }).join('');
      btn.textContent = n >= poses.length ? 'الدفتر كمل! نبدي من جديد' : 'اختم زيارة';
    }
    btn.addEventListener('click', function () {
      n = n >= poses.length ? 0 : n + 1; render(true);
      if (n === poses.length && window.W3World && W3World.celebrate) W3World.celebrate('passport');
    });
    render(false);
  })();

  /* ------------------------------------------------------------ after-session photo frame */
  (function () {
    var cv = $('#f-canvas'); if (!cv) return;
    var ctx = cv.getContext('2d'), nameIn = $('#f-name'), photoIn = $('#f-photo'), dateIn = $('#f-date'), consent = $('#f-consent'), dl = $('#f-download'), note = $('#f-note'), clearB = $('#f-photo-clear'), plabel = $('#f-photo-label');
    var photo = null, photoURL = null, imgs = {}, drawing = 0;
    var d0 = new Date(); dateIn.value = d0.getFullYear() + '-' + ('0' + (d0.getMonth() + 1)).slice(-2) + '-' + ('0' + d0.getDate()).slice(-2);
    function fmt() { var r = document.querySelector('input[name=f-format]:checked'); return r ? r.value : 'post'; }
    function dateText() { var v = dateIn.value; if (!v) return ''; var p = v.split('-'); return arNum(+p[2]) + ' / ' + arNum(+p[1]) + ' / ' + arNum(p[0]); }
    function svgImg(key, str) {
      if (imgs[key]) return imgs[key];
      imgs[key] = new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(str); });
      return imgs[key];
    }
    function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function draw(exp) {
      var my = ++drawing, f = fmt(), W = 1080, H = f === 'story' ? 1920 : 1350, story = f === 'story';
      var logoP = svgImg('logo', A.svg('H', { t: 'color', w: 1200, h: 1200 * 616.2 / 2227.9 }));
      var nqP = svgImg('nq', N.svg('celebrate', { size: 600, expr: 'laugh', id: 'frm1' }));
      var fontsP = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('400 80px Lalezar', 'أجيال'), document.fonts.load('700 40px Tajawal', 'أجيال')]).catch(function () {}) : Promise.resolve();
      return Promise.all([logoP, nqP, fontsP]).then(function (r) {
        if (my !== drawing) return;
        var logo = r[0], nqi = r[1];
        cv.width = W; cv.height = H;
        ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(63,18,54,.09)';
        for (var yy = 18; yy < H; yy += 36) for (var xx = 18; xx < W; xx += 36) { ctx.beginPath(); ctx.arc(xx, yy, 2.6, 0, 7); ctx.fill(); }
        var top = story ? 260 : 64; // story: clear of the app's top and bottom overlays
        var lw = story ? 520 : 500, lh = lw * 616.2 / 2227.9;
        if (logo) ctx.drawImage(logo, (W - lw) / 2, top, lw, lh);
        var fx = 96, fy = top + lh + (story ? 56 : 44), fw = W - 192, fh = story ? 840 : 700;
        // ink shadow + frame
        ctx.fillStyle = C.ink; rrect(fx + 16, fy + 18, fw, fh, 46); ctx.fill();
        ctx.fillStyle = C.sunL; rrect(fx, fy, fw, fh, 46); ctx.fill();
        ctx.save(); rrect(fx, fy, fw, fh, 46); ctx.clip();
        if (photo) {
          var s = Math.max(fw / photo.naturalWidth, fh / photo.naturalHeight), iw = photo.naturalWidth * s, ih = photo.naturalHeight * s;
          ctx.drawImage(photo, fx + (fw - iw) / 2, fy + (fh - ih) / 2, iw, ih);
        } else {
          ctx.fillStyle = C.tealL; ctx.beginPath(); ctx.arc(fx + fw / 2, fy + fh * 0.42, fw * 0.16, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.ellipse(fx + fw / 2, fy + fh * 1.02, fw * 0.34, fh * 0.36, 0, Math.PI, 0); ctx.fill();
          if (!exp) { ctx.fillStyle = C.ink2; ctx.font = '700 38px Tajawal'; ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.fillText('مكان صورة الطفل', fx + fw / 2, fy + 80); }
        }
        ctx.restore();
        ctx.lineWidth = 12; ctx.strokeStyle = C.ink; rrect(fx, fy, fw, fh, 46); ctx.stroke();
        // confetti
        [[fx - 30, fy + 120, 18, C.teal], [fx + fw + 26, fy + 60, 14, C.coral], [fx + fw + 30, fy + fh - 220, 20, C.sun], [fx + 40, fy - 30, 12, C.sun], [fx + fw - 120, fy - 34, 16, C.teal]].forEach(function (c) {
          ctx.fillStyle = c[3]; ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
        });
        // Nuqta celebrating on the frame corner (bottom-left in reading order: the end side)
        var ns = story ? 420 : 380;
        if (nqi) ctx.drawImage(nqi, fx - 60, fy + fh - ns * 0.86, ns, ns);
        // name ribbon
        var name = (nameIn.value || '').trim();
        var ry = fy + fh + (story ? 70 : 62), rh = story ? 140 : 130, rw = W - 260, rx = 130;
        ctx.fillStyle = C.ink; rrect(rx + 10, ry + 12, rw, rh, rh / 2); ctx.fill();
        ctx.fillStyle = C.sun; rrect(rx, ry, rw, rh, rh / 2); ctx.fill(); ctx.lineWidth = 9; ctx.stroke();
        ctx.textAlign = 'center'; ctx.direction = 'rtl';
        var fs = story ? 92 : 84; ctx.font = '400 ' + fs + 'px Lalezar';
        var txt = name || (exp ? '' : 'اسم الطفل'); while (ctx.measureText(txt).width > rw - 80 && fs > 40) { fs -= 4; ctx.font = '400 ' + fs + 'px Lalezar'; }
        ctx.fillStyle = name ? C.ink : 'rgba(63,18,54,.38)';
        ctx.fillText(txt, W / 2, ry + rh / 2 + fs * 0.36);
        ctx.fillStyle = C.ink; ctx.font = '700 ' + (story ? 46 : 40) + 'px Tajawal';
        var ly = ry + rh + (story ? 76 : 66);
        ctx.fillText('زيارة اليوم بعيادة أجيال', W / 2, ly);
        var dt = dateText();
        if (dt) { ctx.font = '500 ' + (story ? 38 : 34) + 'px Tajawal'; ctx.fillStyle = C.ink2; ctx.fillText('التاريخ: ' + dt, W / 2, ly + (story ? 58 : 54)); }
        cv.setAttribute('aria-label', 'معاينة الإطار' + (name ? ': ' + name : ''));
      });
    }
    function gate() {
      dl.disabled = !consent.checked;
      note.textContent = consent.checked ? 'الصورة تتحفظ على جهازك بس.' : 'علّم على الموافقة حتى يشتغل التنزيل.';
    }
    nameIn.addEventListener('input', draw); dateIn.addEventListener('change', draw);
    $$('input[name=f-format]').forEach(function (r) { r.addEventListener('change', draw); });
    consent.addEventListener('change', gate);
    photoIn.addEventListener('change', function () {
      var file = photoIn.files && photoIn.files[0]; if (!file) return;
      if (photoURL) URL.revokeObjectURL(photoURL);
      photoURL = URL.createObjectURL(file);
      var i = new Image(); i.onload = function () { photo = i; clearB.hidden = false; plabel.textContent = 'غيّر الصورة'; draw(); }; i.src = photoURL;
    });
    clearB.addEventListener('click', function () { photo = null; if (photoURL) URL.revokeObjectURL(photoURL); photoURL = null; photoIn.value = ''; clearB.hidden = true; plabel.textContent = 'اختار صورة من جهازك'; draw(); });
    dl.addEventListener('click', function () {
      if (!consent.checked) return;
      draw(true).then(function () {
        cv.toBlob(function (b) {
          draw();
          if (!b) return;
          var u = URL.createObjectURL(b), a = document.createElement('a');
          a.href = u; a.download = 'nuqta-ajyal-' + fmt() + '.png'; document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 1500);
        }, 'image/png');
      });
    });
    gate(); draw();
  })();

  /* ------------------------------------------------------------ intro without the motion engine */
  window.addEventListener('load', function () {
    setTimeout(function () {
      var stage = $('#intro-stage'), bub = $('#intro-bubble'), skip = $('#intro-skip'), ground = $('.intro-ground'), intro = $('#intro');
      if (!stage || stage.children.length || document.getElementById('nq-layer') || window.W3World) return;
      var ir = intro.getBoundingClientRect(), gr = ground.getBoundingClientRect();
      var w = Math.min(160, gr.height * 0.95), gx = gr.left - ir.left, cx = gx + gr.width * 0.74;
      var d = document.createElement('div'); d.className = 'nq-fallback'; d.style.width = w + 'px';
      d.style.left = cx + 'px'; d.style.top = (gr.bottom - ir.top - w * 0.98) + 'px';
      d.innerHTML = nq('wave', { expr: 'grin' }); stage.appendChild(d);
      if (bub) {
        bub.textContent = (LINES.greet || [])[0] || ''; bub.hidden = false;
        bub.style.left = Math.max(12, gx + 8) + 'px'; bub.style.right = 'auto'; bub.style.maxWidth = Math.min(300, gr.width * 0.62) + 'px';
        bub.style.top = (gr.top - ir.top + 6) + 'px';
      }
      if (skip) skip.hidden = true;
      // the engine may still arrive late: give it the stage back
      if ('MutationObserver' in window) new MutationObserver(function (m, o) { if (stage.children.length > 1 || document.getElementById('nq-layer')) { d.remove(); o.disconnect(); } }).observe(stage, { childList: true });
    }, 900);
  });
})();
