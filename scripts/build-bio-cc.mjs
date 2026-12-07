// 생명과학 기말 개념모음(사용자의 개념모음 HTML, 저장소 밖) → 공부 탭 일반생물학 페이지가 쓰는 자료로 바꿉니다.
//   node scripts/build-bio-cc.mjs <생명과학_기말_개념모음_단원구조.html>
// 만드는 것
//   bio-cc.js        손희창T '전체 개념' 칸 (단원별 본문 · 정리 펼치기 · 문항 팝업 자료) — bio.html 이 씀
//   bio-notes-jang.js 장은영T 단원마다 맨 위 '정리 펼치기' — bio2.html 이 씀
//   bio-notes/*.jpg   정리(손필기) 바탕 그림
//   bio-notes/c/*.jpg 문항 팝업 '캠벨' 칸의 캠벨 쪽 그림 (C…)
// 빼는 것 (CLAUDE.md): PPT 슬라이드 (W… · P… · N…) — 선생님 PPT · 개인 필기.
//   캠벨 쪽 그림(C…) · 필기에 붙여 둔 교과서 그림(nf)은 2026-12-06 부터 넣습니다 (비상업 학생 사이트 — 사용자 결정).
//   기작 그림(M…)은 저장소의 bio-img/ 와 같은 파일이라 그 주소로 바꿉니다.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcPath = process.argv[2];
if (!srcPath) { console.error('사용법: node scripts/build-bio-cc.mjs <개념모음.html>'); process.exit(1); }
const S = fs.readFileSync(srcPath, 'utf8');
const die = (m) => { console.error('✗ ' + m); process.exit(1); };

// ── 큰 스크립트 안의 ITEMS · IMG (JSON 객체)
const jsonAt = (s, key) => {
  const i = s.indexOf(key); if (i < 0) die(key + ' 없음');
  let j = s.indexOf('{', i), d = 0, k = j, str = false;
  for (; k < s.length; k++) {
    const c = s[k];
    if (str) { if (c === '\\') k++; else if (c === '"') str = false; continue; }
    if (c === '"') str = true; else if (c === '{') d++; else if (c === '}') { if (--d === 0) break; }
  }
  return JSON.parse(s.slice(j, k + 1));
};
const ITEMS = jsonAt(S, 'const ITEMS=');
const IMG = jsonAt(S, 'const IMG=');

// 기작 그림: 내용이 bio-img/ 의 파일과 같은지 확인하고 주소로
const md5 = (b) => crypto.createHash('md5').update(b).digest('hex');
const repoM = {};
for (const f of fs.readdirSync(path.join(ROOT, 'bio-img'))) repoM[md5(fs.readFileSync(path.join(ROOT, 'bio-img', f)))] = 'bio-img/' + f;
const mSrc = (key) => {
  if (!/^M/.test(key)) return null;
  const f = 'bio-img/' + key + '.jpg';
  if (!fs.existsSync(path.join(ROOT, f))) die('기작 그림이 저장소에 없음: ' + f);
  return f;
};
const fromData = (uri) => { const m = uri.match(/^data:image\/[a-z]+;base64,(.+)$/); return m ? repoM[md5(Buffer.from(m[1], 'base64'))] : null; };

// 본문 · 팝업의 <img data-i="…">: 기작이면 bio-img 주소, PPT(W… · P…) · 캠벨(C…)이면 그림을 감싼 칸째로 뺌
let dropped = { ppt: 0, nf: 0 }, kept = { c: 0, nf: 0 };
const fixImgs = (html) => {
  // PPT 그림이 든 .viz / .fig 칸은 통째로
  html = html.replace(/<div class="(?:viz|fig)">\s*<img data-i="(?:W|P|C|N)[^"]*"[^>]*\/?>\s*<div class="(?:pcap|cap)">[^<]*<\/div>\s*<\/div>/g, () => { dropped.ppt++; return ''; });
  html = html.replace(/<img data-i="([^"]+)"([^>]*?)\/?>/g, (all, k, rest) => {
    const f = mSrc(k); if (f) return `<img src="${f}"${rest} loading="lazy" alt="">`;
    dropped.ppt++; return '';
  });
  if (/data-i="/.test(html)) die('바꾸지 못한 data-i 그림이 남음');
  return html;
};

