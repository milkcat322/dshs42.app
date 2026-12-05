// 전경아T 첫 화면의 '개념의 흐름' 도식. 번호 = 쪽(1~4).소단원, 상자의 갈 곳은 노트 안의 그 자리(id).
// 주황 화살표(?)는 '왜 넘어가는지'(pops.html 의 why-N). 좌표는 viewBox 1100 × 452 기준.
const H = 40, W = 214;
const COL = [34, 310, 586, 862];
const PAGES = [
  ['v-p1', '1 · 벡터장 · 선적분'], ['v-p2', '2 · 보존장 판정'], ['v-p3', '3 · 면적분'], ['v-p4', '4 · 그린 → 스토크스 · 발산'],
];
const N = [ // [번호, 이름, 갈 곳(id), 열, y, 높이?, ★?]
  ['1.1', '벡터장 정의', 'vf', 0, 44],
  ['1.2', '그레디언트 벡터장', 'grad', 0, 104],
  ['1.3', '보존 벡터장', 'cons', 0, 164],
  ['1.4', '선적분 정의', 'li-ds', 0, 244],
  ['1.5', 'x, y에 대한 선적분', 'li-xy', 0, 304],
  ['1.6', '일 · 벡터장의 선적분', 'li-work', 0, 364],
  ['2.1', '선적분의 FTC', 'ftc', 1, 44],
  ['2.2', '보존장 판정 도식', 'v-test', 1, 124, 52, true],
  ['2.3', 'Curl & divergence', 'curl', 1, 236],
  ['2.4', '그린 정리 · 증명', 'green', 1, 296],
  ['2.5', '넓이 · 영역의 확장', 'green-area', 1, 364],
  ['3.1', '곡면의 매개화', 'sf-param', 2, 44],
  ['3.2', '미소 면적 dS', 'sf-ds', 2, 124],
  ['3.3', '스칼라 함수 면적분', 'sf-scalar', 2, 184],
  ['3.4', '미소 면적 벡터 dS', 'sf-dsv', 2, 284],
  ['3.5', '벡터 함수 면적분', 'sf-flux', 2, 344],
  ['4.1', '그린 정리의 벡터형', 'green-vec', 3, 44],
  ['4.2', 'curl · div가 나오는 까닭', 'why-cd', 3, 124],
  ['4.3', '스토크스 정리', 'stokes', 3, 224],
  ['4.4', '발산 정리', 'divthm', 3, 284],
  ['4.5', 'S₁과 S₂ 사이 영역', 'shell', 3, 344],
];
const AR = [ // 그냥 흐름
  'M141 144V162', 'M141 284V302', 'M141 344V362',          // 1.2 → 1.3, 1.4 → 1.5 → 1.6
  'M417 84V122', 'M417 336V362',                           // 2.1 → 2.2, 2.4 → 2.5
  'M693 84V122', 'M693 164V182', 'M693 324V342',           // 3.1 → 3.2 → 3.3, 3.4 → 3.5
  'M969 84V122', 'M969 164V222', 'M969 264V282', 'M969 324V342',   // 4.1 → 4.2 → 4.3 → 4.4 → 4.5
];
const WHY = [ // 눌러서 '왜'를 보는 화살표: [why 번호, 길, 물음표 자리]
  [0, 'M141 84V102', 161, 93],                             // 1.1 → 1.2
  [1, 'M34 64H16V264H32', 16, 164],                        // 1.1 → 1.4
  [2, 'M248 384H279V64H308', 279, 224],                    // 1.6 → 2.1
  [3, 'M417 236V178', 437, 207],                           // 2.3 → 2.2 (끼어드는 개념)
  [4, 'M524 316H548V150H526', 548, 233],                   // 2.4 → 2.2 (끼어드는 개념)
  [5, 'M524 64H584', 554, 64],                             // 2쪽 → 3쪽
  [6, 'M800 144H820V304H802', 820, 224],                   // 3.2 → 3.4 (× n)
  [7, 'M800 364H838V244H860', 838, 304],                   // 3.5 → 4.3
  [8, 'M417 404V436H1092V64H1078', 760, 436],              // 2.5(그린) → 4.1
];
const mk = (id, cls) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" class="${cls}"/></marker>`;

export const FLOW = `<svg class="flowmap" id="chain" viewBox="0 0 1100 452" role="img" aria-label="개념의 흐름 도식">
<defs>${mk('fm2', 'fmh')}${mk('fm2w', 'fmw')}</defs>
${PAGES.map(([v, t], i) => `<a href="#${v}" class="pg"><text class="pl" x="${COL[i]}" y="26">${t}</text></a>`).join('')}
<g class="ar">${AR.map((d) => `<path d="${d}" marker-end="url(#fm2)"/>`).join('')}</g>
${WHY.map(([n, d, x, y]) => `<g class="a" data-why="${n}" role="button" tabindex="0" aria-label="왜 이어지는가"><path class="fat" d="${d}"/><path class="v" d="${d}" marker-end="url(#fm2w)"/><circle cx="${x}" cy="${y}" r="9"/><text x="${x}" y="${y + 4}" text-anchor="middle">?</text></g>`).join('\n')}
${N.map(([no, name, to, c, y, h = H, star]) => `<a href="#${to}" class="nd"><rect x="${COL[c]}" y="${y}" width="${W}" height="${h}" rx="4"/><text x="${COL[c] + 13}" y="${y + h / 2 + 5}"><tspan class="nn">${no}</tspan><tspan dx="8">${name}</tspan>${star ? '<tspan dx="8" class="stv">★</tspan>' : ''}</text></a>`).join('\n')}
</svg>`;

// 폰용 단원 목록 (좁은 화면에서만 보임 — CALC_CSS 의 .mlist). 누르면 도식의 상자를 누른 것과 같다.
export const MLIST = `<div class="mlist">${PAGES.map(([v, t], i) => `<h4>${t}</h4>` + N.filter((n) => n[3] === i).map(([no, name, to, , , , star], k) =>
  `<button type="button" data-go="${to}"${k ? ' class="sub"' : ''}><i>${no}</i><span>${name}${star ? '<span class="star">★</span>' : ''}</span></button>`).join('')).join('')}
<h4>모아 보기</h4><button type="button" data-go="v-terms"><i>용어</i><span>영역 · 곡선 · 곡면 · 입체</span></button><button type="button" data-go="v-memo"><i>pf)</i><span>증명 암기</span></button></div>`;
