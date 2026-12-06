// 미적분학Ⅱ 전경아T(공부 탭) 만들기: scripts/calc2/ 의 조각 → calc2.html
//   node scripts/build-calc2.mjs                      → calc2.html
//   node scripts/build-calc2.mjs --out <폴더> --no-track   → <폴더>/calc2.html (미리 보기용. 사용 기록 스크립트를 뺌)
// 문세현T(calc.html)와 달리 원본이 저장소 안에 있다 (2026-12-05, 2차 지필 필기 정리 PDF 의 4쪽 구조로 다시 씀).
//
// 조각 (scripts/calc2/)
//   style.css    노트 모양: 필기 펜 색 · 상자 · 문제 · 서랍 (예전 원본의 것)
//   extra.css    4쪽 구조에서 새로 생긴 모양. 사이트 맞춤(CALC_CSS, build-calc.mjs) 뒤에 붙어 덮어씀
//   katex.css    수식 배치 (KaTeX 0.16.11. 글꼴은 calc-fonts.css 를 문세현T 와 함께 씀)
//   *.html       화면 조각 (아래 BODY 순서). 수식은 $…$ · $$…$$ 안에 TeX 로 쓰면 여기서 KaTeX 로 미리 그림.
//                <!--@inc 파일--> 은 그 파일을 그 자리에 넣음 (쪽 맨 아래에 붙어 있던 문제 probs-*.html 은 2026-12-06 에 뺌 — 다시 붙이지 않음)
//   flow.mjs     첫 화면 '개념의 흐름' 도식(<!--@flow-->)과 폰용 단원 목록(<!--@mlist-->)
//   proofs.html  증명 모음. '<!--=== id | 제목 | 어디 | #자리 ===-->' 로 나눔.
//                노트에서는 <!--@proof id--> 자리에 주황 상자로, '증명 암기' 화면(<!--@memo-->)에는 모두 카드로 들어감
//                (노트에도 있는 증명은 카드에 다시 싣지 않고 app.js 가 노트의 상자에서 옮겨 옴 — 파일 크기)
//   app.js       화면 스크립트 (그림 · 화면 전환 · 도식 재생 · 팝업 · 암기)
// 수식 매크로: \F \T \n \x \r (굵은 글자) · \vi \vj \vk · \curl \div · \pd{f}{x} (편미분) · \dd{x}{t} (미분)
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { HEAD_JS, CALC_CSS, partsNav, FIT_JS, TRACK_TAG, FOOT } from './build-calc.mjs';
import { FLOW, MLIST } from './calc2/flow.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const SRC = join(HERE, 'calc2');
const KATEX_VERSION = '0.16.11';   // calc-fonts.css · katex.css 와 같은 버전이어야 글자 자리가 맞음

// KaTeX 는 저장소에 넣지 않는다: 있으면 쓰고, 없으면 임시 폴더에 한 번 받아 둔다
function loadKatex() {
  const dirs = [ROOT, HERE, join(tmpdir(), 'dshs42-katex')];
  for (const d of dirs) {
    try { const k = createRequire(join(d, 'x.js'))('katex'); if (k.version === KATEX_VERSION) return k; } catch (e) { /* 다음 자리 */ }
  }
  const d = dirs[2];
  console.log(`KaTeX ${KATEX_VERSION} 받는 중 → ${d}`);
  mkdirSync(d, { recursive: true });
  execFileSync('npm', ['i', '--no-save', '--no-package-lock', '--prefix', d, `katex@${KATEX_VERSION}`], { stdio: 'inherit', shell: process.platform === 'win32' });
  return createRequire(join(d, 'x.js'))('katex');
}

const MACROS = {
  '\\F': '\\mathbf{F}', '\\T': '\\mathbf{T}', '\\n': '\\mathbf{n}', '\\x': '\\mathbf{x}', '\\r': '\\mathbf{r}',
  '\\vi': '\\mathbf{i}', '\\vj': '\\mathbf{j}', '\\vk': '\\mathbf{k}', '\\div': '\\operatorname{div}', '\\curl': '\\operatorname{curl}',
  '\\pd': '\\frac{\\partial #1}{\\partial #2}', '\\dd': '\\frac{d #1}{d #2}',
};

// $$…$$ (한 줄 수식) · $…$ (글 속 수식) → KaTeX HTML
export function renderMath(html, katex) {
  let n = 0;
  const tex = (src, displayMode, at) => {
    n++;
    try { return katex.renderToString(src, { displayMode, macros: { ...MACROS }, trust: true, strict: false, throwOnError: true }); }
    catch (e) { throw new Error(`수식 오류: ${e.message}\n  ${src}\n  (앞 글: …${html.slice(Math.max(0, at - 80), at).replace(/\s+/g, ' ')})`); }
  };
  // 한 번에 훑는다: 그린 수식 안에 원문($C_i$ 같은 \text 속 수식)이 남으므로 두 번 훑으면 그것을 또 그리게 됨
  const RE = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  const rest = html.replace(RE, '');
  if (rest.includes('$')) { const i = rest.indexOf('$'); throw new Error('짝이 안 맞는 $ : …' + rest.slice(Math.max(0, i - 80), i + 60)); }
  const out = html.replace(RE, (m, d, s, at) => d !== undefined ? tex(d, true, at) : tex(s, false, at));
  return { html: out, count: n };
}