// ── 균형 맞춰 요소 하나 잘라 내기 (시작 위치의 태그와 짝이 맞는 닫는 태그까지)
const element = (s, start) => {
  const tag = s.slice(start + 1).match(/^[a-z0-9]+/)[0];
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'g'); re.lastIndex = start;
  let d = 0, m;
  while ((m = re.exec(s))) { if (m[1]) { if (--d === 0) return s.slice(start, re.lastIndex); } else d++; }
  die('요소가 닫히지 않음: ' + tag);
};

// ── 손희창T 패널
const a = S.indexOf('<div class="tpan on" id="t-손">'), b = S.indexOf('<div class="tpan" id="t-장">');
if (a < 0 || b < 0) die('손 · 장 패널을 못 찾음');
const son = S.slice(a, b);
const examAt = son.indexOf('<div class="box red exam">');
const exam = examAt >= 0 ? element(son, examAt) : '';
const chap = (s, id) => {
  const i = s.indexOf(`<div class="cpan${id === 'c17' || id === 'c21' ? ' on' : ''}" id="p-${id}">`);
  const j = i >= 0 ? i : s.indexOf(`id="p-${id}"`) - '<div class="cpan" '.length;
  if (j < 0) die('단원 ' + id + ' 없음');
  const el = element(s, s.lastIndexOf('<div', s.indexOf(`id="p-${id}"`)));
  return el.replace(/^<div[^>]*>/, '').replace(/<\/div>$/, '');
};
const clean = (h) => fixImgs(h)
  // PDF 로 저장 버튼: 단원 정리 전체를 인쇄 창으로 (BioBook 이 data-print 를 받아 처리)
  .replace(/<div class="qbar"><button class="pbtn" onclick="printSheet\('([^']+)'\)">[^<]*<\/button><\/div>/g, (all, ch) => `<div class="qbar"><button type="button" class="pbtn" data-print="${ch}">📄 Ch ${ch} 정리 PDF 내려받기</button></div>`)
  .replace(/<div class="vwrap"><\/div>/g, '')
  .replace(/ onclick="[^"]*"/g, '');
// 맨 위 '📒 정리 펼치기'(details.qn)는 PDF 버튼 · 전체 정리만 남김 — 항목별 정리는 아래 개념 카드에서 볼 수 있어서 (2026-12-07 사용자 요청)
const qnOnlyAll = (h) => {
  let out = '', i = 0;
  for (;;) {
    const q = h.indexOf('<details class="qn">', i); if (q < 0) return out + h.slice(i);
    const el = element(h, q);
    const open = el.indexOf('>', el.indexOf('</summary>')) + 1; // summary 뒤
    let inner = el.slice(open, el.length - '</details>'.length), kept = '', j = 0;
    for (;;) {
      const d = inner.indexOf('<details', j); if (d < 0) { kept += inner.slice(j); break; }
      const sub = element(inner, d);
      kept += inner.slice(j, d) + (/^<details class="all"/.test(sub) ? sub : '');
      j = d + sub.length;
    }
    if (!/class="all"/.test(kept) || !/data-print=/.test(kept)) die('정리 펼치기에 전체 정리 · PDF 버튼이 없음');
    out += h.slice(i, q) + el.slice(0, open) + kept + '</details>';
    i = q + el.length;
  }
};
const sonCh = { 17: qnOnlyAll(clean(chap(son, 'c17'))), 18: qnOnlyAll(clean(chap(son, 'c18'))) };

// ── 장은영T 패널: 단원마다 '정리 펼치기'(details.qn)만
const jangEnd = S.indexOf('<div id="ov">', b);
const jang = S.slice(b, jangEnd > 0 ? jangEnd : S.indexOf('<template', b));
const jangQn = {};
// Ch20 은 bio2.html 에 직접 쓴 정리가 없어 개념모음 본문을 그대로 (정리 펼치기도 본문 안에 있음)
const jangCh = { 20: qnOnlyAll(clean(chap(jang, 'c20'))) };
for (const c of ['21', '22', '23']) {
  const ch = chap(jang, 'c' + c);
  const q = ch.indexOf('<details class="qn">');
  if (q < 0) die(c + '단원 정리 펼치기 없음');
  jangQn[c] = qnOnlyAll(clean(element(ch, q)));
}

