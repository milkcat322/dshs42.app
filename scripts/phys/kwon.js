/* 일반물리학Ⅱ 권진영T 34.6 ~ 35.4 (불확정성 · 상보성 · 슈뢰딩거 방정식 · 퍼텐셜 우물 · 터널링 · 조화 진동자 · 3차원)의 그림.
   scripts/phys/kwon.js — build-phys.mjs 가 phys.html 끝에 넣습니다. 여기서 고치고 다시 만드세요.
   그리기 도구(sim · ln · ar · tx …)와 색(C)은 원본 노트의 것(window.__P)을 그대로 씁니다. */
(function () {
'use strict';
var P = window.__P; if (!P) return;
var sim = P.sim, drag = P.drag, ln = P.ln, ar = P.ar, dot = P.dot, tx = P.tx, curve = P.curve, wavy = P.wavy, rr = P.rr, C = P.C, rgba = P.rgba, $ = P.$, $$ = P.$$, clamp = P.clamp, onIn = P.onIn;
var PI = Math.PI, TAU = 2 * PI;

/* ── 작은 도구 ── */
function arcp(c, x, y, r, a0, a1, col, w, dash) { c.beginPath(); c.setLineDash(dash || []); c.arc(x, y, r, a0, a1); c.strokeStyle = col; c.lineWidth = w || 1.5; c.stroke(); c.setLineDash([]); }
// 함수 그래프를 위아래로 칠함 (y0 = 바탕선)
function fillUnder(c, fn, x0, x1, y0, col) { c.beginPath(); c.moveTo(x0, y0); for (var x = x0; x <= x1 + 0.01; x += 1) c.lineTo(x, fn(x)); c.lineTo(x1, y0); c.closePath(); c.fillStyle = col; c.fill(); }
function hatch(c, x0, y0, x1, y1, gap) { c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); for (var s = x0 - (y1 - y0); s < x1; s += gap || 9) ln(c, s, y1, s + (y1 - y0), y0, C.muted, 1); c.restore(); }
// 오른쪽(또는 아래) 중괄호 대신 쓰는 양끝 화살표
function dim(c, x, y0, y1, col) { ar(c, x, (y0 + y1) / 2, x, y0, col, 1.4, 6); ar(c, x, (y0 + y1) / 2, x, y1, col, 1.4, 6); ln(c, x - 5, y0, x + 5, y0, col, 1.4); ln(c, x - 5, y1, x + 5, y1, col, 1.4); }
var SUB = '₀₁₂₃₄₅₆₇₈₉';
function sub(n) { return String(n).replace(/\d/g, function (d) { return SUB[+d]; }); }
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
function fracL(p, q) { var g = gcd(p, q); p /= g; q /= g; return p === 0 ? '0' : q === 1 ? (p === 1 ? 'L' : p + 'L') : (p === 1 ? '' : p) + 'L/' + q; }
function fix(v, d) { return (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d); }
function sci(v) { if (v >= 0.001) return v < 0.1 ? v.toFixed(4) : v.toFixed(3); var e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e); return m.toFixed(1) + '×10' + String(e).replace('-', '⁻').replace(/\d/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }); }
function segOn(btns, on) { btns.forEach(function (b) { b.classList.toggle('on', b === on); }); }

/* ═══ 34.6 관측: 진동수가 큰 빛 / 작은 빛 ═══ */
sim('ku0', 520, 232, function (c, t) {
  [[62, 13, 8, 0.32, 5, 30, '큰 진동수, 고에너지'], [172, 52, 11, 1.1, 26, 7, '작은 진동수, 저에너지']].forEach(function (r, i) {
    var y = r[0], lam = r[1], ex = 232;
    wavy(c, 18, y, 196, y, lam, r[2], t * 7, C.ink, 1.7);
    tx(c, r[6], 18, y + 34, C.ink, 12.5, 'left', 600);
    // 전자와 위치의 흐림 Δx
    dot(c, ex, y, 4.2, C.ink); tx(c, '전자', ex - 2, y - 18, C.ink, 12, 'center', 600);
    var dx = r[4]; ln(c, ex - dx - 4, y + 13, ex + dx + 4, y + 13, C.cond, 1.6); ln(c, ex - dx - 4, y + 8, ex - dx - 4, y + 18, C.cond, 1.6); ln(c, ex + dx + 4, y + 8, ex + dx + 4, y + 18, C.cond, 1.6);
    tx(c, 'Δx', ex, y + 28, C.cond, 12, 'center', 600);
    // 회절된 빛: 퍼지는 각 (작은 회절 / 큰 회절)
    var spread = r[3], ph = (t * 40) % 26;
    for (var k = 0; k < 5; k++) { var rad = 14 + k * 26 + ph; if (rad > 150) continue; arcp(c, ex, y, rad, -spread, spread, rgba(C.def, Math.max(0, 1 - rad / 150)), 1.6); }
    // 광자가 준 운동량 Δp (큰 / 작은)
    ar(c, ex + 8, y, ex + 8 + r[5] * 1.6, y + (i ? 0 : 0), C.cond, i ? 1.6 : 2.6, i ? 6 : 10);
    tx(c, 'Δp', ex + 14 + r[5] * 1.6, y - 1, C.cond, i ? 11 : 13.5, 'left', 700);
  });
  tx(c, '관측', 420, 18, C.def, 12, 'center', 600);
});

