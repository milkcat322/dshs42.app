// 문세현T(calc.html)를 필기 '증명 정리' PDF 의 3묶음으로: 14단원 · 15단원 · 팽창률   (2026-12-05)
// 원본 노트(저장소 밖)는 노트 하나가 화면 하나(section.view, 이름 A1~A9 · B1~B7)다. 여기서는 그 화면들을 그대로 두고
//   · 같은 쪽(data-ch)의 노트를 한꺼번에 보여 위에서 아래로 이어 붙이고 (원본 스크립트의 show() 를 고침)
//   · 15단원(ch15.html, 필기 5쪽)을 14단원 뒤에 넣고
//   · 첫 화면 도식 · 위쪽 줄 · 폰용 목록을 3묶음으로 다시 그리고
//   · 노트 이름을 단원이 보이게 바꾼다: 14단원은 필기의 절 번호(14.5 ~ 14.8)를 살려 '14.5-2', 15단원은 '15-1', 팽창률은 '팽창률 3'.
//     원본의 글 속 이름(A2 · B3 …)도 변환할 때 함께 바꾼다 (relabel). 화면 id(v-a1 …)는 그대로.
//   · 노트 아래에 붙어 있던 '문제' 칸(div.probs)과 그 문제로 가는 '관련 문제' 줄을 뺀다 (dropProbs, 2026-12-06 사용자 요청)
//   · '증명 암기' 화면(#v-memo)을 덧붙인다: memo.html 의 증명 · 유도를 카드로, 줄마다 가리고 외움 (memoView, 2026-12-06 사용자 요청 — 전경아T 의 증명 암기처럼)
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

export const CHAPTERS = [
  {
    id: '14', name: '14단원', sub: '미분', notes: ['v-a1', 'v-a2', 'v-a3', 'v-a4', 'v-a5', 'v-a6', 'v-a7', 'v-a8', 'v-a9'],
    lead: '미분 = 선형근사. Chain rule 을 증명하고, 그것으로 음함수 미분 · 방향도함수 · 접평면 · 극값을 읽는다.',
    // 필기의 빨간 꺾쇠(14.5 ~ 14.8)로 나눈 묶음: [절, 이름, 그 절의 노트]. 노트 이름 = 절 번호 - 차례 (노트가 하나뿐인 절은 절 번호만)
    groups: [['14.5', 'Chain rule', ['v-a1', 'v-a2', 'v-a3', 'v-a4']], ['14.6', '방향도함수 · gradient', ['v-a5', 'v-a6']], ['14.7', '극대 · 극소', ['v-a7', 'v-a8']], ['14.8', '라그랑주 승수법', ['v-a9']]],
  },
  {
    id: '15', name: '15단원', sub: '적분', notes: ['v-c1', 'v-c2', 'v-c3'],
    lead: '이중적분 · 삼중적분을 계산하는 틀과, 좌표를 바꿀 때 붙는 배율(야코비안).',
    titles: { 'v-c1': '이중적분', 'v-c2': '삼중적분: 원기둥 · 구면 좌표계', 'v-c3': '변수변환' },   // 원본에 없는 노트 (ch15.html)
  },
  {
    id: 'q', name: '팽창률', sub: '변수변환 공식의 증명', star: true, notes: ['v-b1', 'v-b2', 'v-b3', 'v-b4', 'v-b5', 'v-b6', 'v-b7'],
    lead: '변수변환 공식에 왜 그 배율이 붙는지를 넓이의 비의 극한(팽창률)으로 증명한다.',
  },
];

// 노트 이름. no = 글 · 제목에 쓰는 이름, chip = 위쪽 줄의 짧은 번호, list = 목록 · 도식에 쓰는 이름(팽창률은 묶음 제목이 있어 번호만), mark = 그 절의 첫 노트면 [절, 이름]
export function noteNames() {
  const out = {};
  for (const c of CHAPTERS) {
    if (c.groups) for (const [sec, name, ids] of c.groups) ids.forEach((id, k) => { const no = ids.length > 1 ? `${sec}-${k + 1}` : sec; out[id] = { no, chip: String(k + 1), list: no, mark: k === 0 ? [sec, name] : null }; });
    else c.notes.forEach((id, k) => { const q = c.id === 'q'; out[id] = { no: q ? `${c.name} ${k + 1}` : `${c.id}-${k + 1}`, chip: String(k + 1), list: q ? String(k + 1) : `${c.id}-${k + 1}`, mark: null }; });
  }
  return out;
}

/* ---------- 첫 화면 '개념의 흐름' 도식 ---------- */
// 14단원 · 팽창률은 원본 도식의 배치를 쓰고(팽창률은 오른쪽으로 DX 만큼), 그 사이에 15단원 한 줄을 세운다. viewBox 1356 × 580
// 14단원 상자는 이름이 길어져('14.6-1') 원본보다 넓다.
const DX = 248, DY = 38, CX = 578, CW = 234;
const NODES = {   // [x, y, w, h?]
  'v-a1': [130, 20, 240], 'v-a2': [130, 88, 240], 'v-a3': [110, 156, 280], 'v-a4': [20, 236, 224], 'v-a5': [256, 236, 302],
  'v-a6': [20, 316, 224], 'v-a7': [256, 316, 302], 'v-a8': [256, 396, 302], 'v-a9': [130, 476, 240],
  'v-c1': [CX, 20, CW], 'v-c2': [CX, 88, CW], 'v-c3': [CX, 156, CW],
  'v-b1': [640, 20, 340], 'v-b2': [640, 88, 340], 'v-b3': [620, 170, 380, 52], 'v-b4': [600, 268, 195], 'v-b5': [825, 268, 195], 'v-b6': [690, 356, 240], 'v-b7': [690, 476, 240],
};
const ARROWS = {
  14: ['M250 60V86', 'M250 128V154', 'M190 196C150 205 130 215 130 234', 'M310 196C350 205 396 215 396 234', 'M130 276V314', 'M280 276C280 296 254 300 238 316', 'M396 276V314', 'M396 356V394', 'M130 356C130 430 190 440 210 474', 'M396 436C396 455 334 460 300 474'],
  15: [`M${CX + CW / 2} 60V86`, `M${CX + CW / 2} 128V154`],
  q: ['M810 60V86', 'M810 128V168', 'M700 222C690 240 695 250 697 266', 'M920 222C930 240 925 250 923 266', 'M810 222V354', 'M980 108C1085 150 1085 300 1040 322C1000 340 930 328 906 354', 'M697 308C697 330 720 340 740 354', 'M810 396V474', 'M960 308C1010 380 1000 470 932 496'],
};
const HEAD_X = { 14: 20, 15: CX, q: 600 + DX };