// ── 정리 템플릿 (tpl-…): 손필기 바탕 그림은 bio-notes/ 파일로, 필기에 붙인 교과서 그림(nf)은 뺌, 기작 그림은 bio-img/
fs.mkdirSync(path.join(ROOT, 'bio-notes'), { recursive: true });
const tpls = {};
for (const m of S.matchAll(/<template id="tpl-([^"]+)">/g)) {
  const id = m[1], e = S.indexOf('</template>', m.index);
  let h = S.slice(m.index + m[0].length, e);
  h = h.replace(/<img class="nbase" src="(data:image\/[a-z]+;base64,[^"]+)"/g, (all, uri) => {
    const buf = Buffer.from(uri.split(',')[1], 'base64'), f = `bio-notes/n${id}.jpg`;
    fs.writeFileSync(path.join(ROOT, f), buf);
    return `<img class="nbase" src="${f}" loading="lazy" alt=""`;
  });
  // 필기에 붙인 교과서 그림: 파일로 (같은 그림은 한 파일)
  h = h.replace(/<img class="nf"([^>]*?)src="(data:image\/[a-z]+;base64,[^"]+)"([^>]*)>/g, (all, pre, uri, post) => {
    const buf = Buffer.from(uri.split(',')[1], 'base64'), f = `bio-notes/nf${md5(buf).slice(0, 10)}.jpg`;
    if (!fs.existsSync(path.join(ROOT, f))) fs.writeFileSync(path.join(ROOT, f), buf);
    kept.nf++; return `<img class="nf"${pre}src="${f}" loading="lazy" alt=""${post}>`;
  });
  // 기작 정리(.cmech)의 단계 그림: bio-img/ 와 같으면 그 주소, 줄여 다시 저장한 것이면 bio-notes/ 에 따로 (같은 기작 그림이라 저작권 문제 없음)
  h = h.replace(/src="(data:image\/[a-z]+;base64,[^"]+)"/g, (all, uri) => {
    let f = fromData(uri);
    if (!f) {
      if (!/^m-/.test(id)) die(`tpl-${id}: 저장소에 없는 그림`);
      const buf = Buffer.from(uri.split(',')[1], 'base64');
      f = `bio-notes/m${md5(buf).slice(0, 10)}.jpg`; fs.writeFileSync(path.join(ROOT, f), buf);
    }
    return `src="${f}" loading="lazy"`;
  });
  h = fixImgs(h);
  if (/data:image/.test(h)) die(`tpl-${id}: 바꾸지 못한 그림이 남음`);
  tpls[id] = h;
}
// 재구성한 정리(Ch18 · 20 · 22 · 23)는 화살표 · 약어만이라, 제목(.nh)마다 그 제목 블록 끝에 '풀어 보면' 칸
const EXP = (await import('./bio/note-exp.mjs')).default, usedExp = new Set();
const esc = (t) => t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').trim();
const addExp = (id, h) => {
  const tags = [...h.matchAll(/<(\/?)div\b[^>]*>/g)];
  const ins = []; // [위치, 제목]
  let d = 0; const open = []; // 열린 nh: {depth, key}
  const close = (at, depth) => { while (open.length && open[open.length - 1].depth >= depth) ins.push([at, open.pop().key]); };
  for (const m of tags) {
    if (m[1]) { close(m.index, d + 1); d--; continue; }
    d++;
    if (/^<div class="nh"/.test(m[0])) {
      close(m.index, d); // 같은 깊이의 앞 제목 블록이 여기서 끝남
      const e = h.indexOf('</div>', m.index);
      const key = esc(h.slice(m.index + m[0].length, e)).replace(/^-\s*/, '');
      open.push({ depth: d, key });
    }
  }
  close(h.length, 0);
  ins.sort((x, y) => y[0] - x[0]);
  for (const [at, key] of ins) {
    const lines = EXP[key];
    if (!lines) die(`tpl-${id}: '풀어 보면' 설명이 없는 제목 — ${key} (scripts/bio/note-exp.mjs)`);
    usedExp.add(key);
    h = h.slice(0, at) + '<div class="nexp"><div class="nexph">풀어 보면</div>' + lines.map((l) => `<div class="nexpl">${l}</div>`).join('') + '</div>' + h.slice(at);
  }
  return h;
};
for (const k of Object.keys(tpls)) if (/^(18|20|22|23)(-\d+)?$/.test(k)) tpls[k] = addExp(k, tpls[k]);
for (const k of Object.keys(EXP)) if (!usedExp.has(k)) die('정리에 없는 제목의 설명 (scripts/bio/note-exp.mjs): ' + k);
const EXP_CSS = `.nexp{margin:5px 0 12px 1.2em;padding:7px 12px 8px;border-left:3px solid #6fb3ff;background:rgba(111,179,255,.09);border-radius:0 6px 6px 0;color:#d4dce6;font:13px/1.6 "Noto Sans KR",sans-serif;text-align:left;break-inside:avoid}
.nexph{font-size:11px;font-weight:800;color:#8fc4ff;letter-spacing:.04em;margin-bottom:2px}
.nexpl{position:relative;padding-left:.95em}.nexpl::before{content:"·";position:absolute;left:.15em;color:#8fc4ff}
.nexp b{color:#fff}
@media(max-width:600px){.nexp{margin:4px 0 10px;padding:6px 8px;font-size:12.5px}}
@media print{.nexp{font-size:11.5px;line-height:1.5;margin:3px 0 8px 1em;padding:5px 10px}}`;
const sonTpl = {}, jangTpl = {};
for (const [k, v] of Object.entries(tpls)) (/^(17|18|m-)/.test(k) ? sonTpl : jangTpl)[k] = v;
// Ch17 정리 끝에 보충(사용자의 한눈에 정리 PDF 2쪽, 원본에 없음): scripts/bio/ch17-sup.html
if (!sonTpl['17']) die('tpl-17 없음');
sonTpl['17'] += fs.readFileSync(path.join(ROOT, 'scripts', 'bio', 'ch17-sup.html'), 'utf8').replace(/<!--[\s\S]*?-->\s*/g, '').replace(/\r?\n/g, '');
const SUP_CSS = `.nsup{background:#2f2f2f;color:#e9e9e9;padding:22px 26px 16px;margin:14px 0 0;border-radius:6px;font:14px/1.6 "Noto Sans KR",sans-serif;text-align:left}
.nsup h3{margin:0 0 10px;font-size:21px;font-weight:800;color:#fff}
.nsup .cols{display:grid;grid-template-columns:1fr 1fr;gap:0 34px}
@media(max-width:720px){.nsup{padding:16px 14px 12px}.nsup .cols{grid-template-columns:1fr}}
.nsup section{break-inside:avoid}
.nsup h4{margin:12px 0 3px;font-size:15px;font-weight:800;color:#fff}
.nsup h4 .tg{font-weight:500;font-size:11.5px;color:#8fa6c8;margin-left:6px}
.nsup .b{padding-left:1.15em}.nsup p{margin:0}
.nsup mark{background:#5c5015;color:#fff;padding:0 2px;border-radius:2px}
.nsup .pk{color:#ff7fb5}
.nsup table{border-collapse:collapse;margin:6px 0;width:100%}.nsup table.sm{width:auto}
.nsup th,.nsup td{border:1px solid #9a9a9a;padding:4px 10px;text-align:center;font-weight:400;color:#e9e9e9}
.nsup .br{display:flex;align-items:center;gap:8px;margin:2px 0}.nsup .br>.v{border-left:1.5px solid #ccc;border-radius:8px 0 0 8px;padding-left:8px}
.nsup img{display:block;max-width:100%;background:#fff;border-radius:4px;margin:6px 0}
.nsup .foot{color:#8a8a8a;font-size:11.5px;margin:-6px 0 4px}
.nsup .br>.k{flex:0 1 auto}
@media print{.nsup{font-size:13px;line-height:1.5;padding-bottom:0;margin-bottom:0}.nsup h4{margin-top:9px}}`;
// 패널에서 쓰는 정리가 모두 있는지
for (const [name, html, t] of [['손', sonCh[17] + sonCh[18], sonTpl], ['장', Object.values(jangQn).join('') + jangCh[20], jangTpl]])
  for (const m of html.matchAll(/data-t="([^"]+)"/g)) if (!t[m[1]]) die(`${name}: 정리 tpl-${m[1]} 없음`);