/* ═══ 34.6 전자: 입자 / 파동 / 펄스 / 파속 ═══ */
sim('kuPa', 300, 40, function (c) { dot(c, 30, 22, 6, C.ink); tx(c, 'm', 30, 7, C.ink, 12, 'center', 600); ar(c, 42, 22, 150, 22, C.ink, 1.6); tx(c, 'v', 160, 22, C.ink, 13, 'left', 600); });
sim('kuPb', 300, 40, function (c) { curve(c, function (x) { return 20 - 13 * Math.sin(TAU * x / 24); }, 6, 294, C.ink, 1.8, null, 1); });
sim('kuPc', 300, 40, function (c) { curve(c, function (x) { var u = (x - 150) / 7; return 34 - 28 * Math.exp(-u * u); }, 6, 294, C.ink, 1.8, null, 1); });
sim('kuPd', 300, 40, function (c) { curve(c, function (x) { var u = (x - 150) / 34; return 20 - 15 * Math.exp(-u * u) * Math.cos(TAU * (x - 150) / 14); }, 6, 294, C.ink, 1.8, null, 1); });
// 파장이 조금씩 다른 파동을 더하면 파속
sim('kuPe', 520, 112, function (c) {
  var LS = [17, 19.5, 23];
  LS.forEach(function (l, i) { curve(c, function (x) { return 18 + i * 30 - 9 * Math.cos(TAU * (x - 110) / l); }, 10, 210, rgba(C.proof, 0.85), 1.5, null, 1); });
  tx(c, '+', 222, 33, C.proof, 16, 'center', 700); tx(c, '+', 222, 63, C.proof, 16, 'center', 700); tx(c, '⋯', 110, 104, C.proof, 14, 'center', 700);
  tx(c, '=', 250, 50, C.proof, 20, 'center', 700);
  curve(c, function (x) { var s = 0, n = 0; for (var j = -6; j <= 6; j++) { var w = Math.exp(-j * j / 8), l = 19.5 * (1 + j * 0.05); s += w * Math.cos(TAU * (x - 390) / l); n += w; } return 52 - 34 * s / n; }, 270, 510, C.proof, 2, null, 1);
});

/* ═══ 34.6 예제: 용수철 진동자 ═══ */
sim('ku5', 300, 120, function (c) {
  ln(c, 16, 92, 290, 92, C.ink, 1.6); ln(c, 16, 30, 16, 92, C.ink, 1.6);
  c.beginPath(); c.moveTo(16, 64); var n = 12, x0 = 26, x1 = 150; c.lineTo(x0, 64); for (var i = 0; i <= n; i++) c.lineTo(x0 + (x1 - x0) * i / n, 64 + (i % 2 ? -8 : 8) * (i && i < n ? 1 : 0)); c.lineTo(160, 64); c.strokeStyle = C.ink; c.lineWidth = 1.5; c.stroke();
  c.strokeStyle = C.ink; c.lineWidth = 1.6; c.strokeRect(160, 46, 58, 36); tx(c, 'm', 189, 34, C.ink, 13, 'center', 600);
  ln(c, 189, 26, 189, 104, C.muted, 1.1, [3, 3]);
  ln(c, 150, 30, 150, 96, C.def, 1.6); ln(c, 228, 30, 228, 96, C.def, 1.6);
  ar(c, 189, 110, 152, 110, C.def, 1.3, 6); ar(c, 189, 110, 226, 110, C.def, 1.3, 6); tx(c, 'Δx', 240, 110, C.def, 12.5, 'left', 600);
});

/* ═══ 34.7 상보성: 이중 슬릿에 전자 하나씩 ═══ */
(function () {
  var cv = $('#ku7'); if (!cv) return;
  var PW = 460, SX = 170, SC = 390, D = 26, hits = [[], []], fly = [], acc = 0, MAX = 1600;
  // 스크린 위의 자리 u(−1 ~ 1)에서 전자가 찍힐 확률 (0~1)
  function pWave(u) { var s = 8.5 * u, b = 2.6 * u, e = Math.abs(b) < 1e-4 ? 1 : Math.sin(b) / b; return Math.pow(Math.cos(s), 2) * e * e; }
  function pPart(u) { var a = (u - 0.3) / 0.12, b = (u + 0.3) / 0.12; return 0.5 * (Math.exp(-a * a) + Math.exp(-b * b)); }
  function sample(f) { for (var k = 0; k < 400; k++) { var u = Math.random() * 2 - 1; if (Math.random() < f(u)) return u; } return 0; }
  function reset() { hits = [[], []]; fly = []; }
  var rb = $('#ku7r'); if (rb) rb.addEventListener('click', reset);
  sim('ku7', 920, 300, function (c, t, dt) {
    acc += dt * 34;
    while (acc > 1) { acc -= 1; for (var p = 0; p < 2; p++) { if (hits[p].length >= MAX) continue; var u = sample(p ? pPart : pWave), sl = (p ? (u > 0 ? 1 : -1) : (Math.random() < 0.5 ? 1 : -1)); fly.push({ p: p, s: 0, u: u, sl: sl, y0: 150 + (Math.random() - 0.5) * 10 }); } }
    for (var q = 0; q < 2; q++) {
      var ox = q * PW + 10, cy = 150;
      // 전자 총
      rr(c, ox + 6, cy - 14, 34, 28, 5); c.strokeStyle = C.ink; c.lineWidth = 1.5; c.stroke(); tx(c, '전자', ox + 23, cy + 30, C.ink, 12, 'center', 600);
      // 슬릿 벽
      ln(c, ox + SX, 40, ox + SX, cy - D - 7, C.ink, 4); ln(c, ox + SX, cy - D + 7, ox + SX, cy + D - 7, C.ink, 4); ln(c, ox + SX, cy + D + 7, ox + SX, 260, C.ink, 4);
      // 스크린
      ln(c, ox + SC, 30, ox + SC, 270, C.ink, 2);
      if (q) { c.save(); c.translate(ox + SX + 34, cy - D - 30); c.rotate(PI / 4); c.strokeStyle = C.def; c.lineWidth = 1.6; c.strokeRect(-9, -9, 18, 18); c.restore(); tx(c, '관측', ox + SX + 56, cy - D - 44, C.def, 12.5, 'left', 700); }
      // 찍힌 점
      c.fillStyle = q ? C.ext : C.def;
      hits[q].forEach(function (h) { c.fillRect(ox + SC + 4 + h.j * 26, cy + h.u * 112 - 0.8, 1.8, 1.8); });
      // 많이 모이면 보이는 분포
      var f = q ? pPart : pWave;
      c.beginPath(); for (var yy = -1; yy <= 1.001; yy += 0.01) { var X = ox + SC + 36 + 30 * f(yy) * (hits[q].length / MAX), Y = cy + yy * 112; if (yy === -1) c.moveTo(X, Y); else c.lineTo(X, Y); } c.strokeStyle = rgba(q ? C.ext : C.def, 0.9); c.lineWidth = 1.6; c.stroke();
      tx(c, q ? '"입자성"' : '"파동성"', ox + 270, 290, q ? C.ext : C.def, 13, 'center', 700);
      tx(c, q ? '간섭무늬 ✕' : '간섭무늬', ox + SC + 2, 18, C.ink, 12.5, 'center', 600);
    }
    // 날아가는 전자
    for (var i = fly.length - 1; i >= 0; i--) {
      var e = fly[i], o = e.p * PW + 10; e.s += dt * 1.6;
      if (e.s >= 1) { hits[e.p].push({ u: e.u, j: Math.random() }); fly.splice(i, 1); continue; }
      var x, y;
      if (e.s < 0.45) { var a = e.s / 0.45; x = o + 40 + (SX - 40) * a; y = e.y0 + (150 + e.sl * D - e.y0) * a; }
      else { var b2 = (e.s - 0.45) / 0.55; x = o + SX + (SC - SX) * b2; y = 150 + e.sl * D + (150 + e.u * 112 - 150 - e.sl * D) * b2; }
      // 관측하지 않은 쪽은 어느 슬릿을 지났는지 그리지 않음 (점이 흐려짐)
      var al = e.p ? 1 : (e.s > 0.4 && e.s < 0.9 ? 0.25 : 1);
      dot(c, x, y, 2.6, rgba(e.p ? C.ext : C.def, al));
    }
    tx(c, '전자 ' + hits[0].length + '개', 10 + SC + 2, 284, C.muted, 11, 'center'); tx(c, '전자 ' + hits[1].length + '개', PW + 10 + SC + 2, 284, C.muted, 11, 'center');
  });
})();

