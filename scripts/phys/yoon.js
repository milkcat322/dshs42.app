/* 일반물리학Ⅱ 윤석민T 5 · 6 · 7 (마이컬슨 간섭계 · 얇은 막 간섭 · 호위겐스의 원리)의 그림.
   scripts/phys/yoon.js — build-phys.mjs 가 phys2.html 끝에 넣습니다. 여기서 고치고 다시 만드세요.
   그리기 도구(sim · ln · ar · tx …)와 색(C)은 원본 노트의 것(window.__P)을 그대로 씁니다. */
(function () {
'use strict';
var P = window.__P; if (!P) return;
var sim = P.sim, drag = P.drag, ln = P.ln, ar = P.ar, dot = P.dot, tx = P.tx, curve = P.curve, wavy = P.wavy, rr = P.rr, C = P.C, rgba = P.rgba, $ = P.$, $$ = P.$$, clamp = P.clamp;
var PI = Math.PI, TAU = 2 * PI;

/* ── 작은 도구 ── */
function ring(c, x, y, r, col, w, dash) { if (r <= 0) return; c.beginPath(); c.setLineDash(dash || []); c.arc(x, y, r, 0, TAU); c.strokeStyle = col; c.lineWidth = w || 1.4; c.stroke(); c.setLineDash([]); }
function num(c, n, x, y, col, r) { r = r || 8; dot(c, x, y, r, C.surface); ring(c, x, y, r, col, 1.4); tx(c, '' + n, x, y + 0.5, col, r * 1.4, 'center', 700); }
function arcp(c, x, y, r, a0, a1, ccw, col, w) { c.beginPath(); c.arc(x, y, r, a0, a1, ccw); c.strokeStyle = col; c.lineWidth = w || 1.8; c.stroke(); }
// 45° 로 기운 판 (반거울 유리 · 보상판)
function slab(c, cx, cy, len, th, fill, stroke, w) { c.save(); c.translate(cx, cy); c.rotate(-PI / 4); c.beginPath(); c.rect(-len / 2, -th / 2, len, th); c.fillStyle = fill; c.fill(); c.strokeStyle = stroke; c.lineWidth = w || 1.4; c.stroke(); c.restore(); }
// 거울 뒷면의 빗금 (nx, ny = 뒷면 쪽)
function hatch(c, x1, y1, x2, y2, nx, ny) { var L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.floor(L / 9)), ux = (x2 - x1) / L, uy = (y2 - y1) / L; for (var i = 0; i <= n; i++) { var x = x1 + ux * L * i / n, y = y1 + uy * L * i / n; ln(c, x, y, x + nx * 8 + ux * 5, y + ny * 8 + uy * 5, C.ink, 1.1); } }

/* ── 빛의 색: 파장별 세기 → 화면 색 (CIE 1931 색 맞춤 함수의 근사식) ── */
function gs(l, m, s1, s2) { var t = (l - m) / (l < m ? s1 : s2); return Math.exp(-0.5 * t * t); }
function cmf(l) {
  var x = 1.056 * gs(l, 599.8, 37.9, 31.0) + 0.362 * gs(l, 442.0, 16.0, 26.7) - 0.065 * gs(l, 501.1, 20.4, 26.2);
  var y = 0.821 * gs(l, 568.8, 46.9, 40.5) + 0.286 * gs(l, 530.9, 16.3, 31.1);
  var z = 1.217 * gs(l, 437.0, 11.8, 36.0) + 0.681 * gs(l, 459.0, 26.0, 13.8);
  return [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.2040 * y + 1.0570 * z];
}
var LAM = [], WR = [], WG = [], WB = [];
(function () {
  var s = [0, 0, 0], l, k, i;
  for (l = 390; l <= 710; l += 5) { k = cmf(l); LAM.push(l); WR.push(k[0]); WG.push(k[1]); WB.push(k[2]); s[0] += k[0]; s[1] += k[1]; s[2] += k[2]; }
  for (i = 0; i < LAM.length; i++) { WR[i] /= s[0]; WG[i] /= s[1]; WB[i] /= s[2]; }   // 모든 파장이 다 있으면 흰색
})();
function enc(v) { return Math.round(255 * Math.pow(v <= 0 ? 0 : v >= 1 ? 1 : v, 1 / 2.2)); }
// 파장 λ(nm)의 세기가 f(λ) (0~1) 인 빛이 섞인 색
function mix(f) { var r = 0, g = 0, b = 0, v; for (var i = 0; i < LAM.length; i++) { v = f(LAM[i]); r += WR[i] * v; g += WG[i] * v; b += WB[i] * v; } return 'rgb(' + enc(r) + ',' + enc(g) + ',' + enc(b) + ')'; }
// 한 파장의 색 (무지개 띠)
var HUE = {};
function hue(l, a) {
  l = Math.round(l); var h = HUE[l];
  if (!h) { var k = cmf(l), m = Math.max(k[0], k[1], k[2], 1e-6), e = clamp((l - 380) / 50, 0.3, 1) * clamp((730 - l) / 70, 0.3, 1); h = HUE[l] = [enc(Math.max(0, k[0]) / m * e), enc(Math.max(0, k[1]) / m * e), enc(Math.max(0, k[2]) / m * e)]; }
  return 'rgba(' + h[0] + ',' + h[1] + ',' + h[2] + ',' + (a === undefined ? 1 : a) + ')';
}
// 레이저(단색광 633 nm)의 밝기 I (0~1)
var LAS = 633;
function las(I) { var e = Math.pow(clamp(I, 0, 1), 1 / 2.2); return 'rgb(' + Math.round(16 + 239 * e) + ',' + Math.round(10 + 58 * e) + ',' + Math.round(10 + 22 * e) + ')'; }

/* ── 마이컬슨 간섭계의 스크린 ──
   st = { src: 'mono' | 'white', comp: 보상판, th: 거울 기울기(0~1), dl: 광로차(nm) }, u = 스크린 위의 자리(-1 ~ 1) */
var KT = 3400;   // 기울기 1 일 때 원 가장자리에서 더해지는 광로차 (nm)
function glass(l) { return 60000 * 4200 * (1 / (l * l) - 1 / (550 * 550)); }   // 보상판이 없을 때 남는 유리 항 2d·(n(λ) − n(550 nm)), 2d = 60 μm
function opd(st, u, l) { return st.dl + u * KT * st.th + (st.src === 'white' && !st.comp ? glass(l) : 0); }
function bright(p, l) { var k = Math.cos(PI * p / l); return k * k; }   // 광로차 p 가 파장의 정수배면 1 (보강)
function scrColor(st, u) { return st.src === 'mono' ? las(bright(opd(st, u, LAS), LAS)) : mix(function (l) { return bright(opd(st, u, l), l); }); }
function paintDisc(c, st, cx, cy, R, step) {
  for (var px = -R; px < R; px += step) { var m = px + step / 2, h = Math.sqrt(Math.max(0, R * R - m * m)); c.fillStyle = scrColor(st, m / R); c.fillRect(cx + px, cy - h, step + 0.6, 2 * h); }
}
var CASES = {
  m0: { src: 'mono', comp: false, th: 0, dl: 0 },
  m1: { src: 'mono', comp: false, th: 0.55, dl: 0 },
  w0: { src: 'white', comp: false, th: 0, dl: 0 },
  w1: { src: 'white', comp: true, th: 0, dl: 0 },
  w2: { src: 'white', comp: true, th: 0.55, dl: 0 }
};
// 표 안의 작은 스크린 (한 번만 그림)
$$('canvas.mdisc').forEach(function (cv) {
  var st = CASES[cv.dataset.k]; if (!st) return;
  var c = cv.getContext('2d'), R = cv.width / 2;
  c.fillStyle = '#0c0c10'; c.fillRect(0, 0, cv.width, cv.height); paintDisc(c, st, R, R, R - 5, 1);
});

/* ═══ 5. 마이컬슨 간섭계 — 장치와 45° ═══ */
(function () {
  var s0 = 1, OX = 196, OY = 204, U = 15, L1 = 8, L2 = 10, SY = 358;
  var S = sim('mi1', 560, 392, function (c) {
    var hx = OX + s0 * U, hy = OY - s0 * U, m1 = OY - L1 * U, m2 = OX + L2 * U, W = 3.3 * U;
    // 빛이 지나가는 자리 (평행광)
    c.fillStyle = rgba(C.proof, 0.11); c.fillRect(66, OY - W, m2 - 66, 2 * W); c.fillRect(OX - W, m1, 2 * W, SY - m1);
    // 레이저
    rr(c, 8, OY - 18, 58, 36, 5); c.fillStyle = C.surface; c.fill(); c.strokeStyle = C.ink; c.lineWidth = 1.5; c.stroke(); tx(c, '레이저', 37, OY, C.ink, 13, 'center', 600);
    // 거울 · 반거울 · 스크린
    ln(c, OX - 66, m1, OX + 66, m1, C.ink, 3.4); tx(c, 'M₁', OX + 76, m1 - 1, C.ink, 15, 'left', 600);
    ln(c, OX - 58, m1 - 11, OX + 58, m1 + 11, rgba(C.proof, 0.8), 1.4, [4, 3]); tx(c, 'θ', OX - 70, m1 - 15, C.proof, 14, 'center', 600);
    ln(c, m2, OY - 66, m2, OY + 66, C.ink, 3.4); tx(c, 'M₂', m2 + 10, OY - 56, C.ink, 15, 'left', 600);
    ln(c, OX - 64, OY + 64, OX + 64, OY - 64, C.ink, 2.4); tx(c, '반거울', OX - 70, OY + 76, C.ink, 13.5, 'right', 600);
    arcp(c, OX - 64, OY + 64, 24, -PI / 4, 0, false, C.muted, 1.1); ln(c, OX - 64, OY + 64, OX - 30, OY + 64, C.muted, 1.1, [2, 3]); tx(c, '45°', OX - 34, OY + 51, C.muted, 12.5);
    ln(c, OX - 104, SY, OX + 104, SY, C.ink, 2.8); tx(c, '스크린', OX + 112, SY, C.ink, 13.5, 'left', 600);
    // 스크린에서 s 만큼 옮기면 반거울과 만나는 점은 가로로 s, 세로로 s
    if (Math.abs(s0) > 0.12) {
      ln(c, OX, OY, hx, OY, C.ext, 1.5, [3, 3]); ln(c, hx, OY, hx, hy, C.ext, 1.5, [3, 3]);
      tx(c, 's', (OX + hx) / 2, OY + (s0 > 0 ? 12 : -12), C.ext, 13.5, 'center', 700); tx(c, 's', hx + (s0 > 0 ? 13 : -13), (OY + hy) / 2, C.ext, 13.5, 'center', 700);
    }
    // 고른 빛: 들어오는 빛 → 위쪽 팔(빨강) · 오른쪽 팔(파랑)
    ar(c, 66, hy, hx - 1, hy, C.ink, 2, 9);
    ar(c, hx - 7, hy, hx - 7, m1 + 2, C.cond, 2.2, 9); ar(c, hx - 2, m1 + 2, hx - 2, SY - 3, C.cond, 2.2, 9);
    ar(c, hx, hy + 3, m2 - 2, hy + 3, C.def, 2.2, 9); ar(c, m2 - 2, hy + 8, hx + 4, hy + 8, C.def, 2.2, 9); ar(c, hx + 4, hy + 8, hx + 4, SY - 3, C.def, 2.2, 9);
    tx(c, 'L₁', hx - 16, (hy + m1) / 2, C.cond, 16, 'right', 700); tx(c, 'L₂', (hx + m2) / 2 + 20, hy + 25, C.def, 16, 'center', 700);
    dot(c, hx, hy, 3.6, C.ink);
    dot(c, hx + 1, SY, 7.5, C.ext); tx(c, '↔', hx + 1, SY + 19, C.ext, 14, 'center', 700);
    // 읽기
    var x0 = m2 + 26, a = L1 - s0, b = L2 - s0;
    tx(c, '스크린 위의 점', x0, 96, C.ext, 13, 'left', 600); tx(c, 's = ' + (s0 >= 0 ? '+' : '−') + Math.abs(s0).toFixed(1) + ' cm', x0, 116, C.ext, 14, 'left', 700);
    tx(c, 'L₁ = ' + L1 + ' − s = ' + a.toFixed(1) + ' cm', x0, 250, C.cond, 14, 'left', 600);
    tx(c, 'L₂ = ' + L2 + ' − s = ' + b.toFixed(1) + ' cm', x0, 274, C.def, 14, 'left', 600);
    ln(c, x0, 291, x0 + 172, 291, C.line, 1.2);
    tx(c, '2|L₂ − L₁| = ' + (2 * Math.abs(b - a)).toFixed(1) + ' cm', x0, 310, C.ink, 15.5, 'left', 700);
    tx(c, '← 어디서나 같다', x0, 334, C.proof, 13.5, 'left', 700);
  });
  if (S) drag(S, null, function (p) { s0 = Math.round(clamp((p.x - OX) / U, -3, 3) * 10) / 10; });
})();

/* ═══ 간섭무늬 네 가지 ═══ */
(function () {
  var D = 128;
  function make(fn) {
    var cv = document.createElement('canvas'); cv.width = cv.height = D;
    var x = cv.getContext('2d'), im = x.createImageData(D, D), i = 0, px, py, e;
    for (py = 0; py < D; py++) for (px = 0; px < D; px++) { e = Math.pow(fn((px + 0.5) / D * 2 - 1, (py + 0.5) / D * 2 - 1), 1 / 2.2); im.data[i++] = 16 + 239 * e; im.data[i++] = 10 + 58 * e; im.data[i++] = 10 + 22 * e; im.data[i++] = 255; }
    x.putImageData(im, 0, 0); return cv;
  }
  function c2(p) { var k = Math.cos(PI * p); return k * k; }
  var pat = [
    make(function () { return 0.72; }),
    make(function (u) { return c2(u * 3.3); }),
    make(function (u, v) { return c2(2.5 * (u * u + v * v)); }),
    make(function (u, v) { return c2(1.45 * ((u + 0.72) * (u + 0.72) + v * v)); })
  ];
  var T = ['평행광 (정렬 O)', '평행광 (정렬 ✕)', '점광원 (정렬 O)', '점광원 (정렬 ✕)'];
  sim('mipat', 560, 356, function (c) {
    for (var i = 0; i < 4; i++) {
      var cx = 70 + 140 * i, sy = 172, e = sy - 2;
      tx(c, T[i], cx, 14, C.ink, 13.5, 'center', 700);
      ln(c, cx - 56, sy, cx + 56, sy, C.ink, 2);
      if (i === 0) {
        ln(c, cx - 44, 46, cx + 32, 46, C.ink, 2.6); tx(c, 'M₁', cx + 38, 46, C.ink, 12.5); ln(c, cx - 44, 82, cx + 32, 82, C.ink, 2.6); tx(c, 'M₂', cx + 38, 82, C.ink, 12.5);
        ar(c, cx - 32, 46, cx - 32, e, C.cond, 1.9, 8); ar(c, cx + 4, 46, cx + 4, e, C.cond, 1.9, 8); ar(c, cx - 16, 82, cx - 16, e, C.def, 1.9, 8); ar(c, cx + 20, 82, cx + 20, e, C.def, 1.9, 8);
        tx(c, '스크린', cx + 56, sy + 12, C.muted, 11.5, 'right');
      } else if (i === 1) {
        ln(c, cx - 44, 40, cx + 36, 54, C.ink, 2.6); tx(c, 'M₁', cx + 41, 57, C.ink, 12.5); ln(c, cx - 44, 86, cx + 32, 86, C.ink, 2.6); tx(c, 'M₂', cx + 38, 86, C.ink, 12.5);
        ar(c, cx - 34, 86, cx - 34, e, C.def, 1.9, 8); ar(c, cx + 12, 86, cx + 12, e, C.def, 1.9, 8);
        ar(c, cx - 2, 47.5, cx - 28, e, C.cond, 1.9, 8); ar(c, cx + 34, 53.5, cx + 8, e, C.cond, 1.9, 8);
        tx(c, '2θ', cx - 9, 140, C.proof, 13, 'center', 700);
        tx(c, 'D sin2θ', cx, sy + 14, C.proof, 12.5, 'center', 700); tx(c, '경로차 존재!', cx, sy + 30, C.proof, 12.5, 'center', 700);
      } else if (i === 2) {
        ln(c, cx, 40, cx - 44, sy, C.cond, 1.9); ln(c, cx, 40, cx + 44, sy, C.cond, 1.9); ln(c, cx, 72, cx - 32, sy, C.def, 1.9); ln(c, cx, 72, cx + 32, sy, C.def, 1.9);
        dot(c, cx, 40, 3, C.cond); dot(c, cx, 72, 3, C.def); tx(c, 'M₁', cx + 9, 36, C.ink, 12.5); tx(c, 'M₂', cx + 12, 72, C.ink, 12.5);
      } else {
        ln(c, cx + 24, 44, cx - 24, sy, C.cond, 1.9); ln(c, cx + 24, 44, cx + 40, sy, C.cond, 1.9); ln(c, cx - 6, 72, cx - 38, sy, C.def, 1.9); ln(c, cx - 6, 72, cx + 28, sy, C.def, 1.9);
        dot(c, cx + 24, 44, 3, C.cond); dot(c, cx - 6, 72, 3, C.def); tx(c, 'M₁', cx + 32, 40, C.ink, 12.5); tx(c, 'M₂', cx - 36, 68, C.ink, 12.5);
      }
      // 스크린에 보이는 무늬
      var R = 46, cy = 262;
      c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip(); c.drawImage(pat[i], cx - R, cy - R, 2 * R, 2 * R); c.restore(); ring(c, cx, cy, R, C.ink, 1.5);
    }
    tx(c, '⇒ 보강, 상쇄 티 ✕', 70, 330, C.ink, 13, 'center', 600);
    var bx0 = 70 + 280 - 54, bx1 = 70 + 420 + 54;
    ln(c, bx0, 320, bx1, 320, C.proof, 1.6); ln(c, bx0, 313, bx0, 320, C.proof, 1.6); ln(c, bx1, 313, bx1, 320, C.proof, 1.6);
    tx(c, '무늬의 형태만. 계산 어려움.', (bx0 + bx1) / 2, 338, C.proof, 13, 'center', 600);
  });
})();

/* ═══ 보상판 ═══
   빛이 유리(반거울) · 보상판에서 굴절해 꺾이는 길을 스넬 법칙으로 그대로 따라간다.
   굴절이 잘 보이게 판을 실제보다 두껍게 그렸다 (n = 1.5). */
(function () {
  var why = document.getElementById('w-mc'), k = Math.SQRT1_2, NG = 1.5;
  function dt(a, b) { return a[0] * b[0] + a[1] * b[1]; }
  function hit(p, d, q, nv) { var t = ((q[0] - p[0]) * nv[0] + (q[1] - p[1]) * nv[1]) / dt(d, nv); return [p[0] + t * d[0], p[1] + t * d[1]]; }
  function refr(d, nv, n1, n2) {   // 굴절 (nv 는 면의 법선, 방향은 상관없음)
    var nn = dt(nv, d) < 0 ? nv : [-nv[0], -nv[1]], ci = -dt(nn, d), e = n1 / n2, k2 = 1 - e * e * (1 - ci * ci), f = e * ci - Math.sqrt(Math.max(0, k2));
    return [e * d[0] + f * nn[0], e * d[1] + f * nn[1]];
  }
  function refl(d, nv) { var t = 2 * dt(d, nv); return [d[0] - t * nv[0], d[1] - t * nv[1]]; }
  var NV = [k, k];   // 45° 판의 법선 (오른쪽 아래)
  function faces(cx, cy, th) { return { f: [cx - th / 2 * k, cy - th / 2 * k], b: [cx + th / 2 * k, cy + th / 2 * k] }; }   // 앞면(왼쪽 위) · 뒷면(오른쪽 아래, 반사막)
  // 판을 지나는 길: 들어간 점 · 나온 점 · 나온 방향
  function through(p, d, F, first, second) { var A = hit(p, d, F[first], NV), d1 = refr(d, NV, 1, NG), B = hit(A, d1, F[second], NV); return { a: A, b: B, d: refr(d1, NV, NG, 1) }; }
  function mid(c, P, Q, col) { var x = (P[0] + Q[0]) / 2, y = (P[1] + Q[1]) / 2, L = Math.hypot(Q[0] - P[0], Q[1] - P[1]); ar(c, x - (Q[0] - P[0]) / L * 6, y - (Q[1] - P[1]) / L * 6, x + (Q[0] - P[0]) / L * 6, y + (Q[1] - P[1]) / L * 6, col, 2.2, 9); }
  function seg(c, P, Q, col, w, arrow) { ln(c, P[0], P[1], Q[0], Q[1], col, w || 2.2); if (arrow) mid(c, P, Q, col); }
  sim('mi3', 440, 330, function (c) {
    var GX = 166, GY = 164, TH = 26, MX = 392, MY = 44, SY = 304, KX = 292, SH = 5, cnt = !!(why && why.classList.contains('open'));
    var G = faces(GX, GY, TH);
    // 들어오는 빛 → 유리 앞면에서 꺾여 들어가 뒷면 반사막에서 둘로 나뉨
    var S = [60, GY], A = hit(S, [1, 0], G.f, NV), d1 = refr([1, 0], NV, 1, NG), B = hit(A, d1, G.b, NV);
    // 위쪽 팔: 반사막에서 반사 → 유리를 다시 지나 위로 → 거울 → 내려와 유리를 한 번 더 지남
    var d2 = refl(d1, NV), Cp = hit(B, d2, G.f, NV), up = refr(d2, NV, NG, 1), M1 = [Cp[0] + up[0] * (MY - Cp[1]) / up[1], MY];
    var r1 = through([M1[0] - SH, MY], [0, 1], G, 'f', 'b'), R1s = [r1.b[0] + r1.d[0] * (SY - 3 - r1.b[1]) / r1.d[1], SY - 3];
    // 오른쪽 팔: 반사막을 통과 → 보상판을 지나 거울 → 보상판을 다시 지나 반사막 바깥에서 반사 → 아래로
    var t0 = refr(d1, NV, NG, 1), K = faces(KX, B[1], TH), k1 = through(B, t0, K, 'f', 'b'), M2 = [MX, k1.b[1] + k1.d[1] * (MX - k1.b[0]) / k1.d[0]];
    var k2 = through([MX, M2[1] - SH], [-1, 0], K, 'b', 'f'), R2 = hit(k2.b, k2.d, G.b, NV), R2s = [R2[0], SY - 3];
    // 거울 두 개 · 스크린
    ln(c, 124, MY, 252, MY, C.ink, 2.8); hatch(c, 124, MY, 252, MY, 0, -1); tx(c, '거울', 262, MY - 6, C.ink, 13.5, 'left', 600);
    ln(c, MX, 98, MX, 232, C.ink, 2.8); hatch(c, MX, 98, MX, 232, 1, 0); tx(c, '거울', MX + 4, 82, C.ink, 13.5, 'center', 600);
    ln(c, 104, SY, 280, SY, C.ink, 2.6); tx(c, '스크린', 288, SY, C.ink, 13.5, 'left', 600);
    // 유리(반거울) · 보상판
    slab(c, GX, GY, 124, TH, rgba(C.def, 0.12), C.ink, 1.4);
    ln(c, G.b[0] - 62 * k, G.b[1] + 62 * k, G.b[0] + 62 * k, G.b[1] - 62 * k, C.ink, 3.6);   // 반사막 (뒷면)
    slab(c, KX, B[1], 108, TH, rgba(C.ext, 0.14), C.ext, 1.8); tx(c, '보상판', KX + 32, B[1] + 64, C.ext, 13.5, 'center', 700);
    tx(c, '유리', GX - 66, GY + 72, C.ink, 13.5, 'center', 600); tx(c, 'n', GX + 62, GY - 56, C.ink, 15, 'center', 600);
    var dx = GX - 50 * k, dy = GY + 50 * k; ar(c, dx - 5 * k, dy - 5 * k, dx - 14 * k, dy - 14 * k, C.muted, 1.3, 6); ar(c, dx + 5 * k, dy + 5 * k, dx + 14 * k, dy + 14 * k, C.muted, 1.3, 6); tx(c, 'd', dx - 22, dy - 16, C.muted, 14, 'center', 600);
    // 레이저
    rr(c, 6, GY - 18, 54, 36, 5); c.fillStyle = C.surface; c.fill(); c.strokeStyle = C.ink; c.lineWidth = 1.5; c.stroke(); tx(c, '레이저', 33, GY, C.ink, 12.5, 'center', 600);
    tx(c, '백색광', 33, GY + 33, C.ext, 13, 'center', 700); tx(c, '⇒ 보상판 필요', 33, GY + 51, C.ext, 12, 'center', 600);
    // 빛: 들어오는 빛(검정) → 위쪽 팔(빨강) · 오른쪽 팔(파랑)
    seg(c, S, A, C.ink, 2, true); seg(c, A, B, C.ink, 2);
    seg(c, B, Cp, C.cond, 2.2); seg(c, Cp, M1, C.cond, 2.2, true); seg(c, [M1[0] - SH, MY], r1.a, C.cond, 2.2, true); seg(c, r1.a, r1.b, C.cond, 2.2); ar(c, r1.b[0], r1.b[1], R1s[0], R1s[1], C.cond, 2.2, 9);
    seg(c, B, k1.a, C.def, 2.2, true); seg(c, k1.a, k1.b, C.def, 2.2); seg(c, k1.b, M2, C.def, 2.2);
    seg(c, [MX, M2[1] - SH], k2.a, C.def, 2.2, true); seg(c, k2.a, k2.b, C.def, 2.2); seg(c, k2.b, R2, C.def, 2.2, true); ar(c, R2[0], R2[1], R2s[0], R2s[1], C.def, 2.2, 9);
    tx(c, 'L₁', M1[0] - 14, 94, C.cond, 16, 'right', 700); tx(c, 'L₂', 352, M2[1] + 22, C.def, 16, 'center', 700);
    if (cnt) {   // 유리를 지나는 횟수: 판 안의 길 옆에 번호
      var lab = function (n, P, Q, col, side) { num(c, n, (P[0] + Q[0]) / 2 + side * 13 * k, (P[1] + Q[1]) / 2 - side * 13 * k, col, 8); };
      num(c, 1, A[0] - 13, A[1] - 13, C.ink, 8); num(c, 2, Cp[0] - 17, Cp[1] - 14, C.cond, 8); num(c, 3, r1.b[0] - 15, r1.b[1] + 17, C.cond, 8);   // 유리: 들어가는 · 나오는 자리 옆
      lab(2, k1.a, k1.b, C.ext, 1.25); lab(3, k2.a, k2.b, C.ext, -1.25);
      tx(c, '반사막', GX + 66, GY - 28, C.muted, 12, 'left');
      tx(c, '위쪽 팔: 유리 ①②③', 300, 250, C.cond, 12.5, 'left', 700);
      tx(c, '오른쪽 팔: 유리 ①', 300, 268, C.def, 12.5, 'left', 700); tx(c, '+ 보상판 ②③', 322, 285, C.ext, 12.5, 'left', 700);
    }
  });
})();

/* ═══ 스크린에 무엇이 보이나 ═══ */
(function () {
  var eTh = $('#miTh'), eDl = $('#miDl'), eComp = $('#miComp'), ePlay = $('#miPlay'), msg = $('#miMsg'); if (!eTh || !eDl) return;
  var st = { src: 'mono', comp: false, th: 0, dl: 0 }, play = false, hold = 0;
  function sgn(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v)); }
  function text() {
    var al = st.th < 0.005, d = Math.round(st.dl);
    if (st.src === 'mono') {
      var p = st.dl / LAS, fr = Math.abs(p - Math.round(p)), s = fr < 0.08 ? '보강 → 전체가 밝다' : fr > 0.42 ? '상쇄 → 전체가 어둡다' : '보강과 상쇄 사이 → 중간 밝기';
      if (al) return '<b>단색광 · 정렬 O</b> — 빛이 겹치는 영역 어디서나 광로차가 같아서 화면 <b>전체가 함께</b> 밝아지거나 어두워진다. 줄무늬는 없다. 지금 광로차 ' + sgn(d) + ' nm = ' + p.toFixed(2) + 'λ : ' + s + '. 거울을 λ/2 움직이면(광로차 λ) 밝음 → 어두움 → 밝음을 한 번 지난다.';
      return '<b>단색광 · 정렬 ✕</b> — 거울이 기울어 좌우 위치마다 광로차가 다르다. 광로차가 같은 점을 이으면 직선이라 <b>평행한 줄무늬</b>가 생긴다. 이웃한 밝은 줄 사이에서 광로차가 λ만큼 차이 나므로 Δx·sin2θ = λ → <b>줄 간격 Δx = λ / sin2θ ≈ λ / 2θ</b>. 더 기울이면(θ↑) 줄이 촘촘해진다. 거울을 움직이면 줄무늬가 옆으로 흘러간다.';
    }
    if (!st.comp) return al
      ? '<b>백색광 · 정렬 O · 보상판 ✕</b> — 유리에서 굴절률이 파장마다 달라, 파장마다 보강 · 상쇄 정도가 다르다(오른쪽 그래프). 그래도 어느 위치에서나 그 결과가 같아서 전체가 <b>한 가지 색조</b>로 보인다. 거울을 움직여도 색조만 바뀔 뿐, 모든 색을 한꺼번에 보강시킬 수 없다 — 흰색이 되지 않는다.'
      : '<b>백색광 · 보상판 ✕ · 기울임</b> — 색마다 광로차가 0이 되는 자리가 서로 달라 흰 줄이 생기지 않는다. 색 줄무늬가 서로 어긋나게 겹쳐 흐릿하다.';
    if (al) return Math.abs(d) <= 12
      ? '<b>백색광 · 정렬 O · 보상판 O · 광로차 0</b> — 모든 파장의 광로차가 0이라 모든 색이 동시에 보강된다 → 전체가 <b>밝은 백색</b>.'
      : '<b>백색광 · 정렬 O · 보상판 O</b> — 모든 색의 광로차가 ' + sgn(d) + ' nm로 같지만 0이 아니라서, 어떤 색에겐 정수배(보강)이고 어떤 색에겐 반정수배(상쇄)다 → 전체가 한 가지 색조. 예) 660 nm이면 빨강(660 nm)은 1파장이라 보강, 파랑(440 nm)은 1.5파장이라 상쇄.';
    return '<b>백색광 · 보상판 O · 기울임</b> — 위치마다 광로차가 다르다. 광로차가 0인 곳은 모든 색이 보강되어 <b>흰 줄</b>, 그 양옆은 줄 간격 Δx = λ / sin2θ가 색마다 달라(빨강이 넓고 파랑이 좁음) <b>색 띤 줄무늬</b>, 더 멀어지면 색이 섞여 흐려진다.';
  }
  function upd(quick) {
    $('#miDlo').textContent = sgn(st.dl) + ' nm'; eDl.value = st.dl;
    if (quick) return;
    $$('#miSrc .pill').forEach(function (b) { b.classList.toggle('on', b.dataset.src === st.src); });
    eComp.classList.toggle('on', st.comp); eComp.textContent = st.comp ? '보상판 있음 ✓' : '보상판 넣기';
    eTh.value = st.th; $('#miTho').textContent = st.th < 0.005 ? '정렬 O' : '정렬 ✕';
    ePlay.classList.toggle('on', play); ePlay.textContent = play ? '멈추기 ❚❚' : '거울 천천히 움직이기 ▶';
    msg.innerHTML = text();
  }
  $$('#miSrc .pill').forEach(function (b) { b.addEventListener('click', function () { st.src = b.dataset.src; upd(); }); });
  eComp.addEventListener('click', function () { st.comp = !st.comp; upd(); });
  eTh.addEventListener('input', function () { st.th = +eTh.value; upd(); });
  eDl.addEventListener('input', function () { st.dl = +eDl.value; play = false; upd(); });
  ePlay.addEventListener('click', function () { play = !play; upd(); });
  $$('[data-mi]').forEach(function (b) { b.addEventListener('click', function () { var k = CASES[b.dataset.mi]; st.src = k.src; st.comp = k.comp; st.th = k.th; st.dl = k.dl; play = false; upd(); }); });
  upd();

  sim('mi2', 920, 372, function (c, t, dt) {
    if (play) { st.dl += dt * 170; if (st.dl > 2000) st.dl = -2000; hold += dt; if (hold > 0.3) { hold = 0; upd(); } else upd(true); }
    var mono = st.src === 'mono', OX = 150, OY = 172, lasc = las(1), i, px;
    function beam(x1, y1, x2, y2) {
      if (mono) { ln(c, x1, y1, x2, y2, lasc, 2.8); return; }
      var L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L * 2.3, ny = (x2 - x1) / L * 2.3;
      ln(c, x1 + nx, y1 + ny, x2 + nx, y2 + ny, 'rgb(232,64,52)', 1.8); ln(c, x1, y1, x2, y2, 'rgb(52,176,84)', 1.8); ln(c, x1 - nx, y1 - ny, x2 - nx, y2 - ny, 'rgb(70,112,240)', 1.8);
    }
    /* 장치 */
    var m2x = 268 + st.dl / 2000 * 10, an = st.th * 0.17, ca = Math.cos(an) * 50, sa = Math.sin(an) * 50;
    beam(64, OY, OX, OY); beam(OX, OY, OX, 60); beam(OX, OY, m2x, OY); beam(OX, OY, OX, 292);
    slab(c, OX, OY, 92, 11, rgba(C.def, 0.16), C.ink, 1.3);
    if (st.comp) { slab(c, OX + 60, OY, 72, 11, rgba(C.ext, 0.2), C.ext, 1.6); tx(c, '보상판', OX + 84, OY + 40, C.ext, 12, 'center', 700); }
    ln(c, OX - ca, 58 - sa, OX + ca, 58 + sa, C.ink, 3); tx(c, 'M₁', OX + 58, 50, C.ink, 13, 'left', 600);
    if (st.th >= 0.005) { ln(c, OX - 50, 58, OX + 50, 58, C.muted, 1, [3, 3]); tx(c, 'θ', OX - 62, 52, C.proof, 12.5, 'center', 700); }
    ln(c, m2x, 124, m2x, 220, C.ink, 3); tx(c, 'M₂', m2x + 8, 132, C.ink, 13, 'left', 600);
    ar(c, m2x + 10, 232, m2x + 24, 232, C.muted, 1.3, 6); ar(c, m2x - 10, 232, m2x - 24, 232, C.muted, 1.3, 6);
    rr(c, 8, OY - 16, 56, 32, 5); c.fillStyle = C.surface; c.fill(); c.strokeStyle = C.ink; c.lineWidth = 1.5; c.stroke(); tx(c, mono ? '레이저' : '백색광', 36, OY, C.ink, 12, 'center', 600);
    tx(c, '반거울', OX - 44, OY + 44, C.ink, 12, 'right', 600);
    for (px = -56; px < 56; px += 2) { c.fillStyle = scrColor(st, (px + 1) / 56); c.fillRect(OX + px, 294, 2.5, 11); }
    ln(c, OX - 64, 306, OX + 64, 306, C.ink, 2.4); tx(c, '스크린', OX + 72, 302, C.ink, 12, 'left', 600);
    /* 스크린 */
    var cx = 500, cy = 180, R = 122;
    dot(c, cx, cy, R + 8, '#0c0c10'); paintDisc(c, st, cx, cy, R, 2); ring(c, cx, cy, R + 4, '#0c0c10', 8); ring(c, cx, cy, R + 8, C.line, 1.2);
    tx(c, '스크린 (빛이 겹치는 영역)', cx, cy + R + 28, C.ink, 12.5, 'center', 600);
    if (st.th >= 0.005) {
      var u0 = -st.dl / (KT * st.th);
      if (Math.abs(u0) < 0.97) { var zx = cx + u0 * R; c.beginPath(); c.moveTo(zx, cy - R - 12); c.lineTo(zx - 6, cy - R - 24); c.lineTo(zx + 6, cy - R - 24); c.closePath(); c.fillStyle = C.proof; c.fill(); tx(c, '광로차 0', zx, cy - R - 34, C.proof, 12, 'center', 700); }
      if (mono) {   // 이웃한 밝은 줄 사이 = 줄 간격 Δx
        var su = LAS / (KT * st.th), ua = (Math.ceil(st.dl / LAS - 0.5) * LAS - st.dl) / (KT * st.th), ub = ua + su;
        if (ua > -0.84 && ub < 0.84) {
          var bx1 = cx + ua * R, bx2 = cx + ub * R, by = cy + R * 0.5;
          ln(c, bx1, by - 12, bx1, by + 12, '#fff', 2); ln(c, bx2, by - 12, bx2, by + 12, '#fff', 2);
          ar(c, (bx1 + bx2) / 2, by, bx1 + 2, by, '#fff', 2, 7); ar(c, (bx1 + bx2) / 2, by, bx2 - 2, by, '#fff', 2, 7);
          rr(c, (bx1 + bx2) / 2 - 17, by + 15, 34, 20, 5); c.fillStyle = 'rgba(12,12,16,.82)'; c.fill(); tx(c, 'Δx', (bx1 + bx2) / 2, by + 25, '#fff', 13, 'center', 700);
        }
        tx(c, '줄 간격  Δx = λ / sin 2θ  ≈  λ / 2θ', cx, cy + R + 50, C.proof, 13, 'center', 700);
      }
    }
    /* 파장별 밝기 */
    var gx = 684, gw = 206, y0 = 262, H = 160, X = function (l) { return gx + (l - 400) / 300 * gw; }, I;
    tx(c, '스크린 한가운데: 파장별 밝기', gx - 26, 20, C.ink, 12.5, 'left', 600);
    ln(c, gx, y0 - H, gx + gw, y0 - H, C.line, 1.1, [3, 3]); tx(c, '보강', gx - 6, y0 - H, C.muted, 10.5, 'right'); tx(c, '상쇄', gx - 6, y0 - 2, C.muted, 10.5, 'right');
    if (mono) {
      I = bright(opd(st, 0, LAS), LAS); c.fillStyle = lasc; c.fillRect(X(LAS) - 5, y0 - H * I, 10, H * I); dot(c, X(LAS), y0 - H * I, 4.5, lasc);
      tx(c, 'λ = 633 nm 하나뿐', X(LAS) - 12, y0 - H - 16, C.muted, 11.5, 'right');
    } else {
      for (px = 0; px < gw; px += 2) { var l = 400 + (px + 1) / gw * 300; I = bright(opd(st, 0, l), l); c.fillStyle = hue(l, 0.92); c.fillRect(gx + px, y0 - H * I, 2.4, H * I); }
      curve(c, function (xx) { var l2 = 400 + (xx - gx) / gw * 300; return y0 - H * bright(opd(st, 0, l2), l2); }, gx, gx + gw, C.ink, 1.5, null, 1.5);
    }
    ln(c, gx, y0, gx + gw, y0, C.ink, 1.3);
    for (px = 0; px < gw; px += 2) { c.fillStyle = hue(400 + (px + 1) / gw * 300); c.fillRect(gx + px, y0 + 5, 2.4, 7); }
    [400, 500, 600, 700].forEach(function (v) { tx(c, '' + v, X(v), y0 + 23, C.muted, 10.5, 'center'); }); tx(c, 'nm', gx + gw + 14, y0 + 23, C.muted, 10.5);
    tx(c, '섞여서 보이는 색', gx + gw - 34, y0 + 60, C.ink, 12, 'right', 600); dot(c, gx + gw - 14, y0 + 60, 15, '#0c0c10'); dot(c, gx + gw - 14, y0 + 60, 12.5, scrColor(st, 0));
  });
})();