function flowSvg(info) {
  const node = (id) => {
    const [x, y, w, h = 40] = NODES[id], { list, short, star } = info[id];
    return `<a href="#${id}" class="nd" data-view="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/><text x="${x + 14}" y="${y + h / 2 + 5}"><tspan class="nn">${list}</tspan><tspan dx="9">${short}</tspan>${star ? '<tspan dx="8" class="stv">★</tspan>' : ''}</text></a>`;
  };
  const group = (c, dx) => `<g transform="translate(${dx},${DY})">
<g class="ar">${ARROWS[c.id].map((d) => `<path d="${d}" marker-end="url(#fm)"/>`).join('')}</g>${c.id === 'q' ? '\n<text class="xl" x="690" y="250" text-anchor="end">가장 쉬운 경우</text><text class="xl" x="934" y="250">일반적인 g</text>' : ''}
${c.notes.map(node).join('\n')}
</g>`;
  const x1 = CX + CW, x2 = 640 + DX - 3;   // 15단원 변수변환 → 팽창률 '문제 제기'
  return `<svg class="flowmap f3" viewBox="0 0 1356 580" role="img" aria-label="개념의 흐름 도식: 14단원, 15단원, 팽창률">
<defs><marker id="fm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" class="fmh"/></marker>
<marker id="fmw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" class="fmw"/></marker></defs>
${CHAPTERS.map((c) => `<a href="#${c.notes[0]}" class="pg" data-view="${c.notes[0]}"><text class="pl" x="${HEAD_X[c.id]}" y="24">${c.name} · ${c.sub}${c.star ? ' ★' : ''}</text></a>`).join('')}
<g class="xw"><path d="M${x1} ${176 + DY}C${x1 + 40} ${176 + DY} ${x2 - 44} ${108 + DY} ${x2} ${108 + DY}" marker-end="url(#fmw)"/><text class="xl" x="${CX + CW / 2}" y="${220 + DY}" text-anchor="middle">이 배율이 왜 붙는가 → 팽창률</text></g>
${CHAPTERS.map((c) => group(c, c.id === 'q' ? DX : 0)).join('\n')}
</svg>`;
}

/* ---------- 증명 암기의 '증명의 흐름' 도식 ---------- */
// 첫 화면 '개념의 흐름'과 같은 모양(.flowmap.f3). 상자 = 증명 카드(memo.html 의 id) [x, y, w, 이름], 화살표 = 앞의 결과가 뒤의 증명에 쓰인다.
// 14단원이 카드 8개라 넓게, 15단원 · 팽창률은 한 줄씩. memo.html 에 카드를 더하면 여기에 상자도 더한다 (없으면 변환이 멈춤)
const MEMO_FLOW = [
  { ch: '14', x: 20, nodes: { lin: [270, 20, 260, '선형사상이 보장하는 것'], chain: [270, 88, 260, 'Chain rule 증명'], imp: [20, 176, 200, '음함수 미분'], dir: [255, 176, 290, '방향도함수의 정리'], tan: [570, 176, 230, '∇F ⊥ level surface'], grad: [115, 256, 280, 'gradient 방향 = 최대 변화율'], lag: [570, 256, 230, '라그랑주 필요조건'], sdt: [320, 336, 270, 'Second Derivatives test'] },
    arrows: ['M400 60V86', 'M330 128C250 140 120 146 120 174', 'M400 128V174', 'M470 128C550 140 685 146 685 174', 'M320 216C320 236 255 234 255 254', 'M455 216V334', 'M685 216V254'],
    labels: [[410, 158, 'by chain rule'], [447, 321, 'by 방향도함수의 정리', 'end']] },
  { ch: '15', x: 835, nodes: { jac: [835, 20, 220, '미소면적 → Jacobian'], polar: [835, 88, 220, '극좌표 dA = r dr dθ'] }, arrows: ['M945 60V86'], labels: [] },
  { ch: 'q', x: 1120, nodes: { qthm: [1120, 20, 216, '팽창률 정리'], cov: [1120, 88, 216, '변수변환 공식'] }, arrows: ['M1228 60V86'], labels: [] },
];
const MEMO_CROSS = { d: 'M1055 40H1117', label: [945, 156, '이 배율이 왜 붙는가 → 팽창률'] };   // 15-3 Jacobian ⇢ 팽창률 정리

function memoFlow(cards) {
  const by = Object.fromEntries(cards.map((c) => [c.id, c])), used = new Set();
  const node = (id, [x, y, w, name]) => {
    const c = by[id];
    if (!c) throw new Error('증명 암기 도식: memo.html 에 없는 카드 → ' + id);
    used.add(id);
    return `<a href="#m-${id}" class="nd" data-mgo="${id}"><rect x="${x}" y="${y}" width="${w}" height="40" rx="4"/><text x="${x + 14}" y="${y + 25}"><tspan class="nn">${c.list}</tspan><tspan dx="9">${name}</tspan>${c.star ? '<tspan dx="8" class="stv">★</tspan>' : ''}<tspan dx="7" class="ck">✓</tspan></text></a>`;
  };
  const groups = MEMO_FLOW.map((g) => `<g class="ar">${g.arrows.map((d) => `<path d="${d}" marker-end="url(#mfm)"/>`).join('')}</g>${g.labels.map(([x, y, t, anchor]) => `<text class="xl" x="${x}" y="${y}"${anchor ? ` text-anchor="${anchor}"` : ''}>${t}</text>`).join('')}
${Object.entries(g.nodes).map(([id, n]) => node(id, n)).join('\n')}`).join('\n');
  const left = cards.filter((c) => !used.has(c.id)).map((c) => c.id);
  if (left.length) throw new Error('증명 암기 도식: 상자가 없는 카드 → MEMO_FLOW 에 넣을 것: ' + left.join(', '));
  const heads = MEMO_FLOW.map((g) => { const c = CHAPTERS.find((k) => k.id === g.ch); return `<text class="pl" x="${g.x}" y="24">${c.name} · ${c.sub}${c.star ? ' ★' : ''}</text>`; }).join('');
  const [lx, ly, lt] = MEMO_CROSS.label;
  return `<svg class="flowmap f3 mflow" viewBox="0 0 1356 440" role="img" aria-label="증명의 흐름 도식: 14단원, 15단원, 팽창률">
<defs><marker id="mfm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" class="fmh"/></marker>
<marker id="mfmw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" class="fmw"/></marker></defs>
${heads}
<g transform="translate(0,${DY})">
<g class="xw"><path d="${MEMO_CROSS.d}" marker-end="url(#mfmw)"/><text class="xl" x="${lx}" y="${ly}" text-anchor="middle">${lt}</text></g>
${groups}
</g>
</svg>`;
}
// 폰용 목록 (첫 화면의 .mlist 와 같은 모양)
const memoList = (cards) => `<div class="mlist">${MEMO_FLOW.map((g) => { const c = CHAPTERS.find((k) => k.id === g.ch); return `<h4>${c.name} · ${c.sub}</h4>` + cards.filter((k) => k.ch === g.ch).map((k) =>
  `<button type="button" data-mgo="${k.id}"><i>${k.list}</i><span>${k.title}${k.star ? '<span class="star">★</span>' : ''}</span></button>`).join(''); }).join('')}</div>`;