/* ═══ 35.1 파속 그림 ═══ */
function packets(id) { sim(id, 160, 40, function (c) { curve(c, function (x) { var a = (x - 48) / 16, b = (x - 118) / 16; return 22 - 13 * (Math.exp(-a * a) + Math.exp(-b * b)) * Math.sin(TAU * x / 9); }, 4, 156, C.ink, 1.6, null, 1); }); }
packets('ks1a'); packets('ks1b');

/* ═══ 35.3 무한 우물 ═══ */
sim('kw1', 300, 176, function (c) {
  var y0 = 128, xa = 80, xb = 220;
  hatch(c, 22, 30, xa, y0, 10); hatch(c, xb, 30, 280, y0, 10);
  ln(c, xa, 22, xa, y0, C.ink, 2); ln(c, xb, 22, xb, y0, C.ink, 2);
  ar(c, 12, y0, 292, y0, C.ink, 1.3, 7); tx(c, 'x', 292, y0 + 14, C.ink, 12.5, 'center');
  tx(c, '0', xa, y0 + 14, C.ink, 12.5, 'center'); tx(c, 'L', xb, y0 + 14, C.ink, 12.5, 'center');
  tx(c, 'U(x)=∞', 50, 12, C.def, 12, 'center', 600); tx(c, 'U(x)=0', 150, 12, C.def, 12, 'center', 600); tx(c, 'U(x)=∞', 250, 12, C.def, 12, 'center', 600);
  dot(c, 112, 66, 4, C.ink, 1.5); tx(c, 'm', 112, 80, C.ink, 12, 'center', 600); tx(c, 'E', 124, 66, C.def, 13, 'left', 700);
  ar(c, 112, 152, 112, 90, C.proof, 1.4, 7); tx(c, '얘를 물질파로 보자 (파동)', 124, 160, C.proof, 11.5, 'left', 600);
});
// 무한 우물의 준위와 ψ · |ψ|²
sim('kw2', 470, 410, function (c, t) {
  var xa = 70, xb = 330, base = 380, W = xb - xa, Y = function (E) { return base - 18 - E * 30; };
  ln(c, xa, 36, xa, base + 6, C.ink, 1.6); ln(c, xb, 36, xb, base + 6, C.ink, 1.6); ln(c, xa - 20, base, xb + 20, base, C.ink, 1.4);
  tx(c, '0', xa, base + 16, C.ink, 12, 'center'); tx(c, 'L', xb, base + 16, C.ink, 12, 'center');
  [1, 2, 3].forEach(function (n) {
    var y = Y(n * n), A = 30;
    ln(c, xa, y, xb, y, C.ink, 1.3); tx(c, 'E' + sub(n), xa - 10, y, C.ink, 13, 'right', 600);
    curve(c, function (x) { return y - A * Math.sin(n * PI * (x - xa) / W); }, xa, xb, C.def, 2, null, 1);
    curve(c, function (x) { var s = Math.sin(n * PI * (x - xa) / W); return y - A * s * s; }, xa, xb, C.cond, 2, null, 1);
  });
  // E2 = 4E1
  var y1 = Y(1), y2 = Y(4); c.beginPath(); c.moveTo(xb + 14, y1); c.quadraticCurveTo(xb + 32, (y1 + y2) / 2, xb + 14, y2 + 4); c.strokeStyle = C.ink; c.lineWidth = 1.4; c.stroke(); ar(c, xb + 18, y2 + 12, xb + 13, y2 + 3, C.ink, 1.4, 6); tx(c, '4배', xb + 32, (y1 + y2) / 2, C.ink, 13, 'left', 700);
  // 양자수가 아주 클 때: 거의 고른 |ψ|²
  curve(c, function (x) { var s = Math.sin(40 * PI * (x - xa) / W); return 34 - 7 * s * s; }, xa, xb, C.cond, 1.4, null, 1);
  tx(c, 'n ↑↑', xb + 12, 30, C.proof, 12.5, 'left', 700);
});
// 구간 [x1, x2] 의 발견 확률
(function () {
  var elN = $('#kwN'); if (!elN) return;
  var n = 1, x1 = 0, x2 = 0.25, XA = 80, XB = 840, BASE = 270, MID = 116, s;
  function X(u) { return XA + u * (XB - XA); }
  function prob(a, b) { var f = function (u) { return u - Math.sin(2 * n * PI * u) / (2 * n * PI); }; return f(b) - f(a); }
  function maxima() { var r = []; for (var j = 1; j <= n; j++) r.push(fracL(2 * j - 1, 2 * n)); return r; }
  function upd() {
    elN.value = n; $('#kwNo').textContent = 'n = ' + n + (n === 1 ? ' (바닥상태)' : n === 2 ? ' (첫 번째 들뜬 상태)' : '');
    var a = Math.min(x1, x2), b = Math.max(x1, x2), p = prob(a, b);
    $('#kwMsg').innerHTML = '구간 <b>' + fix(a, 2) + 'L ~ ' + fix(b, 2) + 'L</b> 에서 발견할 확률 &nbsp;<b>P = ' + p.toFixed(3) + '</b> <span class="c-mute">(고르게 퍼져 있다면 ' + (b - a).toFixed(3) + ')</span><br>' +
      '최대 검출확률 지점 : <b>x = ' + maxima().join(', ') + '</b>' + (n > 1 ? ' &nbsp;<span class="c-mute">· 마디(확률 0) : x = ' + (function () { var r = []; for (var j = 1; j < n; j++) r.push(fracL(j, n)); return r.join(', '); })() + '</span>' : '');
  }
  s = sim('kwS', 920, 316, function (c) {
    var A = 52, H = 120, a = Math.min(x1, x2), b = Math.max(x1, x2);
    var psi2 = function (u) { var v = Math.sin(n * PI * u); return v * v; };
    // 벽
    hatch(c, XA - 40, 20, XA, BASE, 10); hatch(c, XB, 20, XB + 40, BASE, 10); ln(c, XA, 14, XA, BASE, C.ink, 2); ln(c, XB, 14, XB, BASE, C.ink, 2);
    ln(c, XA - 40, BASE, XB + 40, BASE, C.ink, 1.4); ln(c, XA, MID, XB, MID, C.line, 1);
    tx(c, '0', XA, BASE + 16, C.ink, 12, 'center'); tx(c, 'L', XB, BASE + 16, C.ink, 12, 'center');
    // 고른 구간의 넓이
    fillUnder(c, function (x) { return BASE - H * psi2((x - XA) / (XB - XA)); }, X(a), X(b), BASE, rgba(C.cond, 0.22));
    ln(c, X(x1), 22, X(x1), BASE + 4, C.proof, 1.6, [4, 3]); ln(c, X(x2), 22, X(x2), BASE + 4, C.proof, 1.6, [4, 3]);
    [x1, x2].forEach(function (u, i) { dot(c, X(u), 22, 7, C.proof); tx(c, 'x' + sub(i + 1), X(u), 22, C.surface, 10, 'center', 700); tx(c, fix(u, 2) + 'L', X(u), BASE + 34, C.proof, 11.5, 'center', 600); });
    // ψ (파랑) · |ψ|² (빨강)
    curve(c, function (x) { return MID - A * Math.sin(n * PI * (x - XA) / (XB - XA)); }, XA, XB, C.def, 1.8, null, 1);
    curve(c, function (x) { return BASE - H * psi2((x - XA) / (XB - XA)); }, XA, XB, C.cond, 2.4, null, 1);
    for (var j = 1; j <= n; j++) { var u = (2 * j - 1) / (2 * n); dot(c, X(u), BASE - H, 3.4, C.cond); }
    tx(c, 'ψ' + sub(n), XB - 10, MID - A - 12, C.def, 13, 'right', 700); tx(c, '|ψ' + sub(n) + '|²', XB - 10, BASE - H - 12, C.cond, 13, 'right', 700);
    tx(c, '선을 끌어서 구간을 고른다', XB - 6, 8, C.muted, 11.5, 'right');
  });
  drag(s, function () { return true; }, function (p) { var u = clamp((p.x - XA) / (XB - XA), 0, 1); u = Math.round(u * 200) / 200; if (Math.abs(u - x1) < Math.abs(u - x2)) x1 = u; else x2 = u; upd(); });
  onIn('kwN', function () { n = +this.value; upd(); });
  $$('[data-kw]').forEach(function (b) { b.addEventListener('click', function () { var v = b.dataset.kw.split(',').map(Number); n = v[0]; x1 = v[1]; x2 = v[2]; upd(); }); });
  upd();
})();