/* ═══ 6. 얇은 막 간섭 — 반사에 의한 위상차 · 막 ═══ */
sim('tf0', 118, 96, function (c) {
  c.strokeStyle = C.ink; c.lineWidth = 1.3; c.strokeRect(1, 1, 116, 94);
  ln(c, 14, 58, 104, 58, C.ink, 1.6);
  ar(c, 34, 16, 58, 57, C.ink, 1.6, 7); ar(c, 60, 57, 86, 18, C.ink, 1.6, 7);
  num(c, 1, 15, 16, C.ink, 7.5); num(c, 2, 15, 78, C.ink, 7.5);
});
sim('tf1', 430, 232, function (c) {
  var y1 = 92, y2 = 142, i;
  c.fillStyle = rgba(C.def, 0.1); c.fillRect(46, y1, 250, y2 - y1);
  c.save(); c.beginPath(); c.rect(162, y1, 134, y2 - y1); c.clip(); for (i = 150; i < 320; i += 20) ln(c, i, y2, i + 26, y1, rgba(C.ink, 0.5), 1.1); c.restore();
  ln(c, 46, y1, 296, y1, C.ink, 1.7); ln(c, 46, y2, 296, y2, C.ink, 1.7);
  ln(c, 32, y1, 32, y2, C.ink, 1.2); ln(c, 28, y1, 36, y1, C.ink, 1.2); ln(c, 28, y2, 36, y2, C.ink, 1.2); tx(c, 'D', 18, (y1 + y2) / 2, C.ink, 14, 'center', 700);
  tx(c, 'n₁', 314, 58, C.ink, 13.5, 'left', 600); tx(c, '공기', 344, 58, C.ink, 13);
  tx(c, '∧', 320, y1 - 1, C.ink, 13, 'center', 700);
  tx(c, 'n₂', 314, (y1 + y2) / 2, C.ink, 13.5, 'left', 600); tx(c, '비눗물', 344, (y1 + y2) / 2, C.ink, 13);
  tx(c, '∨', 320, y2 + 1, C.ink, 13, 'center', 700);
  tx(c, 'n₁', 314, 178, C.ink, 13.5, 'left', 600); tx(c, '공기', 344, 178, C.ink, 13);
  // 들어온 빛 → 윗면 반사 ψ₁ (고정단) · 아랫면 반사 ψ₂ (자유단) · 투과
  ar(c, 104, 16, 104, y1 - 1, C.proof, 2, 8);
  arcp(c, 112, y1, 8, PI, 0, true, C.proof, 2); ar(c, 120, y1, 120, 22, C.proof, 2, 8);
  ln(c, 104, y1, 104, y2, C.proof, 2); arcp(c, 121, y2, 17, PI, 0, true, C.proof, 2); ar(c, 138, y2, 138, 22, C.proof, 2, 8);
  ar(c, 104, y2 + 2, 104, 214, C.proof, 2, 8);
  tx(c, 'ψ₁', 118, 11, C.proof, 12.5, 'center', 700); tx(c, 'ψ₂', 142, 11, C.proof, 12.5, 'center', 700);
  tx(c, '고정단 (π)', 96, y1 - 12, C.muted, 11, 'right'); tx(c, '자유단', 96, y2 + 13, C.muted, 11, 'right');
});