/* ---------- 조각 ---------- */
const mlist = (info) => `<div class="mlist">${CHAPTERS.map((c) => `<h4>${c.name} · ${c.sub}</h4>` + c.notes.map((id) =>
  `<button type="button" data-view="${id}"><i>${info[id].list}</i><span>${info[id].short}${info[id].star ? '<span class="star">★</span>' : ''}</span></button>`).join('')).join('')}</div>`;

// 위쪽 줄: 단원 셋 + 지금 쪽의 노트 번호 (14단원은 절 번호를 사이에 끼움: 14.5 1 2 3 4 14.6 1 2 …)
const stepsNav = (info) => `<nav class="steps" aria-label="단원">${CHAPTERS.map((c) =>
  `<button type="button" class="chb${c.star ? ' star' : ''}" data-view="${c.notes[0]}" data-chb="${c.id}" title="${c.name} · ${c.sub}">${c.name}</button>`).join('<i>→</i>')}<i class="sep">·</i><button type="button" class="chb memo" data-view="v-memo" title="증명 암기 · 줄을 가리고 외우기">증명 암기</button><i class="sep s2">|</i>${CHAPTERS.map((c) =>
  `<span class="subs" data-ch="${c.id}">${c.notes.map((id) => (info[id].mark ? `<em>${info[id].mark[0]}</em>` : '') + `<button type="button" data-view="${id}" title="${info[id].no} · ${info[id].title}">${info[id].chip}</button>`).join('')}</span>`).join('')}</nav>`;

const chHead = (c, info) => `<div class="chh"><div class="cht">${c.name} · ${c.sub}</div><p class="lead">${c.lead}</p>
<div class="chtoc">${c.notes.map((id) => `<button type="button" data-view="${id}"><i>${info[id].list}</i>${info[id].short}${info[id].star ? ' <span class="star">★</span>' : ''}</button>`).join('')}</div></div>`;

const chNav = (i) => {
  const p = CHAPTERS[i - 1], n = CHAPTERS[i + 1];
  return `<div class="chnav">${p ? `<button type="button" data-view="${p.notes[0]}">← ${p.name} · ${p.sub}</button>` : '<button type="button" data-view="home">← 개념의 흐름</button>'}${n ? `<button type="button" data-view="${n.notes[0]}">${n.name} · ${n.sub} →</button>` : '<span></span>'}</div>`;
};