// ── 손 문항 팝업 자료: 개념 설명(c) · 캠벨(쪽 그림 + 쪽 표시) · 놓칠만한 것(x). PPT(p) 는 넣지 않음
fs.mkdirSync(path.join(ROOT, 'bio-notes', 'c'), { recursive: true });
const cImg = (key) => {
  if (!/^C/.test(key) || !IMG[key]) return null;
  const m = IMG[key].match(/^data:image\/([a-z]+);base64,(.+)$/); if (!m) die('캠벨 그림 형식: ' + key);
  const f = `bio-notes/c/${key}.${m[1] === 'png' ? 'png' : 'jpg'}`;
  if (!fs.existsSync(path.join(ROOT, f))) { fs.writeFileSync(path.join(ROOT, f), Buffer.from(m[2], 'base64')); kept.c++; }
  return f;
};
const items = {};
for (const [k, it] of Object.entries(ITEMS)) {
  if (k[0] !== '손') continue;
  items[k] = { t: it.t, c: fixImgs(it.c), x: it.x.map(fixImgs), m: (it.m || []).map(([key, cap]) => [cImg(key), cap]), mn: it.mn || '', cc: 1 };
}
// 장은영T 문항은 bio-book.js 의 예전 문항을 그대로 쓰고, 캠벨 칸(쪽 그림 · 쪽 표시)만 덧붙임
const jangCm = {};
for (const [k, it] of Object.entries(ITEMS)) if (k[0] === '장' && (it.m || []).length) jangCm[k] = { m: it.m.map(([key, cap]) => [cImg(key), cap]), mn: it.mn || '' };
for (const m of (sonCh[17] + sonCh[18]).matchAll(/data-c="([^"]+)"/g)) if (!items[m[1]]) die('본문이 가리키는 문항이 없음: ' + m[1]);