// 머리 + 몸: build-calc.mjs 가 calc.html 을 묶는 것과 같은 순서
export function page({ katexCss, style, extra, body, scripts, track = true }) {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>미적분학Ⅱ · 전경아T 벡터장 미적분학</title>
<link rel="icon" href="favicon-32.png" sizes="32x32">
${HEAD_JS(2)}
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700;900&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="calc-fonts.css">
<style>${katexCss.trim()}</style>
<style>
${style.trimEnd()}
</style>
${CALC_CSS}${extra ? `\n<style>\n${extra.trimEnd()}\n</style>` : ''}
</head>
<body>
${partsNav(2)}
${body.trimEnd()}
${scripts.join('\n')}
${FIT_JS}${track ? '\n' + TRACK_TAG : ''}
</body>
</html>
`;
}

// proofs.html → [{ id, title, where, href, body }]
export function readProofs(text) {
  const parts = text.split(/<!--===\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]*?)\s*===-->/);
  const list = [];
  for (let i = 1; i < parts.length; i += 5) list.push({ id: parts[i], title: parts[i + 1], where: parts[i + 2], href: parts[i + 3], body: parts[i + 4].trim() });
  const seen = new Set();
  for (const p of list) { if (seen.has(p.id)) throw new Error('증명 id 가 겹침: ' + p.id); seen.add(p.id); }
  return list;
}

const isMain = !!process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
  const outDir = arg('--out') ? resolve(arg('--out')) : ROOT;
  const track = !process.argv.includes('--no-track');
  const read = (f) => readFileSync(join(SRC, f), 'utf8');
  const katex = loadKatex();

  const proofs = readProofs(read('proofs.html'));
  const byId = Object.fromEntries(proofs.map((p) => [p.id, p]));
  // 노트 안의 증명 상자
  const inNote = new Set();
  const noteProof = (id) => {
    const p = byId[id]; if (!p) throw new Error('없는 증명: ' + id);
    if (inNote.has(id)) throw new Error('증명을 노트에 두 번 넣음: ' + id);
    inNote.add(id);
    return `<div class="nb pf pfx" id="pf-${p.id}"><div class="pfh"><span class="pfl">pf)</span><b>${p.title}</b><a class="pfm" href="#m-${p.id}">암기 카드 ▸</a></div>\n${p.body}\n</div>`;
  };
  // 증명 암기 카드. 노트에도 있는 증명은 내용을 두 번 싣지 않고(파일이 커짐) app.js 가 노트의 상자(#pf-id)에서 옮겨 온다
  const memoCard = (p, i) => `<article class="mcard" id="m-${p.id}" data-pf="${p.id}">
<header><span class="mno">${String(i + 1).padStart(2, '0')}</span><h3>${p.title}</h3><a class="mwhere" href="${p.href}">${p.where} ▸</a><label class="mdone"><input type="checkbox" data-done="${p.id}"> 외웠다</label></header>
${inNote.has(p.id) ? `<div class="mclone" data-from="pf-${p.id}"></div>` : p.body}
<div class="mctl"><button type="button" data-m="next">한 줄 보기</button><button type="button" data-m="all">모두 보기</button><button type="button" data-m="hide">다시 가리기</button></div>
</article>`;

  const BODY = ['defs.html', 'bar.html', 'home.html', 'p1.html', 'p2.html', 'p3.html', 'p4.html', 'terms.html', 'memo.html', 'tail.html', 'pops.html'];
  let body = BODY.map(read).join('\n');
  body = body.replace(/<!--@inc ([\w.-]+)-->/g, (m, f) => read(f).trimEnd())
    .replace(/<!--@proof ([\w-]+)-->/g, (m, id) => noteProof(id))
    .replace('<!--@memo-->', () => proofs.map(memoCard).join('\n'))
    .replace('<!--@nproofs-->', String(proofs.length))
    .replace('<!--@mtoc-->', () => proofs.map((p, i) => `<a href="#m-${p.id}" data-toc="${p.id}"><i>${String(i + 1).padStart(2, '0')}</i>${p.title}</a>`).join(''))
    .replace('<!--@flow-->', FLOW).replace('<!--@mlist-->', MLIST)
    .replace('<!--@foot-->', FOOT);
  if (/<!--@/.test(body)) throw new Error('풀리지 않은 <!--@…-->: ' + body.match(/<!--@[^>]*-->/)[0]);
  // 같은 id 가 두 번 나오면 링크가 엉뚱한 곳으로 감
  const ids = {};
  for (const m of body.matchAll(/\sid="([^"]+)"/g)) ids[m[1]] = (ids[m[1]] || 0) + 1;
  const dup = Object.keys(ids).filter((k) => ids[k] > 1);
  if (dup.length) throw new Error('겹치는 id: ' + dup.join(', '));
  // 노트 안의 #링크가 가리키는 자리가 있는지
  const missing = [...new Set([...body.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1]))].filter((id) => !ids[id]);
  if (missing.length) throw new Error('가리키는 자리가 없는 링크: #' + missing.join(', #'));

  const r = renderMath(body, katex);
  const out = page({ katexCss: read('katex.css'), style: read('style.css'), extra: read('extra.css'), body: r.html, scripts: ['<script>\n' + read('app.js').trimEnd() + '\n</script>'], track });
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'calc2.html'), out);
  console.log(join(outDir, 'calc2.html'), (out.length / 1024).toFixed(0) + ' KB', '· 수식', r.count, '· 증명', proofs.length);
}
