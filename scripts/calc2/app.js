(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function arrow(x1, y1, x2, y2, cls, hs) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 0.8) return '<circle cx="' + x1.toFixed(1) + '" cy="' + y1.toFixed(1) + '" r="1" class="' + cls + ' fillc"/>';
    var ux = dx / L, uy = dy / L, h = Math.min(hs || 5, L * 0.55), w = h * 0.5;
    var bx = x2 - ux * h, by = y2 - uy * h;
    return '<path class="' + cls + '" d="M' + x1.toFixed(1) + ',' + y1.toFixed(1) + 'L' + bx.toFixed(1) + ',' + by.toFixed(1) + '"/>' +
      '<path class="' + cls + ' fillc" d="M' + x2.toFixed(1) + ',' + y2.toFixed(1) + 'L' + (bx - uy * w).toFixed(1) + ',' + (by + ux * w).toFixed(1) + 'L' + (bx + uy * w).toFixed(1) + ',' + (by - ux * w).toFixed(1) + 'Z"/>';
  }
  function frame(c) {
    var W = c.W || 300, H = c.H || 300, p = 8;
    var X = function (x) { return p + (x - c.x0) / (c.x1 - c.x0) * (W - 2 * p); };
    var Y = function (y) { return H - p - (y - c.y0) / (c.y1 - c.y0) * (H - 2 * p); };
    return { W: W, H: H, X: X, Y: Y, s: (W - 2 * p) / (c.x1 - c.x0) };
  }
  function axes(f, c) {
    var s = '', x0 = f.X(c.x0), x1 = f.X(c.x1), y0 = f.Y(c.y0), y1 = f.Y(c.y1), ox = f.X(0), oy = f.Y(0);
    s += '<path class="axs" d="M' + x0 + ',' + oy + 'L' + x1 + ',' + oy + '"/><path class="ink fillc" style="stroke:none" d="M' + (x1 + 4) + ',' + oy + 'l-9,-4v8Z"/>';
    s += '<path class="axs" d="M' + ox + ',' + y0 + 'L' + ox + ',' + y1 + '"/><path class="ink fillc" style="stroke:none" d="M' + ox + ',' + (y1 - 4) + 'l-4,9h8Z"/>';
    s += '<text class="t s" x="' + (x1 - 8) + '" y="' + (oy + 15) + '">x</text><text class="t s" x="' + (ox + 8) + '" y="' + (y1 + 8) + '">y</text>';
    return s;
  }
  function field(f, c) {
    var n = c.n || 11, s = '', pts = [], mmax = 0, i, j;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      var x = c.x0 + (i + 0.5) / n * (c.x1 - c.x0), y = c.y0 + (j + 0.5) / n * (c.y1 - c.y0);
      var v = c.F(x, y), m = Math.hypot(v[0], v[1]);
      if (c.cap) { if (m > c.cap) { v = [v[0] / m * c.cap, v[1] / m * c.cap]; m = c.cap; } }
      if (isFinite(m)) { pts.push([x, y, v[0], v[1], m]); if (m > mmax) mmax = m; }
    }
    var cell = (f.W - 16) / n, Lm = cell * 0.82;
    pts.forEach(function (q) {
      var L = Lm * Math.pow(q[4] / mmax, c.pow || 0.6);
      var ux = q[4] ? q[2] / q[4] : 0, uy = q[4] ? q[3] / q[4] : 0;
      var cx = f.X(q[0]), cy = f.Y(q[1]);
      s += arrow(cx - ux * L / 2, cy + uy * L / 2, cx + ux * L / 2, cy - uy * L / 2, 'vf', 4.2);
    });
    return s;
  }
  function dot(f, x, y, cls, label, dx, dy) {
    return '<circle cx="' + f.X(x) + '" cy="' + f.Y(y) + '" r="3.4" class="' + cls + ' fillc"/>' +
      (label ? '<text class="t ' + cls + 'T" x="' + (f.X(x) + (dx || 7)) + '" y="' + (f.Y(y) + (dy || -7)) + '">' + label + '</text>' : '');
  }
  function curveP(f, fn, t0, t1, cls, N) {
    var d = '', k; N = N || 80;
    for (k = 0; k <= N; k++) { var t = t0 + (t1 - t0) * k / N, p = fn(t); d += (k ? 'L' : 'M') + f.X(p[0]).toFixed(1) + ',' + f.Y(p[1]).toFixed(1); }
    return '<path class="' + cls + '" d="' + d + '"/>';
  }
  function spin(f, x, y, ccw, cls) {
    var cx = f.X(x), cy = f.Y(y), r = 13;
    var a0 = ccw ? 40 : 140, a1 = ccw ? 320 : -140, k, d = '';
    for (k = 0; k <= 24; k++) { var a = (a0 + (a1 - a0) * k / 24) * Math.PI / 180; d += (k ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy - r * Math.sin(a)).toFixed(1); }
    var ae = a1 * Math.PI / 180, ex = cx + r * Math.cos(ae), ey = cy - r * Math.sin(ae);
    var tx = -Math.sin(ae) * (ccw ? 1 : -1), ty = -Math.cos(ae) * (ccw ? 1 : -1);
    return '<path class="' + cls + ' thick" d="' + d + '"/>' + arrow(ex - tx * 2, ey - ty * 2, ex + tx * 5, ey + ty * 5, cls + ' thick', 6);
  }
  var PLOTS = {
    gravity: { x0: -3, x1: 3, y0: -3, y1: 3, n: 11, cap: 1.6, pow: 0.5,
      F: function (x, y) { var r = Math.hypot(x, y) || 1e-6; return [-x / (r * r * r), -y / (r * r * r)]; },
      extra: function (f) { return '<circle cx="' + f.X(0) + '" cy="' + f.Y(0) + '" r="7" class="cond fillc"/><text class="t condT" x="' + (f.X(0) + 10) + '" y="' + (f.Y(0) - 10) + '">M (원점)</text>'; } },
    nc: { x0: -3, x1: 3, y0: -3, y1: 3, n: 11,
      F: function (x, y) { return [-y, x]; },
      extra: function (f) {
        var e = function (t) { return [2 * Math.cos(t), 1.4 * Math.sin(t)]; };
        var s = curveP(f, e, 0, 2 * Math.PI, 'cond thick');
        [0.6, 2.2, 3.8, 5.4].forEach(function (t) { var p = e(t), q = e(t + 0.12); s += arrow(f.X(p[0]), f.Y(p[1]), f.X(q[0]), f.Y(q[1]), 'cond thick', 9); });
        return s + '<text class="t condT" x="' + f.X(1.5) + '" y="' + f.Y(1.75) + '">C</text>';
      } },
    curla: { x0: -3, x1: 3, y0: -3, y1: 3, n: 12,
      F: function (x, y) { return [Math.sin(y), Math.cos(x)]; },
      extra: function (f) {
        return spin(f, -1.5, 1.2, true, 'ext') + dot(f, -1.5, 1.2, 'cond', 'P₁', 16, -12) +
          spin(f, 1.5, 0.5, false, 'ext') + dot(f, 1.5, 0.5, 'cond', 'P₂', 16, -12);
      } },
    curlb: { x0: -3, x1: 3, y0: -3, y1: 3, n: 12, pow: 0.55,
      F: function (x, y) { return [2 * x * y, x * x + y]; },
      extra: function (f) { return dot(f, -2.2, 2.2, 'cond', 'P', 8, -8); } },
    diva: { x0: -3, x1: 3, y0: -3, y1: 3, n: 11, pow: 0.55,
      F: function (x, y) { return [1 + x * x, y]; },
      extra: function (f) { return dot(f, -1.5, 1.4, 'cond', 'P₁', 8, -8) + dot(f, 1.4, 1.4, 'cond', 'P₂', 8, -8); } },
    divb: { x0: -3, x1: 3, y0: -3, y1: 3, n: 11,
      F: function (x, y) { return [-x, y]; },
      extra: function (f) { return dot(f, 1.4, 1.4, 'cond', 'P', 8, -8); } },
    teacher: { W: 480, H: 316, x0: -2.4, x1: 2.4, y0: -0.5, y1: 2.6, custom: function (f) {
      var s = '', r, k;
      [0.5, 1, 1.5, 2, 2.5, 3].forEach(function (r) { s += '<circle class="lvlc" cx="' + f.X(0) + '" cy="' + f.Y(0) + '" r="' + (r * f.s).toFixed(1) + '"/>'; });
      s += '<path class="ax" d="M' + f.X(-2.4) + ',' + f.Y(0) + 'L' + f.X(2.4) + ',' + f.Y(0) + '"/><path class="ax" d="M' + f.X(0) + ',' + f.Y(-0.5) + 'L' + f.X(0) + ',' + f.Y(2.6) + '"/>';
      var c1 = function (t) { return [Math.cos(t), Math.sin(t)]; }, c2 = function (t) { return [Math.cos(t), 2 * Math.sin(t)]; };
      s += curveP(f, c1, 0, Math.PI, 'def thick') + curveP(f, c2, 0, Math.PI, 'cond thick');
      for (k = 1; k < 8; k++) {
        var t = k * Math.PI / 8, p = c1(t), q = c2(t), g = 0.2;
        s += arrow(f.X(p[0]), f.Y(p[1]), f.X(p[0] + 2 * p[0] * g), f.Y(p[1] + 2 * p[1] * g), 'proof', 5);
        s += arrow(f.X(q[0]), f.Y(q[1]), f.X(q[0] + 2 * q[0] * g), f.Y(q[1] + 2 * q[1] * g), 'proof', 5);
      }
      [0.9, 2.2].forEach(function (t) { var p = c1(t), q = c1(t + 0.1); s += arrow(f.X(p[0]), f.Y(p[1]), f.X(q[0]), f.Y(q[1]), 'def thick', 9); p = c2(t); q = c2(t + 0.08); s += arrow(f.X(p[0]), f.Y(p[1]), f.X(q[0]), f.Y(q[1]), 'cond thick', 9); });
      s += dot(f, 1, 0, 'ink', 'A(1, 0)  f = 1', 6, 16) + dot(f, -1, 0, 'ink', '', 0, 0) + '<text class="t inkT" text-anchor="end" x="' + (f.X(-1) - 6) + '" y="' + (f.Y(0) + 16) + '">f = 1  B(−1, 0)</text>';
      s += dot(f, 0, 2, 'ink', '(0, 2)  f = 4', 8, -8);
      s += '<text class="t defT" x="' + f.X(-0.62) + '" y="' + f.Y(0.42) + '">C₁ : level curve f = 1</text>';
      s += '<text class="t condT" x="' + f.X(1.02) + '" y="' + f.Y(1.55) + '">C₂ 앞 절반  +3</text>';
      s += '<text class="t condT" text-anchor="end" x="' + f.X(-1.02) + '" y="' + f.Y(1.55) + '">−3  C₂ 뒤 절반</text>';
      s += '<text class="t proofT" x="' + f.X(1.5) + '" y="' + f.Y(0.62) + '">∇f</text>';
      return s;
    } }
  };
  PLOTS.level = { W: 330, H: 264, x0: -3, x1: 3, y0: -2.4, y1: 2.4, custom: function (f) {
    var s = axes(f, this), seg = function (fn) { var d = '', pen = false, k; for (k = 0; k <= 60; k++) { var t = -3 + 6 * k / 60, p = fn(t); if (Math.abs(p[0]) <= 3 && Math.abs(p[1]) <= 2.4) { d += (pen ? 'L' : 'M') + f.X(p[0]).toFixed(1) + ',' + f.Y(p[1]).toFixed(1); pen = true; } else pen = false; } return d ? '<path class="lvl" d="' + d + '"/>' : ''; };
    [0.6, 2, 4, 6.5].forEach(function (c) {
      [1, -1].forEach(function (sg) { s += seg(function (t) { return [sg * Math.sqrt(c + t * t), t]; }); s += seg(function (t) { return [t, sg * Math.sqrt(c + t * t)]; }); });
    });
    s += seg(function (t) { return [t, t]; }) + seg(function (t) { return [t, -t]; });
    var i, j, n = 7, m = 6;
    for (i = 0; i < n; i++) for (j = 0; j < m; j++) { var x = -3 + (i + 0.5) * 6 / n, y = -2.4 + (j + 0.5) * 4.8 / m, g = 0.15; s += arrow(f.X(x - x * g), f.Y(y + y * g), f.X(x + x * g), f.Y(y - y * g), 'def thick', 7); }
    return s;
  } };
  PLOTS.vortex = { x0: -3, x1: 3, y0: -3, y1: 3, n: 11, cap: 0.9, pow: 0.45,
    F: function (x, y) { var r2 = x * x + y * y; return [-y / r2, x / r2]; },
    extra: function (f) { var r = 1.1 * f.s, cx = f.X(0), cy = f.Y(0);
      return '<circle class="cond thick" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>' + arrow(cx + 7, cy - r, cx - 7, cy - r, 'cond thick', 8) +
        '<circle class="ink" cx="' + cx + '" cy="' + cy + '" r="3.5" style="fill:var(--surface)"/><text class="t s condT" x="' + (cx + r * 0.72) + '" y="' + (cy - r * 0.78) + '">C′</text>'; } };

  /* ══════════ 3 · 4쪽 그림 ══════════
     공간 그림은 비스듬히 본 투영으로 그린다: x 는 앞쪽(왼아래), y 는 오른쪽, z 는 위. */
  function cam(ox, oy, s, kx, ky) { kx = kx == null ? 0.46 : kx; ky = ky == null ? 0.34 : ky; return function (x, y, z) { return [ox + s * (y - kx * x), oy - s * (z - ky * x)]; }; }
  function pl(P, fn, t0, t1, N, cont) { var d = '', k, q; N = N || 32; for (k = 0; k <= N; k++) { q = fn(t0 + (t1 - t0) * k / N); q = P(q[0], q[1], q[2]); d += (k || cont ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1); } return d; }
  function pa(cls, d) { return '<path class="' + cls + '" d="' + d + '"/>'; }
  function v3(P, a, b, cls, hs) { var p = P(a[0], a[1], a[2]), q = P(b[0], b[1], b[2]); return arrow(p[0], p[1], q[0], q[1], cls, hs || 7); }
  function tx(x, y, s, cls, anc) { return '<text class="t ' + (cls || '') + '" x="' + (+x).toFixed(1) + '" y="' + (+y).toFixed(1) + '"' + (anc ? ' text-anchor="' + anc + '"' : '') + '>' + s + '</text>'; }
  function sb(a, b, c) { return a + '<tspan class="sb" dy="3.5">' + b + '</tspan>' + (c ? '<tspan dy="-8">' + c + '</tspan>' : ''); }
  function t3(P, p, s, cls, dx, dy, anc) { var q = P(p[0], p[1], p[2]); return tx(q[0] + (dx || 0), q[1] + (dy || 0), s, cls, anc); }
  function d3(P, p, cls, r) { var q = P(p[0], p[1], p[2]); return '<circle class="' + cls + ' fillc" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + (r || 3) + '"/>'; }
  function ax3(P, lx, ly, lz) { var o = [0, 0, 0]; return v3(P, o, [lx, 0, 0], 'ax3', 6) + v3(P, o, [0, ly, 0], 'ax3', 6) + v3(P, o, [0, 0, lz], 'ax3', 6) + t3(P, [lx, 0, 0], 'x', 's muteT', -11, 8) + t3(P, [0, ly, 0], 'y', 's muteT', 5, 4) + t3(P, [0, 0, lz], 'z', 's muteT', -4, -6); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a, L) { var m = Math.hypot(a[0], a[1], a[2]) || 1; L = L || 1; return [a[0] / m * L, a[1] / m * L, a[2] / m * L]; }
  function add(a, b, k) { k = k == null ? 1 : k; return [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]]; }
  function du(r, u, v) { var h = 1e-3, a = r(u + h, v), b = r(u - h, v); return [(a[0] - b[0]) / (2 * h), (a[1] - b[1]) / (2 * h), (a[2] - b[2]) / (2 * h)]; }
  function dv(r, u, v) { var h = 1e-3, a = r(u, v + h), b = r(u, v - h); return [(a[0] - b[0]) / (2 * h), (a[1] - b[1]) / (2 * h), (a[2] - b[2]) / (2 * h)]; }
  function nrm(r, u, v) { var n = unit(cross(du(r, u, v), dv(r, u, v))); return n[2] < 0 ? [-n[0], -n[1], -n[2]] : n; }
  // 곡면을 잘게 나눠 칠한다: 먼 조각부터 그리고 빛을 덜 받는 조각을 진하게 → 휘어진 모양이 보인다
  function shade(P, r, U, V, o) {
    o = o === true ? {} : (o || {}); var nu = o.nu || 9, nv = o.nv || 9, lo = o.lo == null ? 8 : o.lo, hi = o.hi == null ? 40 : o.hi, Lg = unit([0.55, -0.4, 0.74]), q = [], i, j;
    var at = function (a, b) { return r(U[0] + (U[1] - U[0]) * a / nu, V[0] + (V[1] - V[0]) * b / nv); };
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) {
      var a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1), n = unit(cross(add(c, a, -1), add(d, b, -1)));
      var lam = Math.abs(n[0] * Lg[0] + n[1] * Lg[1] + n[2] * Lg[2]);
      q.push({ z: (a[0] + c[0]) / 2 + 0.46 * (a[1] + c[1]) / 2 + 0.34 * (a[2] + c[2]) / 2, k: Math.round(lo + (hi - lo) * Math.pow(1 - lam, 0.85)), d: poly([a, b, c, d].map(function (p) { return P(p[0], p[1], p[2]); })) });
    }
    q.sort(function (x, y) { return x.z - y.z; });
    return q.map(function (g) { return '<path class="shq' + (o.col ? ' ' + o.col : '') + '" style="--k:' + g.k + '%" d="' + g.d + '"/>'; }).join('');
  }
  // 곡면 조각 r(u, v): 테두리 채움 + 격자 + 테두리선
  function surf(P, r, U, V, o) {
    o = o || {}; var s = '', i;
    var bd = pl(P, function (t) { return r(t, V[0]); }, U[0], U[1]) + pl(P, function (t) { return r(U[1], t); }, V[0], V[1], 0, 1) + pl(P, function (t) { return r(t, V[1]); }, U[1], U[0], 0, 1) + pl(P, function (t) { return r(U[0], t); }, V[1], V[0], 0, 1) + 'Z';
    s += o.shade ? shade(P, r, U, V, o.shade) : pa(o.fill || 'tint', bd);
    for (i = 1; i < U[2]; i++) s += pa('gridl', pl(P, (function (u) { return function (t) { return r(u, t); }; })(U[0] + (U[1] - U[0]) * i / U[2]), V[0], V[1]));
    for (i = 1; i < V[2]; i++) s += pa('gridl', pl(P, (function (v) { return function (t) { return r(t, v); }; })(V[0] + (V[1] - V[0]) * i / V[2]), U[0], U[1]));
    return s + pa(o.edge || 'ink', bd);
  }
  function hull(pts) {   // 볼록 껍질: 둥근 곡면의 윤곽
    pts = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    var cr = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }, lo = [], up = [], i;
    for (i = 0; i < pts.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], pts[i]) <= 0) lo.pop(); lo.push(pts[i]); }
    for (i = pts.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], pts[i]) <= 0) up.pop(); up.push(pts[i]); }
    lo.pop(); up.pop(); return lo.concat(up);
  }
  function poly(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join('') + 'Z'; }
  // 둥근 지붕 꼴 곡면 r(ρ, θ) (ρ: 0~1): 윤곽 채움 + 고리 · 살 + 윤곽선
  function dome(P, r, o) {
    o = o || {}; var pts = [], i, j, s = '', n = o.spokes == null ? 8 : o.spokes;
    for (i = 0; i <= 10; i++) for (j = 0; j < 48; j++) { var q = r(i / 10, j / 48 * 2 * Math.PI); pts.push(P(q[0], q[1], q[2])); }
    var h = poly(hull(pts));
    s += o.shade ? shade(P, r, [0, 1], [0, 2 * Math.PI], o.shade) : pa(o.fill || 'tint', h);
    (o.rings || [0.34, 0.67]).forEach(function (ro) { s += pa(o.grid || 'gridl', pl(P, function (t) { return r(ro, t); }, 0, 2 * Math.PI, 48)); });
    for (i = 0; i < n; i++) s += pa(o.grid || 'gridl', pl(P, (function (th) { return function (t) { return r(t, th); }; })(i / n * 2 * Math.PI), 0, 1, 12));
    return s + pa(o.edge || 'ink', h);
  }
  // 곡선 위의 방향 화살촉
  function head(p, q, cls, hs) { hs = hs || 9; var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; return arrow(p[0] - dx * hs, p[1] - dy * hs, p[0] + dx * hs, p[1] + dy * hs, cls, hs); }
  function head3(P, fn, t, cls, dt, hs) { var a = fn(t), b = fn(t + (dt || 0.05)); return head(P(a[0], a[1], a[2]), P(b[0], b[1], b[2]), cls, hs); }
  function path2(fn, t0, t1, N, close) { var d = '', k; N = N || 72; for (k = 0; k <= N; k++) { var p = fn(t0 + (t1 - t0) * k / N); d += (k ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); } return d + (close ? 'Z' : ''); }
  function blob(cx, cy, sx, sy, a, b) { a = a == null ? 0.16 : a; b = b == null ? 0.09 : b; return function (t) { var r = 1 + a * Math.cos(2 * t + 0.7) + b * Math.sin(3 * t); return [cx + sx * r * Math.cos(t), cy - sy * r * Math.sin(t)]; }; }
  function ax2(x0, y0, x1, y1) { return arrow(x0 - 12, y0, x1, y0, 'ax3', 6) + arrow(x0, y0 + 12, x0, y1, 'ax3', 6) + tx(x1 - 4, y0 + 14, 'x', 's muteT') + tx(x0 - 12, y1 + 6, 'y', 's muteT'); }

  /* 3쪽 ─ 곡면의 매개화: uv평면의 D(격자) → 곡면 S(같은 격자) */
  PLOTS.param = { W: 404, H: 214, draw: function () {
    var s = arrow(14, 182, 150, 182, 'ax3', 6) + arrow(26, 194, 26, 26, 'ax3', 6) + tx(146, 198, 'u', 's muteT') + tx(12, 32, 'v', 's muteT') + tx(14, 196, '0', 's muteT'), i;
    var x0 = 46, y0 = 58, w = 88;
    s += '<rect class="tintd" x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + w + '"/>';
    for (i = 1; i < 4; i++) s += pa('gridl', 'M' + (x0 + w * i / 4) + ',' + y0 + 'V' + (y0 + w) + 'M' + x0 + ',' + (y0 + w * i / 4) + 'H' + (x0 + w));
    s += '<rect class="ink" x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + w + '"/>';
    s += pa('def thick dash', 'M' + (x0 - 6) + ',' + (y0 + w / 2) + 'H' + (x0 + w + 6)) + pa('cond thick dash', 'M' + (x0 + w / 2) + ',' + (y0 - 6) + 'V' + (y0 + w + 6));
    s += '<circle class="ink fillc" cx="' + (x0 + w / 2) + '" cy="' + (y0 + w / 2) + '" r="3.4"/>' + tx(x0 + w / 2 + 5, y0 + w / 2 - 7, '(u₀, v₀)', 's b') + tx(x0 + w + 2, y0 + w / 2 + 16, 'v = v₀', 's defT', 'end') + tx(x0 + w / 2, y0 - 10, 'u = u₀', 's condT', 'middle') + tx(x0 + 6, y0 + w - 7, 'D', 'b');
    s += '<path class="ink thick" d="M146,88 C164,70 186,70 204,84" marker-end="url(#m-ink)"/>' + tx(175, 64, 'r', 'b', 'middle');
    var P = cam(240, 184, 56), r = function (a, b) { return [1.7 - 1.35 * a, 0.5 + 2.1 * b, 0.62 + 0.62 * a - 0.2 * a * a + 0.5 * Math.sin(Math.PI * (0.1 + 0.8 * b))]; };
    s += ax3(P, 1.15, 2.72, 2.55) + surf(P, r, [0, 1, 4], [0, 1, 4], { shade: true });
    s += pa('def thick', pl(P, function (t) { return r(t, 0.5); }, 0, 1)) + pa('cond thick', pl(P, function (t) { return r(0.5, t); }, 0, 1));
    var p0 = r(0.5, 0.5), ru = unit(du(r, 0.5, 0.5), 0.98), rv = unit(dv(r, 0.5, 0.5), 0.84);
    s += v3(P, p0, add(p0, ru), 'def thick', 9) + v3(P, p0, add(p0, rv), 'cond thick', 9) + d3(P, p0, 'ink', 3.4);
    s += t3(P, add(p0, ru), 'rᵤ', 'defT b', -8, -8) + t3(P, add(p0, rv), 'rᵥ', 'condT b', 7, 5) + t3(P, p0, '(x₀, y₀, z₀)', 's b', -14, -22, 'end');
    s += t3(P, r(0, 0.5), 'C₁', 'defT b', -8, 18) + t3(P, r(0.5, 0), 'C₂', 'condT b', -22, 6) + t3(P, r(1, 1), 'S', 'b', 8, 0);
    return s;
  } };
  /* 3쪽 ─ [x, y]: 그래프 z = g(x, y) (그릇 모양). D 는 곡면을 xy평면에 내린 그림자 */
  PLOTS.graph = { W: 170, H: 172, draw: function () {
    var P = cam(52, 134, 31), R = 1.0, cx = 1.35, cy = 1.55, g = function (ro) { return 0.5 + 2.3 * ro * ro; };
    var r = function (ro, th) { return [cx + R * ro * Math.cos(th), cy + R * ro * Math.sin(th), g(ro)]; }, d0 = function (t) { return [cx + R * Math.cos(t), cy + R * Math.sin(t), 0]; };
    var s = ax3(P, 2.2, 3.3, 3.5), ring = pl(P, d0, 0, 2 * Math.PI, 48) + 'Z';
    s += pa('tinto', ring) + pa('ok', ring);
    [1.92, -1.22].forEach(function (t) { var a = d0(t); s += pa('mute dash', pl(P, function (k) { return [a[0], a[1], k * g(1)]; }, 0, 1, 2)); });
    s += dome(P, r, { shade: { nu: 8, nv: 32 }, rings: [0.55], spokes: 0 }) + pa('ink thick', pl(P, function (t) { return r(1, t); }, 0, 2 * Math.PI, 48));
    s += t3(P, [cx, cy, 0], 'D', 'okT b', -5, 5) + t3(P, [cx, cy + R, g(1)], 'S', 'b', 7, 0);
    return s;
  } };
  /* 3쪽 ─ 미소 면적: 곡면 조각(파랑)과 접평면 위의 평행사변형(초록) */
  PLOTS.patch = { W: 224, H: 172, draw: function () {
    var A = [50, 134], u = [112, 14], v = [34, -84], B = [A[0] + u[0], A[1] + u[1]], Dd = [A[0] + v[0], A[1] + v[1]], C = [B[0] + v[0], B[1] + v[1]];
    var s = pa('tinto', poly([A, B, C, Dd])) + pa('ok thick', poly([A, B, C, Dd]));
    var cv = 'M50,134 Q104,160 156,144 Q178,108 182,66 Q132,60 86,58 Q60,94 50,134 Z';
    s += pa('tintd2', cv) + pa('def thick', cv);
    s += arrow(A[0], A[1], B[0], B[1], 'ink thick', 9) + arrow(A[0], A[1], Dd[0], Dd[1], 'ink thick', 9) + '<circle class="ink fillc" cx="50" cy="134" r="3.4"/>';
    s += tx(108, 166, 'Δu rᵤ', 'b', 'middle') + tx(54, 92, 'Δv rᵥ', 'b', 'end');
    s += tx(108, 112, 'dS', 'defT b', 'middle') + tx(170, 46, 'dA', 'okT b');
    return s;
  } };
  /* 3쪽 ─ 스칼라 함수 면적분: D 위의 곡면 S, 조각 Sᵢⱼ 와 그 그림자. 곡면이 넓게 보이게 위에서 내려다본다 */
  PLOTS.sint = { W: 248, H: 226, draw: function () {
    var P = cam(76, 146, 50, 0.5, 0.6), r = function (a, b) { return [2.0 - 1.6 * a, 0.4 + 2.0 * b, 1.55 + 0.26 * Math.sin(2.6 * a + 0.3) + 0.24 * Math.sin(2.9 * b + 0.2)]; }, fl = function (a, b) { var p = r(a, b); return [p[0], p[1], 0]; };
    var quad = function (g, U, V) { return pl(P, function (t) { return g(U[0], V[0] + (V[1] - V[0]) * t); }, 0, 1, 2) + pl(P, function (t) { return g(U[0] + (U[1] - U[0]) * t, V[1]); }, 0, 1, 2, 1) + pl(P, function (t) { return g(U[1], V[1] - (V[1] - V[0]) * t); }, 0, 1, 2, 1) + 'Z'; };
    var s = ax3(P, 2.3, 3.0, 2.65), U = [0.25, 0.5], V = [0.4, 0.6], D = quad(fl, [0, 1], [0, 1]), Rij = quad(fl, U, V), i;
    s += pa('tintd', D);
    for (i = 1; i < 4; i++) s += pa('gridl', pl(P, (function (k) { return function (t) { return fl(k, t); }; })(i / 4), 0, 1, 2));
    for (i = 1; i < 5; i++) s += pa('gridl', pl(P, (function (k) { return function (t) { return fl(t, k); }; })(i / 5), 0, 1, 2));
    s += pa('def thick', D) + pa('tintd2', Rij) + pa('def', Rij);
    [[0, 0], [0, 1], [1, 1]].forEach(function (c) { var a = r(c[0], c[1]); s += pa('mute dash', pl(P, function (k) { return [a[0], a[1], k * a[2]]; }, 0, 1, 2)); });
    [[U[0], V[0]], [U[0], V[1]], [U[1], V[1]]].forEach(function (c) { var a = r(c[0], c[1]); s += pa('cond dash', pl(P, function (k) { return [a[0], a[1], k * a[2]]; }, 0, 1, 2)); });
    s += surf(P, r, [0, 1, 4], [0, 1, 5], { shade: true }) + surf(P, r, [U[0], U[1], 1], [V[0], V[1], 1], { fill: 'tintc', edge: 'cond thick' });
    var p = r(0.375, 0.5), q = P(p[0], p[1], p[2]);
    s += d3(P, p, 'cond', 3) + pa('cond', 'M' + q[0].toFixed(1) + ',' + q[1].toFixed(1) + 'L' + (q[0] + 20).toFixed(1) + ',' + (q[1] - 44).toFixed(1)) + tx(q[0] + 23, q[1] - 46, sb('P', 'ij', '*'), 'condT b');
    s += t3(P, r(U[0], V[1]), sb('S', 'ij'), 'condT b', 9, -3) + t3(P, r(1, 1), 'S', 'b', 8, 2) + t3(P, fl(0.06, 0.1), 'D', 'defT b', 6, -4);
    return s;
  } };
  /* 3쪽 ─ 단위법선벡터 n: 곡면 조각과 닫힌 곡면(바깥쪽) */
  PLOTS.normals = { W: 330, H: 176, draw: function () {
    var P = cam(70, 156, 58), r = function (a, b) { return [1.5 - 1.3 * a, 0.15 + 1.9 * b, 0.55 + 0.3 * Math.sin(Math.PI * a) + 0.32 * Math.sin(Math.PI * b)]; };
    var s = surf(P, r, [0, 1, 4], [0, 1, 4], { shade: true });
    [[0.22, 0.25], [0.5, 0.55], [0.78, 0.25], [0.3, 0.85], [0.8, 0.8]].forEach(function (c, i) { var p = r(c[0], c[1]), n = nrm(r, c[0], c[1]); s += v3(P, p, add(p, n, 0.8), 'def thick', 8) + d3(P, p, 'def', 2.4); if (i === 1) s += t3(P, add(p, n, 0.8), 'n', 'defT b', 6, 4); });
    var cx = 256, cy = 92, R = 46, sp = function (ro, th) { var ph = ro * Math.PI; return [R / 58 * Math.sin(ph) * Math.cos(th), R / 58 * Math.sin(ph) * Math.sin(th), R / 58 * Math.cos(ph)]; }, Q = cam(cx, cy, 58, 0, 0);
    s += shade(Q, function (a, b) { var p = sp(a, b); return [p[0], p[1], p[2]]; }, [0, 1], [-Math.PI / 2, Math.PI / 2], { nu: 22, nv: 22 });
    s += '<circle class="ink" cx="' + cx + '" cy="' + cy + '" r="' + R + '"/><path class="gridl" d="M' + (cx - R) + ',' + cy + ' A' + R + ',13 0 0 0 ' + (cx + R) + ',' + cy + '"/><path class="gridl dash" d="M' + (cx - R) + ',' + cy + ' A' + R + ',13 0 0 1 ' + (cx + R) + ',' + cy + '"/>';
    [20, 70, 122, 170, 215, 262, 318].forEach(function (a) { var c = Math.cos(a * Math.PI / 180), sn = Math.sin(a * Math.PI / 180); s += arrow(cx + R * c, cy - R * sn, cx + (R + 24) * c, cy - (R + 24) * sn, 'def thick', 8); });
    s += arrow(cx + 14, cy + 10, cx + 32, cy + 30, 'def thick', 8) + '<circle class="def fillc" cx="' + (cx + 14) + '" cy="' + (cy + 10) + '" r="2.4"/>' + tx(cx + R * 0.34 + 30, cy - R * 0.94 - 20, 'n', 'defT b');
    return s;
  } };
  /* 3쪽 ─ 뫼비우스 띠 (oriented 가 아닌 곡면): 띠 조각을 먼 것부터 칠하고, 법선을 한 바퀴 돌리면 뒤집혀 돌아온다 */
  PLOTS.mobius = { W: 232, H: 138, draw: function () {
    var P = cam(118, 70, 56, 0.5, 0.46), w = 0.4, N = 64, q = [], i, ph = 2.5, s = '';
    var m = function (th, k) { var c = 1 + k * Math.cos(th / 2); return [c * Math.cos(th + ph), c * Math.sin(th + ph), k * Math.sin(th / 2)]; };
    var pt = function (p) { p = P(p[0], p[1], p[2]); return p[0].toFixed(1) + ',' + p[1].toFixed(1); };
    for (i = 0; i < N; i++) { var a = i / N * 2 * Math.PI, b = (i + 1) / N * 2 * Math.PI, A = m(a, -w), B = m(a, w), C = m(b, w), D = m(b, -w); q.push({ z: (A[0] + B[0] + C[0] + D[0]) / 4, d: 'M' + pt(A) + 'L' + pt(B) + 'L' + pt(C) + 'L' + pt(D) + 'Z', e: 'M' + pt(A) + 'L' + pt(D) + 'M' + pt(B) + 'L' + pt(C) }); }
    q.sort(function (x, y) { return x.z - y.z; });
    s += q.map(function (o) { return '<path class="mob" d="' + o.d + '"/><path class="proof thick" d="' + o.e + '"/>'; }).join('');
    // 가운데 선을 따라 간 법선: 처음(파랑)과 한 바퀴 돈 뒤(빨강)가 반대
    var nn = function (th) { return [-Math.cos(th + ph) * Math.sin(th / 2), -Math.sin(th + ph) * Math.sin(th / 2), Math.cos(th / 2)]; }, K = 9;
    for (i = 1; i < K; i++) { var th = i / K * 2 * Math.PI, c = m(th, 0); s += v3(P, c, add(c, nn(th), 0.34), 'ink', 5); }
    var c0 = m(0, 0);
    s += v3(P, c0, add(c0, nn(0), 0.5), 'def thick', 8) + v3(P, c0, add(c0, nn(2 * Math.PI - 1e-6), 0.5), 'cond thick', 8) + d3(P, c0, 'ink', 2.6);
    s += t3(P, add(c0, nn(0), 0.5), 'n', 'defT b', 6, 2) + t3(P, add(c0, nn(2 * Math.PI - 1e-6), 0.5), '한 바퀴 뒤', 's condT b', 8, 8);
    return s;
  } };
  /* 3쪽 ─ flux: 조각 Sᵢⱼ 를 지나는 F 와 법선 n, F 의 n 방향 성분(초록) */
  PLOTS.flux = { W: 252, H: 214, draw: function () {
    var P = cam(52, 198, 58), r = function (a, b) { return [1.7 - 1.4 * a, 0.3 + 2.3 * b, 0.62 + 0.3 * Math.sin(Math.PI * a * 0.9) + 0.32 * Math.sin(Math.PI * b * 0.9 + 0.2)]; };
    var s = surf(P, r, [0, 1, 4], [0, 1, 5], { shade: true }), c = r(0.375, 0.5), n = nrm(r, 0.375, 0.5), tv = unit(dv(r, 0.375, 0.5)), F = add(add([0, 0, 0], n, 1.1), tv, 1.0);
    [[0.18, 0.12], [0.85, 0.14], [0.8, 0.9]].forEach(function (q) { var p = r(q[0], q[1]); s += v3(P, p, add(p, F, 0.5), 'vf', 5); });
    s += surf(P, r, [0.25, 0.5, 1], [0.4, 0.6, 1], { fill: 'tintd2', edge: 'def thick' });
    var tipF = add(c, F), foot = add(c, n, 1.1), off = add(c, tv, -0.1);
    s += pa('ok dash', pl(P, function (k) { return add(tipF, add(foot, tipF, -1), k); }, 0, 1, 2));
    s += v3(P, c, add(c, n, 1.62), 'def thick', 9) + pa('ok thick', pl(P, function (k) { return add(off, n, 1.1 * k); }, 0, 1, 2)) + v3(P, c, tipF, 'cond thick', 9) + d3(P, c, 'ink', 3);
    s += t3(P, add(c, n, 1.62), 'n', 'defT b', -14, 8) + t3(P, tipF, 'F', 'condT b', 7, 5) + t3(P, add(off, n, 0.6), 'F·n', 'okT b', -7, 4, 'end') + t3(P, r(0.5, 0.6), sb('S', 'ij'), 'defT b', 6, 14) + t3(P, r(1, 1), 'S', 'b', 7, 2);
    return s;
  } };

  /* 4쪽 ─ 2D: 영역 D, 경계 C, 벡터장 F 와 접선 T */
  function region2(fieldFn) {
    var B = blob(118, 92, 62, 50), s = ax2(22, 172, 226, 12), d = path2(B, 0, 2 * Math.PI, 72, true), i, j;
    s += pa('tint', d);
    for (i = 0; i < 7; i++) for (j = 0; j < 5; j++) { var x = 34 + i * 30, y = 28 + j * 32, f = fieldFn(x - 118, y - 92), m = Math.hypot(f[0], f[1]) || 1; s += arrow(x - f[0] / m * 7, y - f[1] / m * 7, x + f[0] / m * 7, y + f[1] / m * 7, 'vf', 4); }
    return { B: B, s: s + pa('ink thick', d) };
  }
  PLOTS.g2curl = { W: 236, H: 186, draw: function () {
    var g = region2(function (x, y) { return [y, -x]; }), B = g.B, s = g.s;
    [1.05, 2.7, 4.3, 5.7].forEach(function (t) { s += head(B(t), B(t + 0.04), 'cond thick', 9); });
    var p = B(0.2), q = B(0.24), T = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(T[0], T[1]); T = [T[0] / L, T[1] / L]; var N = [-T[1], T[0]], F = [T[0] * 0.86 + N[0] * 0.5, T[1] * 0.86 + N[1] * 0.5];
    s += arrow(p[0], p[1], p[0] + F[0] * 46, p[1] + F[1] * 46, 'ink thick', 9) + arrow(p[0], p[1], p[0] + T[0] * 34, p[1] + T[1] * 34, 'cond thick', 9) + '<circle class="ink fillc" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3"/>';
    s += tx(p[0] + F[0] * 46 + 4, p[1] + F[1] * 46 + 2, 'F', 'b') + tx(p[0] + T[0] * 34 - 16, p[1] + T[1] * 34 - 2, 'T', 'condT b') + tx(108, 98, 'D') + tx(52, 46, 'C', 'condT');
    return s;
  } };
  PLOTS.g2div = { W: 236, H: 186, draw: function () {
    var g = region2(function (x, y) { return [x, y]; }), B = g.B, s = g.s;
    [2.7, 4.3].forEach(function (t) { s += head(B(t), B(t + 0.04), 'ink thick', 9); });
    var p = B(0.5), q = B(0.54), T = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(T[0], T[1]); T = [T[0] / L, T[1] / L]; var N = [-T[1], T[0]], F = [T[0] * 0.42 + N[0] * 0.9, T[1] * 0.42 + N[1] * 0.9];
    s += arrow(p[0], p[1], p[0] + F[0] * 46, p[1] + F[1] * 46, 'ink thick', 9) + arrow(p[0], p[1], p[0] + T[0] * 36, p[1] + T[1] * 36, 'cond thick', 9) + arrow(p[0], p[1], p[0] + N[0] * 36, p[1] + N[1] * 36, 'def thick', 9) + '<circle class="ink fillc" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3"/>';
    s += tx(p[0] + F[0] * 46 - 2, p[1] + F[1] * 46 - 6, 'F', 'b') + tx(p[0] + T[0] * 36 - 30, p[1] + T[1] * 36 - 2, 'T(t)', 's condT') + tx(p[0] + N[0] * 36 + 2, p[1] + N[1] * 36 + 14, 'n(t)', 's defT') + tx(p[0] - 30, p[1] + 14, 'r(t)', 's') + tx(100, 100, 'D') + tx(52, 46, 'C');
    return s;
  } };
  /* 4쪽 ─ 작은 칸으로 나눠 보기: 맞닿은 변에서 상쇄되고 바깥 경계만 남는다 */
  function cells(curl) {
    var x0 = 34, y0 = 30, cw = 78, ch = 68, nc = 3, nr = 2, e = 11, s = '', i, j;
    s += '<rect class="tint" x="' + x0 + '" y="' + y0 + '" width="' + nc * cw + '" height="' + nr * ch + '"/>';
    for (i = 1; i < nc; i++) s += pa('mute', 'M' + (x0 + i * cw) + ',' + y0 + 'V' + (y0 + nr * ch));
    for (j = 1; j < nr; j++) s += pa('mute', 'M' + x0 + ',' + (y0 + j * ch) + 'H' + (x0 + nc * cw));
    s += '<rect class="ink thick" x="' + x0 + '" y="' + y0 + '" width="' + nc * cw + '" height="' + nr * ch + '"/>';
    for (i = 0; i < nc; i++) for (j = 0; j < nr; j++) {
      var x = x0 + i * cw, y = y0 + j * ch, mx = x + cw / 2, my = y + ch / 2, oB = j === nr - 1, oR = i === nc - 1, oT = j === 0, oL = i === 0;
      if (curl) {
        var k = oB ? 'cond thick' : 'cancel'; s += arrow(x + e + 8, y + ch - e, x + cw - e - 8, y + ch - e, k, 7);
        k = oR ? 'cond thick' : 'cancel'; s += arrow(x + cw - e, y + ch - e - 8, x + cw - e, y + e + 8, k, 7);
        k = oT ? 'cond thick' : 'cancel'; s += arrow(x + cw - e - 8, y + e, x + e + 8, y + e, k, 7);
        k = oL ? 'cond thick' : 'cancel'; s += arrow(x + e, y + e + 8, x + e, y + ch - e - 8, k, 7);
        s += '<path class="ext" d="M' + (mx + 7) + ',' + (my + 2) + ' a7,7 0 1,0 -3.5,6.1" marker-end="url(#m-ext)"/>';
      } else {
        s += arrow(mx + 12, my - (oR ? 0 : 7), x + cw + (oR ? 20 : 12), my - (oR ? 0 : 7), oR ? 'def thick' : 'cancel', 7);
        s += arrow(mx - 12, my + (oL ? 0 : 7), x - (oL ? 20 : 12), my + (oL ? 0 : 7), oL ? 'def thick' : 'cancel', 7);
        s += arrow(mx + (oT ? 0 : 7), my - 12, mx + (oT ? 0 : 7), y - (oT ? 20 : 12), oT ? 'def thick' : 'cancel', 7);
        s += arrow(mx - (oB ? 0 : 7), my + 12, mx - (oB ? 0 : 7), y + ch + (oB ? 20 : 12), oB ? 'def thick' : 'cancel', 7);
        s += '<circle class="ext fillc" cx="' + mx + '" cy="' + my + '" r="2.6"/>';
      }
    }
    var lx = x0 + cw, ly = y0 + ch / 2;
    s += '<ellipse class="proof dash" cx="' + lx + '" cy="' + ly + '" rx="' + (curl ? 16 : 22) + '" ry="' + (curl ? 26 : 17) + '"/>' + pa('proof', 'M' + (lx + 4) + ',' + (ly - (curl ? 26 : 17)) + 'L' + (lx + 22) + ',' + (y0 - 8)) + tx(lx + 26, y0 - 6, '상쇄', 's proofT');
    s += tx(x0 + nc * cw + 8, y0 + nr * ch + (curl ? 6 : 16), 'C', curl ? 'condT b' : 'defT b') + tx(x0 + nc * cw / 2, y0 + nr * ch + (curl ? 22 : 38), curl ? '칸마다: 둘레를 도는 양 ≈ (curl F)·k ΔA' : '칸마다: 빠져나가는 양 ≈ div F ΔA', 's extT', 'middle');
    return s;
  }
  PLOTS.cellcurl = { W: 306, H: 200, draw: function () { return cells(true); } };
  PLOTS.celldiv = { W: 306, H: 214, draw: function () { return cells(false); } };
  /* 4쪽 ─ 3D: 곡면 S 와 경계 C (스토크스) */
  PLOTS.stokes = { W: 240, H: 208, draw: function () {
    var P = cam(88, 170, 52), r = function (ro, th) { return [1.25 + 0.95 * ro * Math.cos(th), 1.55 + 1.2 * ro * Math.sin(th), 0.55 + 1.15 * (1 - ro * ro)]; }, C = function (t) { return r(1, t); };
    var s = ax3(P, 1.45, 2.75, 2.6) + dome(P, r) + pa('cond thick', pl(P, C, 0, 2 * Math.PI, 60));
    s += head3(P, C, -1.25, 'cond thick') + head3(P, C, 1.9, 'cond thick');
    var a = r(0, 0), b = r(0.62, -0.7), nb = nrm(r, 0.62, -0.7);
    s += v3(P, a, add(a, [0, 0, 1], 0.8), 'def thick', 9) + v3(P, b, add(b, nb, 0.75), 'def thick', 9) + d3(P, a, 'def', 2.4) + d3(P, b, 'def', 2.4);
    s += t3(P, add(a, [0, 0, 1], 0.8), 'n', 'defT b', 6, 4) + t3(P, r(0.8, 1.3), 'S', '', 8, -8) + t3(P, C(-0.5), 'C', 'condT b', 8, 14);
    return s;
  } };
  /* 4쪽 ─ 3D: 입체 E 와 겉면 S, 바깥 법선 (발산) */
  PLOTS.dive = { W: 240, H: 216, draw: function () {
    var P = cam(58, 186, 50), cx = 132, cy = 100, rx = 72, ry = 56, s = ax3(P, 0.95, 3.3, 3.2);
    s += '<ellipse class="tint" cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"/><ellipse class="gridl" cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="18"/><ellipse class="gridl" cx="' + cx + '" cy="' + cy + '" rx="24" ry="' + ry + '"/><ellipse class="ink thick" cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"/>';
    [-18, 34, 90, 146, 200, 252, 306].forEach(function (a) { var c = Math.cos(a * Math.PI / 180), sn = Math.sin(a * Math.PI / 180), nx = c / rx, ny = sn / ry, m = Math.hypot(nx, ny); nx /= m; ny /= m; s += arrow(cx + rx * c, cy - ry * sn, cx + rx * c + 26 * nx, cy - ry * sn - 26 * ny, 'def thick', 8); });
    s += arrow(cx + 22, cy + 16, cx + 44, cy + 36, 'def thick', 8) + tx(cx - 10, cy + 6, 'E', 'b') + tx(cx - rx * 0.86, cy - ry * 0.74, 'S', '', 'end') + tx(cx + rx * 0.83 + 30, cy - ry * 0.56 - 16, 'n', 'defT b');
    return s;
  } };
  /* 4쪽 ─ 경계 C 가 같은 두 곡면 S₁, S₂ (스토크스 = 면적분의 FTC). 필기 그림처럼 둘 다 C 위에 얹힌 곡면 */
  PLOTS.stokes2 = { W: 216, H: 216, draw: function () {
    var P = cam(74, 176, 46), c = [1.15, 1.6, 0.5], A = 0.95, Bq = 1.2, C = function (t) { return [c[0] + A * Math.cos(t), c[1] + Bq * Math.sin(t), c[2]]; };
    var mk = function (h) { return function (ro, th) { return [c[0] + A * ro * Math.cos(th), c[1] + Bq * ro * Math.sin(th), c[2] + h * (1 - ro * ro)]; }; }, r1 = mk(0.8), r2 = mk(2.0);
    var s = ax3(P, 1.75, 2.7, 3.2) + dome(P, r2, { fill: 'tinto', edge: 'ok thick', spokes: 6, rings: [0.5], grid: 'gridk' }) + dome(P, r1, { fill: 'tintc', edge: 'cond thick', spokes: 6, rings: [0.5], grid: 'gridc' });
    s += pa('def thick', pl(P, C, 0, 2 * Math.PI, 60)) + head3(P, C, -1.25, 'def thick') + head3(P, C, 1.9, 'def thick');
    s += t3(P, r2(0.55, 1.3), 'S₂', 'okT b', 22, -12) + t3(P, r1(0.2, 1.3), 'S₁', 'condT b', 0, 6) + t3(P, C(-0.6), 'C', 'defT b', 8, 14);
    return s;
  } };
  /* 4쪽 ─ S₁ 이 S₂ 안에 있는 영역 E: 바깥 방향은 S₂ 에서 n₂, S₁ 에서 −n₁ */
  PLOTS.shell = { W: 280, H: 212, draw: function () {
    var el = function (cx, cy, rx, ry) { return function (t) { return [cx + rx * Math.cos(t), cy - ry * Math.sin(t)]; }; };
    var E2 = el(138, 110, 118, 82), E1 = el(128, 118, 52, 36), s = '';
    var out = function (B, t) { var p = B(t), q = B(t + 0.02), T = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(T[0], T[1]); return { p: p, n: [-T[1] / L, T[0] / L] }; };
    s += pa('tint', path2(E2, 0, 2 * Math.PI, 72, true)) + pa('tintc', path2(E1, 0, 2 * Math.PI, 72, true));
    // 적도: 앞쪽은 실선, 뒤쪽은 점선 (입체로 보이게)
    s += pa('gridl', path2(el(138, 110, 118, 20), Math.PI, 2 * Math.PI, 36)) + pa('gridl dash', path2(el(138, 110, 118, 20), 0, Math.PI, 36)) + pa('gridc dash', path2(el(128, 118, 52, 10), 0, 2 * Math.PI, 48, true));
    s += pa('ink thick', path2(E2, 0, 2 * Math.PI, 72, true)) + pa('cond dash', path2(E1, 0, 2 * Math.PI, 72, true));
    [0.5, 2.2].forEach(function (t, i) { var o = out(E2, t); s += arrow(o.p[0] - o.n[0] * 22, o.p[1] - o.n[1] * 22, o.p[0] + o.n[0] * 22, o.p[1] + o.n[1] * 22, 'def thick', 9) + '<circle class="def fillc" cx="' + (o.p[0] - o.n[0] * 22).toFixed(1) + '" cy="' + (o.p[1] - o.n[1] * 22).toFixed(1) + '" r="2.6"/>'; if (!i) s += tx(o.p[0] + o.n[0] * 22 + 5, o.p[1] + o.n[1] * 22 + 2, 'n₂', 'defT b'); });
    var o1 = out(E1, 1.9); s += arrow(o1.p[0], o1.p[1], o1.p[0] + o1.n[0] * 34, o1.p[1] + o1.n[1] * 34, 'cond thick', 9) + arrow(o1.p[0], o1.p[1], o1.p[0] - o1.n[0] * 30, o1.p[1] - o1.n[1] * 30, 'cond dash', 8) + '<circle class="cond fillc" cx="' + o1.p[0].toFixed(1) + '" cy="' + o1.p[1].toFixed(1) + '" r="2.8"/>';
    s += tx(o1.p[0] + o1.n[0] * 34 + 6, o1.p[1] + o1.n[1] * 34 + 6, 'n₁', 'condT b') + tx(o1.p[0] - o1.n[0] * 30 + 8, o1.p[1] - o1.n[1] * 30 + 6, '−n₁', 'condT b');
    s += tx(214, 160, 'E', 'b') + tx(150, 132, 'S₁', 'condT') + tx(22, 156, 'S₂');
    return s;
  } };
  /* 증명 그림 ─ 그린 정리 TYPE I · TYPE II */
  PLOTS.type1 = { W: 300, H: 196, draw: function () {
    var lo = 'M80,128 C130,150 190,116 240,140', up = 'C200,30 120,70 80,44', s = ax2(34, 170, 290, 14) + tx(22, 184, '0', 's muteT');
    s += pa('tint', lo + 'L240,58' + up + 'Z') + pa('mute dash', 'M80,128V170M240,140V170');
    s += pa('cond thick', lo) + pa('cond thick', 'M240,58' + up) + pa('ink thick', 'M240,140V58M80,44V128');
    s += head([160, 133.2], [170, 132.2], 'cond thick') + head([160, 50.2], [150, 51.3], 'cond thick') + head([240, 100], [240, 90], 'ink thick') + head([80, 86], [80, 96], 'ink thick');
    s += tx(77, 186, 'a', 's') + tx(237, 186, 'b', 's') + tx(96, 152, 'C₁', 'condT b') + tx(172, 156, 'y = g₁(x)', 's') + tx(248, 104, 'C₂', 'b') + tx(96, 36, 'C₃', 'condT b') + tx(172, 34, 'y = g₂(x)', 's') + tx(56, 92, 'C₄', 'b') + tx(152, 98, 'D');
    return s;
  } };
  PLOTS.type2 = { W: 300, H: 196, draw: function () {
    var lf = 'M92,46 C62,80 112,116 80,150', rt = 'C270,116 216,80 250,46', s = ax2(34, 170, 290, 14) + tx(22, 184, '0', 's muteT');
    s += pa('tint', lf + 'L236,150' + rt + 'Z') + pa('mute dash', 'M34,150H80M34,46H92');
    s += pa('cond thick', lf) + pa('cond thick', 'M236,150' + rt) + pa('ink thick', 'M80,150H236M250,46H92');
    s += head([86.6, 98], [87.8, 102.4], 'cond thick') + head([243, 98], [241.8, 93.8], 'cond thick') + head([158, 150], [168, 150], 'ink thick') + head([172, 46], [162, 46], 'ink thick');
    s += tx(20, 154, 'a', 's') + tx(20, 50, 'b', 's') + tx(58, 104, 'C₁', 'condT b') + tx(98, 126, 'x = h₁(y)', 's') + tx(150, 166, 'C₂', 'b') + tx(258, 104, 'C₃', 'condT b') + tx(176, 76, 'x = h₂(y)', 's') + tx(160, 38, 'C₄', 'b') + tx(158, 104, 'D');
    return s;
  } };
  /* 증명 그림 ─ 스토크스: 그래프 곡면 S 와 아래의 D */
  PLOTS.pfstokes = { W: 300, H: 240, draw: function () {
    var P = cam(96, 180, 56), c = [1.2, 1.5], A = 0.85, Bq = 1.05, d0 = function (t) { return [c[0] + A * Math.cos(t), c[1] + Bq * Math.sin(t), 0]; };
    var r = function (ro, th) { return [c[0] + A * ro * Math.cos(th), c[1] + Bq * ro * Math.sin(th), 1.25 + 0.75 * (1 - ro * ro) + 0.12 * ro * Math.cos(th)]; }, C = function (t) { return r(1, t); };
    var s = ax3(P, 1.9, 3.2, 2.9), ring = pl(P, d0, 0, 2 * Math.PI, 48) + 'Z';
    s += pa('tintd', ring) + pa('def thick', ring) + head3(P, d0, -1.2, 'def thick');
    [1.92, -1.22].forEach(function (t) { var a = d0(t), b = C(t); s += pa('mute dash', pl(P, function (k) { return [a[0], a[1], k * b[2]]; }, 0, 1, 2)); });
    s += dome(P, r) + pa('cond thick', pl(P, C, 0, 2 * Math.PI, 60)) + head3(P, C, -1.2, 'cond thick');
    var a = r(0, 0); s += v3(P, a, add(a, [0, 0, 1], 0.7), 'def thick', 9) + d3(P, a, 'def', 2.4) + t3(P, add(a, [0, 0, 1], 0.7), 'n', 'defT b', 6, 4);
    s += t3(P, r(0.8, 1.2), 'S : z = g(x, y)', 's', 18, -18) + t3(P, C(-0.4), 'C', 'condT b', 10, 10) + t3(P, [c[0], c[1], 0], 'D', 'defT', -4, 5) + t3(P, d0(-0.4), 'C₁', 'defT b', 12, 10);
    return s;
  } };
  /* 증명 그림 ─ 발산 정리: type 1 입체 (바닥 S₁ · 뚜껑 S₂ · 옆면 S₃) */
  PLOTS.pfdiv = { W: 300, H: 256, draw: function () {
    var P = cam(92, 204, 54), c = [1.2, 1.5], A = 0.8, Bq = 1.0, zb = 1.1, zt = 2.05, d0 = function (t) { return [c[0] + A * Math.cos(t), c[1] + Bq * Math.sin(t), 0]; };
    var r1 = function (ro, th) { return [c[0] + A * ro * Math.cos(th), c[1] + Bq * ro * Math.sin(th), zb - 0.2 * (1 - ro * ro)]; }, r2 = function (ro, th) { return [c[0] + A * ro * Math.cos(th), c[1] + Bq * ro * Math.sin(th), zt + 0.42 * (1 - ro * ro)]; };
    var s = ax3(P, 1.9, 3.3, 3.4), ring = pl(P, d0, 0, 2 * Math.PI, 48) + 'Z', pts = [], i, j, tE = [1.92, -1.22];
    s += pa('tintd', ring) + pa('def dash', ring);
    tE.forEach(function (t) { var a = d0(t); s += pa('mute dash', pl(P, function (k) { return [a[0], a[1], k * zb]; }, 0, 1, 2)); });
    for (i = 0; i <= 10; i++) for (j = 0; j < 48; j++) { var q = r1(i / 10, j / 48 * 2 * Math.PI), w = r2(i / 10, j / 48 * 2 * Math.PI); pts.push(P(q[0], q[1], q[2])); pts.push(P(w[0], w[1], w[2])); }
    var h = poly(hull(pts)); s += pa('tint', h);
    s += pa('gridl', pl(P, function (t) { return r1(1, t); }, 0, 2 * Math.PI, 48)) + pa('ink', pl(P, function (t) { return r1(1, t); }, -1.22, -1.22 + Math.PI, 30));
    s += dome(P, r2, { fill: 'tintd', spokes: 6, rings: [0.5] }) + pa('ink', pl(P, function (t) { return r2(1, t); }, 0, 2 * Math.PI, 48)) + pa('ink thick', h);
    var top = r2(0, 0), bot = r1(0, 0), sd = [c[0] + A * Math.cos(-0.5), c[1] + Bq * Math.sin(-0.5), 1.6], ns = unit([Math.cos(-0.5) / A, Math.sin(-0.5) / Bq, 0], 0.7);
    s += v3(P, top, add(top, [0, 0, 1], 0.62), 'def thick', 9) + v3(P, bot, add(bot, [0, 0, -1], 0.5), 'def thick', 9) + v3(P, sd, add(sd, ns), 'def thick', 9) + d3(P, top, 'def', 2.4) + d3(P, bot, 'def', 2.4) + d3(P, sd, 'def', 2.4);
    s += t3(P, add(top, [0, 0, 1], 0.62), 'n', 'defT b', 6, 6) + t3(P, add(sd, ns), 'n', 'defT b', 4, 14) + t3(P, add(bot, [0, 0, -1], 0.5), 'n', 'defT b', 8, 0);
    s += t3(P, r2(1, 1.4), 'S₂ : z = u₂(x, y)', 's', 12, -6) + t3(P, r1(1, 1.2), 'S₁ : z = u₁(x, y)', 's', 16, 12) + t3(P, [c[0] + A * Math.cos(0.9), c[1] + Bq * Math.sin(0.9), 1.6], 'S₃', 's', 8, 4) + t3(P, [c[0], c[1], 1.6], 'E', 'b', -30, 4) + t3(P, [c[0], c[1], 0], 'D', 'defT', -4, 5);
    return s;
  } };

  function renderPlots(root) {
    root.querySelectorAll('[data-plot]').forEach(function (el) {
      var c = PLOTS[el.dataset.plot]; if (!c || el.firstChild) return;
      var lab = ' role="img" aria-label="' + (el.getAttribute('aria-label') || '') + '">';
      if (c.draw) { el.innerHTML = '<svg viewBox="0 0 ' + c.W + ' ' + c.H + '" width="' + c.W + '" height="' + c.H + '"' + lab + c.draw() + '</svg>'; return; }
      var f = frame(c), s = c.custom ? c.custom.call(c, f) : axes(f, c) + field(f, c) + (c.extra ? c.extra(f) : '');
      el.innerHTML = '<svg viewBox="0 0 ' + f.W + ' ' + f.H + '"' + lab + s + '</svg>';
    });
  }
  renderPlots(document);

  /* ── 예제 ↔ 개념 지도 ── */
  var CON = [
    ['c-vf', '벡터장의 정의', '#vf'], ['c-grad', 'Gradient field ⊥ level curve', '#grad'], ['c-cons', 'Conservative · potential function', '#cons'],
    ['c-ds', '스칼라 선적분 ∫ f ds', '#li-ds'], ['c-work', '벡터장 선적분 ∫ F·dr', '#li-work'], ['c-ftc', '선적분의 FTC', '#ftc'],
    ['c-path', '경로 독립 ⟺ 닫힌 경로 0', '#v-test'], ['c-test', '판정: ∂P/∂y = ∂Q/∂x, curl F = 0', '#v-test'],
    ['c-curl', 'curl', '#curl'], ['c-div', 'div', '#div'], ['c-green', 'Green 정리', '#green'], ['c-region', '영역·곡선·곡면 조건 (용어)', '#terms'],
    ['c-surf', '면적분 ∬ f dS · ∬ F·dS', '#sf-flux'], ['c-stokes', '스토크스 정리', '#stokes'], ['c-divthm', '발산 정리', '#divthm']
  ];
  var EX = [
    ['e-grav', '중력장 F = −mMG x / |x|³', '#ex-grav', [
      ['c-vf', '점 x마다 벡터 하나를 대응시킨다. 성분으로 풀면 P, Q, R가 그대로 보인다.'],
      ['c-cons', 'f = mMG / |x| 로 두면 ∇f = F. 보존장의 대표 예.']]],
    ['e-level', 'level curve 그림', '#grad', [
      ['c-grad', '∇f는 level curve에 수직. f가 가장 빨리 커지는 방향을 가리킨다.']]],
    ['e-cm', '질량중심 (C.M)', '#li-cm', [
      ['c-ds', '밀도 ρ를 곡선 길이 ds에 대해 더한다. 방향과 무관한 양이라 ds 선적분.']]],
    ['e-work', '일 W', '#li-work', [
      ['c-work', 'W = Fs에서 출발해 힘과 경로를 일반화하면 ∫ F·dr 에 도착한다.'],
      ['c-ds', 'F·dr = F·T ds. 접선 성분을 ds로 더하는 스칼라 선적분이기도 하다.']]],
    ['e-teacher', '선생님 예시: f = x² + y², C₁ · C₂', '#ex-teacher', [
      ['c-grad', 'C₁은 level curve f = 1. ∇f ⊥ r′ 이라 적분할 것이 처음부터 0.'],
      ['c-work', 'r(t)를 넣어 ∇f(r(t))·r′(t) dt 로 직접 계산하는 절차.'],
      ['c-ftc', 'f(−1, 0) − f(1, 0) = 1 − 1 = 0. 계산 없이 한 줄로 끝난다.'],
      ['c-path', 'C₁ ≠ C₂ 인데 값이 같다. C₂의 +3, −3은 f가 1 → 4 → 1로 오르내린 양.']]],
    ['e-nc', '닫힌 곡선 그림 (보존 아님)', '#ex-nc', [
      ['c-path', '한 바퀴 내내 F가 진행 방향으로 민다. ∮ F·dr > 0 이므로 닫힌 경로 0이 깨진다.'],
      ['c-cons', '닫힌 경로 적분이 0이 아니면 conservative일 수 없다.'],
      ['c-curl', '곡선 안쪽에서 장이 돌고 있다. curl ≠ 0 이 그림으로 보인다.']]],
    ['e-curla', 'curl 예 (a): sin y i + cos x j', '#ex-curl', [
      ['c-curl', 'curl F = −(sin x + cos y) k. P₁에서는 +k(반시계), P₂에서는 −k(시계).'],
      ['c-test', 'curl F ≠ 0 인 점이 있으므로 conservative가 아니다.']]],
    ['e-curlb', 'curl 예 (b): 2xy i + (x² + y) j', '#ex-curl', [
      ['c-curl', '모든 점에서 curl F = 0. 어디에도 국소 회전이 없다.'],
      ['c-test', '정의역이 평면 전체(simply-connected)라 판정이 성립한다.'],
      ['c-cons', '실제로 f = x²y + y²/2 가 potential function.']]],
    ['e-diva', 'div 예 (a): (1 + x²) i + y j', '#ex-div', [
      ['c-div', 'div F = 2x + 1. P₁(x < −1/2)은 들어오는 게 더 많고, P₂는 나가는 게 더 많다.']]],
    ['e-divb', 'div 예 (b): −x i + y j', '#ex-div', [
      ['c-div', 'x 방향으로 들어온 만큼 y 방향으로 나간다. 유입 = 유출, div F = 0.']]],
    ['e-area', '넓이 구하기', '#green-area', [
      ['c-green', '∂Q/∂x − ∂P/∂y = 1 이 되게 P, Q를 고르면 이중적분이 넓이가 된다.']]],
    ['e-holes', '합친 영역 · 구멍 뚫린 영역', '#green-ext', [
      ['c-green', '안쪽 경계는 서로 반대 방향으로 두 번 지나 상쇄된다.'],
      ['c-region', '구멍이 있으면 simply-connected가 아니다. 그래도 simple 영역으로 잘라 Green을 쓴다.']]],
    ['e-vec', 'Green 정리의 벡터형', '#green-vec', [
      ['c-green', '같은 정리를 F·T (접선 성분), F·n (법선 성분) 으로 다시 쓴 것.'],
      ['c-curl', '접선 성분 버전의 피적분함수가 (curl F)·k.'],
      ['c-div', '법선 성분 버전의 피적분함수가 div F.'],
      ['c-stokes', 'curl형의 k dA 를 n dS 로 바꿔 곡면으로 올린 것이 스토크스 정리.'],
      ['c-divthm', 'div형의 선 C를 면 S로, 넓이 D를 부피 E로 올린 것이 발산 정리.']]],
    ['e-mobius', '뫼비우스 띠 (앞뒤가 없는 면)', '#sf-dsv', [
      ['c-region', '한 바퀴 돌면 n이 뒤집힌다. oriented surface가 아니라서 dS = n dS 를 정할 수 없다.'],
      ['c-surf', '벡터 함수 면적분은 n을 일관되게 고를 수 있는 곡면에서만 정의한다.']]],
    ['e-s1s2', '경계가 같은 두 곡면 S₁, S₂', '#stokes-ftc', [
      ['c-stokes', '∬ curl F·dS 는 경계 C 위의 F만으로 정해진다. 경계가 같으면 어느 곡면이든 값이 같다.'],
      ['c-ftc', '∫ ∇f·dr 가 끝점만으로 정해지는 것과 같은 구조. 그래서 면적분의 FTC.']]],
    ['e-shell', 'S₁과 S₂ 사이 영역', '#shell', [
      ['c-divthm', '겉면이 두 장. 안쪽 면 S₁에서는 바깥 방향이 −n₁ 이라 ∬_{S₂} − ∬_{S₁}.'],
      ['c-div', 'div F = 0 이면 두 곡면을 지나는 flux가 같다.'],
      ['c-region', 'simple solid region이 아니어도 조각으로 잘라 쓴다. 맞닿은 면에서 n과 −n이 상쇄.']]]
  ];
  var map = document.getElementById('map');
  if (map) {
    var colE = map.querySelector('.col-ex'), colC = map.querySelector('.col-con'), svg = map.querySelector('svg'), det = document.getElementById('map-detail');
    var sel = { t: 'e', id: 'e-teacher' };
    EX.forEach(function (e) { var b = document.createElement('button'); b.type = 'button'; b.className = 'mnode'; b.id = e[0]; b.textContent = e[1]; b.onclick = function () { sel = { t: 'e', id: e[0] }; upd(); }; colE.appendChild(b); });
    CON.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.className = 'mnode con'; b.id = c[0]; b.textContent = c[1]; b.onclick = function () { sel = { t: 'c', id: c[0] }; upd(); }; colC.appendChild(b); });
    var cname = {}, chref = {}; CON.forEach(function (c) { cname[c[0]] = c[1]; chref[c[0]] = c[2]; });
    function lines() {
      var R = map.getBoundingClientRect(), s = '';
      if (!R.width) return;
      svg.setAttribute('viewBox', '0 0 ' + R.width + ' ' + R.height); svg.setAttribute('width', R.width); svg.setAttribute('height', R.height);
      EX.forEach(function (e) {
        var a = document.getElementById(e[0]).getBoundingClientRect();
        e[3].forEach(function (l) {
          var b = document.getElementById(l[0]).getBoundingClientRect();
          var x1 = a.right - R.left, y1 = a.top + a.height / 2 - R.top, x2 = b.left - R.left, y2 = b.top + b.height / 2 - R.top, m = (x1 + x2) / 2;
          var on = (sel.t === 'e' && sel.id === e[0]) || (sel.t === 'c' && sel.id === l[0]);
          s += '<path class="' + (on ? 'on' : '') + '" d="M' + x1 + ',' + y1 + 'C' + m + ',' + y1 + ' ' + m + ',' + y2 + ' ' + x2 + ',' + y2 + '"/>';
        });
      });
      svg.innerHTML = s;
    }
    function upd() {
      var hot = {}, h = '';
      hot[sel.id] = 2;
      if (sel.t === 'e') {
        var e = EX.filter(function (x) { return x[0] === sel.id; })[0];
        h = '<h4>예제 · ' + e[1] + ' <a href="' + e[2] + '">노트에서 보기</a></h4><ul>';
        e[3].forEach(function (l) { hot[l[0]] = 1; h += '<li><a href="' + chref[l[0]] + '">' + cname[l[0]] + '</a><span>' + l[1] + '</span></li>'; });
      } else {
        h = '<h4>개념 · ' + cname[sel.id] + ' <a href="' + chref[sel.id] + '">노트에서 보기</a></h4><ul>';
        EX.forEach(function (e) { e[3].forEach(function (l) { if (l[0] === sel.id) { hot[e[0]] = 1; h += '<li><a href="' + e[2] + '">' + e[1] + '</a><span>' + l[1] + '</span></li>'; } }); });
      }
      det.innerHTML = h + '</ul>';
      map.querySelectorAll('.mnode').forEach(function (b) { b.classList.toggle('sel', hot[b.id] === 2); b.classList.toggle('hot', hot[b.id] === 1); b.setAttribute('aria-pressed', hot[b.id] === 2 ? 'true' : 'false'); });
      lines();
    }
    upd();
    if (window.ResizeObserver) new ResizeObserver(lines).observe(map); else window.addEventListener('resize', lines);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(lines);
  }

  /* ── 화면 전환 ── */
  var $ = function (id) { return document.getElementById(id); };
  var views = [].slice.call(document.querySelectorAll('.view')), bar = $('bar'), drawer = $('drawer'), back = $('back'), pop = $('pop');
  var cv = $('cv'), cvw = $('cvw');
  // 판정 도식: 칸들이 자리(좌표)로 놓여 있어 높이를 내용에서 잰다 (아래의 끼어드는 칸은 펼치면 길어짐)
  function cvH() {
    var h = 1060, c = cv.children, i, e, b;
    for (i = 0; i < c.length; i++) {
      e = c[i]; if (e.namespaceURI === NS) continue;
      if (e.classList.contains('rv') && !e.classList.contains('show')) continue;
      b = e.offsetTop + e.offsetHeight; if (b > h) h = b;
    }
    return h + 18;
  }
  function fit() {
    if (!cvw.clientWidth) return;
    var s = Math.min(1, cvw.clientWidth / 1180), H = cvH();
    cv.style.height = H + 'px'; cv.style.transform = 'scale(' + s + ')';
    cvw.style.height = Math.ceil(H * s) + 'px';   // 폰에서는 CSS 가 원래 크기 · 옆으로 밀기로 바꾼다
  }
  function showView(id, keepScroll) {
    closePop(); pause();
    views.forEach(function (v) { v.hidden = v.id !== id; });
    bar.hidden = id === 'home';
    bar.querySelectorAll('.steps button').forEach(function (b) { b.classList.toggle('on', b.dataset.view === id); });
    if (id === 'v-p2') fit();
    if (!keepScroll) window.scrollTo(0, 0);
  }
  window.addEventListener('resize', fit);
  if (window.ResizeObserver) { var cro = new ResizeObserver(fit); [].forEach.call(cv.children, function (e) { if (e.namespaceURI !== NS) cro.observe(e); }); }

  /* ── 숨겨진 박스 나타내기 ── */
  function setRev(id, on) {
    var e = $(id); if (!e) return;
    if (e.classList.contains('slot')) e.classList.toggle('open', on); else e.classList.toggle('show', on);
    document.querySelectorAll('[data-with="' + id + '"]').forEach(function (c) { c.classList.toggle('show', on); });
    if (cv.contains(e)) fit();
  }
  function isRev(id) { var e = $(id); return e.classList.contains('show') || e.classList.contains('open'); }
  function unhide(t) {
    for (var e = t; e && e !== document.body; e = e.parentElement) {
      if (e.tagName === 'DETAILS') e.open = true;
      if (e.classList.contains('rv') && e.id) setRev(e.id, true);
      if (e.classList.contains('slot') && e.classList.contains('hide')) e.classList.add('open');
      if (e.classList.contains('off')) setStep(0, true);
    }
  }

  /* ── 흐름 재생 (보존장 판정 도식) ── */
  var STEPS = [
    ['출발점. F가 conservative라는 것은 F = ∇f 인 potential function f가 있다는 뜻이다.', []],
    ['끼어드는 개념 ①. ∇f의 선적분은 양 끝점에서의 f 값의 차다. 위 칸의 선적분의 FTC가 첫 화살표를 만든다.', []],
    ['그래서 값이 경로와 무관하다. conservative ⟹ 경로 독립. 이 방향은 조건 없이 성립한다.', ['pfx-ftc']],
    ['경로 독립은 닫힌 경로 적분이 0이라는 말과 같다. 두 경로를 이어 붙이면 닫힌 경로가 되기 때문이다.', ['pf3']],
    ['거꾸로 읽으면, 한 바퀴 돌았을 때 0이 아닌 곡선이 보이는 벡터장은 보존이 아니다.', ['ex-nc']],
    ['역방향. 경로 독립이면 f를 직접 만들 수 있다. 단 D가 open connected여야 한다.', ['pf2']],
    ['적분으로 쓴 조건은 확인하기 어렵다. conservative이면 ∂P/∂y = ∂Q/∂x 이고, 이것은 편미분만으로 확인된다.', ['pf4']],
    ['끼어드는 개념 ②. 그 역은 D가 open simply-connected일 때 성립한다. 증명에 아래 오른쪽 칸의 그린 정리를 쓴다.', ['pf5']],
    ['끼어드는 개념 ③. ①의 식은 curl F의 k 성분이 0이라는 뜻이다 (아래 왼쪽 칸). 공간에서는 같은 조건이 curl F = 0 이다. D = ℝ³ 이고 P, Q, R의 이계편미분이 연속일 때.', []]
  ];
  var N = STEPS.length, step = 0, timer = null, DUR = 6500;
  var cap = $('pl-cap'), bPlay = $('pl-play'), bPrev = $('pl-prev'), bNext = $('pl-next'), bAll = $('pl-all'), pbar = $('pl-bar');
  function setStep(i, keep) {
    step = i;
    cv.querySelectorAll('[data-step]').forEach(function (e) { e.classList.toggle('off', i > 0 && +e.getAttribute('data-step') > i); });
    if (!keep) STEPS.forEach(function (st, k) { st[1].forEach(function (id) { setRev(id, i > 0 && k < i); }); });
    cap.textContent = i > 0 ? STEPS[i - 1][0] : '';
    pbar.style.width = (i / N * 100) + '%';
    bPrev.disabled = i <= 1; bNext.disabled = i === N;
  }
  function pause() { if (timer) { clearInterval(timer); timer = null; } if (bPlay) bPlay.textContent = '▶ 흐름 재생'; }
  function play() {
    if (step === 0 || step === N) setStep(1);
    bPlay.textContent = '❚❚ 일시정지';
    timer = setInterval(function () { if (step >= N) { pause(); return; } setStep(step + 1); if (step >= N) pause(); }, DUR);
  }
  bPlay.onclick = function () { if (timer) pause(); else play(); };
  bNext.onclick = function () { pause(); setStep(Math.min(N, step + 1)); };
  bPrev.onclick = function () { pause(); setStep(Math.max(1, step - 1)); };
  bAll.onclick = function () { pause(); setStep(0); };
  setStep(0);

  /* ── 서랍 ── */
  var dsecs = [].slice.call(drawer.querySelectorAll('section'));
  function flash(t) { t.classList.remove('flash'); void t.getBoundingClientRect(); t.classList.add('flash'); }
  function openDrawer(id, target) {
    closePop();
    dsecs.forEach(function (s) { s.hidden = s.id !== id; });
    $('dtitle').textContent = $(id).dataset.title || '';
    drawer.hidden = false; back.hidden = false; document.body.style.overflow = 'hidden';
    if (target && target !== $(id)) { target.scrollIntoView({ block: 'center' }); flash(target); } else drawer.scrollTop = 0;
    $('dclose').focus({ preventScroll: true });
  }
  function closeDrawer() { drawer.hidden = true; back.hidden = true; document.body.style.overflow = ''; }
  $('dclose').onclick = closeDrawer; back.onclick = closeDrawer;

  /* ── 팝오버: 참조와 해설 ── */
  var popY = 0, popFrom = null;
  function openPop(id, anchor) {
    var t = $('pop-' + id); if (!t) return;
    var body = $('pop-body'); body.innerHTML = ''; body.appendChild(t.content.cloneNode(true)); renderPlots(body);
    pop.classList.toggle('note', id.indexOf('n-') === 0);
    pop.hidden = false; pop.scrollTop = 0; popY = window.scrollY; popFrom = anchor;
    var r = anchor.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, vw = window.innerWidth, v0 = 0, vh = window.innerHeight;
    // 사이트 안(html.fit)에서는 틀이 내용만큼 길어서, 지금 보이는 부분(--vt · --vh) 안에 띄운다
    if (document.documentElement.classList.contains('fit')) {
      var cs = getComputedStyle(document.documentElement), a = parseFloat(cs.getPropertyValue('--vt')), c = parseFloat(cs.getPropertyValue('--vh'));
      if (a >= 0 && c > 0) { v0 = a; vh = c; }
    }
    var left = Math.min(Math.max(12, r.left), vw - w - 12), top = r.bottom + 8;
    if (top + h > v0 + vh - 12) top = Math.max(v0 + 12, r.top - h - 8);
    if (top + h > v0 + vh - 12) top = Math.max(v0 + 12, v0 + vh - h - 12);
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
  }
  function closePop() { pop.hidden = true; }
  $('pop-x').onclick = closePop;
  document.querySelectorAll('.katex [data-pop]').forEach(function (e) { e.tabIndex = 0; e.setAttribute('role', 'button'); });

  function go(id) {
    var t = $(id); if (!t) return false;
    closePop();
    var ds = t.closest('.drawer section');
    if (ds) { openDrawer(ds.id, t); return true; }
    closeDrawer();
    if (t.classList.contains('view')) { showView(id); return true; }
    var v = t.closest('.view'); if (!v) return false;
    showView(v.id, true); unhide(t);
    var blk = t.matches('details.prob, .mcard, .sech, .gs-band') ? 'start' : (t.offsetHeight > window.innerHeight * 0.7 ? 'start' : 'center');
    setTimeout(function () { t.scrollIntoView({ behavior: 'smooth', block: blk }); flash(t.classList.contains('slot') ? (t.querySelector('.nb') || t) : t); }, 60);
    return true;
  }
  /* 링크로 다른 곳에 갔다가 돌아오기 (문제 → 개념, 노트 → 용어 · 암기 카드 …) */
  var backbtn = $('backbtn'), backFrom = null;
  function showBack(link, label) { backFrom = link; backbtn.textContent = label; backbtn.hidden = false; }
  function hideBack() { backFrom = null; backbtn.hidden = true; }
  backbtn.onclick = function () {
    var o = backFrom; hideBack(); if (!o || !o.closest('.view')) return;
    closeDrawer(); closePop(); showView(o.closest('.view').id, true); unhide(o);
    setTimeout(function () { o.scrollIntoView({ behavior: 'smooth', block: 'center' }); flash(o); }, 60);
  };
  /* 설명 모두 펼치기 / 접기 */
  var expAll = $('expall');
  expAll.onclick = function () {
    var on = expAll.getAttribute('aria-pressed') !== 'true';
    document.querySelectorAll('details.exp').forEach(function (d) { d.open = on; });
    expAll.setAttribute('aria-pressed', on ? 'true' : 'false'); expAll.classList.toggle('on', on);
    expAll.textContent = on ? '설명 모두 접기' : '설명 모두 펼치기';
  };

  /* ── 증명 암기: 줄마다 가렸다가 하나씩 본다. '외웠다'는 이 기기에 남긴다 ── */
  var MKEY = 'calc2-memo-v1', mdone = {}, mcards = $('mcards'), cards = [].slice.call(mcards.querySelectorAll('.mcard'));
  try { mdone = JSON.parse(localStorage.getItem(MKEY)) || {}; } catch (e) {}
  function hideSt(st, on) { st.classList.toggle('hid', on); if (on) { st.tabIndex = 0; st.setAttribute('role', 'button'); st.setAttribute('aria-label', '가려진 줄. 눌러서 보기'); } else { st.removeAttribute('tabindex'); st.removeAttribute('role'); st.removeAttribute('aria-label'); } }
  // 노트에도 있는 증명은 그 상자의 내용을 옮겨 온다 (build-calc2.mjs 의 memoCard)
  mcards.querySelectorAll('.mclone').forEach(function (m) {
    var src = $(m.dataset.from);
    if (src) [].forEach.call(src.children, function (ch) { if (!ch.classList.contains('pfh')) m.parentNode.insertBefore(ch.cloneNode(true), m); });
    m.parentNode.removeChild(m);
  });
  cards.forEach(function (c) {
    c.querySelectorAll('.st').forEach(function (st) {
      var b = document.createElement('div'), mk = st.querySelector('.mk'); b.className = 'stb';
      [].slice.call(st.childNodes).forEach(function (n) { if (n !== mk) b.appendChild(n); });
      st.appendChild(b); hideSt(st, true);
    });
  });
  function paintDone() {
    var n = 0;
    cards.forEach(function (c) {
      var id = c.dataset.pf, on = !!mdone[id]; if (on) n++;
      c.classList.toggle('done', on); c.querySelector('[data-done]').checked = on;
      var a = document.querySelector('[data-toc="' + id + '"]'); if (a) a.classList.toggle('done', on);
    });
    $('m-count').textContent = '외운 증명 ' + n + ' / ' + cards.length;
  }
  paintDone();
  mcards.addEventListener('change', function (ev) {
    var id = ev.target.getAttribute && ev.target.getAttribute('data-done'); if (!id) return;
    if (ev.target.checked) mdone[id] = 1; else delete mdone[id];
    try { localStorage.setItem(MKEY, JSON.stringify(mdone)); } catch (e) {}
    paintDone();
  });
  $('m-hint').onchange = function () { mcards.classList.toggle('nohint', !this.checked); };
  $('m-todo').onchange = function () { mcards.classList.toggle('todo', this.checked); };
  function memoClick(x) {
    var e, c;
    if ((e = x.closest('.mcard .st.hid'))) { hideSt(e, false); return true; }
    if ((e = x.closest('[data-m]'))) {
      c = e.closest('.mcard'); var sts = [].slice.call(c.querySelectorAll('.st')), m = e.dataset.m;
      if (m === 'next') { var nx = sts.filter(function (s) { return s.classList.contains('hid'); })[0]; if (nx) { hideSt(nx, false); nx.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } }
      else sts.forEach(function (s) { hideSt(s, m === 'hide'); });
      return true;
    }
    if ((e = x.closest('[data-mall]'))) { mcards.querySelectorAll('.st').forEach(function (s) { hideSt(s, e.dataset.mall === 'hide'); }); return true; }
    return false;
  }

  var why = $('why');
  document.addEventListener('click', function (ev) {
    var x = ev.target, e;
    if ((e = x.closest('[data-pop]'))) { ev.preventDefault(); if (e.closest('.cv')) pause(); openPop(e.getAttribute('data-pop'), e); return; }
    if ((e = x.closest('[data-view]'))) { hideBack(); showView(e.dataset.view); return; }
    if ((e = x.closest('[data-go]'))) { hideBack(); go(e.dataset.go); return; }
    if ((e = x.closest('[data-open]'))) { openDrawer(e.dataset.open); return; }
    if ((e = x.closest('[data-rv]'))) { pause(); var id = e.getAttribute('data-rv'); setRev(id, !isRev(id)); closePop(); return; }
    if ((e = x.closest('.slot.hide > .cap'))) { pause(); e.parentElement.classList.toggle('open'); closePop(); return; }
    if ((e = x.closest('[data-why]'))) {
      var t = $('why-' + e.dataset.why), on = !e.classList.contains('on');
      document.querySelectorAll('#chain .a').forEach(function (a) { a.classList.remove('on'); });
      why.innerHTML = ''; why.hidden = !on; if (on) { e.classList.add('on'); why.appendChild(t.content.cloneNode(true)); }
      return;
    }
    if ((e = x.closest('a[href^="#"]'))) {
      ev.preventDefault();
      var id2 = e.getAttribute('href').slice(1), tgt = $(id2), inPop = pop.contains(e);
      var from = inPop ? popFrom : e, src = e.closest('details.prob'), fromExp = e.classList.contains('qtag') && !inPop;
      if (src && tgt && src.contains(tgt)) src = null;
      var v0 = from && from.closest ? from.closest('.view') : null, v1 = tgt ? (tgt.classList.contains('view') ? tgt : tgt.closest('.view')) : null;
      if (!go(id2)) return;
      if (src || fromExp) showBack(e, src ? '← 문제로 돌아가기' : '← 설명으로 돌아가기');
      else if (v0 && v1 && v0 !== v1 && v0.id !== 'home' && document.body.contains(from)) showBack(from, '← 보던 곳으로 돌아가기');
      else if (v0 && v1 && v0 !== v1) hideBack();
      return;
    }
    if (memoClick(x)) return;
    if (!pop.hidden && !pop.contains(x)) closePop();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { if (!pop.hidden) closePop(); else if (!drawer.hidden) closeDrawer(); }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('.katex [data-pop], g.hit, g.a, .st.hid')) { ev.preventDefault(); ev.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
  window.addEventListener('scroll', function () { if (!pop.hidden && Math.abs(window.scrollY - popY) > 60) closePop(); }, { passive: true });
  // 주소의 #자리로 바로 열기 (새 창에서 열 때)
  if (location.hash.length > 1) {
    try {
      var h0 = decodeURIComponent(location.hash.slice(1)), t0 = $(h0); go(h0);
      // 화면(#v-p3 …)으로 바로 열면 브라우저가 그 자리로 내려가 제목이 위쪽 줄에 가린다 → 맨 위로
      if (t0 && t0.classList.contains('view')) window.addEventListener('load', function () { setTimeout(function () { window.scrollTo(0, 0); }, 60); });
    } catch (e) {}
  }
})();