/* ═══ 단색광 · 백색광 × 두께 일정 · 다름 (위의 2 × 2 표와 같은 배치) ═══ */
(function () {
  var eD = $('#tfD'), msg = $('#tfMsg'); if (!eD) return;
  var NF = 1.33, DMAX = 1100, D = +eD.value, ROWS = 280;
  function refl(l, d) { var s = Math.sin(TAU * NF * d / l); return s * s; }   // 두 반사파의 합의 세기 (최대 1): 2nD = (m+½)λ₀ 이면 1, 2nD = mλ₀ 이면 0
  function filmColor(d) { return mix(function (l) { return refl(l, d); }); }
  function monoColor(d) { return las(refl(LAS, d)); }
  function prof(v) { return DMAX * Math.pow(v, 1.25); }   // 맨 위(v=0)에서 맨 아래(v=1)로 갈수록 두꺼움
  function strip(f) { var cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = 2; cv.height = ROWS; for (var i = 0; i < ROWS; i++) { x.fillStyle = f(prof((i + 0.5) / ROWS)); x.fillRect(0, i, 2, 1); } return cv; }
  var STRIP = { mono: strip(monoColor), white: strip(filmColor) };
  function upd() {
    var o = 2 * NF * D, bo = [], sa = [], m, l, p = o / LAS, I = refl(LAS, D), ms;
    for (m = 0; m < 14; m++) { l = o / (m + 0.5); if (l >= 400 && l <= 700) bo.push(Math.round(l) + ' nm'); }
    for (m = 1; m < 14; m++) { l = o / m; if (l >= 400 && l <= 700) sa.push(Math.round(l) + ' nm'); }
    $('#tfDo').textContent = 'D = ' + D + ' nm · 2nD = ' + Math.round(o) + ' nm';
    ms = I > 0.85 ? '(m+½)λ₀에 가까워 <b>보강</b> → 밝다' : I < 0.15 ? 'mλ₀에 가까워 <b>상쇄</b> → 어둡다' : '보강과 상쇄 사이 → 중간 밝기';
    msg.innerHTML = '2nD = ' + Math.round(o) + ' nm · <b>단색광</b>(633 nm): 2nD = ' + p.toFixed(2) + 'λ₀, ' + ms + '. ' +
      '<b>백색광</b>: 보강되는 파장 ' + (bo.join(', ') || '보이는 빛에는 없음') + ' · 상쇄되는 파장 ' + (sa.join(', ') || '보이는 빛에는 없음') + ' → 파장마다 반사 세기가 달라 섞인 색이 막의 색이다.';
  }
  eD.addEventListener('input', function () { D = +eD.value; upd(); }); upd();
  sim('tfs', 920, 304, function (c) {
    var X1 = 110, X2 = 402, PW = 214, PH = 96, ROW = [[38, 'mono'], [172, 'white']], vD = D > 0 && D <= DMAX ? Math.pow(D / DMAX, 1 / 1.25) : -1, i, v, px, l, I;
    tx(c, '막 두께 일정 (D)', X1 + PW / 2, 16, C.ink, 13.5, 'center', 700);
    tx(c, '막 두께 위치마다 다름', X2 + PW / 2, 16, C.ink, 13.5, 'center', 700);
    ln(c, 100, 160, 690, 160, C.line, 1.1, [2, 4]);   // 단색광 / 백색광 사이
    ln(c, X2 - 16, 30, X2 - 16, 290, C.line, 1.1, [2, 4]);   // 두께 일정 / 다름 사이
    ROW.forEach(function (r, ri) {
      var y = r[0], mono = r[1] === 'mono', lab = ri ? ['한 가지 색', '위치마다 여러 색 — 비눗방울'] : ['한 가지 밝기', '밝고 어두운 줄무늬'];
      tx(c, mono ? '단색광' : '백색광', 8, y + PH / 2 - (mono ? 9 : 0), ri ? C.proof : C.ink, 14, 'left', 700);
      if (mono) tx(c, '633 nm', 8, y + PH / 2 + 11, C.muted, 11.5, 'left');
      // 두께 일정: 막 전체가 한 가지
      rr(c, X1 - 3, y - 3, PW + 6, PH + 6, 7); c.fillStyle = '#0c0c10'; c.fill(); rr(c, X1, y, PW, PH, 5); c.fillStyle = mono ? monoColor(D) : filmColor(D); c.fill();
      // 옆에서 본 두께: 어디서나 D (오른쪽 막에서 두께가 D 인 곳과 같은 폭)
      var uw = vD >= 0 ? 1.5 + 22 * Math.pow(vD, 1.25) : 1.5, ux = X1 + PW + 12;
      c.beginPath(); c.rect(ux, y, uw, PH); c.fillStyle = rgba(C.def, 0.2); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 1.2; c.stroke();
      tx(c, 'D', ux + uw / 2, y + PH + 13, C.ink, 12, 'center', 700);
      tx(c, '→ ' + lab[0], X1, y + PH + 15, ri ? C.proof : C.ink, 12.5, 'left', 700);
      // 두께 다름: 위가 얇고 아래가 두꺼운 막
      rr(c, X2 - 3, y - 3, PW + 6, PH + 6, 7); c.fillStyle = '#0c0c10'; c.fill();
      c.save(); rr(c, X2, y, PW, PH, 5); c.clip(); c.drawImage(STRIP[r[1]], X2, y, PW, PH); c.restore();
      tx(c, '→ ' + lab[1], X2, y + PH + 15, ri ? C.proof : C.ink, 12.5, 'left', 700);
      // 옆에서 본 두께
      var wx = X2 + PW + 10;
      c.beginPath(); c.moveTo(wx, y); for (i = 0; i <= 30; i++) { v = i / 30; c.lineTo(wx + 1.5 + 22 * Math.pow(v, 1.25), y + PH * v); } c.lineTo(wx, y + PH); c.closePath(); c.fillStyle = rgba(C.def, 0.2); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 1.2; c.stroke();
      if (!ri) { tx(c, '얇다', wx + 8, y + 7, C.muted, 10.5); tx(c, '두껍다', wx + 26, y + PH - 6, C.muted, 10.5); }
      // 두께가 D 인 곳 = 왼쪽 막과 같은 밝기 · 색
      if (vD >= 0) {
        var yy = y + PH * vD;
        ln(c, X2, yy, X2 + PW, yy, '#fff', 2.6); ln(c, X2, yy, X2 + PW, yy, '#111', 1.2, [5, 4]);
        ln(c, X2 + PW, yy, wx + 1.5 + 22 * Math.pow(vD, 1.25), yy, C.muted, 1.1, [3, 3]); tx(c, 'D', wx + 7 + 22 * Math.pow(vD, 1.25), yy, C.ink, 12, 'left', 700);
        c.beginPath(); c.setLineDash([4, 4]); c.moveTo(ux + uw + 3, y + PH / 2); c.bezierCurveTo(ux + uw + 24, y + PH / 2, X2 - 26, yy, X2 - 5, yy); c.strokeStyle = C.muted; c.lineWidth = 1.2; c.stroke(); c.setLineDash([]);
      }
    });
    /* 두께 D 에서 파장별 반사 세기 — 단색광은 그 중 한 파장, 백색광은 전부 섞은 것 */
    var gx = 712, gw = 176, y0 = 236, H = 160, X = function (w) { return gx + (w - 400) / 300 * gw; };
    tx(c, '두께 D에서 파장별 반사 세기', gx - 22, 16, C.ink, 13, 'left', 700);
    ln(c, gx, y0 - H, gx + gw, y0 - H, C.line, 1.1, [3, 3]); tx(c, '보강', gx - 6, y0 - H, C.muted, 10.5, 'right'); tx(c, '상쇄', gx - 6, y0 - 2, C.muted, 10.5, 'right');
    for (px = 0; px < gw; px += 2) { l = 400 + (px + 1) / gw * 300; I = refl(l, D); c.fillStyle = hue(l, 0.5); c.fillRect(gx + px, y0 - H * I, 2.4, H * I); }
    curve(c, function (xx) { return y0 - H * refl(400 + (xx - gx) / gw * 300, D); }, gx, gx + gw, C.ink, 1.5, null, 1.5);
    I = refl(LAS, D); ln(c, X(LAS), y0, X(LAS), y0 - H - 4, las(1), 1.4, [3, 3]); dot(c, X(LAS), y0 - H * I, 5, las(1)); ring(c, X(LAS), y0 - H * I, 5.5, '#fff', 1.2);
    tx(c, '단색광 = 이 한 파장', X(LAS) + 4, y0 - H - 14, C.ink, 11.5, 'center', 600);
    ln(c, gx, y0, gx + gw, y0, C.ink, 1.3);
    for (px = 0; px < gw; px += 2) { c.fillStyle = hue(400 + (px + 1) / gw * 300); c.fillRect(gx + px, y0 + 5, 2.4, 7); }
    [400, 500, 600, 700].forEach(function (w) { tx(c, '' + w, X(w), y0 + 23, C.muted, 10.5, 'center'); }); tx(c, 'nm', gx + gw + 12, y0 + 23, C.muted, 10.5);
    tx(c, '백색광 = 전부 섞은 색 →', gx + gw - 30, y0 + 52, C.proof, 12, 'right', 700); dot(c, gx + gw - 12, y0 + 52, 14, '#0c0c10'); dot(c, gx + gw - 12, y0 + 52, 11.5, filmColor(D));
  });
})();