/* ═══ 유한 우물: 갇힌 상태 구하기 (폭 1, 에너지 단위 = 무한 우물의 E₁) ═══
   안: k = π√E, 벽 속: α = π√(U₀−E). 가운데 대칭이라 짝 · 홀 상태로 나눠 경계조건을 맞춘다. */
function boundStates(U0) {
  var out = [];
  function k(E) { return PI * Math.sqrt(E); } function al(E) { return PI * Math.sqrt(Math.max(0, U0 - E)); }
  var fe = function (E) { return k(E) * Math.sin(k(E) / 2) - al(E) * Math.cos(k(E) / 2); };    // 짝: k tan(k/2) = α
  var fo = function (E) { return k(E) * Math.cos(k(E) / 2) + al(E) * Math.sin(k(E) / 2); };    // 홀: −k cot(k/2) = α
  [[fe, 0], [fo, 1]].forEach(function (g) {
    var f = g[0], N = 4000, prev = f(1e-6), Ep = 1e-6;
    for (var i = 1; i <= N; i++) {
      var E = U0 * i / N, v = f(E);
      if (prev * v < 0) { var lo = Ep, hi = E; for (var it = 0; it < 50; it++) { var m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } out.push({ E: (lo + hi) / 2, odd: g[1] }); }
      prev = v; Ep = E;
    }
  });
  out.sort(function (a, b) { return a.E - b.E; });
  return out;
}
// 가운데(u = x − 1/2) 기준 파동함수, 우물 안 최댓값 ≈ 1
function finitePsi(st, U0, x) {
  var kk = PI * Math.sqrt(st.E), aa = PI * Math.sqrt(U0 - st.E), u = x - 0.5, au = Math.abs(u);
  var inside = st.odd ? Math.sin(kk * u) : Math.cos(kk * u);
  if (au <= 0.5) return inside;
  var edge = st.odd ? Math.sin(kk * 0.5) * (u < 0 ? -1 : 1) : Math.cos(kk * 0.5);
  return edge * Math.exp(-aa * (au - 0.5));
}
sim('kw3', 300, 160, function (c) {
  var y0 = 118, xa = 92, xb = 216, yt = 34;
  ln(c, 16, yt, xa, yt, C.def, 2); ln(c, xa, yt, xa, y0, C.def, 2); ln(c, xa, y0, xb, y0, C.def, 2); ln(c, xb, y0, xb, yt, C.def, 2); ln(c, xb, yt, 284, yt, C.def, 2);
  ar(c, 12, y0, 292, y0, C.ink, 1.2, 7); tx(c, 'x', 292, y0 + 14, C.ink, 12, 'center');
  tx(c, 'U₀', 18, yt - 14, C.def, 14, 'left', 700); tx(c, '0', xa, y0 + 14, C.ink, 12, 'center'); tx(c, 'L', xb, y0 + 14, C.ink, 12, 'center');
  tx(c, 'Ⅰ', 50, 84, C.ink, 15, 'center', 700); tx(c, 'Ⅱ', 154, 98, C.ink, 15, 'center', 700); tx(c, 'Ⅲ', 252, 84, C.ink, 15, 'center', 700);
  dot(c, 130, 72, 4, C.ink, 1.5); tx(c, 'm, E', 140, 60, C.def, 12.5, 'left', 700);
});
// 유한 우물의 n=1, n=2 파동함수: 벽 밖으로 꼬리
sim('kw4', 440, 330, function (c) {
  var U0 = 6.25, st = boundStates(U0), xa = 150, xb = 310, W = xb - xa, base = 300;
  var X = function (x) { return xa + x * W; }, Y = function (E) { return base - 14 - E * 42; };
  ln(c, X(-0.6), Y(U0), xa, Y(U0), C.def, 1.5); ln(c, xa, Y(U0), xa, base, C.def, 1.5); ln(c, xa, base, xb, base, C.def, 1.5); ln(c, xb, base, xb, Y(U0), C.def, 1.5); ln(c, xb, Y(U0), X(1.6), Y(U0), C.def, 1.5);
  tx(c, 'U₀', X(-0.6), Y(U0) - 12, C.def, 13, 'left', 700); tx(c, '0', xa, base + 14, C.ink, 12, 'center'); tx(c, 'L', xb, base + 14, C.ink, 12, 'center');
  st.slice(0, 2).forEach(function (s, i) {
    var y = Y(s.E), A = 26;
    ln(c, X(-0.6), y, X(1.6), y, C.line, 1.1); tx(c, 'n=' + (i + 1), X(-0.6) - 6, y, C.ink, 12.5, 'right', 600);
    curve(c, function (px) { return y - A * finitePsi(s, U0, (px - xa) / W); }, X(-0.6), X(1.6), C.ink, 1.9, null, 1);
    if (i === 1) curve(c, function (px) { var v = finitePsi(s, U0, (px - xa) / W); return y - A * v * v; }, X(-0.6), X(1.6), C.cond, 1.9, null, 1);
  });
  var s1 = st[0], yy = Y(s1.E); c.beginPath(); c.ellipse(X(1.18), yy - 6, 20, 13, 0, 0, TAU); c.strokeStyle = C.def; c.lineWidth = 1.5; c.stroke();
});
// 무한 우물 · 유한 우물 준위 비교 (U₀ 를 바꿀 수 있음)
(function () {
  var elU = $('#kwU'); if (!elU) return;
  var U0 = 6.25, st = boundStates(U0);
  onIn('kwU', function () { U0 = +this.value; st = boundStates(U0); $('#kwUo').textContent = 'U₀ = ' + U0.toFixed(2) + ' E₁ · 갇힌 상태 ' + st.length + '개'; });
  $('#kwUo').textContent = 'U₀ = ' + U0.toFixed(2) + ' E₁ · 갇힌 상태 ' + st.length + '개';
  sim('kw5', 640, 470, function (c) {
    var top = 40, base = 272, Emax = 10.5, Y = function (E) { return base - E / Emax * (base - top); };
    // 세로축
    ln(c, 54, top - 6, 54, base, C.ink, 1.2);
    [0, 1, 4, 9].forEach(function (v) { ln(c, 50, Y(v), 54, Y(v), C.ink, 1); tx(c, '' + v, 46, Y(v), C.muted, 11, 'right'); });
    // 무한 우물
    var a1 = 100, b1 = 270, a2 = 400, b2 = 570;
    tx(c, '무한 퍼텐셜 우물', (a1 + b1) / 2, 16, C.def, 13, 'center', 700);
    ar(c, a1, base, a1, top - 8, C.ink, 1.4, 7); ar(c, b1, base, b1, top - 8, C.ink, 1.4, 7); ln(c, a1, base, b1, base, C.ink, 1.4);
    [1, 4, 9].forEach(function (E, i) { ln(c, a1, Y(E), b1, Y(E), C.def, 2.2); tx(c, 'E' + sub(i + 1) + ' = ' + E, (a1 + b1) / 2, Y(E) - 9, C.def, 11.5, 'center', 600); });
    // 유한 우물
    tx(c, '유한 퍼텐셜 우물', (a2 + b2) / 2, 16, C.cond, 13, 'center', 700);
    // U₀ 가 세로축(Emax)보다 높으면 벽을 위쪽에서 끊어 그리고(≈), 실제 U₀ 와 그림 밖 준위를 적는다
    var cut = U0 > Emax, yU = cut ? top - 2 : Y(U0);
    if (!cut) { c.fillStyle = rgba(C.def, 0.08); c.fillRect(a2 - 50, top - 8, b2 - a2 + 100, yU - top + 8); tx(c, '연속 에너지 영역', (a2 + b2) / 2, Math.max(top + 4, yU - 22), C.muted, 11.5, 'center'); }
    ln(c, a2 - 50, yU, a2, yU, C.ink, 1.4); ln(c, a2, base, b2, base, C.ink, 1.4); ln(c, b2, yU, b2 + 50, yU, C.ink, 1.4);
    [a2, b2].forEach(function (x) {
      if (!cut) { ln(c, x, yU, x, base, C.ink, 1.4); return; }
      var g1 = top + 10, g2 = top + 18;   // 끊긴 틈
      ln(c, x, g2, x, base, C.ink, 1.4); ln(c, x, yU, x, g1, C.ink, 1.4);
      ln(c, x - 6, g2 + 3, x + 6, g2 - 3, C.ink, 1.4); ln(c, x - 6, g1 + 3, x + 6, g1 - 3, C.ink, 1.4);
    });
    tx(c, cut ? 'U₀ = ' + U0.toFixed(1) : 'U₀', cut ? b2 + 30 : b2 + 40, yU - 10, C.ink, 12, 'center', 700);
    var hid = [];
    st.forEach(function (s, i) {
      if (s.E > (cut ? 9.6 : Emax)) { hid.push('E' + sub(i + 1) + ' = ' + s.E.toFixed(2)); return; }
      ln(c, a2, Y(s.E), b2, Y(s.E), C.cond, 2.2); tx(c, 'E' + sub(i + 1) + ' = ' + s.E.toFixed(2), (a2 + b2) / 2, Y(s.E) - 9, C.cond, 11.5, 'center', 600);
    });
    if (cut) {
      var cx = (a2 + b2) / 2;
      tx(c, hid.length ? '↑ 벽은 위로 잘림 · 갇힌 상태 ' + hid.length + '개 더' : '↑ 벽은 위로 잘림', cx, top + 14, C.muted, 10.5, 'center');
      for (var h = 0; h < hid.length; h += 2) tx(c, hid.slice(h, h + 2).join(' · '), cx, top + 30 + h / 2 * 15, C.cond, 10.5, 'center', 600);
    }
    tx(c, '0', a1, base + 14, C.ink, 11, 'center'); tx(c, 'L', b1, base + 14, C.ink, 11, 'center'); tx(c, '0', a2, base + 14, C.ink, 11, 'center'); tx(c, 'L', b2, base + 14, C.ink, 11, 'center');
    // 바닥상태 파동함수
    var gb = 440, gh = 96;
    tx(c, '바닥상태의 파동함수 ψ₁(x)', 54, 302, C.ink, 12.5, 'left', 700);
    ln(c, a1 - 50, gb, b1 + 50, gb, C.ink, 1.1); ln(c, a1, gb - gh - 6, a1, gb + 4, C.line, 1, [3, 3]); ln(c, b1, gb - gh - 6, b1, gb + 4, C.line, 1, [3, 3]);
    curve(c, function (x) { return x < a1 || x > b1 ? gb : gb - gh * Math.sin(PI * (x - a1) / (b1 - a1)); }, a1 - 50, b1 + 50, C.def, 2.2, null, 1);
    tx(c, '벽에서 0', (a1 + b1) / 2, gb - gh - 14, C.def, 11.5, 'center', 600);
    var s0 = st[0];
    if (s0) {
      var fp = function (x) { return gb - gh * finitePsi(s0, U0, (x - a2) / (b2 - a2)); };
      fillUnder(c, fp, a2 - 50, a2, gb, rgba(C.cond, 0.2)); fillUnder(c, fp, b2, b2 + 50, gb, rgba(C.cond, 0.2));
      ln(c, a2 - 50, gb, b2 + 50, gb, C.ink, 1.1); ln(c, a2, gb - gh - 6, a2, gb + 4, C.line, 1, [3, 3]); ln(c, b2, gb - gh - 6, b2, gb + 4, C.line, 1, [3, 3]);
      curve(c, fp, a2 - 50, b2 + 50, C.cond, 2.2, null, 1);
      tx(c, '벽 밖까지 이어지는 꼬리', (a2 + b2) / 2, gb - gh - 14, C.cond, 11.5, 'center', 600);
    }
    tx(c, '0', a1, gb + 14, C.ink, 11, 'center'); tx(c, 'L', b1, gb + 14, C.ink, 11, 'center'); tx(c, '0', a2, gb + 14, C.ink, 11, 'center'); tx(c, 'L', b2, gb + 14, C.ink, 11, 'center');
  });
})();

