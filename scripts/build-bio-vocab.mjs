// 일반생물학 '영단어' 페이지(bio-vocab.html) 만들기.
//   node scripts/build-bio-vocab.mjs <생명과학_기말_영단어.html> [--img]
// 원본(사용자의 생명과학 기말 영단어 HTML, 저장소 밖 · 40MB)에서 단어(#words) · 뜻풀이(#defs) · 캠벨 위치/예문(#loc 의 c · s) · 쪽 번호(PN)를 꺼내
// scripts/bio/vocab-tpl.html 의 /*WORDS*/ · /*DEFS*/ · /*LOC*/ · /*PN*/ 자리에 넣는다. 화면 · 테스트 코드는 그 틀을 고친다(bio-vocab.html 을 바로 고치지 않음).
// 수업 PPT 그림(IMG 의 j/ · s1/, LOC 의 p)은 넣지 않는다 (CLAUDE.md: PPT 는 넣지 않음).
// --img: 영어 캠벨 쪽 그림(IMG 의 e/)을 bio-vocab/e-<쪽>.jpg 로 꺼내 폭 900 · JPEG 50 으로 줄인다 (python + Pillow 필요).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const src = process.argv[2];
if (!src) { console.error('원본 HTML 경로를 주세요'); process.exit(1); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const s = fs.readFileSync(src, 'utf8');
const pick = (id) => {
  const m = s.match(new RegExp(`<script[^>]*id="${id}"[^>]*>([\\s\\S]*?)</script>`));
  if (!m) throw new Error(`#${id} 를 못 찾음`);
  return JSON.parse(m[1]);
};
const words = pick('words'), defs = pick('defs'), loc = pick('loc');
for (const k of Object.keys(loc)) { delete loc[k].p; if (!loc[k].c?.length && !loc[k].s?.length) delete loc[k]; }
const pn = s.match(/const PN=(\{[^}]*\});/);
if (!pn) throw new Error('PN 을 못 찾음');
// Ch22(계통발생) 단어는 원본의 영어 캠벨에 Ch26 이 없어 위치가 비어 있다 → 캠벨 22단원 PDF 에서 찾아 둔 위치 · 예문
// (scripts/bio/vocab-c22.json, 쪽 그림은 원본과 같은 e-54 ~ e-71, 468쪽 e-54.jpg 만 PDF 에서 새로 그림)을 원본에 위치가 없는 단어에만 더한다.
const c22 = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/bio/vocab-c22.json'), 'utf8'));
for (const [id, v] of Object.entries(c22.loc)) if (!loc[id]) loc[id] = v;
pn[1] = JSON.stringify({ ...JSON.parse(pn[1]), ...c22.pn });
const J = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
let tpl = fs.readFileSync(path.join(ROOT, 'scripts/bio/vocab-tpl.html'), 'utf8');
for (const [k, v] of [['/*WORDS*/', J(words)], ['/*DEFS*/', J(defs)], ['/*LOC*/', J(loc)], ['/*PN*/', `const PN=${pn[1]};`]]) {
  if (!tpl.includes(k)) throw new Error(`틀에 ${k} 가 없음`);
  tpl = tpl.replace(k, () => v);
}
fs.writeFileSync(path.join(ROOT, 'bio-vocab.html'), tpl);
const n = Object.values(words).reduce((a, l) => a + l.length, 0);
console.log(`bio-vocab.html: 단어 ${n}개 · ${(tpl.length / 1024).toFixed(0)}KB`);

if (process.argv.includes('--img')) {
  const i = s.indexOf('const IMG='), j = s.indexOf('</script>', i);
  const img = JSON.parse(s.slice(i + 10, j).trim().replace(/;$/, ''));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bv-'));
  let c = 0;
  for (const [k, v] of Object.entries(img)) {
    if (!k.startsWith('e/')) continue;
    fs.writeFileSync(path.join(tmp, `e-${k.slice(2)}.jpg`), Buffer.from(v.split(',')[1], 'base64')); c++;
  }
  const out = path.join(ROOT, 'bio-vocab');
  fs.mkdirSync(out, { recursive: true });
  execFileSync('python', ['-c', `
import sys,glob,os
from PIL import Image
src,out=sys.argv[1],sys.argv[2]
for f in glob.glob(os.path.join(src,'*.jpg')):
    im=Image.open(f).convert('RGB'); w,h=im.size
    im.resize((900,round(h*900/w)),Image.LANCZOS).save(os.path.join(out,os.path.basename(f)),'JPEG',quality=50,optimize=True,progressive=True)
`, tmp, out], { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`bio-vocab/: 캠벨 쪽 그림 ${c}장`);
}