/* ═══ 무반사 코팅 ═══ */
sim('tfc', 430, 258, function (c) {
  var y1 = 110, y2 = 176;
  c.fillStyle = rgba(C.ext, 0.1); c.fillRect(36, y1, 256, y2 - y1); c.fillStyle = rgba(C.def, 0.1); c.fillRect(36, y2, 256, 74);
  ln(c, 36, y1, 292, y1, C.ink, 1.7); ln(c, 36, y2, 292, y2, C.ink, 1.7);
  ln(c, 24, y1, 24, y2, C.ink, 1.2); ln(c, 20, y1, 28, y1, C.ink, 1.2); ln(c, 20, y2, 28, y2, C.ink, 1.2); tx(c, 'D', 11, (y1 + y2) / 2, C.ink, 14, 'center', 700);
  tx(c, '공기', 304, 70, C.ink, 13); tx(c, 'n₁', 344, 70, C.ink, 13.5, 'left', 600);
  tx(c, '∧', 350, y1, C.ink, 13, 'center', 700);
  tx(c, '코팅', 304, (y1 + y2) / 2, C.ink, 13); tx(c, 'n₂ = √(n₁n₃)', 344, (y1 + y2) / 2, C.ink, 13.5, 'left', 600);
  tx(c, '∧', 350, y2, C.ink, 13, 'center', 700);
  tx(c, '렌즈', 304, 212, C.ink, 13); tx(c, 'n₃', 344, 212, C.ink, 13.5, 'left', 600);
  // 들어온 빛 100 → 윗면 반사 ψ₁ (고) · 아랫면 반사 ψ₂ (고) · 윗면에서 다시 반사 (자) · 투과
  ar(c, 96, 14, 96, y1 - 1, C.ink, 2, 8); arcp(c, 107, y1, 11, PI, 0, true, C.ink, 2); ar(c, 118, y1, 118, 20, C.ink, 2, 8);
  ln(c, 96, y1, 96, y2, C.cond, 2); arcp(c, 119, y2, 23, PI, 0, true, C.cond, 2); ar(c, 142, y2, 142, 20, C.cond, 2, 8);
  arcp(c, 153, y1, 11, PI, 0, false, C.def, 2); ar(c, 164, y1, 164, 246, C.def, 2, 8);
  ar(c, 96, y2 + 2, 96, 246, C.ink, 2, 8);
  tx(c, 'ψ₁', 116, 9, C.ink, 13, 'center', 700); tx(c, 'ψ₂', 147, 9, C.cond, 13, 'center', 700);
  tx(c, '100', 74, 62, C.muted, 11.5, 'center'); tx(c, '20', 107, 62, C.muted, 11.5, 'center'); tx(c, '20', 155, 62, C.muted, 11.5, 'center');
  tx(c, '80', 76, (y1 + y2) / 2, C.muted, 11.5, 'center'); tx(c, '20', 178, (y1 + y2) / 2, C.muted, 11.5, 'center'); tx(c, '60', 76, 214, C.muted, 11.5, 'center');
  tx(c, '고', 107, y1 - 11, C.ink, 11.5, 'center', 700); tx(c, '고', 119, y2 - 12, C.cond, 11.5, 'center', 700); tx(c, '자', 153, y1 + 13, C.def, 11.5, 'center', 700);
});
(function () {
  var eQ = $('#tfQ'), msg = $('#tfaMsg'); if (!eQ) return;
  var q = +eQ.value;   // 코팅 두께 ÷ (코팅 속 파장 λ₀/n₂)
  function upd() {
    var del = 4 * PI * q, r = Math.pow(Math.cos(del / 2), 2);
    eQ.value = q; $('#tfQo').textContent = 'D = ' + q.toFixed(2) + ' λ₀/n₂ · 2n₂D = ' + (2 * q).toFixed(2) + ' λ₀';
    msg.innerHTML = r < 0.012 ? '<b>ψ₁과 ψ₂가 정반대로 겹쳐 합이 0</b> → 반사되어 나오는 빛이 없다(반사된 빛이 안 보인다). 그만큼 빛은 렌즈 쪽으로 투과한다 — 이것이 무반사 코팅.'
      : r > 0.985 ? 'ψ₁과 ψ₂의 마루가 겹친다 (2n₂D가 λ₀의 정수배) → 반사광이 가장 세다. 코팅을 안 한 것만 못하다.'
      : 'ψ₁과 ψ₂가 조금 어긋나 일부만 상쇄된다 — 반사광이 ' + (r < 0.5 ? '약해졌다' : '아직 세다') + '. 두께를 D = λ₀/4n₂ (2n₂D = λ₀/2)에 맞추면 완전히 사라진다.';
  }
  eQ.addEventListener('input', function () { q = +eQ.value; upd(); });
  $$('[data-q]').forEach(function (b) { b.addEventListener('click', function () { q = +b.dataset.q; upd(); }); }); upd();
  sim('tfa', 660, 318, function (c, t) {
    var del = 4 * PI * q, x0 = 146, x1 = 508, lam = 96, k = TAU / lam, wt = 2.2 * t, a = 23, Y = [58, 136, 236], r = Math.pow(Math.cos(del / 2), 2), x, i;
    tx(c, '→ 위로 되돌아 나오는 방향', x1, 12, C.muted, 11.5, 'right');
    for (x = x0 + ((PI / 2 + wt) / k) % lam; x < x1; x += lam) ln(c, x, 26, x, 286, C.line, 1.1, [3, 4]);   // ψ₁ 의 마루
    for (i = 0; i < 3; i++) ln(c, x0, Y[i], x1, Y[i], C.line, 1);
    curve(c, function (xx) { return Y[0] - a * Math.sin(k * (xx - x0) - wt); }, x0, x1, C.ink, 2.2, null, 1.5);
    curve(c, function (xx) { return Y[1] - a * Math.sin(k * (xx - x0) - wt - del); }, x0, x1, C.cond, 2.2, null, 1.5);
    curve(c, function (xx) { return Y[2] - a * (Math.sin(k * (xx - x0) - wt) + Math.sin(k * (xx - x0) - wt - del)); }, x0, x1, C.proof, 3, null, 1.5);
    tx(c, 'ψ₁', 14, Y[0] - 8, C.ink, 15, 'left', 700); tx(c, '윗면에서 반사', 14, Y[0] + 11, C.muted, 11.5);
    tx(c, 'ψ₂', 14, Y[1] - 8, C.cond, 15, 'left', 700); tx(c, '아랫면에서 반사', 14, Y[1] + 11, C.muted, 11.5);
    tx(c, 'ψ₁ + ψ₂', 14, Y[2] - 8, C.proof, 15, 'left', 700); tx(c, '반사되어 나오는 빛', 14, Y[2] + 11, C.muted, 11.5);
    tx(c, 'ψ₂가 2n₂D = ' + (2 * q).toFixed(2) + ' λ₀ 만큼 뒤처진다', x0, Y[1] + 44, C.cond, 11.5);
    if (r < 0.012) tx(c, '합 = 0', (x0 + x1) / 2, Y[2] - 22, C.proof, 13, 'center', 700);
    /* 에너지가 가는 곳 */
    var ex = 590, ty = 132, by = 178, wr = 11 * 0.42 * r, wtn = 11 * (1 - 0.42 * r);
    tx(c, '빛이 가는 곳', ex, 12, C.ink, 12.5, 'center', 600);
    c.fillStyle = rgba(C.ext, 0.14); c.fillRect(ex - 58, ty, 116, by - ty); c.fillStyle = rgba(C.def, 0.12); c.fillRect(ex - 58, by, 116, 96);
    ln(c, ex - 58, ty, ex + 58, ty, C.ink, 1.4); ln(c, ex - 58, by, ex + 58, by, C.ink, 1.4);
    tx(c, '코팅', ex + 54, (ty + by) / 2, C.muted, 11, 'right'); tx(c, '렌즈', ex + 54, by + 82, C.muted, 11, 'right');
    ar(c, ex - 30, 56, ex - 30, ty - 2, C.ink, 9, 16); tx(c, '입사', ex - 30, 44, C.ink, 11.5, 'center', 600);
    if (wr > 0.5) ar(c, ex + 22, ty - 2, ex + 22, 60, C.proof, wr, 8 + wr); else { ln(c, ex + 22, ty - 4, ex + 22, 62, rgba(C.proof, 0.5), 1.2, [3, 4]); tx(c, '✕', ex + 22, 92, C.proof, 15, 'center', 700); }
    tx(c, r < 0.012 ? '반사 없음' : '반사', ex + 22, 44, C.proof, 11.5, 'center', 700);
    ar(c, ex - 30, by + 2, ex - 30, by + 74, C.def, wtn, 8 + wtn); tx(c, '투과', ex - 30, by + 86, C.def, 11.5, 'center', 700);
  });
})();