/* ═══ 터널링 ═══ */
sim('kt1', 380, 236, function (c, t) {
  var x0 = 130, xa = 236, base = 170, top = 60, K = TAU / 46, al = 0.016, w = t * 4;
  ar(c, 20, base, 360, base, C.ink, 1.2, 7); ar(c, x0, base + 4, x0, 26, C.ink, 1.2, 7); tx(c, 'x', 364, base + 12, C.ink, 12, 'center');
  c.strokeStyle = C.def; c.lineWidth = 1.8; c.strokeRect(x0, top, xa - x0, base - top);
  tx(c, 'Ⅰ', 70, 18, C.ink, 14, 'center', 700); tx(c, 'Ⅱ', (x0 + xa) / 2, 18, C.ink, 14, 'center', 700); tx(c, 'Ⅲ', 310, 18, C.ink, 14, 'center', 700);
  tx(c, 'U=0', 70, 38, C.def, 12, 'center', 600); tx(c, 'U₀', (x0 + xa) / 2, 38, C.def, 12, 'center', 600); tx(c, 'U=0', 310, 38, C.def, 12, 'center', 600);
  var yE = 112, A = 30;
  curve(c, function (x) {
    if (x < x0) return yE - A * Math.cos(K * (x - x0) - w);
    if (x < xa) return yE - A * Math.exp(-al * (x - x0)) * Math.cos(-w);
    return yE - A * Math.exp(-al * (xa - x0)) * Math.cos(K * (x - xa) - w);
  }, 24, 356, C.def, 1.9, null, 1);
  dot(c, 46, yE - 50, 4, C.ink, 1.4); tx(c, 'm, E', 56, yE - 50, C.ink, 12, 'left', 600);
  tx(c, '0', x0, base + 14, C.ink, 12, 'center'); tx(c, 'a', xa, base + 14, C.ink, 12, 'center');
  ar(c, x0, base + 46, x0, base + 24, C.cond, 1.3, 6); tx(c, '투과 · 반사 O', x0 - 4, base + 54, C.cond, 11.5, 'right', 600);
  ar(c, xa, base + 46, xa, base + 24, C.cond, 1.3, 6); tx(c, '투과 O', xa + 4, base + 54, C.cond, 11.5, 'left', 600);
});
(function () {
  var elA = $('#ktA'); if (!elA) return;
  var a = 0.3, E = 5, m = 1, U0 = 10, KC = 5.1232;   // √(2 mₑ · 1 eV)/ħ = 5.1232 nm⁻¹
  function kk() { return KC * Math.sqrt(m * E); } function al() { return KC * Math.sqrt(m * (U0 - E)); }
  function Tex() { var q = al() * a, sh = Math.sinh(q); return 1 / (1 + U0 * U0 * sh * sh / (4 * E * (U0 - E))); }
  function upd() {
    $('#ktAo').textContent = a.toFixed(2) + ' nm'; $('#ktEo').textContent = E.toFixed(1) + ' eV';
    var T0 = Math.exp(-2 * al() * a), T1 = Tex(), name = m === 1 ? '전자' : m === 207 ? '뮤온' : '양성자';
    $('#ktMsg').innerHTML = name + ' · α = ' + al().toFixed(1) + ' nm⁻¹ · 2αa = ' + (2 * al() * a).toFixed(2) + ' &nbsp;→&nbsp; <b>T ≈ e<sup>−2αa</sup> = ' + sci(T0) + '</b> <span class="c-mute">(근사 없이 푼 값 ' + sci(T1) + ')</span>' +
      (T0 < 1e-4 ? '<br>빠져나가는 파동이 너무 작아 거의 보이지 않는다 — 두께나 질량이 조금만 커져도 T 는 지수적으로 줄어든다.' : '');
  }
  onIn('ktA', function () { a = +this.value; upd(); }); onIn('ktE', function () { E = +this.value; upd(); });
  var mb = $$('[data-ktm]'); mb.forEach(function (b) { b.addEventListener('click', function () { m = +b.dataset.ktm; segOn(mb, b); upd(); }); });
  sim('ktS', 920, 290, function (c, t) {
    var PX = 300, x0 = 400, xa = x0 + a * PX, base = 250, Yu = function (e) { return base - e * 18; }, yE = Yu(E), A = 46;
    var K = kk() / PX, AL = al() / PX, lamPx = TAU / K, w = t * 3;
    ln(c, 30, base, 900, base, C.ink, 1.3);
    c.fillStyle = rgba(C.def, 0.1); c.fillRect(x0, Yu(U0), xa - x0, base - Yu(U0)); c.strokeStyle = C.def; c.lineWidth = 1.8; c.strokeRect(x0, Yu(U0), xa - x0, base - Yu(U0));
    tx(c, 'U₀ = 10 eV', x0 - 8, Yu(U0), C.def, 12, 'right', 600);
    ln(c, 30, yE, 900, yE, C.muted, 1, [4, 4]); tx(c, 'E = ' + E.toFixed(1) + ' eV', 34, yE - 10, C.muted, 11.5);
    tx(c, '두께 a', (x0 + xa) / 2, base + 16, C.def, 11.5, 'center', 600);
    var mid = yE, tA = Math.exp(-AL * (xa - x0));
    function f(x) { if (x < x0) return Math.cos(K * (x - x0) - w); if (x < xa) return Math.exp(-AL * (x - x0)) * Math.cos(-w); return tA * Math.cos(K * (x - xa) - w); }
    function env(x) { return x < x0 ? 1 : x < xa ? Math.exp(-AL * (x - x0)) : tA; }
    if (lamPx >= 10) curve(c, function (x) { return mid - A * f(x); }, 34, 896, C.cond, 2, null, 1);
    else { c.beginPath(); for (var x = 34; x <= 896; x += 2) c.lineTo(x, mid - A * env(x)); for (x = 896; x >= 34; x -= 2) c.lineTo(x, mid + A * env(x)); c.closePath(); c.fillStyle = rgba(C.cond, 0.35); c.fill(); tx(c, '파장이 너무 짧아 진폭만 칠함', 34, 22, C.muted, 11.5); }
    curve(c, function (x) { return mid - A * env(x); }, 34, 896, rgba(C.cond, 0.45), 1, [3, 3], 2);
    tx(c, '입사 (진폭 1)', 200, mid - A - 14, C.cond, 12, 'center', 600);
    tx(c, '투과 (진폭 ' + sci(tA) + ')', 660, mid - A - 14, C.cond, 12, 'center', 600);
  });
  upd();
})();