// 원본 스크립트 뒤에 붙는 것: 쪽 안에서 노트 자리로 가기(calcGo, 고친 show() 가 부름) · 지금 보는 노트 표시(.cur — learn-track.js 가 읽음)
export const PAGES_JS = `<script>
(function () {
  var root = document.documentElement, bar = document.getElementById('bar'), steps = bar && bar.querySelector('.steps');
  var views = [].slice.call(document.querySelectorAll('section.view[data-ch]'));
  var fe = null, P = null;   // 공부 탭 안에서 틀 없이(html.fit) 보일 때: 스크롤은 사이트가 한다
  try { if (window.CALC_EMBED && window.frameElement && !window.frameElement.classList.contains('fill')) { fe = window.frameElement; P = window.parent; } } catch (e) {}
  // 사이트의 위에 붙는 탭 줄(폰)이 가릴 높이. 아직 붙기 전이어도 노트 자리까지 내려가면 붙으므로 그 높이를 미리 뺀다
  function sticky() {
    try { var nb = P.document.querySelector('.nav-bar'), cs = nb && P.getComputedStyle(nb); if (cs && cs.position === 'sticky') return (parseFloat(cs.top) || 0) + nb.offsetHeight; } catch (e) {}
    return 0;
  }
  function barH() { return bar && !bar.hidden ? bar.offsetHeight : 0; }
  function mark(v) {
    views.forEach(function (s) { s.classList.toggle('cur', s === v); });
    if (!steps) return;
    [].forEach.call(steps.querySelectorAll('.subs button'), function (b) {
      var on = !!v && b.getAttribute('data-view') === v.id; b.classList.toggle('on', on);
      // 폰: 번호 줄이 옆으로 밀리므로 지금 번호가 보이게 (scrollIntoView 는 사이트까지 움직여서 쓰지 않음)
      if (on && steps.scrollWidth > steps.clientWidth) { var l = b.offsetLeft - steps.offsetLeft; if (l < steps.scrollLeft + 40 || l + b.offsetWidth > steps.scrollLeft + steps.clientWidth - 40) steps.scrollLeft = Math.max(0, l - steps.clientWidth / 2); }
    });
  }
  // 지금 보이는 부분의 맨 위(위쪽 줄 아래)에 걸친 노트
  function spy() {
    var ch = root.getAttribute('data-ch'); if (!ch) return;
    var vt = fe ? (parseFloat(getComputedStyle(root).getPropertyValue('--vt')) || 0) : 0, line = vt + barH() + 90, cur = null;
    views.forEach(function (s) { if (s.hidden) return; if (!cur || s.getBoundingClientRect().top <= line) cur = s; });
    if (cur && !cur.classList.contains('cur')) mark(cur);
  }
  var tk = 0;
  function onScroll() { if (tk) return; tk = requestAnimationFrame(function () { tk = 0; spy(); }); }
  window.calcGo = function (v) {
    if (!v.getAttribute('data-ch')) {
      mark(null); window.scrollTo(0, 0);
      // 증명 암기: 카드의 '노트에서 보기'로 나갔다 돌아오면 그 카드로
      if (v === memo && lastCard) { var c = lastCard; lastCard = null; if (fe) fe.style.height = Math.max(document.body.offsetHeight, Math.round(P.innerHeight * 0.8)) + 'px'; setTimeout(function () { goEl(c); }, 80); }
      return;
    }
    mark(v);
    if (v.hasAttribute('data-first')) { window.scrollTo(0, 0); return; }
    // 노트의 첫 줄(14.x 표시가 있으면 그것, 아니면 제목)이 위쪽 줄 바로 아래에 오게
    var t = v.querySelector('.smark') || v.querySelector('h2') || v;
    if (t.parentNode !== v) t = v.querySelector('h2') || v;
    // 사이트 안: 쪽이 바뀌면 틀 높이가 아직 예전 쪽 것이라(FIT_JS 의 size 는 조금 뒤에 옴) 사이트가 거기까지 못 내려간다 → 먼저 맞춤
    if (fe) fe.style.height = Math.max(document.body.offsetHeight, Math.round(P.innerHeight * 0.8)) + 'px';
    var y = t.getBoundingClientRect().top, gap = barH() + 16;
    if (fe) P.scrollBy(0, fe.getBoundingClientRect().top + y - sticky() - gap);
    else window.scrollBy(0, y - gap);
  };
  if (P) { P.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('pagehide', function () { P.removeEventListener('scroll', onScroll); }); }
  window.addEventListener('scroll', onScroll, { passive: true });
  // 주소에 노트(#v-a5)가 있으면 그 쪽이 이미 열려 있다: 글꼴이 놓인 뒤 그 자리로
  function first() {
    var v = document.getElementById(location.hash.slice(1));
    if (v && v.classList.contains('mcard') && memo && !memo.hidden) { goEl(v); return; }   // 증명 암기 카드(#m-chain)
    if (v && v.getAttribute('data-ch') && !v.hidden) window.calcGo(v); else spy();
  }
  if (document.readyState === 'complete') first(); else window.addEventListener('load', first);

  /* ---------- 증명 암기 (#v-memo, scripts/calc1/memo.html) ---------- */
  // 줄(.st)을 가려 두고 눌러서 본다. 외웠다 표시는 기기에 (calc-memo-v1). 전경아T(scripts/calc2/app.js)와 같은 쓰임새
  var memo = document.getElementById('v-memo'), mcards = document.getElementById('mcards'), lastCard = null;
  function goEl(t) {   // 그 자리가 위쪽 줄 바로 아래에 오게 (사이트 안에서는 사이트가 스크롤)
    var y = t.getBoundingClientRect().top, gap = barH() + 14;
    if (fe) P.scrollBy({ top: fe.getBoundingClientRect().top + y - sticky() - gap, behavior: 'smooth' });
    else window.scrollBy({ top: y - gap, behavior: 'smooth' });
  }
  if (memo && mcards) (function () {
    var MKEY = 'calc-memo-v1', done = {};
    try { done = JSON.parse(localStorage.getItem(MKEY) || '{}') || {}; } catch (e) {}
    var cards = [].slice.call(mcards.querySelectorAll('.mcard')), count = document.getElementById('m-count');
    function lines(c) { return [].slice.call(c.querySelectorAll('.st')); }
    function hideSt(st, on) {
      st.classList.toggle('hid', on);
      if (on) { st.setAttribute('tabindex', '0'); st.setAttribute('role', 'button'); st.setAttribute('aria-label', '가려진 줄. 눌러서 보기'); }
      else { st.removeAttribute('tabindex'); st.removeAttribute('role'); st.removeAttribute('aria-label'); }
    }
    function paint() {
      var n = 0;
      cards.forEach(function (c) {
        var id = c.getAttribute('data-pf'), d = !!done[id]; if (d) n++;
        c.classList.toggle('done', d); c.querySelector('[data-done]').checked = d;
        [].forEach.call(memo.querySelectorAll('[data-mgo="' + id + '"]'), function (a) { a.classList.toggle('done', d); });   // 도식의 상자 · 폰 목록
      });
      if (count) count.textContent = '외운 증명 ' + n + ' / ' + cards.length;
    }
    cards.forEach(function (c) { lines(c).forEach(function (st) { hideSt(st, true); }); });
    paint();
    memo.addEventListener('change', function (ev) {
      var t = ev.target, id;
      if ((id = t.getAttribute('data-done'))) { if (t.checked) done[id] = 1; else delete done[id]; try { localStorage.setItem(MKEY, JSON.stringify(done)); } catch (e) {} paint(); }
      else if (t.id === 'm-hint') mcards.classList.toggle('nohint', !t.checked);
      else if (t.id === 'm-todo') mcards.classList.toggle('todo', t.checked);
    });
    memo.addEventListener('click', function (ev) {
      var x = ev.target, e; if (!x.closest) return;
      if ((e = x.closest('.mcard .st.hid'))) { hideSt(e, false); return; }
      if ((e = x.closest('[data-m]'))) {
        var L = lines(e.closest('.mcard')), k = e.getAttribute('data-m');
        if (k === 'next') { var h = L.filter(function (s) { return s.classList.contains('hid'); })[0]; if (h) hideSt(h, false); }
        else L.forEach(function (s) { hideSt(s, k === 'hide'); });
        return;
      }
      if ((e = x.closest('[data-mall]'))) { var on = e.getAttribute('data-mall') === 'hide'; cards.forEach(function (c) { lines(c).forEach(function (s) { hideSt(s, on); }); }); return; }
      // 도식의 상자는 링크(#m-…)다: 주소가 바뀌면 원본 show() 가 돌므로 막고 직접 그 카드로 간다
      if ((e = x.closest('[data-mgo]'))) { ev.preventDefault(); var t = document.getElementById('m-' + e.getAttribute('data-mgo')); if (t) goEl(t); return; }
      if ((e = x.closest('.mwhere'))) lastCard = e.closest('.mcard');   // 이동은 원본 스크립트가 한다 (data-view · data-jump)
    });
    memo.addEventListener('keydown', function (ev) {
      var st = ev.target.closest && ev.target.closest('.mcard .st.hid');
      if (st && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); hideSt(st, false); }
    });
  })();
})();
</script>`;