/* ═══ 7. 호위겐스의 원리 — 파면의 점마다 새 파원 ═══ */
sim('hy1', 450, 266, function (c, t) {
  var T = 2.6, u = (t % (2 * T)) / T, k = Math.floor(u), f = u - k, e = Math.min(1, f / 0.8), i;   // 두 번 퍼지고 처음으로
  /* 범례 */
  dot(c, 12, 12, 3.2, C.proof); tx(c, '새로운 파원', 21, 12, C.proof, 12.5, 'left', 600); ln(c, 110, 12, 130, 12, C.def, 2.6); tx(c, '새 파면', 137, 12, C.def, 12.5, 'left', 600);
  ln(c, 196, 12, 216, 12, C.ink, 1.9); tx(c, '지금 파면', 223, 12, C.ink, 12.5, 'left', 600);
  /* 구면파 */
  var sx = 108, sy = 142, r0 = 34 + 34 * k, rho = 34 * e, an, px, py;
  dot(c, sx, sy, 3, C.ink); tx(c, 'S', sx + 9, sy + 9, C.ink, 12.5, 'center', 600);
  if (k) ring(c, sx, sy, 34, rgba(C.ink, 0.25), 1.3);
  for (i = 0; i < 14; i++) { an = TAU * i / 14 + 0.2; px = sx + r0 * Math.cos(an); py = sy + r0 * Math.sin(an); ring(c, px, py, rho, rgba(C.proof, 0.8), 1.2); }
  ring(c, sx, sy, r0, C.ink, 1.9);
  for (i = 0; i < 14; i++) { an = TAU * i / 14 + 0.2; dot(c, sx + r0 * Math.cos(an), sy + r0 * Math.sin(an), 2.5, C.proof); }
  ring(c, sx, sy, r0 + rho, C.def, 2.6);
  /* 평면파 */
  var x0 = 276 + 52 * k, rp = 52 * e, y;
  if (k) ln(c, 276, 52, 276, 232, rgba(C.ink, 0.25), 1.3);
  c.save(); c.beginPath(); c.rect(238, 46, 206, 192); c.clip();
  for (y = 64; y <= 220; y += 26) ring(c, x0, y, rp, rgba(C.proof, 0.8), 1.2);
  c.restore();
  ln(c, x0, 52, x0, 232, C.ink, 1.9); for (y = 64; y <= 220; y += 26) dot(c, x0, y, 2.5, C.proof);
  ln(c, x0 + rp, 52, x0 + rp, 232, C.def, 2.6);
  if (rp > 6) { ln(c, x0 - rp, 52, x0 - rp, 232, C.muted, 1.3, [3, 4]); tx(c, '뒤로는?', x0 - rp, 252, C.muted, 12, 'center', 600); }
  ar(c, 396, 252, 440, 252, C.muted, 1.4, 7); tx(c, '진행', 390, 252, C.muted, 12, 'right');
});
/* ═══ 쌍극자 방사 ═══ */
sim('hy2', 320, 250, function (c, t) {
  var cx = 178, cy = 125, s = Math.sin(t * 3.4), i, j, r, a, al;
  // 다시 내보내는 빛: 진동 방향(위아래)과 나란한 쪽으로는 나가지 않는다
  for (i = 0; i < 4; i++) {
    r = (t * 26 + i * 34) % 136; if (r < 18) continue;
    for (j = 0; j < 80; j++) { a = TAU * j / 80; al = Math.pow(Math.cos(a), 2) * (1 - Math.pow(r / 136, 2)); if (al < 0.03) continue; c.beginPath(); c.arc(cx, cy, r, a - 0.045, a + 0.045); c.strokeStyle = rgba(C.cond, al); c.lineWidth = 2.2; c.stroke(); }
  }
  wavy(c, 6, cy, cx - 36, cy, 26, 7, t * 6.5, C.proof, 1.9); ar(c, cx - 38, cy, cx - 24, cy, C.proof, 1.9, 8); tx(c, '외부 빛', 8, cy - 20, C.proof, 12, 'left', 600);
  ar(c, cx - 18, cy + 4, cx - 18, cy - 22, C.ink, 1.3, 6); ar(c, cx - 18, cy - 4, cx - 18, cy + 22, C.ink, 1.3, 6);
  var yp = cy - 10 - 5 * s, ym = cy + 10 + 5 * s;
  dot(c, cx, yp, 8.5, C.surface); ring(c, cx, yp, 8.5, C.ink, 1.6); tx(c, '+', cx, yp + 0.5, C.ink, 14, 'center', 700);
  dot(c, cx, ym, 8.5, C.surface); ring(c, cx, ym, 8.5, C.ink, 1.6); tx(c, '−', cx, ym, C.ink, 14, 'center', 700);
  tx(c, '진동 방향으로는 ✕', cx + 14, 14, C.muted, 11.5); tx(c, '진동 방향으로는 ✕', cx + 14, 238, C.muted, 11.5);
  tx(c, '← 뒤로도', 8, cy + 48, C.cond, 12.5, 'left', 700); tx(c, '앞으로 →', 314, cy + 48, C.cond, 12.5, 'right', 700);
});