/* ═══ 조화 진동자 ═══ */
// 에르미트 함수 ψₙ(x) (ħ = m = ω = 1): 점화식으로 계산
function hermPsi(n, x) {
  var p0 = Math.pow(PI, -0.25) * Math.exp(-x * x / 2); if (n === 0) return p0;
  var p1 = Math.SQRT2 * x * p0, p2;
  for (var j = 1; j < n; j++) { p2 = Math.sqrt(2 / (j + 1)) * x * p1 - Math.sqrt(j / (j + 1)) * p0; p0 = p1; p1 = p2; }
  return p1;
}
sim('kh1', 430, 300, function (c) {
  var cx = 205, sx = 44, base = 268, sy = 72, X = function (u) { return cx + u * sx; }, Y = function (e) { return base - e * sy; };
  ar(c, 20, base, 410, base, C.ink, 1.2, 7); ln(c, cx, base + 4, cx, 20, C.ink, 1.2);
  curve(c, function (px) { var u = (px - cx) / sx; return Y(u * u / 2); }, X(-3.1), X(3.1), C.ink, 1.8, null, 1);
  [0, 1].forEach(function (n) {
    var e = n + 0.5, y = Y(e), A = Math.sqrt(2 * e);
    ln(c, X(-A - 0.6), y, X(A + 0.6), y, C.ink, 1.3);
    curve(c, function (px) { return y - 46 * hermPsi(n, (px - cx) / sx); }, X(-3.2), X(3.2), C.proof, 1.8, null, 1);
    curve(c, function (px) { var v = hermPsi(n, (px - cx) / sx); return y - 60 * v * v; }, X(-3.2), X(3.2), C.cond, 2, null, 1);
    tx(c, 'n=' + n + '  ' + (n ? '3/2' : '1/2') + 'ħω', X(-3.3), y, C.ink, 12.5, 'right', 600);
  });
  dim(c, X(3.5), Y(1.5), Y(0.5), C.def); tx(c, '간격 ħω', X(3.5) + 10, Y(1), C.def, 12.5, 'left', 700);
});
(function () {
  var elN = $('#khN'); if (!elN) return;
  var n = 12;
  function upd() { elN.value = n; $('#khNo').textContent = 'n = ' + n + ' · E = ' + (n + 0.5) + 'ħω'; }
  onIn('khN', function () { n = +this.value; upd(); });
  sim('khS', 640, 300, function (c) {
    var A = Math.sqrt(2 * n + 1), R = A + 1.6, cx = 320, sx = 290 / R, base = 262, X = function (u) { return cx + u * sx; };
    var mx = 0, u, v; for (u = -R; u <= R; u += R / 300) { v = hermPsi(n, u); mx = Math.max(mx, v * v); }
    var sy = 200 / (mx * 1.15);
    ar(c, 16, base, 624, base, C.ink, 1.2, 7);
    // 고전 (파랑 점선)
    var clip = mx * 1.15;
    c.beginPath(); var first = true;
    for (u = -A + 1e-3; u <= A - 1e-3; u += A / 400) { var pc = 1 / (PI * Math.sqrt(A * A - u * u)); if (pc > clip) { first = true; continue; } var py = base - pc * sy; if (first) { c.moveTo(X(u), py); first = false; } else c.lineTo(X(u), py); }
    c.setLineDash([5, 4]); c.strokeStyle = C.def; c.lineWidth = 2; c.stroke(); c.setLineDash([]);
    curve(c, function (px) { var w = hermPsi(n, (px - cx) / sx); return base - w * w * sy; }, 20, 620, C.cond, 1.8, null, 1);
    [-A, A].forEach(function (a) { ln(c, X(a), base + 4, X(a), 30, C.muted, 1, [3, 3]); });
    tx(c, '−A', X(-A), base + 16, C.muted, 11.5, 'center'); tx(c, 'A', X(A), base + 16, C.muted, 11.5, 'center'); tx(c, '0', cx, base + 16, C.muted, 11.5, 'center');
    tx(c, '|ψ' + sub(n) + '|²', cx, 18, C.cond, 13, 'center', 700); tx(c, '고전 (용수철 물체가 머무는 비율)', cx, 36, C.def, 12, 'center', 600);
    tx(c, '고전 : max 지점', X(A) - 6, 40, C.def, 11.5, 'right', 600);
  });
  upd();
})();