export const PAGES_CSS = `<style>
/* ===== 3쪽 구조 (scripts/calc1/pages.mjs): 14단원 · 15단원 · 팽창률. 한 쪽의 노트를 위에서 아래로 이어 붙임 ===== */
.steps .chb{font-family:var(--font);font-size:13.5px;font-weight:600;padding:5px 7px}
.steps .subs{display:none}
html[data-ch="14"] .subs[data-ch="14"],html[data-ch="15"] .subs[data-ch="15"],html[data-ch="q"] .subs[data-ch="q"]{display:contents}
.steps .subs button{font-size:12.5px;padding:5px 6px}
.steps .subs em{font-family:var(--mono);font-style:normal;font-size:11.5px;color:var(--cond);margin:0 2px 0 10px;white-space:nowrap}
.steps .subs em:first-child{margin-left:0}
.view[data-ch]>h2{font-size:19px;margin:50px 0 18px;padding-bottom:9px;border-bottom:1.6px solid var(--ink)}
.view[data-ch]>h2::before,.view[data-ch]>h2::after{content:none}
.view[data-ch] .snav{display:none}
.chh{margin:26px 0 4px}
.chh .cht{font-size:23px;font-weight:700;line-height:1.35;margin:0 0 4px}
.chh .cht::before{content:"〈 "} .chh .cht::after{content:" 〉"}
.chh .lead{margin:0 0 14px}
.chtoc{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.chtoc button{display:inline-flex;align-items:baseline;gap:7px;background:var(--surface);border:1px solid var(--line);border-radius:11px;padding:5px 12px;font-size:13.5px;font-weight:500;color:var(--ink);cursor:pointer}
.chtoc button:hover{border-color:var(--accent)}
.chtoc button i{font-family:var(--mono);font-style:normal;font-size:11.5px;color:var(--muted)}
.chtoc .star,.chh .star{color:var(--cond)}
/* 필기의 빨간 꺾쇠 14.5 ~ 14.8 */
.smark{display:flex;align-items:center;gap:12px;margin:52px 0 -34px;color:var(--cond)}
.smark b{font-family:var(--mono);font-size:20px;font-weight:500}
.smark span{font-size:13px;white-space:nowrap}
.smark::after{content:"";flex:1;border-top:2.5px solid color-mix(in srgb,var(--cond) 50%,transparent);border-radius:2px}
.chh+.smark{margin-top:30px}
.chnav{display:flex;justify-content:space-between;gap:12px;margin-top:44px}
.chnav button{background:var(--surface);border:1px solid var(--line);border-radius:11px;padding:8px 16px;font-size:14px;font-weight:600;color:var(--muted);cursor:pointer}
.chnav button:hover{border-color:var(--accent);color:var(--ink)}
/* 첫 화면 도식: 3묶음 */
.flowmap.f3{min-width:1060px}
.flowmap a.pg{cursor:pointer}
.flowmap.f3 .pl{font-family:var(--font);font-size:14px;font-weight:700;letter-spacing:0;fill:var(--ink)}
.flowmap a.pg:hover .pl{fill:var(--accent)}
.flowmap .xw path{fill:none;stroke:var(--proof);stroke-width:1.5;stroke-dasharray:5 4}
.flowmap .xw .xl{fill:var(--proof)}
/* 팽창률 3 흐름 그림의 '팽창률 4 ▸': 이름이 길어져 화살표 글 아래 가운데로 */
#v-b3 .dbtn.sm[data-view="v-b4"]{margin-left:-10px}
/* 15단원 (ch15.html) */
.katex .rhl{background:color-mix(in srgb,var(--cond) 26%,transparent);box-shadow:0 0 0 3px color-mix(in srgb,var(--cond) 26%,transparent);border-radius:8px}
.tyfig{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.tyfig figcaption{font-size:14.5px;color:var(--ink);font-weight:500;margin:0 0 2px 6px}
.cfig{grid-template-columns:max-content minmax(0,1fr)}
.cfig>figure{margin:0;justify-self:end;width:100%;max-width:270px}
.cfig>figure svg{width:100%}
/* 긴 식: 상자가 좁으면(아이패드) 글자를 조금 줄여 한 줄에 */
.nb.cqb{container-type:inline-size}
.cqb .eqn.fitw .katex{font-size:min(1.1em,3.75cqw)}
.covfig svg{width:100%;max-width:860px!important;margin:4px auto 6px}
.chipl{display:inline-block;font-weight:600;border:1.8px solid var(--ink);border-radius:3px;padding:0 12px;margin-right:6px;background:var(--surface)}
.use2{display:grid;grid-template-columns:1fr 1fr;gap:6px 26px;margin-top:8px}
.use2 .uq+.uq{border-left:1.5px dotted var(--muted);padding-left:24px}
.use2 .uql{font-size:14.5px;line-height:1.85;margin:6px 0 0}
.use2 .sbody{font-size:14px}
.use2 .psteps>li{margin:10px 0}
.wrap2{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-around;gap:4px 44px}
.wrap2>.eqn{flex:0 1 auto;min-width:0}
ul.condl{margin:6px 0 4px;padding-left:20px;font-size:15px;line-height:1.75}
.exp.xf.lone{margin-top:0}
/* 증명 암기 (#v-memo, scripts/calc1/memo.html) */
.steps .chb.memo{color:var(--proof)}
.steps .chb.memo.on{color:var(--proof);border-bottom-color:var(--proof)}
html[data-ch=""] .steps .s2{display:none}
.hmemo{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 14px;width:100%;max-width:820px;text-align:left;background:var(--surface);border:1px solid var(--line);border-left:4px solid var(--proof);border-radius:12px;padding:12px 16px;margin:22px 0 0;font:inherit;color:var(--ink);cursor:pointer}
.hmemo:hover{border-color:var(--proof)}
.hmemo b{font-size:15.5px}
.hmemo span{font-size:13.5px;color:var(--muted)}
#v-memo .plead{font-size:15px;color:var(--muted);margin:0 0 6px}
.mbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:0 0 14px;font-size:13.5px}
.mbar b{font-family:var(--mono);font-weight:500;color:var(--proof)}
.mbar label{display:inline-flex;align-items:center;gap:5px;color:var(--muted);cursor:pointer}
.mbar button,.mctl button{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:5px 12px;font:inherit;font-size:12.5px;font-weight:600;color:var(--muted);cursor:pointer}
.mbar button:hover,.mctl button:hover{border-color:var(--proof);color:var(--ink)}
.mcard .star{color:var(--cond);margin-left:3px}
/* 화면 틀은 첫 화면(#home)과 같게: 큰 제목 · 소개 글 · '증명의 흐름' 도식(.board > .flowmap) */
#v-memo>h2{font-size:32px;font-weight:900;letter-spacing:-.01em;line-height:1.3;margin:30px 0 6px}
#v-memo>h2::before,#v-memo>h2::after{content:none}
#v-memo .homenote{margin:8px 0 26px}
.flowmap .ck{display:none;fill:#2f9e63;font-weight:700}
.flowmap a.nd.done .ck{display:inline}
.flowmap a.nd.done rect{stroke:#2f9e63}
#v-memo .mlist button.done i::after{content:" ✓";color:#2f9e63}
.mcard{background:var(--surface);border:1px solid var(--line);border-left:4px solid var(--proof);border-radius:12px;padding:14px 20px 12px;margin:14px 0;max-width:1040px}
.mcard.done{border-left-color:#2f9e63}
#mcards.todo .mcard.done{display:none}
.mcard>header{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px;margin-bottom:8px}
.mcard h3{margin:0;font-size:16.5px;font-weight:700;line-height:1.5}
.mno{font-family:var(--mono);font-size:12.5px;color:var(--proof);white-space:nowrap}
.mwhere{background:none;border:0;border-bottom:1px dotted var(--muted);padding:0;font:inherit;font-size:12.5px;color:var(--muted);cursor:pointer}
.mwhere:hover{color:var(--def);border-bottom-color:var(--def)}
.mdone{margin-left:auto;display:inline-flex;align-items:center;gap:5px;font-size:13px;color:var(--muted);cursor:pointer}
.mcard .claim{margin:0 0 8px;padding:8px 12px;border-radius:8px;background:color-mix(in srgb,var(--proof) 7%,transparent);font-size:14.5px;line-height:2;overflow-x:auto;overflow-y:hidden}
.mcard .claim .cnd{display:block;font-size:13px;color:var(--muted)}
.mcard .st{display:flex;align-items:baseline;flex-wrap:wrap;gap:0 16px;padding:4px 0;font-size:14.5px;line-height:2;max-width:100%}
.mcard .st.c{padding-left:2.2em}
.mcard .stb{min-width:0;max-width:100%;overflow-x:auto;overflow-y:hidden}
.mcard .mk{font-size:12px;color:var(--muted);white-space:nowrap}
.mcard .st.hid{cursor:pointer}
.mcard .st.hid>.stb{display:none}
.mcard .st.hid::before{content:"···";flex:0 1 420px;min-width:110px;border-bottom:1px dashed var(--line);color:var(--muted);font-size:12px;line-height:2.2;letter-spacing:.2em}
.mcard .st.hid:hover::before{border-bottom-color:var(--proof);color:var(--proof)}
.mcard .st.hid:focus-visible{outline:2px solid var(--proof);outline-offset:2px;border-radius:4px}
#mcards.nohint .st.hid>.mk{display:none}
.mctl{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px solid var(--line)}
.mctl button[data-m="next"]{background:var(--proof);border-color:transparent;color:var(--surface)}
@media (max-width:640px){
  .mcard{padding:12px 13px 10px}
  .mcard .mk{white-space:normal}
  .mcard .st.c{padding-left:1.2em}
  #v-memo>h2{font-size:24px}
  .mlist button i{flex-basis:46px}
  .chh .cht{font-size:19px}
  .view[data-ch]>h2{font-size:17px;margin-top:40px}
  .smark{margin:40px 0 -26px}
}
</style>`;