/* ═══ 같은 방향 · 반대 방향 ═══ */
(function () {
  function one(id, back) {
    sim(id, 600, 172, function (c, t) {
      var ya = 88, lam = 130, k = TAU / lam, wt = 1.7 * t, X1 = back ? 196 : 150, X2 = X1 + 90, XM = back ? 46 : 374, i;
      if (back) { ar(c, 396, ya, 18, ya, C.ink, 1.3, 8); tx(c, 'x', 10, ya - 11, C.ink, 14, 'center', 600); } else { ar(c, 20, ya, 398, ya, C.ink, 1.3, 8); tx(c, 'x', 404, ya - 11, C.ink, 14, 'center', 600); }
      curve(c, function (x) { return ya - 24 * Math.sin(k * (x - X1) - wt); }, 26, 388, C.ink, 1.9, null, 1.5);
      ln(c, XM, ya - 16, XM, ya + 16, C.ext, 5);
      num(c, 1, X1, ya, C.ink, 9.5); num(c, 2, X2, ya, C.ink, 9.5);
      // 다시 내보낸 빛이 관측점(보라)까지 가는 길
      ar(c, X1, 24, XM + (back ? 6 : -6), 24, C.proof, 1.8, 8); ar(c, X2, 42, XM + (back ? 6 : -6), 42, C.proof, 1.8, 8);
      dot(c, X1, 24, 3, C.proof); dot(c, X2, 42, 3, C.proof);
      tx(c, back ? 'ψ₁' : 'ψ₁₊', back ? X1 + 9 : X1 - 9, 24, C.proof, 14, back ? 'left' : 'right', 700); tx(c, back ? 'ψ₂' : 'ψ₂₊', back ? X2 + 9 : X2 - 9, 42, C.proof, 14, back ? 'left' : 'right', 700);
      ln(c, X1, 130, X2, 130, C.ink, 1.3); ln(c, X1, 124, X1, 136, C.ink, 1.3); ln(c, X2, 124, X2, 136, C.ink, 1.3); tx(c, 'Δx', (X1 + X2) / 2, 145, C.ink, 14, 'center', 600);
      tx(c, '관측점', XM, 130, C.ext, 13, 'center', 700);
      if (back) tx(c, '외부 전자기파 → (똑같이 오른쪽으로)', 396, 162, C.muted, 12.5, 'right'); else tx(c, '외부 전자기파 →', 22, 162, C.muted, 12.5);
      /* 위상자 */
      ln(c, 420, 14, 420, 158, C.line, 1.1);
      tx(c, '위상자', 434, 14, C.muted, 12.5);
      var ox = 450, oy = 140, col = [C.cond, C.def, C.grn, C.ext];
      if (!back) {
        for (i = 0; i < 3; i++) ar(c, ox + i * 36, oy - 6 - i * 26, ox + (i + 1) * 36 - 2, oy - 6 - (i + 1) * 26 + 1.4, col[i], 2.4, 10);
        tx(c, 'ψ₁₊', ox + 26, oy - 10, col[0], 13); tx(c, 'ψ₂₊', ox + 62, oy - 36, col[1], 13); tx(c, 'ψ₃₊', ox + 98, oy - 62, col[2], 13);
        tx(c, '모두 같은 방향', 592, 14, C.cond, 13, 'right', 700);
        tx(c, '→ 이으면 길어진다', 592, 158, C.muted, 12, 'right');
      } else {
        ln(c, ox - 6, oy, ox + 132, oy, C.muted, 1); ln(c, ox, oy + 8, ox, oy - 100, C.muted, 1);
        for (i = 0; i < 4; i++) { var an = 0.12 + i * 0.5; ar(c, ox, oy, ox + 84 * Math.cos(an), oy - 84 * Math.sin(an), col[i], 2.4, 10); tx(c, 'ψ' + '₁₂₃₄'.charAt(i), ox + 98 * Math.cos(an), oy - 98 * Math.sin(an) + (i === 0 ? -9 : 0), col[i], 13, 'center'); }
        arcp(c, ox, oy, 34, -0.62, -0.12, false, C.ink, 1.3); tx(c, '2kΔx', ox + 56, oy - 22, C.ink, 12, 'center', 600);
        tx(c, '2kΔx씩 돌아간다', 592, 14, C.cond, 13, 'right', 700);
      }
    });
  }
  one('hy4a', false); one('hy4b', true);
})();

