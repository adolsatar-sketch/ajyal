/* نقطة أجيال (Nuqta) - procedural rubber-hose rig.
   Self-contained, no dependencies, works from file:// and http.
   window.Nuqta = { C, MODEL, VB, POSES, EXPR, GESTURES, svg(), create(), parts() }
   Units: 1u = 1% of the standing height (ground line y = 0, curl top y = -100).
   Sides: "l" / "r" = the viewer's left / right in the front view. */
(function (root) {
  'use strict';

  /* ------------------------------------------------------------------ palette */
  var C = {
    paper: '#FEF3E2', coral: '#F4574F', sun: '#FDB022', teal: '#2FB0A2', ink: '#3F1236',
    blush: '#F7A1A0', glove: '#FFFDF8', plum: '#44183D', cream: '#FEF3E2',
    sheen: '#FF8C80', tealD: '#23978A', mouth: '#5A1A47', tongue: '#F7A1A0'
  };

  /* ------------------------------------------------------------------ model sheet (u) */
  var MODEL = {
    H: 100,                       // standing height: ground -> top of the curl
    line: 2.8,                    // silhouette ink line (locked: same in every export)
    detail: 1.9,                  // inner lines: eyes, mouth, scarf, gloves
    body: { bottom: 18.5, widest: 45, halfW: 30.5 },
    curl: { top: 100.4, ballR: 4.2, ballX: 15.4, ballH: 91.4, pivotH: 86 },
    eye: { w: 11.6, h: 16.2, y: 64.5, gap: 12.9, tilt: 4 },
    pupil: { w: 5.4, h: 8.0 },
    brow: { w: 6.6, above: 3.4 },
    mouth: { w: 15, y: 52.5 },
    cheek: { w: 8, h: 4.4, dx: 17.4, y: 54.5 },
    scarf: { side: 45.5, sag: 6.2, front: 7.2, sideW: 4.2, proud: 1.1, tilt: -0.05, knotLon: -80 },
    belly: { top: 27, tipH: 37.5, shift: 0.7 },
    arm: { len: 26.5, tube: 4.2, shoulder: 34, inset: 2.4 },
    leg: { len: 15.5, tube: 4.8, hipX: 9.5, hipH: 23 },
    glove: { scale: 0.92, len: 14.4, palm: 11.2, cuff: 12.1 },
    shoe: { len: 20.4, h: 8.8 }
  };
  var VB = [-67, -128, 134, 134];   // fixed viewBox for every pose and view: ground line at y = 0

  /* gloves: authored silhouettes (wrist at 0,0, hand along +x, thumb toward -y), units u/0.92 */
  var GL = {"open":{"d":"M9.42 -4.79Q9.8 -4.64 10.14 -4.45Q10.49 -4.26 10.81 -4.03Q11.13 -3.8 11.42 -3.53Q11.7 -3.26 11.94 -2.95L16.93 -4.19Q17.15 -4.25 17.38 -4.26Q17.61 -4.27 17.83 -4.23Q18.06 -4.2 18.27 -4.12Q18.48 -4.05 18.68 -3.93Q18.87 -3.81 19.04 -3.66Q19.2 -3.51 19.34 -3.33Q19.47 -3.14 19.57 -2.94Q19.67 -2.74 19.72 -2.52Q19.75 -2.39 19.77 -2.26Q19.79 -2.14 19.79 -2.01Q19.79 -1.88 19.78 -1.75Q19.77 -1.62 19.74 -1.5Q20.05 -1.36 20.3 -1.14Q20.55 -0.93 20.73 -0.65Q20.91 -0.37 21.01 -0.05Q21.1 0.27 21.1 0.6Q21.1 0.96 20.99 1.3Q20.88 1.64 20.68 1.93Q20.47 2.22 20.19 2.44Q19.9 2.65 19.56 2.77Q19.58 2.88 19.59 3Q19.59 3.11 19.59 3.23Q19.58 3.34 19.57 3.45Q19.55 3.57 19.52 3.68Q19.41 4.12 19.14 4.49Q18.87 4.86 18.47 5.09Q18.08 5.33 17.63 5.39Q17.18 5.46 16.73 5.35L11.94 4.15Q11.52 4.68 10.99 5.1Q10.46 5.52 9.84 5.81Q9.22 6.1 8.55 6.25Q7.89 6.4 7.2 6.4Q6.01 6.4 4.9 5.96Q3.8 5.52 2.96 4.7Q2.11 3.89 1.66 2.82Q1.2 1.75 1.2 0.6Q1.2 -0.15 1.4 -0.87Q1.59 -1.59 1.97 -2.25Q2.35 -2.9 2.89 -3.43Q3.43 -3.97 4.09 -4.36L6.65 -8.46Q6.76 -8.64 6.9 -8.79Q7.05 -8.95 7.22 -9.07Q7.39 -9.19 7.59 -9.28Q7.78 -9.37 7.99 -9.41Q8.19 -9.46 8.4 -9.47Q8.61 -9.48 8.82 -9.44Q9.03 -9.41 9.23 -9.33Q9.43 -9.26 9.61 -9.14Q9.97 -8.92 10.22 -8.57Q10.47 -8.22 10.56 -7.8Q10.66 -7.39 10.59 -6.97Q10.52 -6.54 10.29 -6.18L9.42 -4.79Z","det":["M13.55 -0.18 L17.52 -0.67","M13.55 1.38 L17.32 1.84"],"tip":[21.2,0.6]},"wave":{"d":"M7.76 -5.38Q8.25 -5.33 8.72 -5.21Q9.2 -5.09 9.65 -4.89Q10.1 -4.7 10.52 -4.44Q10.93 -4.17 11.29 -3.85L16.56 -6.3Q16.97 -6.5 17.43 -6.52Q17.89 -6.54 18.32 -6.38Q18.75 -6.23 19.08 -5.92Q19.42 -5.61 19.61 -5.19Q19.71 -4.99 19.76 -4.77Q19.82 -4.55 19.83 -4.32Q19.84 -4.09 19.8 -3.87Q19.77 -3.65 19.69 -3.43Q19.61 -3.22 19.5 -3.03Q19.38 -2.83 19.23 -2.67Q19.07 -2.5 18.89 -2.37Q18.71 -2.23 18.5 -2.14L17.57 -1.7L19.6 -1.7Q20.06 -1.7 20.48 -1.52Q20.9 -1.35 21.23 -1.03Q21.55 -0.7 21.72 -0.28Q21.9 0.14 21.9 0.6Q21.9 1.06 21.72 1.48Q21.55 1.9 21.23 2.23Q20.9 2.55 20.48 2.72Q20.06 2.9 19.6 2.9L17.58 2.9L18.32 3.25Q18.74 3.44 19.05 3.78Q19.35 4.11 19.51 4.54Q19.67 4.97 19.65 5.43Q19.63 5.89 19.43 6.3Q19.24 6.72 18.9 7.03Q18.57 7.33 18.14 7.49Q17.71 7.65 17.25 7.63Q16.79 7.61 16.38 7.41L11.3 5.05Q10.88 5.42 10.4 5.71Q9.92 6 9.39 6.2Q8.87 6.4 8.32 6.5Q7.76 6.6 7.2 6.6Q5.99 6.6 4.87 6.14Q3.74 5.69 2.89 4.84Q2.03 4 1.56 2.9Q1.1 1.79 1.1 0.6Q1.1 -0.01 1.23 -0.61Q1.35 -1.21 1.6 -1.77Q1.84 -2.33 2.2 -2.83Q2.55 -3.33 3 -3.76L4.11 -10.07Q4.19 -10.5 4.42 -10.87Q4.66 -11.24 5.02 -11.49Q5.38 -11.74 5.8 -11.84Q6.23 -11.93 6.66 -11.86Q6.87 -11.82 7.08 -11.74Q7.28 -11.66 7.46 -11.55Q7.64 -11.43 7.8 -11.28Q7.96 -11.13 8.08 -10.95Q8.21 -10.78 8.29 -10.58Q8.38 -10.38 8.43 -10.17Q8.47 -9.96 8.48 -9.74Q8.48 -9.52 8.45 -9.31L7.76 -5.38Z","det":[],"tip":[19.8,0.6]},"fist":{"d":"M11.66 -5.91C8.75 -7.27 4.01 -6.89 1.6 -5.6L1.6 5.6C3.99 6.88 8.68 7.13 11.59 5.87Q11.75 5.97 11.92 6.05Q12.08 6.13 12.26 6.19Q12.44 6.24 12.63 6.27Q12.81 6.3 13 6.3Q13.5 6.3 13.96 6.11Q14.42 5.92 14.77 5.57Q15.12 5.22 15.31 4.76Q15.5 4.3 15.5 3.8Q15.5 3.53 15.44 3.26Q15.38 3 15.27 2.75Q15.16 2.51 14.99 2.29Q14.83 2.08 14.62 1.9Q14.83 1.72 14.99 1.51Q15.16 1.29 15.27 1.05Q15.38 0.8 15.44 0.54Q15.5 0.27 15.5 0Q15.5 -0.27 15.44 -0.54Q15.38 -0.8 15.27 -1.05Q15.16 -1.29 14.99 -1.51Q14.83 -1.72 14.62 -1.9Q14.83 -2.08 14.99 -2.29Q15.16 -2.51 15.27 -2.75Q15.38 -3 15.44 -3.26Q15.5 -3.53 15.5 -3.8Q15.5 -4.3 15.31 -4.76Q15.12 -5.22 14.77 -5.57Q14.42 -5.92 13.96 -6.11Q13.5 -6.3 13 -6.3Q12.82 -6.3 12.65 -6.28Q12.47 -6.25 12.3 -6.2Q12.13 -6.15 11.97 -6.08Q11.81 -6.01 11.66 -5.91Z","det":["M15.2 -1.9 L12.6 -1.9","M15.2 1.9 L12.6 1.9","M5.4 -3.2 Q9.6 -3.6 11.4 -1.2"],"tip":[15.4,0]},"hold":{"d":"M13.4 -4.6C11.2 -7.4 4.6 -7.2 1.6 -5.6L1.6 5.6C2.44 6.05 3.57 6.37 4.8 6.55Q4.95 6.66 5.12 6.74Q5.28 6.83 5.46 6.88Q5.64 6.94 5.83 6.97Q6.01 7 6.2 7Q6.35 7 6.51 6.98Q6.66 6.96 6.81 6.92Q6.96 6.88 7.1 6.83Q7.24 6.77 7.38 6.69C7.7 6.68 8.01 6.67 8.33 6.64Q8.47 6.73 8.63 6.79Q8.78 6.86 8.94 6.91Q9.1 6.95 9.27 6.98Q9.43 7 9.6 7Q9.84 7 10.07 6.95Q10.3 6.91 10.52 6.82Q10.74 6.73 10.94 6.59Q11.13 6.46 11.3 6.29Q11.47 6.46 11.66 6.59Q11.86 6.73 12.08 6.82Q12.3 6.91 12.53 6.95Q12.76 7 13 7Q13.48 7 13.92 6.82Q14.36 6.63 14.7 6.3Q15.03 5.96 15.22 5.52Q15.4 5.08 15.4 4.6Q15.4 4.28 15.32 3.98Q15.24 3.68 15.08 3.4Q14.92 3.13 14.7 2.91Q14.48 2.68 14.2 2.52C14.71 0.13 14.44 -3.12 13.4 -4.6Z","det":["M7.9 6.6 L7.9 4.2","M11.3 6.6 L11.3 4.2","M4.4 -3.4 Q8.8 -4.6 12.6 -2.0"],"tip":[11.0,0]},"point":{"d":"M9.72 -5.76C7.37 -6.72 3.77 -6.44 1.6 -5.2L1.6 5.2C3.85 6.48 7.38 6.87 9.72 5.83Q9.87 5.97 10.05 6.07Q10.22 6.18 10.41 6.25Q10.6 6.33 10.8 6.36Q11 6.4 11.2 6.4Q11.64 6.4 12.04 6.23Q12.45 6.07 12.76 5.76Q13.07 5.45 13.23 5.04Q13.4 4.64 13.4 4.2Q13.4 4.02 13.37 3.85Q13.34 3.67 13.29 3.51Q13.23 3.34 13.15 3.18Q13.07 3.03 12.96 2.88Q13.22 2.73 13.43 2.52Q13.65 2.3 13.8 2.04Q13.95 1.78 14.02 1.49Q14.1 1.2 14.1 0.9Q14.1 0.5 13.96 0.12Q13.83 -0.26 13.57 -0.57Q13.32 -0.88 12.97 -1.08Q12.62 -1.28 12.23 -1.36C12.23 -1.41 12.22 -1.46 12.22 -1.51L20.44 -1.65Q20.65 -1.65 20.86 -1.7Q21.06 -1.74 21.26 -1.83Q21.45 -1.91 21.63 -2.03Q21.8 -2.15 21.95 -2.31Q22.09 -2.46 22.21 -2.64Q22.32 -2.82 22.4 -3.01Q22.48 -3.21 22.52 -3.42Q22.55 -3.63 22.55 -3.84Q22.54 -4.27 22.37 -4.66Q22.2 -5.05 21.89 -5.35Q21.59 -5.64 21.19 -5.8Q20.79 -5.96 20.36 -5.95L9.72 -5.76Z","det":["M4.6 -1.0 Q8.6 -1.6 10.6 -0.6","M13.4 2.6 L10.8 2.6"],"tip":[22.6,-3.8]},"thumbs":{"d":"M10.75 -6.26C11.85 -5.92 12.79 -5.37 13.4 -4.6C13.5 -4.45 13.6 -4.29 13.69 -4.11Q14.1 -3.99 14.45 -3.76Q14.81 -3.52 15.07 -3.18Q15.33 -2.84 15.46 -2.43Q15.6 -2.03 15.6 -1.6Q15.6 -1.33 15.55 -1.07Q15.49 -0.81 15.38 -0.56Q15.28 -0.32 15.12 -0.1Q14.97 0.12 14.77 0.3Q14.97 0.48 15.12 0.7Q15.28 0.92 15.38 1.16Q15.49 1.41 15.55 1.67Q15.6 1.93 15.6 2.2Q15.6 2.69 15.42 3.14Q15.25 3.6 14.92 3.96Q14.59 4.32 14.15 4.53Q13.71 4.75 13.23 4.79C10.87 7.2 4.53 7.16 1.6 5.6L1.6 -5.6C2.74 -6.21 4.41 -6.62 6.16 -6.73L6.3 -12.66Q6.31 -13.11 6.5 -13.53Q6.68 -13.95 7.01 -14.27Q7.35 -14.58 7.77 -14.75Q8.2 -14.91 8.66 -14.9Q9.11 -14.89 9.53 -14.7Q9.95 -14.52 10.27 -14.19Q10.58 -13.85 10.75 -13.43Q10.91 -13 10.9 -12.54L10.75 -6.26Z","det":["M15.3 0.3 L12.6 0.3","M4.8 -2.4 Q8.2 -1.6 10.4 -3.2"],"tip":[15.4,0]}};
  var GESTURES = ['open', 'wave', 'fist', 'point', 'thumbs', 'hold'];

  /* ------------------------------------------------------------------ tiny helpers */
  function f(v) { var s = (Math.round(v * 100) / 100).toFixed(2); s = s.replace(/\.?0+$/, ''); return s === '-0' || s === '' ? '0' : s; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rad(d) { return d * Math.PI / 180; }
  function deg(r) { return r * 180 / Math.PI; }
  function P(p) { return f(p[0]) + ' ' + f(p[1]); }
  function E(t, a, k) { return { t: t, a: a || {}, k: k || [] }; }
  function txt(s) { return { text: s }; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function ser(n) {
    if (n.text !== undefined) return esc(n.text);
    var s = '<' + n.t;
    for (var k in n.a) if (n.a[k] !== undefined && n.a[k] !== null) s += ' ' + k + '="' + esc(n.a[k]) + '"';
    if (!n.k.length) return s + '/>';
    return s + '>' + n.k.map(ser).join('') + '</' + n.t + '>';
  }
  function ink(d, w, cls, extra) {
    var a = { d: d, fill: 'none', stroke: C.ink, 'stroke-width': f(w), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    if (cls) a['class'] = cls;
    if (extra) for (var k in extra) a[k] = extra[k];
    return E('path', a);
  }

  /* 2D affine matrices [a b c d e f] */
  function mMul(m, n) {
    return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
      m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  }
  function mT(x, y) { return [1, 0, 0, 1, x, y]; }
  function mR(dg, cx, cy) { var c = Math.cos(rad(dg)), s = Math.sin(rad(dg)); return mMul(mT(cx, cy), mMul([c, s, -s, c, 0, 0], mT(-cx, -cy))); }
  function mS(sx, sy, cx, cy) { return mMul(mT(cx, cy), mMul([sx, 0, 0, sy, 0, 0], mT(-cx, -cy))); }
  function mApply(m, p) { return [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]]; }
  function mStr(m) { return 'matrix(' + m.map(function (v) { return f(Math.abs(v) < 1e-4 ? 0 : v); }).join(' ') + ')'; }

  /* ------------------------------------------------------------------ body silhouette
     authored in (x, h) with h up; the drop's soft tip leans right and rolls into a hamza-like
     hook with a round ball terminal. The curl is its own group (it can sway) - for static
     artwork the two are drawn as one seamless outline. */
  var K = MODEL.curl;
  var SEG_R = [ // right root -> down the right side -> bottom -> up the left side -> left root
    [[6.8, 89], [8.4, 83], [30.5, 66], [30.5, 45]],
    [[30.5, 45], [30.5, 28.5], [17.5, 18.5], [0, 18.5]],
    [[0, 18.5], [-17.5, 18.5], [-30.5, 28.5], [-30.5, 45]],
    [[-30.5, 45], [-30.5, 63], [-17, 77], [-8, 88]]
  ];
  function hp(p) { return [p[0], -p[1]]; }
  function curlD() { // left root -> over the top -> ball -> hook -> right root
    var bx = K.ballX, by = K.ballH, br = K.ballR;
    return 'M' + P(hp([-8, 88])) +
      'C' + P(hp([-4.4, 92.4])) + ' ' + P(hp([-1.4, 98.8])) + ' ' + P(hp([4.6, 100.4])) +
      'C' + P(hp([10.6, 101.8])) + ' ' + P(hp([bx + br + 0.2, by + 7.2])) + ' ' + P(hp([bx + br, by])) +
      'A' + f(br) + ' ' + f(br) + ' 0 0 1 ' + P(hp([bx - br, by])) +
      'C' + P(hp([bx - br, by + 2.4])) + ' ' + P(hp([bx - br - 1.2, by + 4.4])) + ' ' + P(hp([bx - br - 2.8, by + 4.3])) +
      'C' + P(hp([bx - br - 4.6, by + 4.2])) + ' ' + P(hp([6.3, 92.2])) + ' ' + P(hp([6.8, 89]));
  }
  function bodyOutlineD() { // open path, right root around the bottom to the left root
    var d = 'M' + P(hp(SEG_R[0][0]));
    SEG_R.forEach(function (s) { d += 'C' + P(hp(s[1])) + ' ' + P(hp(s[2])) + ' ' + P(hp(s[3])); });
    return d;
  }
  var BODY_OPEN = bodyOutlineD();
  var BODY_FILL = BODY_OPEN + 'C' + P(hp([-3.5, 92])) + ' ' + P(hp([3, 93])) + ' ' + P(hp([6.8, 89])) + 'Z';
  var CURL_OPEN = curlD();
  var CURL_FILL = CURL_OPEN + 'L' + P(hp([2, 80])) + 'L' + P(hp([-6, 80])) + 'Z';
  var SILHOUETTE = CURL_OPEN + BODY_OPEN.replace(/^M[^C]+/, '') + 'Z';   // one closed outline (static export)

  // sampled body polyline for half-widths
  var POLY = (function () {
    var pts = [];
    SEG_R.forEach(function (s) {
      for (var i = 0; i <= 40; i++) {
        var t = i / 40, u = 1 - t;
        pts.push([u * u * u * s[0][0] + 3 * u * u * t * s[1][0] + 3 * u * t * t * s[2][0] + t * t * t * s[3][0],
          u * u * u * s[0][1] + 3 * u * u * t * s[1][1] + 3 * u * t * t * s[2][1] + t * t * t * s[3][1]]);
      }
    });
    return pts;
  })();
  var HW = {};
  function halfW(h, side) {
    var key = Math.round(h * 4) + ':' + side;
    if (HW[key] !== undefined) return HW[key];
    var best = 0;
    for (var i = 1; i < POLY.length; i++) {
      var a = POLY[i - 1], b = POLY[i];
      if ((a[1] - h) * (b[1] - h) <= 0 && a[1] !== b[1]) {
        var x = a[0] + (b[0] - a[0]) * (h - a[1]) / (b[1] - a[1]);
        if (x * side > best) best = x * side;
      }
    }
    return (HW[key] = best);
  }
  function radiusAt(h) { return (halfW(h, 1) + halfW(h, -1)) / 2; }

  /* sphere-ish turn: a front-view surface point (x0 at height h) when the drop turns by yaw deg */
  function proj(x0, h, yaw) {
    var R = radiusAt(h) || 1;
    var lon = Math.asin(clamp(x0 / R, -0.999, 0.999));
    var nl = lon + rad(yaw || 0);
    var c = Math.cos(nl);
    return { x: R * Math.sin(nl), k: Math.max(0, c / Math.max(0.25, Math.cos(lon))), vis: c, phi: deg(nl) };
  }

  /* ------------------------------------------------------------------ rubber hose: constant length */
  function qlen(a, c, b) {
    var L = 0, px = a[0], py = a[1];
    for (var i = 1; i <= 14; i++) {
      var t = i / 14, u = 1 - t;
      var x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], y = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1];
      L += Math.hypot(x - px, y - py); px = x; py = y;
    }
    return L;
  }
  /* a -> b with arc length == len. Out of reach: the hand/foot stops at full reach (no stretching).
     bend in [-1, 1] picks the side of the bow (fractional values only occur mid-tween). */
  function hose(a, b, len, bend) {
    var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6;
    if (d > len) { b = [a[0] + dx * len / d, a[1] + dy * len / d]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = len; }
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = -dy / d, ny = dx / d, sg = bend >= 0 ? 1 : -1;
    var lo = 0, hi = len;
    if (d < len - 0.01) {
      for (var i = 0; i < 26; i++) {
        var mid = (lo + hi) / 2;
        if (qlen(a, [mx + nx * sg * mid, my + ny * sg * mid], b) < len) lo = mid; else hi = mid;
      }
    }
    var k = lo * Math.abs(clamp(bend, -1, 1));
    var c = [mx + nx * sg * k, my + ny * sg * k];
    return { d: 'M' + P(a) + 'Q' + P(c) + ' ' + P(b), c: c, end: b, ang: deg(Math.atan2(b[1] - c[1], b[0] - c[0])) };
  }

  /* ------------------------------------------------------------------ poses (data)
     b: body [x, lift, tilt deg, sx, sy, yaw deg]   (tilt + = top leans right; yaw + = turns to the right)
     a.l / a.r: arm  { h:[x, h] hand target relative to the body origin, n: bend side, s: shoulder height,
                       g: glove gesture, r: extra glove rotation, m: mirror glove (auto when undefined), f: drawn in front }
     l.l / l.r: leg  { f:[x, h] ankle target on the ground grid, n: bend side, s: shoe angle, o: shoe facing (+1 right / -1 left) }
     curl: sway deg, fl: scarf-tail flutter 0..1, look: pupils [-1..1], e: default expression, fx: effects, prop */
  var STAND = { l: { f: [-12.4, 8.8], n: 1, s: 0, o: -1 }, r: { f: [12.4, 8.8], n: -1, s: 0, o: 1 } };
  function legs(l, r) { return { l: l || STAND.l, r: r || STAND.r }; }
  var HIP = { h: [-32.5, 26], n: 1, s: 38, g: 'fist', A: 10, m: false };   // fist planted on the hip, elbow out
  var POSES = {
    idle: { b: [0, 0, 0, 1, 1, 0], e: 'smile', look: [0.1, 0.05],
      a: { l: { h: [-36, 16], n: -1, g: 'open', r: -30 }, r: { h: [36, 16], n: 1, g: 'open', r: 30 } }, l: legs() },
    wave: { b: [0, 0, -3, 1, 1, 6], e: 'open', look: [0.35, -0.3], fx: ['wave'],
      a: { l: HIP, r: { h: [36, 60], n: 1, s: 38, g: 'wave', r: 6 } },
      l: legs({ f: [-13.4, 8.8], n: 1, s: 0, o: -1 }, { f: [13.4, 8.8], n: -1, s: 0, o: 1 }) },
    run1: { b: [2, 5, 13, 1, 1, 22], e: 'laugh', look: [0.8, -0.1], curl: -34, fl: 1, fx: ['speed', 'dust'],
      a: { l: { h: [-43, 33], n: -1, g: 'fist', r: 0 }, r: { h: [38, 21], n: 1, s: 36, g: 'fist', r: -10 } },
      l: { l: { f: [-25, 17], n: 1, s: 58, o: 1 }, r: { f: [19, 9.2], n: -1, s: -14, o: 1 } } },
    run2: { b: [2, 9, 13, 1, 1, 22], e: 'laugh', look: [0.8, -0.1], curl: -28, fl: 0.8, fx: ['speed'],
      a: { l: { h: [-33, 18], n: -1, g: 'fist', r: 10 }, r: { h: [42, 40], n: 1, s: 36, g: 'fist', A: -40 } },
      l: { l: { f: [-10, 22], n: 1, s: 50, o: 1 }, r: { f: [8, 10], n: -1, s: -8, o: 1 } } },
    jump: { b: [0, 15, 0, 0.95, 1.06, 0], e: 'open', look: [0, -0.6], curl: 4, fl: 0.6, fx: ['burst'],
      a: { l: { h: [-34, 68], n: 1, s: 40, g: 'open', A: -112 }, r: { h: [34, 68], n: -1, s: 40, g: 'open', A: -68 } },
      l: { l: { f: [-15, 26], n: 1, s: -22, o: -1 }, r: { f: [15, 26], n: -1, s: 22, o: 1 } } },
    land: { b: [0, -3, 0, 1.08, 0.9, 0], e: 'grin', look: [0, 0.3], curl: -3, fx: ['impact'],
      a: { l: { h: [-42, 30], n: 1, g: 'open', r: -12 }, r: { h: [42, 30], n: -1, g: 'open', r: 12 } },
      l: legs({ f: [-17, 8.8], n: 1, s: -4, o: -1 }, { f: [17, 8.8], n: -1, s: 4, o: 1 }) },
    climb: { b: [-14, 8, 10, 1, 1, 20], e: 'grin', look: [0.7, -0.7], curl: -8, props: ['ledge'],
      a: { l: { h: [-14, 72], n: 1, s: 44, g: 'open', A: -100 }, r: { h: [46, 46], n: -1, s: 40, g: 'fist', A: 10 } },
      l: { l: { f: [-22, 10], n: 1, s: 10, o: -1 }, r: { f: [20, 24], n: -1, s: -24, o: 1 } } },
    hang: { b: [0, 12, 0, 0.97, 1.04, 0], e: 'laugh', look: [0, -0.5], curl: -10, fl: 0.4, props: ['bar'],
      a: { l: { h: [-21, 103], n: 1, s: 80, i: 4.5, g: 'hold', r: 0 }, r: { h: [21, 103], n: -1, s: 80, i: 4.5, g: 'hold', r: 0, m: true } },
      l: { l: { f: [-10, 18], n: -1, s: -16, o: -1 }, r: { f: [12, 22], n: 1, s: 20, o: 1 } } },
    peek: { b: [-6, 0, -16, 1, 1, -24], e: 'smile', look: [-0.8, -0.2], curl: 10, props: ['panel'],
      a: { l: { h: [10, 58], n: 1, s: 42, g: 'hold', A: 0, f: true }, r: { h: [10, 36], n: -1, s: 36, g: 'hold', A: 0 } },
      l: legs({ f: [-8, 8.8], n: 1, s: 0, o: -1 }, { f: [14, 8.8], n: -1, s: 0, o: 1 }) },
    sit: { b: [0, -14, 0, 1.05, 0.95, 0], e: 'calm', look: [0, 0], curl: 3,
      a: { l: { h: [-38, 20], n: -1, g: 'open', r: -20 }, r: { h: [38, 20], n: 1, g: 'open', r: 20 } },
      l: { l: { f: [-25, 8.8], n: 1, s: 16, o: -1 }, r: { f: [25, 8.8], n: -1, s: -16, o: 1 } } },
    explain: { b: [-2, 0, -4, 1, 1, -8], e: 'talk', look: [0.5, -0.1], fx: ['tick'],
      a: { l: HIP, r: { h: [42, 40], n: 1, s: 36, g: 'open', A: -34, m: false } },
      l: legs() },
    brush: { b: [-3, 0, -3, 1, 1, -6], e: 'grin', look: [0.7, -0.5], prop: { r: 'brush' }, fx: ['bubbles'],
      a: { l: { h: [-36, 16], n: -1, g: 'open', r: -30 }, r: { h: [37, 36], n: 1, s: 34, g: 'hold', A: -8, m: false } },
      l: legs() },
    cheer: { b: [0, 8, 0, 0.97, 1.04, 0], e: 'laugh', look: [0, 0], curl: 5, fl: 0.5, fx: ['burst', 'confetti'],
      a: { l: { h: [-44, 66], n: -1, s: 40, g: 'fist', r: 0 }, r: { h: [44, 66], n: 1, s: 40, g: 'fist', r: 0 } },
      l: { l: { f: [-18, 16], n: 1, s: -24, o: -1 }, r: { f: [18, 16], n: -1, s: 24, o: 1 } } },
    celebrate: { b: [0, 11, -6, 0.98, 1.03, -6], e: 'laugh', look: [0, 0], curl: 8, fl: 0.7, fx: ['burstR', 'confetti'],
      a: { l: { h: [-42, 37], n: -1, s: 38, g: 'open', r: 10 }, r: { h: [30, 74], n: -1, s: 40, g: 'fist', r: 0 } },
      l: { l: { f: [-25, 26], n: -1, s: 34, o: -1 }, r: { f: [12, 12], n: -1, s: 8, o: 1 } } },
    photo: { b: [0, 0, -4, 1, 1, 0], e: 'wink', look: [0, 0], fx: ['sparkle'],
      a: { l: HIP, r: { h: [36, 46], n: 1, s: 35, g: 'thumbs', A: -4, m: false } },
      l: legs() },
    think: { b: [0, 0, 6, 1, 1, -6], e: 'smile', look: [-0.6, -0.85], curl: -4, fx: ['dots'],
      a: { l: { h: [-36, 16], n: -1, g: 'open', r: -30 }, r: { h: [13, 36], n: -1, s: 34, g: 'fist', A: -104, m: false, f: true } },
      l: legs() },
    point: { b: [0, 0, -3, 1, 1, 10], e: 'open', look: [0.9, -0.1], fx: ['pointer'],
      a: { l: HIP, r: { h: [52, 44], n: 1, s: 38, g: 'point', r: 0 } },
      l: legs() }
  };
  // extra keys used by play('walk') only (not part of the pose list)
  var KEYS = {
    walk1: { b: [0, 1.5, 4, 1, 1, 10], e: 'smile', look: [0.5, 0], curl: -3, fl: 0.3,
      a: { l: { h: [-36, 22], n: -1, g: 'open', r: 8 }, r: { h: [36, 14], n: 1, g: 'open', r: -8 } },
      l: { l: { f: [-16, 12], n: 1, s: 24, o: 1 }, r: { f: [12, 8.8], n: -1, s: -6, o: 1 } } },
    walk2: { b: [0, 3.5, 4, 1, 1, 10], e: 'smile', look: [0.5, 0], curl: -5, fl: 0.4,
      a: { l: { h: [-34, 14], n: -1, g: 'open', r: 8 }, r: { h: [38, 22], n: 1, g: 'open', r: -8 } },
      l: { l: { f: [-4, 8.8], n: 1, s: 0, o: 1 }, r: { f: [6, 14], n: -1, s: 14, o: 1 } } }
  };
  var POSE_NAMES = ['idle', 'wave', 'run1', 'run2', 'jump', 'land', 'climb', 'hang', 'peek', 'sit', 'explain', 'brush', 'cheer', 'celebrate', 'photo', 'think', 'point'];
  var EXPR = ['smile', 'open', 'grin', 'wow', 'wink', 'talk', 'calm', 'laugh'];

  function resolve(p) {
    function arm(a) {
      return { h: a.h.slice(), n: a.n, s: a.s || MODEL.arm.shoulder, i: a.i === undefined ? MODEL.arm.inset : a.i,
        g: a.g || 'open', r: a.r || 0, m: a.m, f: !!a.f, A: a.A === undefined ? null : a.A, Aw: a.A === undefined ? 0 : 1 };
    }
    function leg(l) { return { f: l.f.slice(), n: l.n, s: l.s || 0, o: l.o || 1 }; }
    return {
      b: p.b.slice(), e: p.e || 'smile', look: (p.look || [0, 0]).slice(), curl: p.curl || 0, fl: p.fl || 0,
      a: { l: arm(p.a.l), r: arm(p.a.r) }, l: { l: leg(p.l.l), r: leg(p.l.r) },
      fx: (p.fx || []).slice(), props: (p.props || []).slice(), prop: { l: (p.prop || {}).l || null, r: (p.prop || {}).r || null }
    };
  }
  function getPose(name) {
    if (typeof name === 'object') return resolve(name);
    var p = POSES[name] || KEYS[name];
    if (!p) throw new Error('Nuqta: unknown pose ' + name);
    return resolve(p);
  }
  function lerpAng(a, b, t) { var d = ((b - a + 540) % 360) - 180; return a + d * t; }
  function mix(A, B, t) { // tween two resolved poses
    function arr(a, b) { return a.map(function (v, i) { return lerp(v, b[i], t); }); }
    function arm(a, b) {
      return { h: arr(a.h, b.h), n: lerp(a.n, b.n, t), s: lerp(a.s, b.s, t), i: lerp(a.i, b.i, t), g: t < 0.5 ? a.g : b.g,
        r: lerp(a.r, b.r, t), m: t < 0.5 ? a.m : b.m, f: t < 0.5 ? a.f : b.f,
        A: a.A === null ? b.A : b.A === null ? a.A : lerpAng(a.A, b.A, t), Aw: lerp(a.Aw || 0, b.Aw || 0, t) };
    }
    function leg(a, b) { return { f: arr(a.f, b.f), n: lerp(a.n, b.n, t), s: lerp(a.s, b.s, t), o: t < 0.5 ? a.o : b.o }; }
    return {
      b: arr(A.b, B.b), e: t < 0.5 ? A.e : B.e, look: arr(A.look, B.look), curl: lerp(A.curl, B.curl, t), fl: lerp(A.fl, B.fl, t),
      a: { l: arm(A.a.l, B.a.l), r: arm(A.a.r, B.a.r) }, l: { l: leg(A.l.l, B.l.l), r: leg(A.l.r, B.l.r) },
      fx: t < 0.5 ? A.fx : B.fx, props: t < 0.5 ? A.props : B.props, prop: t < 0.5 ? A.prop : B.prop, fxA: t < 0.5 ? 1 - t * 2 : t * 2 - 1
    };
  }

  /* ------------------------------------------------------------------ parts */
  function lineW(o) { return o.small ? 3.3 : MODEL.line; }
  function detW(o) { return o.small ? 2.5 : MODEL.detail; }

  function eyeNode(side, expr, o, look, yaw, lid) {
    var Em = MODEL.eye, Pp = MODEL.pupil, s = side === 'l' ? -1 : 1, D = detW(o);
    var ew = Em.w * (o.small ? 1.12 : 1), eh = Em.h * (o.small ? 1.08 : 1), gap = Em.gap * (o.small ? 1.1 : 1);
    var pr = proj(s * gap / 2, Em.y, yaw);
    var cx = pr.x, cy = -Em.y, k = Math.max(0.35, Math.min(1, pr.k));
    var cls = 'nq-eye-' + side;
    if (pr.vis < 0.28) return [E('g', { 'class': cls }), E('g', { 'class': 'nq-pupil-' + side }), E('g', { 'class': 'nq-lid-' + side })];
    var rx = ew / 2 * k, ry = eh / 2;
    var closed = expr === 'laugh' || expr === 'calm' || (expr === 'wink' && side === 'r');
    var tr = 'rotate(' + f(-s * Em.tilt) + ' ' + f(cx) + ' ' + f(cy) + ')';
    if (closed) {
      var w = rx * 1.02, d;
      if (expr === 'calm') { // relaxed, content: short soft downward arcs, set apart
        var yb = cy + ry * 0.12, wc = w * 0.78, ox = s * rx * 0.12;
        d = 'M' + f(cx + ox - wc) + ' ' + f(yb) + 'C' + f(cx + ox - wc * 0.55) + ' ' + f(yb + ry * 0.5) + ' ' + f(cx + ox + wc * 0.55) + ' ' + f(yb + ry * 0.5) + ' ' + f(cx + ox + wc) + ' ' + f(yb);
      } else {
        var yb2 = cy + ry * 0.22;
        d = 'M' + f(cx - w) + ' ' + f(yb2) + 'C' + f(cx - w * 0.7) + ' ' + f(yb2 - ry * 0.95) + ' ' + f(cx + w * 0.7) + ' ' + f(yb2 - ry * 0.95) + ' ' + f(cx + w) + ' ' + f(yb2);
      }
      return [E('g', { 'class': cls, transform: tr }, [ink(d, D * 1.35)]), E('g', { 'class': 'nq-pupil-' + side }), E('g', { 'class': 'nq-lid-' + side })];
    }
    var big = expr === 'wow' ? 1.06 : 1;
    rx *= big; ry *= big;
    var pk = expr === 'wow' ? 0.8 : 1;
    var prx = Pp.w / 2 * k * pk * (o.small ? 1.15 : 1), pry = Pp.h / 2 * pk * (o.small ? 1.12 : 1);
    var lx = clamp(look[0], -1, 1), ly = clamp(look[1], -1, 1);
    var px = cx - s * rx * 0.08 + lx * (rx - prx) * 0.8, py = cy + ry * (expr === 'wow' ? 0.04 : 0.14) + ly * (ry - pry) * 0.7;
    var eye = E('g', { 'class': cls, transform: tr }, [
      E('ellipse', { cx: f(cx), cy: f(cy), rx: f(rx), ry: f(ry), fill: C.glove, stroke: C.ink, 'stroke-width': f(D) })]);
    var pupil = E('g', { 'class': 'nq-pupil-' + side, transform: tr }, [
      E('ellipse', { cx: f(px), cy: f(py), rx: f(prx), ry: f(pry), fill: C.ink }),
      E('ellipse', { cx: f(px + prx * 0.36), cy: f(py - pry * 0.4), rx: f(prx * 0.38), ry: f(pry * 0.3), fill: C.glove })]);
    // eyelid: coral cap that slides down over the eye (0 = open, 1 = shut)
    var lidK = clamp(lid || 0, 0, 1), lidKids = [];
    if (lidK > 0.02) {
      var yl = cy - ry + 2 * ry * lidK * 0.96;
      var xx = rx * Math.sqrt(Math.max(0, 1 - Math.pow((yl - cy) / ry, 2)));
      var large = yl > cy ? 1 : 0;
      var dl = 'M' + f(cx - xx) + ' ' + f(yl) + 'A' + f(rx) + ' ' + f(ry) + ' 0 ' + large + ' 1 ' + f(cx + xx) + ' ' + f(yl) + 'Q' + f(cx) + ' ' + f(yl + ry * 0.16) + ' ' + f(cx - xx) + ' ' + f(yl) + 'Z';
      lidKids = [E('path', { d: dl, fill: C.coral, stroke: C.ink, 'stroke-width': f(D), 'stroke-linejoin': 'round' })];
    }
    var lidG = E('g', { 'class': 'nq-lid-' + side, transform: tr }, lidKids);
    return [eye, pupil, lidG];
  }

  function browNode(side, expr, o, yaw) {
    if (o.small || expr === 'laugh') return E('g', { 'class': 'nq-brow-' + side });
    var Em = MODEL.eye, Bw = MODEL.brow, s = side === 'l' ? -1 : 1, D = detW(o);
    var pr = proj(s * (Em.gap / 2 + 0.6), Em.y, yaw);
    if (pr.vis < 0.3) return E('g', { 'class': 'nq-brow-' + side });
    var lift = { wow: 2.8, open: 0.9, wink: 0.5, grin: 0.6, talk: 0.7, calm: 1.6 }[expr] || 0;
    if (expr === 'wink' && side === 'r') lift = -1.2;
    var y = -(Em.y + Em.h / 2 + Bw.above + lift), w = Bw.w / 2 * Math.max(0.45, Math.min(1, pr.k)), cx = pr.x;
    var d = 'M' + f(cx - w) + ' ' + f(y + 1) + 'Q' + f(cx) + ' ' + f(y - 1.7) + ' ' + f(cx + w) + ' ' + f(y + 1);
    return E('g', { 'class': 'nq-brow-' + side }, [ink(d, D * 1.05)]);
  }

  function mouthNode(expr, o, yaw, id) {
    var Mo = MODEL.mouth, D = detW(o);
    var pr = proj(0, Mo.y, yaw), k = Math.max(0.4, Math.min(1, pr.k));
    var cx = pr.x, cy = -Mo.y, w = Mo.w / 2 * k;
    var kids = [];
    function filled(d, cid, inner) {
      return [E('clipPath', { id: cid }, [E('path', { d: d })]), E('path', { d: d, fill: C.mouth }),
        E('g', { 'clip-path': 'url(#' + cid + ')' }, inner),
        E('path', { d: d, fill: 'none', stroke: C.ink, 'stroke-width': f(D * 1.05), 'stroke-linejoin': 'round' })];
    }
    if (expr === 'smile' || expr === 'wink' || expr === 'calm') {
      var lr = expr === 'wink' ? 1.1 : 0, dep = expr === 'calm' ? 4.4 : 6, ww = expr === 'calm' ? w * 0.8 : w;
      kids.push(ink('M' + f(cx - ww) + ' ' + f(cy - 1.2) + 'Q' + f(cx + (expr === 'wink' ? 0.6 : 0)) + ' ' + f(cy + dep) + ' ' + f(cx + ww) + ' ' + f(cy - 1.2 - lr), D * 1.15));
      if (!o.small && expr !== 'calm' && Math.abs(yaw || 0) < 40) {
        kids.push(ink('M' + f(cx - ww - 1.2) + ' ' + f(cy - 2.6) + 'L' + f(cx - ww + 0.8) + ' ' + f(cy - 0.4) +
          'M' + f(cx + ww + 1.2) + ' ' + f(cy - 2.6 - lr) + 'L' + f(cx + ww - 0.8) + ' ' + f(cy - 0.4 - lr), D * 0.85));
      }
    } else if (expr === 'open' || expr === 'laugh' || expr === 'talk') {
      var kk = expr === 'laugh' ? 1.08 : expr === 'talk' ? 0.62 : 1, ww2 = w * (expr === 'talk' ? 0.72 : kk);
      var top = cy - 1.8, deep = (expr === 'talk' ? 6.4 : 8.6 * kk);
      var d = 'M' + f(cx - ww2) + ' ' + f(top) + 'Q' + f(cx) + ' ' + f(top + 1.6) + ' ' + f(cx + ww2) + ' ' + f(top) +
        'C' + f(cx + ww2 * 0.96) + ' ' + f(top + deep * 0.66) + ' ' + f(cx + ww2 * 0.46) + ' ' + f(top + deep) + ' ' + f(cx) + ' ' + f(top + deep) +
        'C' + f(cx - ww2 * 0.46) + ' ' + f(top + deep) + ' ' + f(cx - ww2 * 0.96) + ' ' + f(top + deep * 0.66) + ' ' + f(cx - ww2) + ' ' + f(top) + 'Z';
      var inner = [E('ellipse', { cx: f(cx + 1), cy: f(top + deep * 1.02), rx: f(ww2 * 0.62), ry: f(deep * 0.42), fill: C.tongue })];
      if (expr !== 'talk') inner.push(E('path', { d: 'M' + f(cx - ww2) + ' ' + f(top - 1) + 'Q' + f(cx) + ' ' + f(top + 0.6) + ' ' + f(cx + ww2) + ' ' + f(top - 1) + 'V' + f(top + 2.2) + 'Q' + f(cx) + ' ' + f(top + 4) + ' ' + f(cx - ww2) + ' ' + f(top + 2.2) + 'Z', fill: C.glove }));
      kids = filled(d, id + '-m', inner);
    } else if (expr === 'grin') { // wide closed-teeth grin
      var gw = w * 1.08, gt = cy - 2.4, gd = 6.4;
      var dg = 'M' + f(cx - gw) + ' ' + f(gt) + 'Q' + f(cx) + ' ' + f(gt + 1.8) + ' ' + f(cx + gw) + ' ' + f(gt) +
        'C' + f(cx + gw * 0.9) + ' ' + f(gt + gd * 0.9) + ' ' + f(cx + gw * 0.4) + ' ' + f(gt + gd) + ' ' + f(cx) + ' ' + f(gt + gd) +
        'C' + f(cx - gw * 0.4) + ' ' + f(gt + gd) + ' ' + f(cx - gw * 0.9) + ' ' + f(gt + gd * 0.9) + ' ' + f(cx - gw) + ' ' + f(gt) + 'Z';
      kids = filled(dg, id + '-m', [
        E('path', { d: 'M' + f(cx - gw - 1) + ' ' + f(gt - 2) + 'H' + f(cx + gw + 1) + 'V' + f(gt + gd * 0.5) + 'Q' + f(cx) + ' ' + f(gt + gd * 0.62) + ' ' + f(cx - gw - 1) + ' ' + f(gt + gd * 0.5) + 'Z', fill: C.glove }),
        E('ellipse', { cx: f(cx), cy: f(gt + gd * 1.05), rx: f(gw * 0.5), ry: f(gd * 0.32), fill: C.tongue })]);
      if (!o.small) kids.push(ink('M' + f(cx - gw - 1.1) + ' ' + f(gt - 1.4) + 'L' + f(cx - gw + 0.6) + ' ' + f(gt + 0.6) + 'M' + f(cx + gw + 1.1) + ' ' + f(gt - 1.4) + 'L' + f(cx + gw - 0.6) + ' ' + f(gt + 0.6), D * 0.85));
    } else if (expr === 'wow') {
      var rx = 3.6 * k, ry = 4.6, cy2 = cy + 1.4;
      var dw = 'M' + f(cx - rx) + ' ' + f(cy2) + 'A' + f(rx) + ' ' + f(ry) + ' 0 1 0 ' + f(cx + rx) + ' ' + f(cy2) + 'A' + f(rx) + ' ' + f(ry) + ' 0 1 0 ' + f(cx - rx) + ' ' + f(cy2) + 'Z';
      kids = filled(dw, id + '-m', [E('ellipse', { cx: f(cx), cy: f(cy2 + ry * 0.9), rx: f(rx * 0.78), ry: f(ry * 0.5), fill: C.tongue })]);
    }
    return E('g', { 'class': 'nq-mouth' }, kids);
  }

  function cheeksNode(o, yaw) {
    var Ck = MODEL.cheek, kids = [];
    [-1, 1].forEach(function (s) {
      var pr = proj(s * Ck.dx, Ck.y, yaw);
      if (pr.vis > 0.3) kids.push(E('ellipse', { cx: f(pr.x), cy: f(-Ck.y), rx: f(Ck.w / 2 * Math.min(1, pr.k)), ry: f(Ck.h / 2), fill: C.blush }));
    });
    return E('g', { 'class': 'nq-cheeks' }, kids);
  }

  /* scarf: a perspective ring that stands a little proud of the outline and is cut where it
     turns behind the drop; knot on the viewer's left (character's right) */
  function ringPt(phi, extra) {
    var S = MODEL.scarf;
    var r = radiusAt(S.side) + S.proud + (extra || 0);
    var x = Math.sin(rad(phi)) * r;
    var h = S.side - S.sag * Math.cos(rad(phi)) + S.tilt * x;
    var w = S.sideW + (S.front - S.sideW) * Math.cos(rad(phi));
    return { x: x, h: h, w: w };
  }
  function smoothOpen(pts) { // Catmull-Rom -> cubic, open
    var d = 'M' + P(pts[0]);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + P(p2);
    }
    return d;
  }
  function leaf(L, W) {
    return 'M0 ' + f(-0.42 * W) + 'C' + f(0.3 * L) + ' ' + f(-0.78 * W) + ' ' + f(0.72 * L) + ' ' + f(-0.62 * W) + ' ' + f(L) + ' ' + f(-0.22 * W) +
      'C' + f(0.8 * L) + ' ' + f(0.12 * W) + ' ' + f(0.52 * L) + ' ' + f(0.52 * W) + ' ' + f(0.16 * L) + ' ' + f(0.5 * W) +
      'C' + f(0.05 * L) + ' ' + f(0.5 * W) + ' 0 ' + f(0.48 * W) + ' 0 ' + f(0.42 * W) + 'Z';
  }
  function scarfNodes(o, yaw, fl, back) {
    var S = MODEL.scarf, D = detW(o);
    var N = 28, top = [], bot = [];
    for (var i = 0; i <= N; i++) {
      var u = i / N, phi = -90 + 180 * (0.5 - 0.5 * Math.cos(Math.PI * u));   // denser near the turning edges
      var q = ringPt(phi);
      top.push([q.x, -(q.h + q.w / 2)]); bot.push([q.x, -(q.h - q.w / 2)]);
    }
    var band = smoothOpen(top) + 'L' + P(bot[N]) + smoothOpen(bot.slice().reverse()).replace(/^M[^C]+/, '') + 'Z';
    var kids = [E('path', { d: band, fill: C.teal, stroke: C.ink, 'stroke-width': f(D * 1.1), 'stroke-linejoin': 'round' })];
    if (!o.small) {
      var fold = [];
      for (var j = 3; j <= N - 3; j++) {
        var uu = j / N, ph = -90 + 180 * (0.5 - 0.5 * Math.cos(Math.PI * uu)), qq = ringPt(ph);
        fold.push([qq.x, -(qq.h - qq.w * 0.18)]);
      }
      kids.push(E('path', { d: smoothOpen(fold), fill: 'none', stroke: C.tealD, 'stroke-width': f(D * 0.7), 'stroke-linecap': 'round' }));
      var dots = [];
      [-38, -6, 26, 56].forEach(function (lon, n) {
        var phi = lon + (back ? 0 : yaw);
        if (Math.abs(phi) > 72) return;
        var qd = ringPt(phi);
        dots.push(E('ellipse', { cx: f(qd.x), cy: f(-(qd.h + (n % 2 ? -0.7 : 0.7))), rx: f(1.15 * Math.max(0.35, Math.cos(rad(phi)))), ry: '1.15' }));
      });
      kids.push(E('g', { fill: C.glove }, dots));
    }
    // knot + tails
    var kphi = clamp(S.knotLon + (back ? 0 : yaw), -84, 84);
    if (back) kphi = S.knotLon;          // the back view is drawn mirrored: the knot lands on the viewer's right
    var kp = ringPt(kphi, -0.2), kx = kp.x, ky = -kp.h;
    var sideSign = kx < 0 ? -1 : 1;
    var rest = [[28, 12.6, 6.0], [-34, 12.0, 5.6]], stream = [[6, 15.4, 5.4], [-14, 13.8, 5.0]];
    var tails = [];
    [1, 0].forEach(function (n) {
      var a = lerp(rest[n][0], stream[n][0], fl), L = lerp(rest[n][1], stream[n][1], fl), W = lerp(rest[n][2], stream[n][2], fl);
      var ang = sideSign < 0 ? 180 - a : a;
      tails.push(E('path', { d: leaf(L, W), transform: 'translate(' + f(kx) + ' ' + f(ky) + ') rotate(' + f(ang) + ') scale(1 ' + (sideSign < 0 ? -1 : 1) + ')',
        fill: C.teal, stroke: C.ink, 'stroke-width': f(D), 'stroke-linejoin': 'round' }));
    });
    var knot = [E('ellipse', { cx: f(kx), cy: f(ky), rx: '3.3', ry: '3.7', fill: C.teal, stroke: C.ink, 'stroke-width': f(D) })];
    if (!o.small) knot.push(E('path', { d: 'M' + f(kx - 1.2) + ' ' + f(ky - 1.6) + 'Q' + f(kx + 0.6 * sideSign) + ' ' + f(ky) + ' ' + f(kx - 1) + ' ' + f(ky + 1.8), fill: 'none', stroke: C.tealD, 'stroke-width': f(D * 0.7), 'stroke-linecap': 'round' }));
    return [E('g', { 'class': 'nq-scarf' }, kids), E('g', { 'class': 'nq-knot' }, [E('g', { 'class': 'nq-tails' }, tails)].concat(knot))];
  }

  function gloveNode(side, kind, wrist, ang, mirror, o, prop) {
    var g = GL[kind] || GL.open, gs = MODEL.glove.scale, D = detW(o) * 1.05, sw = D / gs;
    var kids = [];
    if (prop === 'brush') kids = kids.concat(brushProp(sw));
    kids.push(E('path', { d: g.d, fill: C.glove, stroke: C.ink, 'stroke-width': f(sw), 'stroke-linejoin': 'round' }));
    if (!o.small) g.det.forEach(function (d) { kids.push(E('path', { d: d, fill: 'none', stroke: C.ink, 'stroke-width': f(sw * 0.78), 'stroke-linecap': 'round' })); });
    // one rolled cuff band
    kids.push(E('rect', { x: '-2.8', y: '-6.6', width: '4.6', height: '13.2', rx: '2.3', fill: C.glove, stroke: C.ink, 'stroke-width': f(sw) }));
    return E('g', { 'class': 'nq-hand-' + side + ' nq-g-' + kind, transform: 'translate(' + P(wrist) + ') rotate(' + f(ang) + ') scale(' + f(gs) + ' ' + f(mirror ? -gs : gs) + ')' }, kids);
  }
  function brushProp(sw) { // toothbrush through the grip: handle along local y, head + bristles at -y
    return [E('g', { 'class': 'nq-prop' }, [
      E('path', { d: 'M6.8 12 V-31 Q6.8 -34 9.6 -34 Q12.4 -34 12.4 -31 V12 Q12.4 14.6 9.6 14.6 Q6.8 14.6 6.8 12Z', fill: C.teal, stroke: C.ink, 'stroke-width': f(sw), 'stroke-linejoin': 'round' }),
      E('path', { d: 'M12.4 -32.6 H17.6 Q19 -32.6 19 -31.2 V-21.4 Q19 -20 17.6 -20 H12.4Z', fill: C.glove, stroke: C.ink, 'stroke-width': f(sw), 'stroke-linejoin': 'round' }),
      E('path', { d: 'M15.7 -30.6 V-22', fill: 'none', stroke: C.ink, 'stroke-width': f(sw * 0.6), 'stroke-linecap': 'round' })])];
  }

  var SHOE_D = 'M-5.4 8.8C-9.6 8.8 -9.8 2 -5.4 0.4C-2.4 -0.6 1.6 -0.2 5.2 0.6C11.2 1.8 15 3.8 15 6.4C15 8.2 13.6 8.8 11.2 8.8Z';
  function shoeNode(side, ankle, ang, facing, o) {
    var kids = [E('path', { d: SHOE_D, fill: C.ink, stroke: C.ink, 'stroke-width': '0.6', 'stroke-linejoin': 'round' })];
    if (!o.small) kids.push(E('path', { d: 'M5.4 2.6Q10.2 3 12.7 5.1', fill: 'none', stroke: C.glove, 'stroke-width': '1.35', 'stroke-linecap': 'round', opacity: '.6' }));
    return E('g', { 'class': 'nq-shoe-' + side, transform: 'translate(' + P(ankle) + ') rotate(' + f(ang) + ') scale(' + (facing < 0 ? -1 : 1) + ' 1)' }, kids);
  }

  /* ------------------------------------------------------------------ effects and props */
  function fxLines(d, col, w, op) {
    return E('path', { d: d, fill: 'none', stroke: col, 'stroke-width': f(w), 'stroke-linecap': 'round', opacity: op === undefined ? undefined : f(op) });
  }
  function burst(cx, cy, r0, r1, angles) {
    return angles.map(function (a) {
      var t = rad(a);
      return 'M' + f(cx + Math.cos(t) * r0) + ' ' + f(cy + Math.sin(t) * r0) + 'L' + f(cx + Math.cos(t) * r1) + ' ' + f(cy + Math.sin(t) * r1);
    }).join('');
  }
  function fxNodes(st, R, o) {
    var back = [], front = [], D = detW(o) * 1.1, list = st.fx || [], b = st.b;
    var bx = b[0], by = -b[1];
    list.forEach(function (k) {
      if (k === 'wave') {
        var t = R.tip.r, hx = t[0], hy = t[1];
        front.push(fxLines(burst(hx - 1, hy - 1, 9.5, 14.5, [-150, -118, -86]), C.sun, D));
        front.push(fxLines('M' + f(hx + 9) + ' ' + f(hy - 4) + 'q3.6 5 1.6 11 M' + f(hx + 13.4) + ' ' + f(hy - 7) + 'q4.6 6.6 2.2 15', C.ink, D * 0.85));
      } else if (k === 'speed') {
        back.push(fxLines('M' + f(bx - 64) + ' ' + f(by - 80) + 'H' + f(bx - 50) + 'M' + f(bx - 66) + ' ' + f(by - 71) + 'H' + f(bx - 46) + 'M' + f(bx - 62) + ' ' + f(by - 62) + 'H' + f(bx - 50), C.ink, D));
      } else if (k === 'dust') {
        var fl = R.foot.l;
        back.push(fxLines('M' + f(fl[0] - 6) + ' -1.2q-2 -3 -5 -2.4M' + f(fl[0] - 2) + ' -4.6q-1 -3 -3.6 -4.6', C.ink, D * 0.85));
      } else if (k === 'burst') {
        ['l', 'r'].forEach(function (s) {
          var t = R.tip[s], sg = s === 'l' ? -1 : 1;
          var angs = sg < 0 ? [-176, -146, -116] : [-64, -34, -4];
          front.push(fxLines(burst(t[0], t[1], 7, 12.5, angs), C.sun, D));
        });
      } else if (k === 'burstR') {
        var tr = R.tip.r;
        front.push(fxLines(burst(tr[0], tr[1], 7, 12.5, [-110, -70, -30, 10]), C.sun, D));
      } else if (k === 'confetti') {
        [[-54, 44, 1.9, C.teal], [55, 52, 1.6, C.coral], [-30, 109, 1.5, C.coral], [-6, 117, 1.4, C.sun], [36, 108, 1.9, C.teal]].forEach(function (c) {
          front.push(E('circle', { cx: f(bx + c[0]), cy: f(by - c[1]), r: f(c[2]), fill: c[3], stroke: C.ink, 'stroke-width': f(D * 0.5) }));
        });
      } else if (k === 'impact') {
        back.push(fxLines('M-34 -2.6l-5 -2.4M-33 -8l-4.4 -4.4M34 -2.6l5 -2.4M33 -8l4.4 -4.4', C.ink, D * 0.9));
      } else if (k === 'sparkle') {
        [[-44, 88, 3.6], [44, 92, 2.8], [52, 70, 2.2]].forEach(function (s) {
          var x = bx + s[0], y = by - s[1], r = s[2];
          front.push(E('path', { d: 'M' + f(x) + ' ' + f(y - r) + 'Q' + f(x + r * 0.22) + ' ' + f(y - r * 0.22) + ' ' + f(x + r) + ' ' + f(y) + 'Q' + f(x + r * 0.22) + ' ' + f(y + r * 0.22) + ' ' + f(x) + ' ' + f(y + r) + 'Q' + f(x - r * 0.22) + ' ' + f(y + r * 0.22) + ' ' + f(x - r) + ' ' + f(y) + 'Q' + f(x - r * 0.22) + ' ' + f(y - r * 0.22) + ' ' + f(x) + ' ' + f(y - r) + 'Z', fill: C.sun, stroke: C.ink, 'stroke-width': f(D * 0.55), 'stroke-linejoin': 'round' }));
        });
      } else if (k === 'dots') {
        [[-30, 96, 1.6], [-37, 104, 2.2], [-46, 113, 2.9]].forEach(function (c) {
          front.push(E('circle', { cx: f(bx + c[0]), cy: f(by - c[1]), r: f(c[2]), fill: C.teal, stroke: C.ink, 'stroke-width': f(D * 0.55) }));
        });
      } else if (k === 'tick') {
        var tt = R.tip.r;
        front.push(fxLines(burst(tt[0] + 2, tt[1] - 2, 8, 12.5, [-80, -45, -10]), C.sun, D));
      } else if (k === 'pointer') {
        var tp = R.tip.r;
        front.push(fxLines('M' + f(tp[0] + 3.5) + ' ' + f(tp[1] - 4) + 'l4 -2.4M' + f(tp[0] + 4.5) + ' ' + f(tp[1] + 0.2) + 'h5M' + f(tp[0] + 3.5) + ' ' + f(tp[1] + 4.4) + 'l4 2.4', C.sun, D));
      } else if (k === 'bubbles') {
        var wr = R.wrist.r;
        [[10, -34, 2.6], [15, -41, 1.8], [8, -46, 1.3]].forEach(function (c) {
          front.push(E('circle', { cx: f(wr[0] + c[0]), cy: f(wr[1] + c[1]), r: f(c[2]), fill: C.glove, stroke: C.ink, 'stroke-width': f(D * 0.55) }));
        });
      }
    });
    return { back: back, front: front };
  }
  function propNodes(st, R, o) {
    var back = [], mid = [], D = detW(o) * 1.1, LW = lineW(o) * 0.9;
    (st.props || []).forEach(function (k) {
      if (k === 'bar') {
        var y = (R.grip.l[1] + R.grip.r[1]) / 2;
        back.push(E('rect', { 'class': 'nq-prop', x: '-50', y: f(y - 3.4), width: '100', height: '6.8', rx: '3.4', fill: C.teal, stroke: C.ink, 'stroke-width': f(LW) }));
      } else if (k === 'ledge') {
        back.push(E('path', { 'class': 'nq-prop', d: 'M20 6V-46Q20 -52 26 -52H72V6Z', fill: C.sun, stroke: C.ink, 'stroke-width': f(LW), 'stroke-linejoin': 'round' }));
      } else if (k === 'panel') {
        mid.push(E('path', { 'class': 'nq-prop', d: 'M6 6V-82Q6 -90 14 -90H72V6Z', fill: C.teal, stroke: C.ink, 'stroke-width': f(LW), 'stroke-linejoin': 'round' }));
      }
    });
    return { back: back, mid: mid };
  }

  /* ------------------------------------------------------------------ assembly */
  var UID = 0;
  function build(st, o) {
    o = o || {};
    var id = o.id || ('nq' + (++UID));
    var view = o.view || 'front';
    var b = st.b.slice(), yaw = b[5], tilt = b[2];
    var backView = view === 'back', sideView = view === 'side';
    if (sideView) yaw = 66;
    if (backView) yaw = 0;
    var LW = lineW(o), D = detW(o);
    // body matrix: squash about the drop bottom, tilt about the belly centre, then translate
    var sx = b[3] * (o.squash ? 1 + o.squash * 0.6 : 1), sy = b[4] * (o.squash ? 1 - o.squash : 1);
    if (o.breath) { sy *= 1 + o.breath * 0.014; sx *= 1 - o.breath * 0.008; }
    var Mb = mMul(mT(b[0], -b[1]), mMul(mR(tilt, 0, -42), mS(sx, sy, 0, -MODEL.body.bottom)));
    var A = st.a, Lg = st.l;
    var arms = { l: A.l, r: A.r }, legsP = { l: Lg.l, r: Lg.r };
    if (sideView) { // profile stance: near arm in front, far arm hidden, both shoes facing the way he looks
      arms = { l: { h: [9, 22], n: 1, s: 38, i: 0, g: 'open', r: 0, A: 40, Aw: 1, m: undefined, f: true }, r: { h: [8, 16], n: -1, s: 34, i: 0, g: 'open', r: 0, f: false } };
      legsP = { l: { f: [-4, 8.8], n: 1, s: 0, o: 1 }, r: { f: [5, 8.8], n: -1, s: 0, o: 1 } };
    }
    var R = { tip: {}, foot: {}, wrist: {} };
    var limbsBack = [], limbsFront = [], hands = [], legsN = [];
    ['l', 'r'].forEach(function (side) {
      var s = side === 'l' ? -1 : 1, a = arms[side];
      // shoulder anchor on the drop's side (body space) -> world
      var shLocal;
      if (sideView) shLocal = [s < 0 ? -8 : 10, -a.s];
      else {
        var pr = proj(s * Math.max(4, halfW(a.s, s) - a.i), a.s, yaw);
        shLocal = [pr.x, -a.s];
      }
      var sh = mApply(Mb, shLocal);
      var tgt = [b[0] + a.h[0], -(b[1] + a.h[1])];
      if (o.wave && side === 'r' && a.g === 'wave') tgt = [tgt[0] + o.wave * 2.4, tgt[1] - Math.abs(o.wave) * 0.6];
      if (o.breath) tgt[1] -= o.breath * 0.6;
      var hz = hose(sh, tgt, MODEL.arm.len, a.n);
      var ang = hz.ang + a.r;
      if (a.Aw) ang = lerpAng(ang, a.A, a.Aw);
      if (o.wave && side === 'r' && a.g === 'wave') ang += o.wave * 14;
      var mirror = a.m;
      if (mirror === undefined) {
        // thumb (local -y) should face inward / up
        var th1 = [Math.sin(rad(ang)), -Math.cos(rad(ang))];
        var score = th1[0] * (-s) - th1[1] * 0.5;
        mirror = score < 0;
      }
      var arm = E('g', { 'class': 'nq-armwrap-' + side }, [E('path', { 'class': 'nq-arm-' + side, d: hz.d, fill: 'none', stroke: C.ink, 'stroke-width': f(MODEL.arm.tube), 'stroke-linecap': 'round' })]);
      (a.f ? limbsFront : limbsBack).push(arm);
      if (!(sideView && side === 'r')) hands.push(gloveNode(side, a.g, hz.end, ang, mirror, o, st.prop && st.prop[side]));
      var gl = (GL[a.g] || GL.open).tip, cs = Math.cos(rad(ang)), sn = Math.sin(rad(ang)), gs = MODEL.glove.scale, gy = mirror ? -gl[1] : gl[1];
      R.tip[side] = [hz.end[0] + (gl[0] * cs - gy * sn) * gs, hz.end[1] + (gl[0] * sn + gy * cs) * gs];
      R.wrist[side] = hz.end;
      R.grip = R.grip || {};
      R.grip[side] = [hz.end[0] + cs * 9 * gs, hz.end[1] + sn * 9 * gs];
      // legs
      var lg = legsP[side];
      var hipX = sideView ? (s < 0 ? -3 : 4) : proj(s * MODEL.leg.hipX, MODEL.leg.hipH, yaw * 0.5).x;
      var hip = mApply(Mb, [hipX, -MODEL.leg.hipH]);
      var ft = [lg.f[0], -lg.f[1]];
      var hl = hose(hip, ft, MODEL.leg.len, lg.n);
      R.foot[side] = hl.end;
      legsN.push(E('g', { 'class': 'nq-legwrap-' + side }, [
        E('path', { 'class': 'nq-leg-' + side, d: hl.d, fill: 'none', stroke: C.ink, 'stroke-width': f(MODEL.leg.tube), 'stroke-linecap': 'round' }),
        shoeNode(side, hl.end, lg.s, lg.o, o)]));
    });
    if (sideView) legsN.reverse();   // the near leg is drawn last
    // ---- the drop (body space)
    var clipId = id + '-b';
    var bellyCx = (backView || sideView) ? 0 : proj(0, MODEL.belly.top, yaw).x * MODEL.belly.shift;   // the band wraps all the way round: same crescent front, side and back
    var bt = MODEL.belly.top, th = MODEL.belly.tipH, tx = halfW(th, 1);
    var kc = (tx * tx + th * th - bt * bt) / (2 * (th - bt)), rr = kc - bt;  // circle through the belly top and the side tips
    var bellyD = 'M-45 -' + f(MODEL.body.bottom - 6) + 'H45V-' + f(kc + rr + 4) + 'H-45Z' +
      'M' + f(bellyCx - rr) + ' ' + f(-kc) + 'A' + f(rr) + ' ' + f(rr) + ' 0 1 0 ' + f(bellyCx + rr) + ' ' + f(-kc) + 'A' + f(rr) + ' ' + f(rr) + ' 0 1 0 ' + f(bellyCx - rr) + ' ' + f(-kc) + 'Z';
    var curlRot = (st.curl || 0) + (o.curl || 0);
    var curlTr = 'rotate(' + f(curlRot) + ' 0 ' + f(-K.pivotH) + ')';
    if (sideView) curlTr = 'rotate(' + f(curlRot + 6) + ' 0 ' + f(-K.pivotH) + ') scale(-1 1)';   // in profile the tip trails back
    // flipping for direction of travel keeps the hamza curl's handedness; the light always comes from the upper left
    var flipAll = (o.flip ? -1 : 1) * (backView ? -1 : 1);
    if (o.flip && !sideView) curlTr += ' scale(-1 1)';
    var curlG = E('g', { 'class': 'nq-curl', transform: curlTr }, [
      E('path', { d: CURL_FILL, fill: C.coral }),
      E('path', { d: CURL_OPEN, fill: 'none', stroke: C.ink, 'stroke-width': f(LW), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })]);
    var shine = o.small ? [] : [E('g', { 'class': 'nq-shine', transform: flipAll < 0 ? 'scale(-1 1)' : undefined }, [
      E('path', { d: 'M-24.6 -55Q-23.4 -66 -16.4 -74.5', fill: 'none', stroke: C.sheen, 'stroke-width': '2.5', 'stroke-linecap': 'round' }),
      E('circle', { cx: '-12.2', cy: '-79.6', r: '1.3', fill: C.sheen })])];
    var face = [];
    if (!backView) {
      var eL = eyeNode('l', st.e, o, st.look, yaw, o.lid), eR = eyeNode('r', st.e, o, st.look, yaw, o.lid);
      face = [cheeksNode(o, yaw)].concat(eL, eR, [browNode('l', st.e, o, yaw), browNode('r', st.e, o, yaw), mouthNode(st.e, o, yaw, id)]);
    }
    var sc = scarfNodes(o, yaw, st.fl || 0, backView);
    var torsoKids = [
      E('clipPath', { id: clipId }, [E('path', { d: BODY_FILL })]),
      curlG,
      E('path', { 'class': 'nq-body', d: BODY_FILL, fill: C.coral }),
      E('g', { 'clip-path': 'url(#' + clipId + ')' }, [E('g', { 'class': 'nq-belly' }, [E('path', { d: bellyD, fill: C.sun, 'fill-rule': 'evenodd' })])].concat(shine)),
      E('path', { 'class': 'nq-outline', d: BODY_OPEN, fill: 'none', stroke: C.ink, 'stroke-width': f(LW), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
      sc[0],
      E('g', { 'class': 'nq-face' }, face),
      sc[1]
    ];
    var torso = E('g', { 'class': 'nq-torso nq-dot', transform: mStr(Mb) }, torsoKids);
    // ---- shadow, fx, props
    var lift = Math.max(0, b[1]);
    var shadow = E('ellipse', { 'class': 'nq-shadow', cx: f(b[0]), cy: '0.8', rx: f(Math.max(12, 31 - lift * 0.55)), ry: '2.3', fill: C.ink, opacity: f(Math.max(0.05, 0.13 - lift * 0.003)) });
    var fx = o.fx === false ? { back: [], front: [] } : fxNodes(st, R, o);
    var pr2 = o.props === false ? { back: [], mid: [] } : propNodes(st, R, o);
    var fxOp = st.fxA === undefined ? undefined : f(clamp(st.fxA, 0, 1));
    var fig = [
      E('g', { 'class': 'nq-legs' }, legsN),
      E('g', { 'class': 'nq-arms-back' }, limbsBack),
      torso,
      E('g', { 'class': 'nq-arms-front' }, limbsFront),
      E('g', { 'class': 'nq-props-mid' }, pr2.mid),
      E('g', { 'class': 'nq-hands' }, hands)
    ];
    var figure = E('g', { 'class': 'nq-figure' }, fig);
    var fxBack = E('g', { 'class': 'nq-fx-back', opacity: fxOp }, fx.back), fxFront = E('g', { 'class': 'nq-fx', opacity: fxOp }, fx.front);
    var layers = [shadow, E('g', { 'class': 'nq-props' }, pr2.back)];
    if (o.halo) layers.push(E('g', { 'class': 'nq-halo' }, [haloOf(E('g', {}, [fxBack, figure, fxFront]), o.halo, o.haloW || 2.6)]));
    layers.push(fxBack, figure, fxFront);
    var flip = (o.flip ? -1 : 1) * (backView ? -1 : 1);
    return E('g', { 'class': 'nuqta nq-pose nq-view-' + view, transform: flip < 0 ? 'scale(-1 1)' : undefined }, layers);
  }

  /* halo for dark grounds: the whole figure re-drawn in one colour with a thick outer stroke */
  function haloOf(n, col, w) {
    if (n.text !== undefined) return n;
    if (n.t === 'clipPath' || n.t === 'title' || (n.a && n.a['clip-path'])) return E('g');
    var a = {};
    for (var k in n.a) if (k !== 'class') a[k] = n.a[k];
    if (a['clip-path']) delete a['clip-path'];
    if (/^(path|ellipse|circle|rect)$/.test(n.t)) {
      var sw = parseFloat(a['stroke-width'] || 0);
      if (a.stroke && a.stroke !== 'none') { a.stroke = col; a['stroke-width'] = f(sw + 2 * w); }
      else { a.stroke = col; a['stroke-width'] = f(2 * w); }
      if (a.fill && a.fill !== 'none') a.fill = col;
      a['stroke-linejoin'] = 'round'; a['stroke-linecap'] = 'round';
      delete a.opacity;
    }
    if (n.t === 'g' && a.opacity) delete a.opacity;
    return E(n.t, a, n.k.map(function (c) { return haloOf(c, col, w); }));
  }

  function svgWrap(inner, o) {
    var w = o.size || o.width, h = o.size || o.height;
    var vb = o.viewBox || VB;
    var a = { xmlns: 'http://www.w3.org/2000/svg', viewBox: vb.map(f).join(' '), role: 'img', 'aria-label': o.label || 'نقطة أجيال' };
    if (w) { a.width = f(w); a.height = f(h * (vb[3] / vb[2])); }
    var kids = [E('title', {}, [txt(o.label || 'نقطة أجيال')])];
    if (o.bg) kids.push(E('rect', { x: f(vb[0]), y: f(vb[1]), width: f(vb[2]), height: f(vb[3]), fill: o.bg }));
    return E('svg', a, kids.concat(inner));
  }

  function svg(pose, opts) {
    var o = {};
    for (var k in (opts || {})) o[k] = opts[k];
    var st = typeof pose === 'object' ? resolve(pose) : getPose(pose || 'idle');
    if (o.expr) st.e = o.expr;
    if (o.look) st.look = o.look;
    if (o.small === undefined && o.size && o.size <= 64) o.small = true;
    if (o.props === undefined) o.props = true;
    return ser(svgWrap([build(st, o)], o));
  }

  /* ------------------------------------------------------------------ live controller */
  var SVGNS = 'http://www.w3.org/2000/svg';
  function mkEl(n) {
    if (n.text !== undefined) return document.createTextNode(n.text);
    var el = document.createElementNS(SVGNS, n.t);
    for (var k in n.a) if (n.a[k] !== undefined && n.a[k] !== null) el.setAttribute(k, n.a[k]);
    n.k.forEach(function (c) { el.appendChild(mkEl(c)); });
    return el;
  }
  function patch(el, o, n) {
    if (!o || o.t !== n.t || (o.text !== undefined) !== (n.text !== undefined)) {
      var nw = mkEl(n); el.parentNode.replaceChild(nw, el); return nw;
    }
    if (n.text !== undefined) { if (o.text !== n.text) el.nodeValue = n.text; return el; }
    var k;
    for (k in n.a) { if (n.a[k] !== o.a[k]) { if (n.a[k] === undefined || n.a[k] === null) el.removeAttribute(k); else el.setAttribute(k, n.a[k]); } }
    for (k in o.a) if (!(k in n.a) || n.a[k] === undefined) el.removeAttribute(k);
    if (o.k.length !== n.k.length) {
      while (el.firstChild) el.removeChild(el.firstChild);
      n.k.forEach(function (c) { el.appendChild(mkEl(c)); });
    } else {
      var ch = el.childNodes;
      for (var i = 0; i < n.k.length; i++) patch(ch[i], o.k[i], n.k[i]);
    }
    return el;
  }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function now() { return (root.performance && performance.now) ? performance.now() : Date.now(); }

  function create(container, opts) {
    opts = opts || {};
    var reduce = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) && opts.motion !== true;
    var o = { id: opts.id || ('nqc' + (++UID)), flip: !!opts.flip, view: opts.view || 'front', fx: opts.fx !== false, props: !!opts.props,
      halo: opts.halo || null, small: opts.small !== undefined ? opts.small : (opts.size && opts.size <= 64) };
    var S = { cur: getPose(opts.pose || 'idle'), from: null, to: null, t0: 0, dur: 0, expr: opts.expr || null,
      lid: 0, blinkT: -1, look: null, lookCur: null, sq: null, seq: null, breathe: opts.breathe !== false && !reduce,
      autoBlink: opts.blink !== false, nextBlink: now() + 1800 + Math.random() * 2000, raf: 0, dead: false };
    var label = opts.label || 'نقطة أجيال';
    var rootN = svgWrap([], { size: opts.size, label: label });
    var el = mkEl(rootN);
    el.setAttribute('class', 'nuqta-svg' + (opts.className ? ' ' + opts.className : ''));
    if (!opts.size) { el.style.width = '100%'; el.style.height = 'auto'; }
    el.style.overflow = 'visible';
    container.appendChild(el);
    var vnode = null, holder = null;

    function frame(t) {
      var st = S.cur;
      if (S.to) {
        var k = S.dur > 0 ? clamp((t - S.t0) / S.dur, 0, 1) : 1;
        st = mix(S.from, S.to, ease(k));
        if (k >= 1) { S.cur = S.to; S.to = null; st = S.cur; }
      }
      var ov = {};
      if (S.seq) st = S.seq.fn(t, st, ov) || st;
      var o2 = {}; for (var q in o) o2[q] = o[q];
      if (S.expr) st = Object.assign({}, st, { e: S.expr });
      // look
      if (S.look) {
        S.lookCur = S.lookCur || st.look.slice();
        S.lookCur[0] += (S.look[0] - S.lookCur[0]) * 0.2; S.lookCur[1] += (S.look[1] - S.lookCur[1]) * 0.2;
        st = Object.assign({}, st, { look: S.lookCur.slice() });
      }
      // blink
      if (S.autoBlink && t > S.nextBlink && S.blinkT < 0) { S.blinkT = t; S.nextBlink = t + 2600 + Math.random() * 3200; }
      if (S.blinkT >= 0) {
        var bk = (t - S.blinkT) / 170;
        if (bk >= 1) { S.blinkT = -1; o2.lid = 0; } else o2.lid = Math.sin(Math.PI * bk);
      }
      if (S.breathe && !S.seq) o2.breath = Math.sin(t / 1000 * Math.PI * 2 / 3.2);
      if (S.sq) {
        var sk = (t - S.sq.t0) / S.sq.ms;
        if (sk >= 1) S.sq = null; else o2.squash = S.sq.a * Math.sin(Math.PI * sk) * (1 - sk * 0.35);
      }
      for (var oo in ov) o2[oo] = ov[oo];
      var n = build(st, o2);
      if (!vnode) { holder = mkEl(n); el.appendChild(holder); }
      else holder = patch(holder, vnode, n);
      vnode = n;
    }
    function loop() {
      if (S.dead) return;
      frame(now());
      S.raf = root.requestAnimationFrame(loop);
    }
    frame(now());
    if (root.requestAnimationFrame) S.raf = root.requestAnimationFrame(loop);

    var api = {
      el: el,
      get pose() { return S.name || opts.pose || 'idle'; },
      setPose: function (name, ms) {
        var target = getPose(name);
        S.name = name; S.seq = null;
        ms = ms === undefined ? 260 : ms;
        if (reduce) ms = 0;
        var t = now();
        if (S.to) { var k = S.dur > 0 ? clamp((t - S.t0) / S.dur, 0, 1) : 1; S.cur = mix(S.from, S.to, ease(k)); }
        S.from = S.cur; S.to = target; S.t0 = t; S.dur = ms;
        if (!ms) { S.cur = target; S.to = null; }
        return api;
      },
      setExpr: function (name) { if (EXPR.indexOf(name) < 0) throw new Error('Nuqta: unknown expression ' + name); S.expr = name; return api; },
      blink: function () { S.blinkT = now(); return api; },
      look: function (dx, dy) { S.look = [clamp(dx || 0, -1, 1), clamp(dy || 0, -1, 1)]; return api; },
      squash: function (amount, ms) { S.sq = { a: amount === undefined ? 0.12 : amount, ms: ms || 320, t0: now() }; return api; },
      play: function (seq, po) { playSeq(seq, po || {}); return api; },
      stop: function () { if (S.seq) { S.cur = S.seq.last || S.cur; S.seq = null; } return api; },
      destroy: function () { S.dead = true; if (S.raf && root.cancelAnimationFrame) root.cancelAnimationFrame(S.raf); if (el.parentNode) el.parentNode.removeChild(el); },
      svg: function () { return el.outerHTML; }
    };

    function cyc(a, b) { var A = getPose(a), B = getPose(b); return function (ph) { return mix(A, B, 0.5 - 0.5 * Math.cos(ph * Math.PI * 2)); }; }
    function playSeq(name, po) {
      var speed = po.speed || 1, t0 = now(), base;
      if (reduce) { // a still, meaningful frame instead of a loop
        api.setPose({ walk: 'idle', run: 'run1', wave: 'wave', cheer: 'cheer', idle: 'idle' }[name] || 'idle', 0); return;
      }
      if (name === 'idle') { api.setPose('idle', po.ms || 300); S.look = null; return; }
      if (name === 'walk' || name === 'run') {
        var period = (name === 'run' ? 520 : 900) / speed, A2 = cyc(name === 'run' ? 'run1' : 'walk1', name === 'run' ? 'run2' : 'walk2');
        var startPose = S.cur;
        S.to = null; S.name = name;
        S.seq = { fn: function (t, cur, ov) {
          var el2 = t - t0, ph = el2 / period, p = A2(ph);
          var bob = Math.abs(Math.sin(ph * Math.PI * 2));
          p.b[1] += bob * (name === 'run' ? 3 : 1.4);
          p.curl += Math.sin(ph * Math.PI * 2 + 1) * (name === 'run' ? 5 : 3);
          p.fl = clamp(p.fl + Math.sin(ph * Math.PI * 4) * 0.25, 0, 1);
          ov.squash = (name === 'run' ? 0.05 : 0.025) * Math.cos(ph * Math.PI * 4);
          var blendIn = clamp(el2 / 220, 0, 1);
          if (blendIn < 1) p = mix(startPose, p, ease(blendIn));
          S.seq.last = p;
          return p;
        } };
        return;
      }
      if (name === 'wave') {
        api.setPose('wave', 280);
        S.seq = { fn: function (t, cur, ov) { ov.wave = Math.sin((t - t0) / 1000 * Math.PI * 2 * 1.6 * speed) * clamp((t - t0) / 300, 0, 1); S.seq.last = cur; return cur; } };
        return;
      }
      if (name === 'cheer') {
        var P1 = getPose('land'), P2 = getPose('cheer'), P3 = getPose('celebrate'), startC = S.cur;
        S.to = null; S.name = name;
        S.seq = { fn: function (t, cur, ov) {
          var el3 = (t - t0) * speed, per = 1100, ph = (el3 % per) / per, n = Math.floor(el3 / per), p;
          var top = n % 2 ? P3 : P2;
          if (ph < 0.22) p = mix(startC === null ? P1 : (n === 0 ? startC : (n % 2 ? P2 : P3)), P1, ease(ph / 0.22));
          else if (ph < 0.62) p = mix(P1, top, ease((ph - 0.22) / 0.4));
          else p = top;
          if (ph >= 0.22 && ph < 0.3) ov.squash = -0.08 * Math.sin(Math.PI * (ph - 0.22) / 0.08);
          if (ph < 0.22) ov.squash = 0.07 * Math.sin(Math.PI * ph / 0.22);
          S.seq.last = p;
          return p;
        } };
        return;
      }
      throw new Error('Nuqta: unknown sequence ' + name);
    }
    if (opts.play) api.play(opts.play);
    return api;
  }

  /* ------------------------------------------------------------------ separated parts (for animators) */
  function parts() {
    var o = { props: false, fx: false };
    var st = getPose('idle');
    var out = {};
    function wrapP(inner, vb) { return ser(svgWrap(inner, { viewBox: vb, label: 'نقطة أجيال' })); }
    out.body = wrapP([E('path', { 'class': 'nq-body', d: SILHOUETTE, fill: C.coral, stroke: C.ink, 'stroke-width': f(MODEL.line), 'stroke-linejoin': 'round' })], [-36, -106, 72, 92]);
    out.curl = wrapP([E('clipPath', { id: 'nqp-c' }, [E('rect', { x: '-20', y: '-110', width: '50', height: '25' })]), E('g', { 'class': 'nq-curl', 'clip-path': 'url(#nqp-c)' }, [E('path', { d: CURL_FILL, fill: C.coral }), E('path', { d: CURL_OPEN, fill: 'none', stroke: C.ink, 'stroke-width': f(MODEL.line), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })])], [-14, -106, 40, 30]);
    var bt = MODEL.belly.top, th = MODEL.belly.tipH, tx = halfW(th, 1), kc = (tx * tx + th * th - bt * bt) / (2 * (th - bt)), rr = kc - bt;
    out.belly = wrapP([E('clipPath', { id: 'nqp-b' }, [E('path', { d: BODY_FILL })]), E('g', { 'clip-path': 'url(#nqp-b)' }, [E('path', { 'class': 'nq-belly', d: 'M-45 -12H45V-' + f(kc + rr + 4) + 'H-45Z' + 'M' + f(-rr) + ' ' + f(-kc) + 'A' + f(rr) + ' ' + f(rr) + ' 0 1 0 ' + f(rr) + ' ' + f(-kc) + 'A' + f(rr) + ' ' + f(rr) + ' 0 1 0 ' + f(-rr) + ' ' + f(-kc) + 'Z', fill: C.sun, 'fill-rule': 'evenodd' })]),
      E('path', { d: BODY_OPEN, fill: 'none', stroke: C.ink, 'stroke-width': '0.6', 'stroke-dasharray': '2 2', opacity: '.5' })], [-36, -50, 72, 36]);
    var sc = scarfNodes(o, 0, 0, false);
    out.scarf = wrapP(sc, [-48, -58, 96, 30]);
    var eyes = [], ex = 0;
    ['smile', 'wow', 'wink', 'calm', 'laugh'].forEach(function (e) {
      var g = eyeNode('l', e, o, [0, 0], 0).concat(eyeNode('r', e, o, [0, 0], 0), [browNode('l', e, o, 0), browNode('r', e, o, 0)]);
      eyes.push(E('g', { 'class': 'nq-eyes-' + e, transform: 'translate(' + f(ex) + ' 0)' }, g)); ex += 36;
    });
    eyes.push(E('g', { 'class': 'nq-eyes-blink', transform: 'translate(' + f(ex) + ' 0)' }, eyeNode('l', 'smile', o, [0, 0], 0, 0.55).concat(eyeNode('r', 'smile', o, [0, 0], 0, 0.55))));
    out.eyes = wrapP(eyes, [-20, -82, 36 * 6 + 4, 30]);
    var mouths = [], mx = 0;
    EXPR.forEach(function (e) { mouths.push(E('g', { transform: 'translate(' + f(mx) + ' 0)' }, [mouthNode(e, o, 0, 'nqp-' + e)])); mx += 24; });
    out.mouths = wrapP(mouths, [-12, -60, 24 * 8, 16]);
    GESTURES.forEach(function (g) {
      out['glove_' + g] = wrapP([gloveNode('r', g, g === 'thumbs' ? [-8, 0] : [0, 0], g === 'thumbs' ? 0 : -90, false, o, g === 'hold' ? 'brush' : null)], g === 'hold' ? [-34, -26, 52, 32] : g === 'point' ? [-12, -28, 24, 34] : g === 'thumbs' ? [-13, -16, 26, 26] : [-13, -26, 26, 32]);
    });
    var hz = hose([0, -23], [12.4, -8.8], MODEL.leg.len, -1);
    out.leg = wrapP([E('path', { 'class': 'nq-leg-r', d: hz.d, fill: 'none', stroke: C.ink, 'stroke-width': f(MODEL.leg.tube), 'stroke-linecap': 'round' }), shoeNode('r', hz.end, 0, 1, o)], [-6, -28, 36, 30]);
    out.shoe = wrapP([shoeNode('r', [0, 0], 0, 1, o)], [-12, -3, 30, 14]);
    return out;
  }

  root.Nuqta = {
    C: C, MODEL: MODEL, VB: VB, GESTURES: GESTURES, EXPR: EXPR,
    POSES: POSE_NAMES.reduce(function (m, k) { m[k] = POSES[k]; return m; }, {}),
    svg: svg, create: create, parts: parts,
    _build: build, _pose: getPose, _mix: mix, _ser: ser, _wrap: svgWrap, silhouette: SILHOUETTE
  };
})(typeof window !== 'undefined' ? window : this);