/* ---------- 묶기 ---------- */
// body: 원본 몸(서랍을 붙인 뒤). katex: KaTeX 0.19.1 (15단원 수식을 그림). 돌려주는 것: 바뀐 몸
export function threePages(body, katex) {
  const once = (a, b, what) => { if (body.split(a).length !== 2) throw new Error('문세현T 3쪽 묶기: 한 번이 아님 — ' + (what || a)); body = body.replace(a, () => b); };

  // 0) 노트 아래의 '문제' 칸을 뺌
  const dp = dropProbs(body);
  body = dp.body;

  // 1) 원본 위쪽 줄에서 노트 이름을 읽음: data-view → 번호 · 이름
  const info = {};
  const navM = body.match(/<nav class="steps"[^>]*>([\s\S]*?)<\/nav>/);
  if (!navM) throw new Error('문세현T 3쪽 묶기: 위쪽 줄(nav.steps)을 못 찾음');
  for (const m of navM[1].matchAll(/<button type="button"( class="star")? data-view="(v-[a-z0-9]+)" title="([^"]*)">([^<]+)<\/button>/g)) {
    const title = m[3].replace(/^★\s*/, '');
    info[m[2]] = { old: m[4], title, short: title, star: !!m[1] };
  }
  for (const c of CHAPTERS) for (const [id, title] of Object.entries(c.titles || {})) info[id] = { title, short: title.replace(/: 원기둥 · 구면 좌표계$/, ' · 원기둥 · 구면'), star: false };
  const all = CHAPTERS.flatMap((c) => c.notes), names = noteNames();
  for (const id of all) { if (!info[id]) throw new Error('문세현T 3쪽 묶기: 이름을 모르는 노트 ' + id); if (!names[id]) throw new Error('문세현T 3쪽 묶기: 묶음(groups)에 없는 노트 ' + id); Object.assign(info[id], names[id]); }
  const extra = Object.keys(info).filter((id) => !all.includes(id));
  if (extra.length) throw new Error('문세현T 3쪽 묶기: 원본에 새 노트가 있음 → CHAPTERS 에 넣을 것: ' + extra.join(', '));

  // 2) 15단원을 14단원 뒤(B1 앞)에
  const ch15 = renderMath(readFileSync(join(HERE, 'ch15.html'), 'utf8'), katex);
  once('<!-- ═════════ B1 ═════════ -->', ch15 + '\n<!-- ═════════ B1 ═════════ -->', 'B1 앞 자리');

  // 3) 노트마다 쪽(data-ch) · 쪽 머리 · 14.x 표시 · 쪽 끝의 앞뒤 버튼
  CHAPTERS.forEach((c, ci) => c.notes.forEach((id, k) => {
    const open = new RegExp(`<section class="view" id="${id}" data-no="[^"]*" hidden>`);
    const m = body.match(open);
    if (!m || body.split(m[0]).length !== 2) throw new Error('문세현T 3쪽 묶기: 노트를 못 찾음 ' + id);
    const head = (k === 0 ? chHead(c, info) + '\n' : '') + (info[id].mark ? `<div class="smark"><b>${info[id].mark[0]}</b><span>${info[id].mark[1]}</span></div>\n` : '');
    body = body.replace(m[0], () => m[0].replace(' hidden>', ` data-ch="${c.id}"${k === 0 ? ' data-first' : ''} hidden>`) + '\n' + head);
    if (k === c.notes.length - 1) {
      const at = body.indexOf(`<section class="view" id="${id}"`), end = body.indexOf('</section>', at);
      body = body.slice(0, end) + chNav(ci) + '\n' + body.slice(end);
    }
  }));

  // 4) 위쪽 줄 · 첫 화면
  body = body.replace(navM[0], () => stepsNav(info));
  once('. Part A는 이것으로 변화율을, Part B는 같은 것으로 넓이의 배율을 읽는다.</p>', '. 14단원은 이것으로 변화율을, 팽창률은 같은 것으로 넓이의 배율을 읽는다. 15단원은 그 사이에서 여러 변수의 적분과 변수변환 공식을 정리한다.</p>', '첫 화면 소개 글');
  once('<div class="home-h" style="margin-top:34px">개념의 흐름</div>', '<div class="home-h" style="margin-top:34px">개념의 흐름 · 14단원 · 15단원 · 팽창률</div>', '첫 화면 도식 제목');
  const fm = body.match(/<div class="board"><svg class="flowmap"[\s\S]*?<\/svg><\/div>/);
  if (!fm) throw new Error('문세현T 3쪽 묶기: 첫 화면 도식을 못 찾음');
  body = body.replace(fm[0], () => mlist(info) + '\n  <div class="board">' + flowSvg(info) + '</div>');

  // 5) 원본 스크립트의 show(): 같은 쪽의 노트를 모두 보이고, 그 노트 자리로 감 (calcGo 는 PAGES_JS)
  once("var v=document.getElementById(id)||document.getElementById('home');id=v.id;",
    "var v=document.getElementById(id);if(v&&!v.classList.contains('view'))v=v.closest('section.view');v=v||document.getElementById('home');id=v.id;", 'show() 의 화면 찾기');
  once('views.forEach(function(s){s.hidden=s!==v;});',
    "var ch=v.getAttribute('data-ch');views.forEach(function(s){s.hidden=ch?s.getAttribute('data-ch')!==ch:s!==v;});document.documentElement.setAttribute('data-ch',ch||'');", 'show() 의 화면 고르기');
  once("function(b){b.classList.toggle('on',b.getAttribute('data-view')===id);}",
    "function(b){b.classList.toggle('on',b.hasAttribute('data-chb')?b.getAttribute('data-chb')===ch:b.getAttribute('data-view')===id);}", 'show() 의 위쪽 줄 표시');
  once('stopPlay();window.scrollTo(0,0);', 'stopPlay();if(window.calcGo)window.calcGo(v);else window.scrollTo(0,0);', 'show() 의 스크롤');

  // 6) 글 속의 예전 이름(A2 · B3 …)을 새 이름으로
  const map = {};
  for (const id of all) if (info[id].old) map[info[id].old] = info[id].no;
  const r = relabel(body, map);
  body = r.body;
  // 팽창률 쪽 제목: '팽창률 3 · 팽창률: 정의 …' 처럼 말이 겹치면 뒤의 것을 뺌
  body = body.replace(/<h2>(팽창률 \d) · 팽창률(?:: | )/g, '<h2>$1 · ');
  for (const id of all) if (!body.includes(`<h2>${info[id].no} · `)) throw new Error('문세현T 3쪽 묶기: 제목에 새 이름이 안 들어감 ' + id + ' (' + info[id].no + ')');

  // 7) 증명 암기 화면(쪽에 속하지 않는 화면이라 show() 가 혼자 보임) + 첫 화면의 들어가는 카드. 글 속 이름 바꾸기 뒤에 넣는다
  const mv = memoView(katex, info);
  once('<footer>', mv.html + '\n<footer>', '끝(footer) 앞 자리');
  once('<div class="home-h" style="margin-top:34px">개념의 흐름 · 14단원', `<button type="button" class="hmemo" data-view="v-memo"><b>증명 암기</b><span>Chain rule · 팽창률 정리처럼 필기에 있는 증명 · 유도 ${mv.n}개. 한 줄씩 가리고 떠올려 보기 ▸</span></button>
  <div class="home-h" style="margin-top:34px">개념의 흐름 · 14단원`, '첫 화면 도식 제목(암기 카드 자리)');
  console.log(`문세현T: 노트 ${all.length}개 · 글 속 이름 ${r.n}곳 바꿈 · '문제' 칸 ${dp.blocks}곳(${dp.probs}문제) · '관련 문제' 줄 ${dp.rows}곳 뺌 · 증명 암기 ${mv.n}개`);
  return body;
}