/* ═══ 앞으로는 쌓이고, 뒤로는 돈다 ═══ */
(function () {
  var eN = $('#hyN'), eD = $('#hyD'), ePlay = $('#hyPlay'), msg = $('#hyMsg'); if (!eN || !eD) return;
  var DX = [1 / 24, 1 / 16, 1 / 12, 1 / 8, 1 / 6], DXT = ['λ/24', 'λ/16', 'λ/12', 'λ/8', 'λ/6'];
  var N = +eN.value, di = +eD.value, play = false, acc = 0;
  function nmax() { return Math.floor(3.1 / DX[di]) + 1; }
  function sums() { var ph = 4 * PI * DX[di], re = 0, im = 0, j; for (j = 0; j < N; j++) { re += Math.cos(j * ph); im += Math.sin(j * ph); } return { ph: ph, abs: Math.hypot(re, im), arg: Math.atan2(im, re) }; }   // 뒤로 가는 빛: 하나마다 2kΔx
  function upd() {
    var mx = nmax(); if (N > mx) N = mx; eN.max = mx; eN.value = N; eD.value = di;
    var s = sums(), th = N * DX[di];
    $('#hyNo').textContent = 'N = ' + N + ' · 두께 ' + th.toFixed(2) + 'λ'; $('#hyDo').textContent = DXT[di];
    ePlay.classList.toggle('on', play); ePlay.textContent = play ? '멈추기 ❚❚' : '매질을 점점 두껍게 ▶';
    var tail = N <= 2 ? '매질이 아주 얇으면 뒤로 가는 빛이 거의 지워지지 않는다 → 얇은 막에서는 일부가 반사된다.'
      : s.abs < 0.3 ? '위상자가 한 바퀴에 고르게 퍼져 뒤로 가는 빛이 사라졌다.'
      : '매질이 아무리 두꺼워져도 뒤쪽 합은 원 안을 돌 뿐, 더 커지지 못한다.';
    msg.innerHTML = '<b>앞으로</b>: ' + N + '개가 모두 같은 위상 → 합 = ' + N + 'A (알갱이 수만큼 계속 커진다). <b>뒤로</b>: 하나 더할 때마다 2kΔx = ' + Math.round(s.ph * 180 / PI) + '°씩 돌아 합 = ' + s.abs.toFixed(2) + 'A' + (N > 1 ? ' (앞의 ' + (s.abs / N * 100).toFixed(0) + '%)' : '') + '. ' + tail;
  }
  eN.addEventListener('input', function () { N = +eN.value; play = false; upd(); });
  eD.addEventListener('input', function () { di = +eD.value; upd(); });
  ePlay.addEventListener('click', function () { play = !play; if (play && N >= nmax()) N = 1; upd(); });
  upd();

  var LP = 84, X0 = 334, XL = 56, XR = 892;
  sim('hy3', 920, 492, function (c, t, dt) {
    if (play) { acc += dt; if (acc > 0.2) { acc = 0; if (N >= nmax()) play = false; else N++; upd(); } }
    var dxp = DX[di] * LP, k = TAU / LP, wt = 2.4 * t, xe = X0 + (N - 1) * dxp, s = sums(), mL = X0 - 12, mR = xe + 12, col = [C.cond, C.def, C.grn], Y = [98, 136, 174], YS = 222, a = 13, j, x, xj;
    /* 매질 */
    c.fillStyle = rgba(C.def, 0.09); c.fillRect(mL, 24, mR - mL, 226); c.setLineDash([4, 4]); c.strokeStyle = rgba(C.def, 0.6); c.lineWidth = 1.2; c.strokeRect(mL, 24, mR - mL, 226); c.setLineDash([]);
    tx(c, '균일 매질', Math.max((mL + mR) / 2, X0 + 14), 13, C.def, 12, 'center', 700);
    tx(c, '← 뒤로  (외부 전자기파와 반대 방향)', XL, 13, C.ink, 12, 'left', 600); tx(c, '앞으로  (외부 전자기파와 같은 방향) →', XR, 13, C.ink, 12, 'right', 600);
    /* 외부 전자기파와 알갱이 */
    curve(c, function (xx) { return 54 - 11 * Math.sin(k * (xx - X0) - wt); }, XL, XR, C.muted, 1.5, null, 2);
    tx(c, '외부 전자기파 →', XL, 34, C.muted, 11.5);
    for (j = N - 1; j >= 0; j--) dot(c, X0 + j * dxp, 54, j < 3 ? 3.6 : 2.3, j < 3 ? col[j] : C.ink);
    /* 마루 길잡이: 앞은 모두의 마루, 뒤는 ① 의 마루 */
    var c0 = ((PI / 2 + wt) / k) % LP;
    for (x = X0 + c0; x < XR; x += LP) if (x > mR + 3) ln(c, x, 82, x, 242, rgba(C.muted, 0.6), 1, [3, 4]);
    for (x = X0 - c0; x > XL; x -= LP) if (x < mL - 3) ln(c, x, 82, x, 242, rgba(C.muted, 0.6), 1, [3, 4]);
    /* ① ② ③ 이 다시 낸 빛 */
    for (j = 0; j < 3; j++) {
      ln(c, XL, Y[j], XR, Y[j], C.line, 1);
      if (j >= N) { tx(c, '—', 30, Y[j], C.muted, 12, 'center'); continue; }
      xj = X0 + j * dxp;
      (function (xj, yj, cl) {
        if (mR < XR - 4) curve(c, function (xx) { return yj - a * Math.sin(k * (xx - X0) - wt); }, mR, XR, cl, 2, null, 1.5);
        curve(c, function (xx) { return yj - a * Math.sin(k * (2 * xj - X0 - xx) - wt); }, XL, mL, cl, 2, null, 1.5);
        num(c, j + 1, xj, yj, cl, 8); tx(c, '①②③'.charAt(j), 30, yj, cl, 15, 'center', 700);
      })(xj, Y[j], col[j]);
    }
    /* 모두 더한 것 (N 으로 나눠 그림) */
    ln(c, XL, YS, XR, YS, C.line, 1);
    if (mR < XR - 4) curve(c, function (xx) { return YS - 17 * Math.sin(k * (xx - X0) - wt); }, mR, XR, C.proof, 3, null, 1.5);
    curve(c, function (xx) { return YS - 17 * s.abs / N * Math.sin(k * (X0 - xx) - wt + s.arg); }, XL, mL, C.proof, 3, null, 1.5);
    tx(c, '합', 30, YS - 7, C.proof, 13, 'center', 700); tx(c, '÷ N', 30, YS + 9, C.proof, 10.5, 'center', 600);
    tx(c, '마루가 어긋난다 → 합이 작다', (XL + mL) / 2, 262, C.cond, 12, 'center', 700);
    if (mR < XR - 150) tx(c, '마루가 모두 겹친다 → 합이 크다', (mR + XR) / 2, 262, C.cond, 12, 'center', 700);
    ln(c, 20, 278, 900, 278, C.line, 1.2);
    /* 뒤로 가는 빛의 위상자 */
    tx(c, '뒤로 가는 빛의 위상자 — 하나 더할 때마다 2kΔx씩 돈다', 24, 296, C.ink, 12.5, 'left', 700);
    // 모든 위상자를 한 점에서 그린다: ψⱼ 는 ψ₁ 에서 (j−1)·2kΔx 만큼 돌아간 방향
    var pcx = 190, pcy = 392, Rc = 70, ph = s.ph, SUB = '₀₁₂₃₄₅₆₇₈₉', sub = function (n) { return ('' + n).replace(/\d/g, function (d) { return SUB.charAt(+d); }); }, pc = [C.cond, C.def, C.grn, C.ext], p;
    ln(c, pcx - Rc - 16, pcy, pcx + Rc + 22, pcy, C.muted, 1); ln(c, pcx, pcy + Rc + 12, pcx, pcy - Rc - 14, C.muted, 1);
    for (j = N - 1; j >= 0; j--) {
      var an = j * ph, cl = j < 4 ? pc[j] : rgba(C.ink, 0.42);
      ar(c, pcx, pcy, pcx + Rc * Math.cos(an), pcy - Rc * Math.sin(an), cl, j < 4 ? 2.6 : 1.5, j < 4 ? 10 : 7);
      if (j < 4 || (j === N - 1 && N <= 30 && Math.min.apply(null, [0, 1, 2, 3].map(function (i) { var d = Math.abs(((an - i * ph) % TAU + TAU) % TAU); return Math.min(d, TAU - d); })) > 0.35)) tx(c, 'ψ' + sub(j + 1), pcx + (Rc + 15) * Math.cos(an), pcy - (Rc + 15) * Math.sin(an), j < 4 ? cl : C.muted, 13, 'center', 700);
    }
    if (N > 1) { arcp(c, pcx, pcy, 30, -ph, 0, false, C.ink, 1.3); tx(c, '2kΔx', pcx + 44 * Math.cos(ph / 2) + 14, pcy - 44 * Math.sin(ph / 2) - 2, C.ink, 12, 'center', 600); }
    // 합 (÷ N 해서 같은 원 안에)
    if (s.abs / N * Rc > 4) ar(c, pcx, pcy, pcx + Rc * s.abs / N * Math.cos(s.arg), pcy - Rc * s.abs / N * Math.sin(s.arg), C.proof, 3.6, 11);
    dot(c, pcx, pcy, 3.4, C.ink);
    tx(c, '합 = ' + s.abs.toFixed(2) + ' A', 300, 350, C.proof, 15.5, 'left', 700);
    tx(c, '주황 = 합 ÷ N', 300, 372, C.proof, 11.5, 'left', 600);
    tx(c, '화살표 ' + N + '개 · 하나에 ' + Math.round(ph * 180 / PI) + '°', 300, 394, C.muted, 11.5);
    if (N > 1 && s.abs < 0.3) tx(c, '한 바퀴에 고르게 퍼졌다 → 합 0', 300, 418, C.cond, 12.5, 'left', 700);
    else if (N > 2) tx(c, '여러 방향으로 퍼져 서로 지운다', 300, 418, C.muted, 11.5);
    /* 같은 축척으로 비교 */
    var pt = function (n, cxx, cyy, rad) { return [cxx + rad * Math.sin(n * ph), cyy + rad * Math.cos(n * ph)]; }, q;
    var bx = 494, u = 370 / nmax(), rs = u / (2 * Math.sin(ph / 2)), fy = 348, by = 430;
    ln(c, 462, 290, 462, 480, C.line, 1.1);
    tx(c, '같은 축척으로 비교', bx - 12, 296, C.ink, 12.5, 'left', 700);
    tx(c, '앞', bx - 6, fy, C.def, 13, 'right', 700);
    for (j = 0; j <= N; j++) ln(c, bx + j * u, fy - 6, bx + j * u, fy + 6, rgba(C.def, 0.55), 1);
    ar(c, bx, fy, bx + N * u, fy, C.def, 3.4, Math.min(11, N * u * 0.7 + 2));
    tx(c, '합 = ' + N + ' A  (화살표가 한 줄로)', bx, fy + 22, C.def, 12, 'left', 600);
    tx(c, '뒤', bx - 6, by, C.cond, 13, 'right', 700);
    var ccx = bx + rs + 4, ccy = by - rs;
    for (j = 0; j < N; j++) { p = pt(j, ccx, ccy, rs); q = pt(j + 1, ccx, ccy, rs); ln(c, p[0], p[1], q[0], q[1], rgba(C.ink, 0.6), 1.3); }
    p = pt(0, ccx, ccy, rs); q = pt(N, ccx, ccy, rs);
    if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 2.5) ar(c, p[0], p[1], q[0], q[1], C.proof, 2.6, 7); else dot(c, p[0], p[1], 3, C.proof);
    tx(c, '합 = ' + s.abs.toFixed(2) + ' A  (원을 돌 뿐)', bx + 2 * rs + 22, by - rs, C.cond, 12, 'left', 600);
    tx(c, '앞 : 뒤 = ' + N + ' : ' + s.abs.toFixed(2), bx - 12, 470, C.ink, 13, 'left', 700);
  });
})();
})();
