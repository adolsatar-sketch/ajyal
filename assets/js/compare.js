/* «مقارنة الهويتين» — identity 1 (after the client edits) vs identity 2 «أجيال بحروفها».
   Uses B1 (identity-1 sprite), I1PARTS (identity-1 mock-ups), AJ2 (identity-2 lettering) and W2MOCK. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var RM = mq.matches;

  /* ---------- identity 1 sprite + the colour class its mock-ups use ---------- */
  B1.mount();
  var vars = function (t) { return Object.keys(B1.T[t]).map(function (k) { return k + ':' + B1.T[t][k]; }).join(';'); };
  var st = document.createElement('style');
  st.textContent = '.t-color{' + vars('color') + '}.t-rev{' + vars('rev') + '}';
  document.head.appendChild(st);
  var defs = document.createElementNS(NS, 'svg');
  defs.setAttribute('width', 0); defs.setAttribute('height', 0); defs.setAttribute('aria-hidden', 'true');
  defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  defs.innerHTML = '<defs>' + I1PARTS.defs + '<clipPath id="cmpCardClip"><rect width="340" height="220" rx="12"/></clipPath></defs>';
  document.body.insertBefore(defs, document.body.firstChild);

  function fitSvg(html) { /* drop fixed sizes so the svg fills its box (viewBox keeps proportions) */
    return String(html).replace(/^<svg([^>]*?)\swidth="[^"]*"/, '<svg$1').replace(/^<svg([^>]*?)\sheight="[^"]*"/, '<svg$1').replace(/^<svg/, '<svg class="fit"');
  }
  function b1(id, t) { return fitSvg(B1.svg(id, { w: 100, t: t || 'color' })); }
  function aj(id, t) { return fitSvg(AJ2.svg(id, { t: t || 'color' })); }

  $$('[data-b1]').forEach(function (e) { e.innerHTML = b1(e.dataset.b1, e.dataset.t); });
  $$('[data-b1i]').forEach(function (e) { e.innerHTML = b1(e.dataset.b1i, e.dataset.t); });
  $$('[data-aj]').forEach(function (e) { e.innerHTML = aj(e.dataset.aj, e.dataset.t); });

  /* the identity-2 app icon carries its own app-icon margin; crop it to the letters with the same
     margin ratio as the identity-1 symbol, so both icons get the same room at every size */
  (function () {
    var m = document.createElement('div');
    m.style.cssText = 'position:absolute;left:-9999px;top:0;width:100px;height:100px;visibility:hidden';
    m.innerHTML = aj('icon');
    document.body.appendChild(m);
    var bb = null;
    try { bb = m.firstChild.getBBox(); } catch (e) {}
    document.body.removeChild(m);
    if (!bb || !bb.width) return;
    var side = Math.max(bb.width, bb.height) / 0.915, cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
    var vb = [cx - side / 2, cy - side / 2, side, side].map(function (n) { return Math.round(n * 10) / 10; }).join(' ');
    $$('[data-aj="icon"] > svg').forEach(function (sv) { sv.setAttribute('viewBox', vb); });
  })();

  /* ---------- the shared brief: both identities show the same post and the same story ---------- */
  var STEPS = [['الاستقبال', 'نرحّب بطفلك وبأهله أولاً'],
    ['التعارف', 'الطبيب يعرّف بنفسه ويشرح ما سيحدث'],
    ['الطمأنينة', 'نحتوي الخوف بهدوء وصبر'],
    ['فرحة الخروج', 'نودّعه بكلمة تشجيع']];

  /* identity 1 versions of that brief: Rubik, the identity-1 palette, its notch frame, root divider and tooth outline */
  function i1Mocks() {
    var C = { blue: '#1C5FAD', green: '#2F8A47', orange: '#F2A33C', navy: '#13235B', cream: '#FBF6EA', sky: '#EAF3FC', soft: '#46567A' };
    var RUB = 'Rubik,system-ui,sans-serif';
    var TOOTH = 'M33 122C24 122 22 110 20 96C18 80 9 70 9 52C9 33 19 19 36 19C46 19 54 24 60 32C66 24 74 19 84 19C101 19 111 33 111 52C111 70 102 80 100 96C98 110 96 122 87 122';
    var r = function (n) { return Math.round(n * 10) / 10; };
    function tx(x, y, str, o) {
      o = o || {};
      var anc = o.a === 'm' ? 'middle' : 'start';
      return '<text x="' + r(x) + '" y="' + r(y) + '" font-family="' + RUB + '" font-size="' + (o.s || 20) + '" font-weight="' + (o.w || 500) + '" fill="' + (o.c || C.navy) + '" text-anchor="' + anc + '" direction="' + (o.ltr ? 'ltr' : 'rtl') + '">' + str + '</text>';
    }
    function tooth(x, y, sc, op) {
      return '<path d="' + TOOTH + '" transform="translate(' + x + ' ' + y + ') scale(' + sc + ')" fill="none" stroke="' + C.blue + '" stroke-opacity="' + op + '" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>';
    }
    function lockup(id, t, x, y, w) {
      var d = B1.DIMS[id];
      return '<g class="t-' + t + '"><use href="#' + id + '" x="' + r(x) + '" y="' + r(y) + '" width="' + r(w) + '" height="' + r(w * d[1] / d[0]) + '"/></g>';
    }
    /* the root divider: a line that dips at the notch, with the child's orange dot on it */
    function divider(x, y, w) {
      var k = w / 240;
      return '<g transform="translate(' + r(x - 10 * k) + ' ' + r(y - 40 * k) + ') scale(' + r(k * 100) / 100 + ')"><path d="M10 40H100C112 40 118 54 130 54S148 40 160 40H250" fill="none" stroke="' + C.blue + '" stroke-width="3" stroke-linecap="round"/><circle cx="130" cy="40" r="5" fill="' + C.orange + '"/></g>';
    }
    function shadow(id) {
      return '<filter id="' + id + '" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="14"/><feOffset dy="10"/><feComponentTransfer><feFuncA type="linear" slope=".25"/></feComponentTransfer><feFlood flood-color="#0B1640"/><feComposite operator="in" in2="SourceAlpha"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    }
    function post() {
      var s = '<svg viewBox="0 0 1080 1350" role="img" aria-label="منشور إنستغرام">';
      s += '<rect width="1080" height="1350" fill="' + C.cream + '"/>';
      s += tooth(60, 40, 1.5, 0.12) + tooth(40, 1150, 1.7, 0.12);
      s += '<rect x="660" y="118" width="340" height="68" rx="34" fill="' + C.blue + '"/>' + tx(830, 164, 'الزيارة الأولى', { s: 34, w: 700, c: '#fff', a: 'm' });
      s += tx(1000, 312, 'خطوة خطوة…', { s: 92, w: 700 });
      s += tx(1000, 420, 'من الباب إلى الابتسامة', { s: 68, w: 700, c: C.blue });
      var dots = [[C.blue, '#fff'], [C.orange, C.navy], [C.green, '#fff'], [C.navy, '#fff']];
      s += '<path d="M930 560V1010" stroke="#DCE6F3" stroke-width="10" stroke-linecap="round"/>';
      STEPS.forEach(function (st, i) {
        var y = 560 + i * 150;
        s += '<circle cx="930" cy="' + y + '" r="46" fill="' + dots[i][0] + '"/>' + tx(930, y + 17, String(i + 1), { s: 48, w: 700, c: dots[i][1], a: 'm', ltr: true });
        s += tx(850, y - 6, st[0], { s: 50, w: 700 }) + tx(850, y + 44, st[1], { s: 34, w: 500, c: C.soft });
      });
      s += divider(330, 1112, 420);
      s += lockup('lkH', 'color', 360, 1182, 360);
      return s + '</svg>';
    }
    /* a child's drawing in the identity-1 colours (same subjects as identity 2's wall) */
    function drawing(i) {
      var sw = function (d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 12) + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
      var ring = function (n, rad, f) { var o = ''; for (var k = 0; k < n; k++) { var t = k * 2 * Math.PI / n; o += f(Math.cos(t) * rad, Math.sin(t) * rad, t); } return o; };
      switch (i % 6) {
        case 0: return '<circle cx="0" cy="6" r="62" fill="' + C.orange + '"/><circle cx="-22" cy="-8" r="8" fill="' + C.navy + '"/><circle cx="22" cy="-8" r="8" fill="' + C.navy + '"/>' + sw('M-26 22A26 26 0 0 0 26 22', C.navy, 10);
        case 1: return sw('M-78 50A78 78 0 0 1 78 50', C.blue, 16) + sw('M-54 50A54 54 0 0 1 54 50', C.orange, 16) + sw('M-30 50A30 30 0 0 1 30 50', C.green, 16);
        case 2: return sw('M0 10V70', C.green, 12) + ring(5, 26, function (x, y) { return '<circle cx="' + r(x) + '" cy="' + r(y - 22) + '" r="15" fill="' + C.blue + '"/>'; }) + '<circle cx="0" cy="-22" r="13" fill="' + C.orange + '"/>';
        case 3: return '<circle cx="0" cy="0" r="34" fill="' + C.orange + '"/>' + ring(8, 1, function (x, y) { return sw('M' + r(x * 50) + ' ' + r(y * 50) + 'L' + r(x * 66) + ' ' + r(y * 66), C.orange, 10); });
        case 4: return [-40, 40].map(function (x, k) { var c = k ? C.green : C.blue; return '<circle cx="' + x + '" cy="-34" r="18" fill="' + c + '"/>' + sw('M' + x + ' -8V44', c, 14) + sw('M' + (x - 26) + ' 0A26 22 0 0 0 ' + (x + 26) + ' 0', c, 10); }).join('') + '<circle cx="0" cy="62" r="7" fill="' + C.orange + '"/>';
        default: return sw('M-60 60V-6L0 -58L60 -6V60Z', C.navy, 10) + sw('M-14 60V30A14 14 0 0 1 14 30V60', C.blue, 10) + '<circle cx="34" cy="10" r="9" fill="' + C.orange + '"/>';
      }
    }
    function story() {
      /* the notch frame: the tooth's top notch cut into a rounded panel */
      var FR = 'M190 470H468C490 470 506 496 540 496S590 470 612 470H890Q930 470 930 510V1330Q930 1370 890 1370H190Q150 1370 150 1330V510Q150 470 190 470Z';
      var s = '<svg viewBox="0 0 1080 1920" role="img" aria-label="قصة إنستغرام"><defs><clipPath id="cmpI1Fr"><path d="' + FR + '"/></clipPath>' + shadow('cmpI1Sh') + '</defs>';
      s += '<rect width="1080" height="1920" fill="' + C.navy + '"/>';
      s += lockup('lkH', 'rev', 330, 170, 420);
      s += '<path d="' + FR + '" fill="' + C.cream + '"/><g clip-path="url(#cmpI1Fr)">';
      var papers = [[300, 660, -6, '#fff'], [620, 630, 5, '#FFF4E0'], [440, 910, 3, '#E7F5EB'], [770, 910, -4, '#fff'], [300, 1140, 4, C.sky], [640, 1170, -3, '#fff']];
      papers.forEach(function (p, i) {
        s += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')"><rect x="-120" y="-100" width="240" height="200" rx="10" fill="' + p[3] + '" filter="url(#cmpI1Sh)"/>' +
          '<circle cx="0" cy="-92" r="9" fill="' + [C.blue, C.green, C.orange][i % 3] + '"/>' + drawing(i) + '</g>';
      });
      s += '</g>';
      s += tx(540, 1500, 'رسومات أطفالنا', { s: 88, w: 700, c: '#fff', a: 'm' });
      s += tx(540, 1572, 'تزيّن جدران العيادة', { s: 54, w: 500, c: C.orange, a: 'm' });
      s += '<rect x="170" y="1650" width="740" height="170" rx="28" fill="#fff"/>';
      s += tx(540, 1712, 'ماذا سيرسم طفلك لنا؟', { s: 42, w: 700, a: 'm' });
      s += '<rect x="220" y="1740" width="640" height="52" rx="26" fill="' + C.sky + '"/>' + tx(830, 1776, 'اكتب هنا…', { s: 28, c: C.soft });
      s += '<circle cx="900" cy="1660" r="21" fill="' + C.orange + '"/>';
      return s + '</svg>';
    }
    return { post: post, story: story };
  }

  /* ---------- mock-ups ---------- */
  function cleanI1(s) { /* the story file carries safe-zone guides for the designer; the visitor sees the clean artwork */
    return s.replace(/<rect[^>]*fill="#C53030"[^>]*\/>/g, '').replace(/<text[^>]*>\s*\d+\s*px\s*<\/text>/g, '')
      /* keep the card's tooth watermark inside the card */
      .replace(/(<path d="M33 122[^>]*transform="translate\(150 -2\) scale\(2\.4\)"[^>]*\/>)/, '<g clip-path="url(#cmpCardClip)">$1</g>');
  }
  var I1MOCK = i1Mocks();
  $$('[data-m1]').forEach(function (e) {
    var k = e.dataset.m1;
    e.innerHTML = fitSvg(I1MOCK[k] ? I1MOCK[k]() : cleanI1(I1PARTS.mocks[k] || ''));
  });
  $$('[data-m2]').forEach(function (e) {
    var k = e.dataset.m2;
    var h = W2MOCK(k, (k === 'post' || k === 'story') ? { flat: true } : {});
    /* the closing step is described as a gesture, not a result */
    if (k === 'post') h = h.replace('يخرج طفلك مبتسماً', STEPS[3][1]);
    e.innerHTML = fitSvg(h);
  });

  /* ---------- row 2: detail drawings ---------- */
  (function () {
    /* identity 1: where the new touch lives — the indigo jeem dot and the two shared stems (alef→L, lam→J) */
    var o = '#F2A33C';
    var ring = function (x, y, rx, ry) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="' + o + '" stroke-width="1.1" stroke-dasharray="2.2 1.8" stroke-linecap="round"/>'; };
    $('#s1d').insertAdjacentHTML('afterbegin', '<svg class="fit" viewBox="-4 -1 160 88" role="img" aria-label="نقطة الجيم النيلية، والألف يصير L واللام يصير J" style="' + vars('color') + '">' +
      '<defs><clipPath id="s1dClip"><rect x="-4" y="-1" width="154" height="88"/></clipPath></defs>' +
      '<g clip-path="url(#s1dClip)"><use href="#lkH" width="239.64" height="82.4"/></g>' +
      ring(112.2, 47.4, 7.2, 7.2) + ring(47.8, 49.3, 7.4, 17.5) + ring(131.6, 52.4, 7.4, 13.5) + '</svg>');
    /* identity 2: one round pen — the drawn outline with its centre-line skeleton */
    var L = AJ2.L.ar, v = L.vb, sk = '';
    (AJ2.STROKES.ar || []).forEach(function (s) {
      if (s.dot) return;
      sk += '<path d="' + s.d + '" fill="none" stroke="#FCF6EF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 13" opacity=".95"/>';
    });
    var d = AJ2.DOT('ar');
    sk += '<circle cx="' + d.cx + '" cy="' + d.cy + '" r="' + (d.r * 1.9) + '" fill="none" stroke="#F4574F" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round"/>';
    /* pad the view so the dashed ring round the jeem dot is never cut */
    var pad = Math.max(0, Math.ceil(d.cy + d.r * 1.9 + 10 - (v[1] + v[3])));
    var vp = [v[0] - pad, v[1] - pad, v[2] + 2 * pad, v[3] + 2 * pad];
    $('#s2d').insertAdjacentHTML('afterbegin', '<svg class="fit" viewBox="' + vp.join(' ') + '" role="img" aria-label="أجيال: الحروف وخط القلم الذي رسمها">' + AJ2.paint(L.b, 'color') + sk + '</svg>');
  })();

  /* ---------- row 3: palettes ---------- */
  var PAL = {
    1: [
      ['#FBF6EA', 'كريمي', 'الأرضية', 44],
      ['#1C5FAD', 'أزرق أجيال', 'الرمز ونقطة الجيم وكلمة AJYAL', 26],
      ['#13235B', 'كحلي', 'الاسم العربي والنصوص', 16],
      ['#2F8A47', 'أخضر', 'الطفل والنمو', 9],
      ['#F2A33C', 'برتقالي', 'لمسة دافئة واحدة', 5]
    ],
    2: [
      ['#FCF6EF', 'كريمي', 'الأرضية', 44],
      ['#44183D', 'بنفسجي غامق', 'الحروف العربية والنصوص', 26],
      ['#2FB0A2', 'تركواز', 'الأشكال والحروف YAL', 13],
      ['#F4574F', 'مرجاني', 'نقطة أجيال والحرف A', 10],
      ['#FDB022', 'أصفر دافي', 'الهمزة والحرف J', 7]
    ]
  };
  Object.keys(PAL).forEach(function (k) {
    var p = PAL[k];
    $('[data-pal="' + k + '"]').innerHTML = p.map(function (c) { return '<i style="flex:' + c[3] + ' 1 0;background:' + c[0] + '" title="' + c[1] + ' ' + c[3] + '%"></i>'; }).join('');
    $('[data-sw="' + k + '"]').innerHTML = p.map(function (c) {
      return '<div><i style="background:' + c[0] + '"></i><span><b>' + c[1] + '</b><em>' + c[0] + '</em><small>' + c[2] + '</small><small class="pc">' + c[3] + '٪</small></span></div>';
    }).join('');
  });

  /* ---------- view modes ---------- */
  var body = document.body, fb = $('#flipbtn'), lbl = $('#fbl'), fbi = $('#fbi');
  function setShow(w) {
    body.dataset.show = w;
    lbl.textContent = 'تعرض الآن: ' + (w === '1' ? 'الهوية الأولى' : 'الهوية الثانية') + ' — اضغط للتبديل';
    fbi.style.background = w === '1' ? '#1C5FAD' : '#F4574F';
  }
  $$('.mode button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.mode button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      body.classList.toggle('flip', b.dataset.m === 'flip');
    });
  });
  fb.addEventListener('click', function () { setShow(body.dataset.show === '1' ? '2' : '1'); });
  setShow('1');
  addEventListener('keydown', function (e) {
    var tn = e.target && e.target.tagName;
    if (body.classList.contains('flip') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && tn !== 'INPUT' && tn !== 'TEXTAREA') fb.click();
  });

  /* ---------- criteria nav ---------- */
  var links = $$('.crit a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + e.target.id;
          a.classList.toggle('on', on);
          if (on && a.parentNode.scrollWidth > a.parentNode.clientWidth) {
            var n = a.parentNode, r = a.getBoundingClientRect(), nr = n.getBoundingClientRect();
            if (r.left < nr.left + 10 || r.right > nr.right - 10) n.scrollBy({ left: (r.left + r.width / 2) - (nr.left + nr.width / 2), behavior: RM ? 'auto' : 'smooth' });
          }
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(function (a) { var t = $(a.getAttribute('href')); if (t) io.observe(t); });

    /* gentle reveal */
    if (!RM) {
      var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
      $$('.rv').forEach(function (e) { ro.observe(e); });
    } else $$('.rv').forEach(function (e) { e.classList.add('in'); });
  } else $$('.rv').forEach(function (e) { e.classList.add('in'); });

  /* ================= 07 — MORPH: from the first identity to the second ================= */
  (function morph() {
    var stage = $('#mStage'), cap = $('#mLbl'), range = $('#mRange'), playB = $('#mPlay'), swapB = $('#mSwap');
    var VW = 2400, VH = 900, BX = 340, BY = 220, BW = 1720, BH = 520;
    var clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
    var seg = function (t, a, b) { return clamp((t - a) / (b - a), 0, 1); };
    var eio = function (u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
    var eIn = function (u) { return u * u * u; };
    var sm = function (u) { return u * u * (3 - 2 * u); };
    var lerp = function (a, b, u) { return a + (b - a) * u; };
    var f2 = function (n) { return Math.round(n * 100) / 100; };

    /* logo 1: the B1 horizontal lockup, inlined so each part can move on its own */
    var D1 = B1.DIMS.lkH, k1 = Math.min(BW / D1[0], BH / D1[1]);
    var o1x = BX + (BW - D1[0] * k1) / 2, o1y = BY + (BH - D1[1] * k1) / 2;
    /* logo 2: the AJ2 horizontal lockup */
    var V2 = AJ2.L.H.vb, k2 = Math.min(BW / V2[2], BH / V2[3]);
    var o2x = BX + (BW - V2[2] * k2) / 2, o2y = BY + (BH - V2[3] * k2) / 2;

    var sym = document.getElementById('lkH');
    var tmp = document.createElementNS(NS, 'g');
    tmp.innerHTML = sym ? sym.innerHTML : '';
    var word = tmp.children[0], tooth = tmp.children[1];
    var wordT = word ? word.getAttribute('transform') || '' : '';
    var dotP = null, partsHTML = [];
    if (word) {
      Array.prototype.slice.call(word.children).forEach(function (c) {
        var dp = Array.prototype.slice.call(c.querySelectorAll('path')).filter(function (p) { return /--wd\b/.test(p.getAttribute('fill') || ''); })[0];
        if (dp) { dotP = { el: dp, parentT: c.getAttribute('transform') || '' }; dp.parentNode.removeChild(dp); }
        partsHTML.push('<g transform="' + wordT + '">' + c.outerHTML + '</g>');
      });
    }
    if (tooth) partsHTML.unshift(tooth.outerHTML);
    /* the jeem dot centre in lockup units: circle path "M x y a r r ..." inside translate(tx ty) scale(s), inside the word's translate */
    var d1 = { x: 112.19, y: 47.37, r: 3.3 };
    if (dotP) {
      var m = /M\s*([-\d.]+)[ ,]+([-\d.]+)\s*a\s*([-\d.]+)/i.exec(dotP.el.getAttribute('d') || '');
      var t1 = /translate\(\s*([-\d.]+)[ ,]+([-\d.]+)\s*\)\s*scale\(\s*([-\d.]+)/.exec(dotP.parentT);
      var t0 = /translate\(\s*([-\d.]+)[ ,]*([-\d.]*)\s*\)/.exec(wordT);
      if (m && t1) {
        var r = +m[3], s = +t1[3];
        d1 = { x: (t0 ? +t0[1] : 0) + +t1[1] + (+m[1] + r) * s, y: (t0 && t0[2] ? +t0[2] : 0) + +t1[2] + +m[2] * s, r: r * s };
      }
    }
    var P1 = { x: o1x + d1.x * k1, y: o1y + d1.y * k1, r: d1.r * k1 };
    var dd2 = AJ2.DOT('H');
    var P2 = { x: o2x + dd2.cx * k2, y: o2y + dd2.cy * k2, r: dd2.r * k2 };

    /* logo 2 body without its coral dot (the travelling dot becomes it) */
    var body2 = AJ2.paint(AJ2.L.H.b, 'color').replace(/<path[^>]*class="aj-dot"[^>]*\/>/, '');
    var strokes = (AJ2.STROKES.H || []), mk = '';
    var mid = 'cmpMorphMask';
    strokes.forEach(function (s, i) {
      if (s.dot) {
        if (s.token === 'dot') return;
        mk += '<circle data-i="' + i + '" cx="' + s.dot[0] + '" cy="' + s.dot[1] + '" r="0"/>';
      } else {
        mk += '<path data-i="' + i + '" d="' + s.d + '" fill="none" stroke="#fff" stroke-width="' + f2(s.w * 1.55) + '" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1" opacity="0"/>';
      }
    });
    var vars1 = vars('color');
    var html = '<svg viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="حركة الانتقال من شعار الهوية الأولى إلى شعار الهوية الثانية" style="direction:ltr">' +
      '<defs><mask id="' + mid + '" maskUnits="userSpaceOnUse" x="' + (V2[0] - 120) + '" y="' + (V2[1] - 120) + '" width="' + (V2[2] + 240) + '" height="' + (V2[3] + 240) + '">' + mk.replace(/<circle /g, '<circle fill="#fff" ') + '</mask></defs>' +
      '<g class="sa"><g transform="translate(' + f2(o1x) + ' ' + f2(o1y) + ') scale(' + f2(k1 * 1000) / 1000 + ')" style="' + vars1 + '">' +
      partsHTML.map(function (h, i) { return '<g class="p1" data-k="' + i + '">' + h + '</g>'; }).join('') + '</g></g>' +
      '<g class="sb"><g transform="translate(' + f2(o2x) + ' ' + f2(o2y) + ') scale(' + k2 + ')"><g id="cmpL2" mask="url(#' + mid + ')">' + body2 + '</g></g></g>' +
      '<g id="cmpGhost"></g><ellipse id="cmpDot" cx="' + f2(P1.x) + '" cy="' + f2(P1.y) + '" rx="' + f2(P1.r) + '" ry="' + f2(P1.r) + '" fill="#1C5FAD"/>' +
      '<g class="rmdots" style="display:none"><circle class="rm1" cx="' + f2(P1.x) + '" cy="' + f2(P1.y) + '" r="' + f2(P1.r) + '" fill="#1C5FAD"/><circle class="rm2" cx="' + f2(P2.x) + '" cy="' + f2(P2.y) + '" r="' + f2(P2.r) + '" fill="#F4574F"/></g>' +
      '</svg>';
    stage.insertAdjacentHTML('afterbegin', html);
    var svg = stage.querySelector('svg');
    var parts = $$('.p1', svg), dotEl = $('#cmpDot', svg), ghostG = $('#cmpGhost', svg), L2 = $('#cmpL2', svg);
    var mpaths = $$('mask [data-i]', svg);
    for (var g = 0; g < 5; g++) ghostG.insertAdjacentHTML('beforeend', '<circle r="0" fill="#1C5FAD" opacity="0"/>');
    var ghosts = $$('circle', ghostG);

    /* gather order: tooth, Latin word, the shared alef/lam stems, then the Arabic word last (the dot is part of it) */
    var order = {};
    parts.forEach(function (p, i) {
      var h = p.innerHTML;
      var kind = i === 0 ? 'tooth' : /aj-join|aj-br/.test(h) ? 'br' : /--we\b/.test(h) ? 'en' : 'ar';
      order[i] = { tooth: [0.06, 0.27], en: [0.09, 0.3], br: [0.12, 0.32], ar: [0.15, 0.36] }[kind];
    });

    /* writing schedule for logo 2: Arabic strokes, the two ي dots, then Latin — constant pen speed */
    var sched = [];
    (function () {
      var arS = [], laS = [], dts = [];
      mpaths.forEach(function (el) {
        var s = strokes[+el.dataset.i];
        if (s.dot) dts.push({ el: el, s: s });
        else {
          var len = 300;
          try { el.removeAttribute('pathLength'); len = el.getTotalLength(); el.setAttribute('pathLength', '1'); } catch (e) {}
          (s.token === 'ar' || s.token === 'hz' ? arS : laS).push({ el: el, s: s, len: len });
        }
      });
      function lay(list, a, b, overlap) {
        var tot = list.reduce(function (n, x) { return n + x.len; }, 0) || 1, at = a, span = b - a;
        list.forEach(function (x) {
          var d = span * x.len / tot;
          x.a = at; x.b = Math.min(b, at + d * (1 + overlap)); at += d; sched.push(x);
        });
      }
      lay(arS, 0.63, 0.82, 0.12);
      /* both ي dots appear together, so the word never reads with a single dot */
      dts.forEach(function (x) { x.a = 0.8; x.b = 0.87; x.dot = true; sched.push(x); });
      lay(laS, 0.85, 0.985, 0.35);
    })();

    var C1 = [0x1C, 0x5F, 0xAD], C2 = [0xF4, 0x57, 0x4F];
    function mix(u) { return 'rgb(' + C1.map(function (c, i) { return Math.round(lerp(c, C2[i], u)); }).join(',') + ')'; }
    var CX = (P1.x + P2.x) / 2, CY = Math.min(P1.y, P2.y) - 380;
    function bez(u) { var a = 1 - u; return { x: a * a * P1.x + 2 * a * u * CX + u * u * P2.x, y: a * a * P1.y + 2 * a * u * CY + u * u * P2.y }; }
    var backOut = function (u) { var c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };

    var CAPS = [[0.06, 'الهوية الأولى — بعد التعديلات'], [0.37, 'الشعار يتجمّع في نقطة الجيم النيلية'], [0.63, 'النقطة تنتقل… وتصير مرجانية'], [0.985, 'ومن النقطة تُكتب «أجيال» بحروفها'], [1.01, 'الهوية الثانية — أجيال بحروفها']];
    var stepsEl = $$('.steps li');
    var lastCap = '';

    function render(t) {
      /* 1 — logo 1 gathers into its jeem dot */
      var absorbed = 0;
      parts.forEach(function (p, i) {
        var w = order[i], u = eIn(seg(t, w[0], w[1])), sc = Math.max(1 - u, 0.0001);
        absorbed += u / parts.length;
        p.setAttribute('transform', u ? 'translate(' + d1.x + ' ' + d1.y + ') scale(' + f2(sc * 1000) / 1000 + ') translate(' + -d1.x + ' ' + -d1.y + ')' : '');
        p.style.opacity = u ? String(f2(1 - seg(t, w[0] + (w[1] - w[0]) * 0.5, w[1]))) : '';
      });
      /* 2 — the dot travels on a soft arc, turning from indigo to coral */
      var tu = eio(seg(t, 0.37, 0.6)), pos = bez(tu);
      var rr = tu > 0 ? lerp(P1.r * 1.5, P2.r, tu) : P1.r * (1 + 0.5 * sm(absorbed));
      var col = mix(eio(seg(t, 0.4, 0.58)));
      /* 3 — landing: one soft squash */
      var lv = seg(t, 0.6, 0.68), sq = Math.sin(lv * Math.PI * 2) * (1 - lv) * 0.2;
      dotEl.setAttribute('cx', f2(pos.x));
      dotEl.setAttribute('cy', f2(pos.y + rr * sq));
      dotEl.setAttribute('rx', f2(rr * (1 + sq)));
      dotEl.setAttribute('ry', f2(rr * (1 - sq)));
      dotEl.setAttribute('fill', col);
      ghosts.forEach(function (c, i) {
        var lag = (i + 1) * 0.014, gu = eio(seg(t - lag, 0.37, 0.6)), on = tu > 0 && tu < 1 && gu > 0;
        if (!on) { c.setAttribute('opacity', 0); return; }
        var gp = bez(gu);
        c.setAttribute('cx', f2(gp.x)); c.setAttribute('cy', f2(gp.y));
        c.setAttribute('r', f2(lerp(P1.r * 1.5, P2.r, gu) * (1 - (i + 1) * 0.15)));
        c.setAttribute('fill', mix(eio(seg(t - lag, 0.4, 0.58))));
        c.setAttribute('opacity', f2(0.2 * (1 - i / 5) * Math.sin(tu * Math.PI)));
      });
      /* 4 — logo 2 writes itself around the settled dot */
      sched.forEach(function (x) {
        var u = seg(t, x.a, x.b);
        if (x.dot) x.el.setAttribute('r', f2(x.s.dot[2] * 1.35 * (u ? backOut(u) : 0)));
        else { x.el.setAttribute('stroke-dashoffset', f2(1 - sm(u))); x.el.setAttribute('opacity', u > 0 ? 1 : 0); }
      });
      if (t >= 0.999) L2.removeAttribute('mask'); else L2.setAttribute('mask', 'url(#' + mid + ')');

      var c = CAPS[CAPS.length - 1][1];
      for (var i = 0; i < CAPS.length; i++) if (t < CAPS[i][0]) { c = CAPS[i][1]; break; }
      if (c !== lastCap) { cap.textContent = c; lastCap = c; }
      var sIdx = t < 0.06 ? -1 : t < 0.37 ? 0 : t < 0.63 ? 1 : 2;
      stepsEl.forEach(function (li, i) { li.classList.toggle('on', i <= sIdx && t < 1.0001); });
      range.value = Math.round(t * 1000);
      range.style.setProperty('--p', (t * 100).toFixed(1) + '%');
    }

    /* playback */
    var DUR = 4800, raf = 0, t0 = 0, from = 0, cur = 0, playing = false;
    var lab = $('span', playB);
    var ICON_PLAY = '<path d="M3 1.8v10.4c0 .6.7 1 1.2.6l7.6-5.2c.4-.3.4-.9 0-1.2L4.2 1.2C3.7.8 3 1.2 3 1.8z"/>';
    var ICON_PAUSE = '<rect x="2.5" y="1.5" width="3.2" height="11" rx="1"/><rect x="8.3" y="1.5" width="3.2" height="11" rx="1"/>';
    var ICON_RE = '<path d="M7 1.5a5.5 5.5 0 1 0 5.4 6.6.9.9 0 0 0-1.8-.4A3.7 3.7 0 1 1 7 3.3c1 0 1.9.4 2.6 1.1L8.2 5.8h4.3V1.5L10.9 3.1A5.5 5.5 0 0 0 7 1.5z"/>';
    function ui() {
      var ico = $('svg', playB);
      if (playing) { ico.innerHTML = ICON_PAUSE; lab.textContent = 'إيقاف مؤقت'; }
      else if (cur >= 1) { ico.innerHTML = ICON_RE; lab.textContent = 'إعادة'; }
      else { ico.innerHTML = ICON_PLAY; lab.textContent = cur > 0 ? 'متابعة' : 'تشغيل'; }
    }
    function tick(now) {
      if (!t0) t0 = now;
      cur = Math.min(1, from + (now - t0) / DUR);
      render(cur);
      if (cur < 1 && playing) raf = requestAnimationFrame(tick);
      else { playing = false; ui(); }
    }
    function play() {
      if (cur >= 1) cur = 0;
      from = cur; t0 = 0; playing = true; ui();
      cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function pause() { playing = false; cancelAnimationFrame(raf); ui(); }
    playB.addEventListener('click', function () { if (playing) pause(); else play(); });
    range.addEventListener('input', function () { pause(); cur = range.value / 1000; render(cur); ui(); });

    /* reduced motion: a calm crossfade between the two logos, on request */
    var sa = $('.sa', svg), sb = $('.sb', svg), rmd = $('.rmdots', svg), rmShow = 1;
    function setRM(on) {
      $('#morph').classList.toggle('rm', on);
      if (on) {
        pause();
        sched.forEach(function (x) { if (x.dot) x.el.setAttribute('r', f2(x.s.dot[2] * 1.35)); else { x.el.setAttribute('stroke-dashoffset', 0); x.el.setAttribute('opacity', 1); } });
        L2.removeAttribute('mask');
        parts.forEach(function (p) { p.setAttribute('transform', ''); p.style.opacity = ''; });
        dotEl.style.display = 'none'; ghosts.forEach(function (c) { c.setAttribute('opacity', 0); });
        rmd.style.display = '';
        showRM(rmShow);
      } else {
        rmd.style.display = 'none'; dotEl.style.display = '';
        sa.style.opacity = ''; sb.style.opacity = ''; $('.rm1', svg).style.opacity = ''; $('.rm2', svg).style.opacity = '';
        render(cur); ui();
      }
    }
    function showRM(w) {
      rmShow = w;
      /* one logo leaves before the other arrives: the two never overlap */
      var on1 = w === 1, outT = 'opacity .3s ease', inT = 'opacity .35s ease .3s';
      sa.style.transition = $('.rm1', svg).style.transition = on1 ? inT : outT;
      sb.style.transition = $('.rm2', svg).style.transition = on1 ? outT : inT;
      sa.style.opacity = on1 ? 1 : 0; $('.rm1', svg).style.opacity = on1 ? 1 : 0;
      sb.style.opacity = on1 ? 0 : 1; $('.rm2', svg).style.opacity = on1 ? 0 : 1;
      cap.textContent = w === 1 ? CAPS[0][1] : CAPS[CAPS.length - 1][1];
      $('span', swapB).textContent = w === 1 ? 'اعرض الهوية الثانية' : 'اعرض الهوية الأولى';
      stepsEl.forEach(function (li) { li.classList.remove('on'); });
    }
    swapB.addEventListener('click', function () { showRM(rmShow === 1 ? 2 : 1); });

    render(0); ui();
    if (RM) setRM(true);
    if (mq.addEventListener) mq.addEventListener('change', function (e) { RM = e.matches; setRM(RM); });

    /* plays once by itself when it first comes into view */
    if ('IntersectionObserver' in window) {
      var seen = false;
      var vo = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && !seen) { seen = true; vo.disconnect(); if (!RM && cur === 0) setTimeout(play, 350); }
        });
      }, { threshold: 0.55 });
      vo.observe(stage);
    }
    window.__cmpMorph = { render: render };
  })();

  /* ================= closing: neutral pick, nothing preselected ================= */
  var K = 'ajyal-compare-r3', state = {};
  try { state = JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) { state = {}; }
  var picks = $$('[data-pick]'), note = $('#note'), saved = $('#saved'), sTo = 0;
  function save(msg) {
    try { localStorage.setItem(K, JSON.stringify(state)); } catch (e) { return; }
    if (msg) { saved.textContent = msg; clearTimeout(sTo); sTo = setTimeout(function () { saved.textContent = ''; }, 2600); }
  }
  function sync() { picks.forEach(function (x) { x.setAttribute('aria-pressed', String(state.pick === x.dataset.pick)); }); }
  picks.forEach(function (b) {
    b.addEventListener('click', function () {
      state.pick = state.pick === b.dataset.pick ? null : b.dataset.pick;
      sync(); save(state.pick ? 'سُجّل اختيارك على هذا الجهاز.' : 'أُلغي الاختيار.');
    });
  });
  sync();
  note.value = state.note || '';
  note.addEventListener('input', function () { state.note = note.value; save('حُفظت الملاحظة على هذا الجهاز.'); });
})();