// 증명 암기 화면. memo.html: 카드마다 머리 한 줄 <!--=== id | 제목 | 노트 화면 | 노트 안의 자리(-) | ★ ===--> + 몸(.claim · .st · .mk)
// 줄(.st)의 내용은 .stb 로 감싸 가릴 수 있게 하고, 옆의 까닭(.mk)은 가려도 힌트로 남는다
// 수식은 화면용(html)만 그린다: 숨은 MathML 까지 넣으면 이 화면만 430KB 가 된다
function memoView(katex, info) {
  const parts = readFileSync(join(HERE, 'memo.html'), 'utf8').split(/<!--===\s*(.+?)\s*===-->/);
  const cards = [], seen = new Set();
  for (let i = 1; i < parts.length; i += 2) {
    const f = parts[i].split(/\s+\|\s+/);
    if (f.length < 4 || f.length > 5) throw new Error('증명 암기: 머리 줄의 칸 수가 다름 → ' + parts[i]);
    const [id, title, view, at, star] = f;
    if (!/^[a-z0-9]+$/.test(id) || seen.has(id)) throw new Error('증명 암기: id 가 겹치거나 모양이 다름 → ' + id);
    if (!info[view]) throw new Error('증명 암기: 모르는 노트 화면 → ' + view + ' (' + id + ')');
    seen.add(id);
    let n = 0;
    const body = renderMath(parts[i + 1].trim(), katex, 'html').replace(/<div class="st( c)?">([\s\S]*?)<\/div>/g, (m, c, inner) => {
      n++;
      const k = inner.indexOf('<span class="mk">');
      return `<div class="st${c || ''}"><div class="stb">${k < 0 ? inner : inner.slice(0, k)}</div>${k < 0 ? '' : inner.slice(k)}</div>`;
    });
    if (!n || !body.includes('<p class="claim">')) throw new Error('증명 암기: 증명할 것(.claim)이나 줄(.st)이 없음 → ' + id);
    cards.push({ id, title: renderMath(title, katex, 'html'), no: info[view].no, list: info[view].list, ch: CHAPTERS.find((c) => c.notes.includes(view)).id, to: at === '-' ? `data-view="${view}"` : `data-jump="${at}"`, star: star === '★', body });
  }
  if (!cards.length) throw new Error('증명 암기: 카드가 없음 (memo.html)');
  const star = (c) => (c.star ? '<span class="star">★</span>' : '');
  const html = `<!-- ═════════ 증명 암기 (scripts/calc1/memo.html) ═════════ -->
<section class="view" id="v-memo" hidden>
<h2>증명 암기</h2>
<p class="plead">필기에 있는 증명 · 유도 ${cards.length}개. 줄을 가려 두었다 — 떠올린 뒤 눌러서 확인한다. 옆의 작은 글은 그 줄의 힌트.</p>
<div class="home-h">증명의 흐름 · 14단원 · 15단원 · 팽창률</div>
${memoList(cards)}
<div class="board">${memoFlow(cards)}</div>
<p class="homenote">박스를 누르면 그 증명으로 간다. 화살표는 앞의 결과가 뒤의 증명에 쓰인다는 뜻. 외운 증명은 초록색 ✓ 로 바뀐다.</p>
<div class="mbar"><b id="m-count"></b><button type="button" data-mall="show">전부 펼치기</button><button type="button" data-mall="hide">전부 가리기</button><label><input type="checkbox" id="m-hint" checked> 줄마다 힌트 보이기</label><label><input type="checkbox" id="m-todo"> 안 외운 것만</label></div>
<div id="mcards">
${cards.map((c) => `<article class="mcard" id="m-${c.id}" data-pf="${c.id}">
<header><span class="mno">${c.no}</span><h3>${c.title}${star(c)}</h3><button type="button" class="mwhere" ${c.to}>노트에서 보기 ▸</button><label class="mdone"><input type="checkbox" data-done="${c.id}"> 외웠다</label></header>
${c.body}
<div class="mctl"><button type="button" data-m="next">한 줄 보기</button><button type="button" data-m="all">모두 보기</button><button type="button" data-m="hide">다시 가리기</button></div>
</article>`).join('\n')}
</div>
<div class="chnav"><button type="button" data-view="home">← 개념의 흐름</button><span></span></div>
</section>`;
  return { html, n: cards.length };
}