// ── 정리(필기) 모양 CSS: 원본 그대로 (어두운 필기 바탕 — 사이트 테마와 상관없이 같은 모양)
const wrapCss = [...S.slice(S.indexOf('<div id="wrap">'), S.indexOf('<div class="tt">')).matchAll(/<style>([\s\S]*?)<\/style>/g)].map((x) => x[1]).join('\n')
  .replace(/(\.nsheet(?:\.(\w+))? \.pt)\{background-image:url\((data:image\/[a-z]+;base64,[^)]+)\)\}/g, (all, sel, cls, uri) => {
    // 손필기 위에 얹힌 글자 그림(.pt 배경 스프라이트)도 파일로
    const f = `bio-notes/pt${cls || ''}.png`; fs.writeFileSync(path.join(ROOT, f), Buffer.from(uri.split(',')[1], 'base64'));
    return `${sel}{background-image:url(${f})}`;
  })
  .replace(/url\(data:[^)]+\)/g, 'none');
// 맨 바깥 규칙 단위로 잘라(여러 줄 규칙 · @media 포함) 정리 모양에 쓰는 것만
const rules = (css) => {
  const out = []; let d = 0, st = 0; css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (let i = 0; i < css.length; i++) { if (css[i] === '{') d++; else if (css[i] === '}' && --d === 0) { out.push(css.slice(st, i + 1).trim()); st = i + 1; } }
  return out;
};
const NOTE_CSS = rules(wrapCss).filter((r) => { const sel = r.slice(0, r.indexOf('{')); return /nsheet|ncrop|nwin|\.qn|\.cq|cmech|\.cm[a-z]/.test(sel) && !/print|#prt/.test(sel); }).join('\n') +
  '\n.nf-x{margin:6px 0 6px 1.2em;padding:8px 12px;border:1px dashed #777;border-radius:6px;color:#bbb;font-size:12.5px}';
const spriteCss = '';
const js = (name, obj, note) => `// ${note}\n// scripts/build-bio-cc.mjs 가 만든 파일 — 손으로 고치지 말고 개념모음 원본을 고쳐 다시 만드세요.\nwindow.${name} = ${JSON.stringify(obj).replace(/<\/script/gi, '<\\/script')};\n`;
fs.writeFileSync(path.join(ROOT, 'bio-cc.js'), js('BIO_CC', { exam: fixImgs(exam), ch: sonCh, items, tpl: sonTpl, css: NOTE_CSS + spriteCss + '\n' + SUP_CSS + '\n' + EXP_CSS }, '일반생물학 손희창T 전체 개념 (bio.html)'));
fs.writeFileSync(path.join(ROOT, 'bio-notes-jang.js'), js('BIO_NOTES', { qn: jangQn, ch: jangCh, cm: jangCm, tpl: jangTpl, css: NOTE_CSS + spriteCss + '\n' + EXP_CSS }, '일반생물학 장은영T 단원별 정리 펼치기 (bio2.html)'));
const kb = (f) => Math.round(fs.statSync(path.join(ROOT, f)).size / 1024) + 'KB';
console.log(`bio-cc.js ${kb('bio-cc.js')} · bio-notes-jang.js ${kb('bio-notes-jang.js')} · 문항 ${Object.keys(items).length}개 · 정리 ${Object.keys(tpls).length}개 · 뺀 PPT 그림 ${dropped.ppt} · 캠벨 그림 ${kept.c} · 교과서 그림 ${kept.nf}`);
for (const f of fs.readdirSync(path.join(ROOT, 'bio-notes'))) console.log('  bio-notes/' + f, kb('bio-notes/' + f));