/* ═══ 35.4 3차원 상자 ═══ */
sim('k3a', 300, 200, function (c) {
  var x = 96, y = 74, s = 74, d = 30;
  ln(c, 20, 182, x + 10, y + s + 12, C.ink, 1.2); ln(c, x + s, y + s, 286, y + s, C.ink, 1.2); ln(c, x + d, y - d, x + d, 8, C.ink, 1.2);   // 축
  c.strokeStyle = C.ink; c.lineWidth = 1.6;
  c.strokeRect(x, y, s, s); c.strokeRect(x + d, y - d, s, s);
  ln(c, x, y, x + d, y - d, C.ink, 1.6); ln(c, x + s, y, x + s + d, y - d, C.ink, 1.6); ln(c, x, y + s, x + d, y + s - d, C.ink, 1.6); ln(c, x + s, y + s, x + s + d, y + s - d, C.ink, 1.6);
  tx(c, 'U = ∞', x + s + d + 28, 18, C.def, 14, 'left', 700); tx(c, 'U=0', x + 24, y + 22, C.def, 13, 'left', 700);
  dot(c, x + 14, y + s - 18, 3.5, C.ink, 1.4); tx(c, 'm,E', x + 22, y + s - 18, C.ink, 12, 'left', 600);
  tx(c, 'L', x + s + d + 10, y + s / 2 - d, C.ink, 12.5, 'left', 600); tx(c, 'L', x + s / 2, y + s + 14, C.ink, 12.5, 'center', 600); tx(c, 'L', x + s + d / 2 + 6, y + s - d / 2 + 6, C.ink, 12.5, 'left', 600);
});
(function () {
  var bs = $$('[data-k3]'); if (!bs.length) return;
  var goal = 1, z = 1;   // z: z 방향 길이 (L 단위)
  bs.forEach(function (b) { b.addEventListener('click', function () { goal = +b.dataset.k3; segOn(bs, b); }); });
  var ST = [[1, 1, 1], [1, 1, 2], [1, 2, 1], [2, 1, 1]];   // 필기의 바닥상태와 6E₀ 의 세 상태가 어떻게 갈라지는지만
  sim('k3S', 640, 300, function (c, t, dt) {
    z += (goal - z) * Math.min(1, dt * 4); if (Math.abs(goal - z) < 0.002) z = goal;
    var base = 270, Emax = 6.6, Y = function (e) { return base - e / Emax * 240; }, x0 = 120;
    ar(c, 70, base, 70, 16, C.ink, 1.2, 7); tx(c, 'E', 78, 18, C.ink, 12.5, 'left', 600);
    var lv = ST.map(function (q) { return { q: q, E: q[0] * q[0] + q[1] * q[1] + q[2] * q[2] / (z * z) }; }).filter(function (l) { return l.E <= Emax; }).sort(function (p, q) { return p.E - q.E || (p.q.join('') < q.q.join('') ? -1 : 1); });
    // 같은 에너지끼리 나란히
    var groups = []; lv.forEach(function (l) { var g = groups[groups.length - 1]; if (g && Math.abs(g[0].E - l.E) < 0.03) g.push(l); else groups.push([l]); });
    groups.forEach(function (g) {
      var y = Y(g[0].E), deg = g.length > 1;
      if (deg) { c.fillStyle = rgba(C.def, 0.18); c.fillRect(x0 - 6, y - 4, g.length * 92 + 2, 8); }
      tx(c, fix(g[0].E, 2).replace(/\.?0+$/, '') + 'E₀', 64, y, deg ? C.def : C.ink, 12.5, 'right', 700);
      g.forEach(function (l, i) { var xx = x0 + i * 92; ln(c, xx, y, xx + 80, y, C.ink, 2.2); tx(c, 'E' + sub(l.q.join('')), xx + 40, y + 13, C.muted, 11.5, 'center', 600); });
      if (deg) tx(c, '축퇴 ×' + g.length, x0 + g.length * 92 + 8, y, C.def, 12, 'left', 700);
    });
    tx(c, z === 1 ? '⟨L, L, L⟩ 정육면체' : z === 2 ? '⟨L, L, 2L⟩' : '⟨L, L, ' + z.toFixed(2) + 'L⟩', 620, 20, C.ink, 13, 'right', 700);
  });
})();
})();