// 글(태그 · 주석 · script · style · 수식 원문 밖)에 있는 예전 노트 이름을 새 이름으로. 수식 안의 A · B 는 글자마다 따로라 걸리지 않는다
function relabel(body, map) {
  let n = 0;
  const RE = /<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<annotation[\s\S]*?<\/annotation>|<!--[\s\S]*?-->|<(?:[^>"']|"[^"]*"|'[^']*')+>|([^<]+)/g;
  body = body.replace(RE, (m, text) => text === undefined ? m : text.replace(/(?<![A-Za-z0-9_])[AB][1-9](?![0-9A-Za-z_])/g, (x) => { if (!map[x]) return x; n++; return map[x]; }));
  return { body, n };
}

// 다 묶은 페이지 검사: 겹치는 id · 가리킬 곳 없는 링크(data-jump · data-view · href="#…")가 있으면 멈춤
// 노트 아래에 붙어 있던 '문제' 칸(<div class="probs"> … 제목을 누르면 펼쳐지는 문제들)과, 노트 안에서 그 문제로 가던 '관련 문제' 줄을 뺀다.
// 2026-12-06 사용자 요청: 노트에 덧붙인 문제는 싣지 않는다. 필기 안의 예시(팽창률 5 · 7, 15-1 활용)는 노트의 일부라 그대로 둔다.
// 원본에 '문제' 칸이 다시 생겨도 변환할 때 빠진다.
function dropProbs(body) {
  const ids = new Set();
  let blocks = 0, probs = 0;
  for (let at; (at = body.indexOf('<div class="probs"')) >= 0;) {
    const re = /<div\b|<\/div>/g;
    re.lastIndex = at;
    let depth = 0, end = -1;
    for (let m; (m = re.exec(body));) { depth += m[0] === '</div>' ? -1 : 1; if (!depth) { end = re.lastIndex; break; } }
    if (end < 0) throw new Error("문세현T: '문제' 칸의 끝을 못 찾음");
    const blk = body.slice(at, end);
    if (!blk.includes('<div class="probs-h">문제')) throw new Error("문세현T: '문제' 칸의 모양이 달라짐 → dropProbs 확인");
    for (const m of blk.matchAll(/\sid="([^"]+)"/g)) ids.add(m[1]);
    probs += blk.split('<details class="prob').length - 1;
    body = body.slice(0, at).replace(/[ \t]+$/, '') + body.slice(end).replace(/^[ \t]*\n/, '');
    blocks++;
  }
  // '관련 문제' 줄: 빠진 문제로 가는 링크를 빼고, 남는 링크가 없으면 줄도 뺌
  let rows = 0;
  body = body.replace(/[ \t]*<p class="qrow"><span>관련 문제<\/span>([\s\S]*?)<\/p>[ \t]*\n?/g, (row, links) => {
    const keep = links.replace(/<a class="qtag" data-jump="([^"]+)">[\s\S]*?<\/a>/g, (a, id) => (ids.has(id) ? '' : a));
    if (keep === links) return row;
    rows++;
    return keep.trim() ? row.replace(links, keep) : '';
  });
  for (const m of body.matchAll(/data-jump="([^"]+)"/g)) if (ids.has(m[1])) throw new Error("문세현T: 뺀 문제를 가리키는 링크가 남음 → " + m[1]);
  return { body, blocks, probs, rows };
}

export function checkPage(html) {
  const body = html.replace(/<script[\s\S]*?<\/script>/g, '');
  const seen = new Set(), dup = new Set();
  for (const m of body.matchAll(/\sid="([^"]+)"/g)) (seen.has(m[1]) ? dup : seen).add(m[1]);
  const miss = new Set();
  for (const [re, what] of [[/data-jump="([^"]+)"/g, 'data-jump'], [/data-view="([^"]+)"/g, 'data-view'], [/href="#([^"]+)"/g, 'href']])
    for (const m of html.matchAll(re)) if (!seen.has(m[1])) miss.add(`${what} → ${m[1]}`);
  // 서랍(용어 표 · 예제 ↔ 개념)의 자료는 스크립트 안에 "j:자리" · "v:화면" 으로 들어 있음
  for (const m of html.matchAll(/"[jv]:([A-Za-z0-9-]+)"/g)) if (!seen.has(m[1])) miss.add(`서랍 → ${m[1]}`);
  if (dup.size || miss.size) throw new Error('문세현T 페이지 검사:' + (dup.size ? '\n  겹치는 id: ' + [...dup].join(', ') : '') + (miss.size ? '\n  가리킬 곳 없는 링크: ' + [...miss].join(', ') : ''));
}

// $$…$$ (한 줄) · $…$ (글 속) → KaTeX. build-calc2.mjs 의 renderMath 와 같은 방식 (문세현T 는 KaTeX 0.19.1)
function renderMath(html, katex, output = 'htmlAndMathml') {
  const tex = (src, displayMode, at) => {
    try { return katex.renderToString(src, { displayMode, output, trust: true, strict: false, throwOnError: true }); }
    catch (e) { throw new Error(`15단원 수식 오류: ${e.message}\n  ${src}\n  (앞 글: …${html.slice(Math.max(0, at - 80), at).replace(/\s+/g, ' ')})`); }
  };
  const RE = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  const rest = html.replace(RE, '');
  if (rest.includes('$')) { const i = rest.indexOf('$'); throw new Error('15단원: 짝이 안 맞는 $ : …' + rest.slice(Math.max(0, i - 80), i + 60)); }
  return html.replace(RE, (m, d, s, at) => d !== undefined ? tex(d, true, at) : tex(s, false, at));
}
