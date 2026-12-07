// 일반생물학 단원 정리(📒 정리 펼치기)를 A4 PDF 파일로 미리 만들어 둡니다.
//   node scripts/build-bio-pdf.mjs            (bio-cc.js · bio-notes-jang.js 를 다시 만든 뒤 실행)
// 왜: 브라우저 인쇄 창으로 PDF 를 저장하면 용지(Letter 등) · 여백을 학생 브라우저가 정해 가장자리에 흰 테두리가 생김
//     → 같은 화면(BioBook.printNote 가 그리는 것)을 Chrome 으로 A4 · 여백 0 으로 미리 PDF 로 만들고, 버튼은 그 파일을 내려받게 함.
// 만드는 것: bio-notes/pdf/Ch<단원>-<내용 해시>.pdf  +  bio-book.js 의 /*PDFS*/ … /*/PDFS*/ 사이 (단원 → 파일 이름)
// 필요한 것: 이 PC 의 Google Chrome (Windows · 맥 기본 위치, 다르면 CHROME=경로)
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'bio-notes', 'pdf');
const NOTES = [['bio.html', '17'], ['bio.html', '18'], ['bio2.html', '20'], ['bio2.html', '21'], ['bio2.html', '22'], ['bio2.html', '23']];
const CHROME = process.env.CHROME || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find((p) => fs.existsSync(p));
if (!CHROME) { console.error('✗ Chrome 을 못 찾음 — CHROME=<chrome 경로> 로 알려 주세요'); process.exit(1); }

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
}).listen(0, '127.0.0.1');
await new Promise((r) => srv.on('listening', r));
const port = srv.address().port;

const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'bio-pdf-'));
const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + prof, '--no-first-run', 'about:blank']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wsUrl = await new Promise((res, rej) => {
  const t = setTimeout(() => rej(new Error('Chrome 이 열리지 않음')), 30000);
  const iv = setInterval(() => { try { const [p, q] = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split(/\r?\n/); if (q) { clearInterval(iv); clearTimeout(t); res('ws://127.0.0.1:' + p + q); } } catch {} }, 200);
});
const base = 'http://' + new URL(wsUrl).host;
const made = {};
try {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [page, id] of NOTES) {
    const t = await (await fetch(base + '/json/new?about:blank', { method: 'PUT' })).json();
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
    let n = 0; const wait = {};
    ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) wait[m.id]?.(m); };
    const call = (method, params = {}) => new Promise((r) => { wait[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
    const ev = async (x) => { const m = await call('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (m.result.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description || 'evaluate'); return m.result.result?.value; };
    await call('Page.enable'); await call('Runtime.enable');
    await call('Page.navigate', { url: `http://127.0.0.1:${port}/${page}` }); await sleep(2500);
    // printNote 가 새 창에 쓰는 HTML 을 받아 이 탭에 그대로 씀 (자동 인쇄 스크립트는 뺌)
    const r = await ev(`(async () => {
      for (let i = 0; i < 60 && !(window.BioBook && (window.BIO_CC || window.BIO_NOTES)); i++) await new Promise((r) => setTimeout(r, 200));
      let html = null; window.open = () => ({ document: { open() {}, write(h) { html = h; }, close() {} } });
      BioBook.printNote(${JSON.stringify(id)}, { build: true });
      if (!html) return 'no-html';
      window.__noteHtml = html.replace(/<base href="[^"]*">/, '');
      document.open(); document.write(html.replace(/<script>[\\s\\S]*?<\\/script>/g, '')); document.close();
      await new Promise((r) => setTimeout(r, 800));
      // lazy 그림은 화면 밖이면 안 받아 끝나지 않으므로 바로 받게 하고, 그래도 안 오면 20초 뒤 넘어감
      document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
      await Promise.race([Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))), new Promise((r) => setTimeout(r, 20000))]);
      if (document.fonts) await document.fonts.ready;
      return 'ok';
    })()`);
    if (r !== 'ok') throw new Error(`Ch ${id}: 정리를 못 그림 (${r})`);
    // 파일 이름 = 정리 HTML + 그 안의 그림 파일 내용의 해시 → 내용이 같으면 예전 PDF 를 그대로 씀 (PDF 는 만들 때마다 바이트가 달라 저장소만 커짐)
    const html = await ev('window.__noteHtml');
    const h = crypto.createHash('md5').update(html);
    for (const m of new Set([...html.matchAll(/src="([^"#?]+)"/g)].map((x) => x[1]))) { const p = path.join(ROOT, m); if (fs.existsSync(p)) h.update(fs.readFileSync(p)); }
    const name = `Ch${id}-${h.digest('hex').slice(0, 8)}.pdf`;
    made[id] = name;
    if (fs.existsSync(path.join(OUT, name))) { console.log(`Ch ${id} → bio-notes/pdf/${name} (그대로)`); ws.close(); continue; }
    await sleep(500);
    const pdf = await call('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    if (!pdf.result?.data) throw new Error(`Ch ${id}: PDF 를 못 만듦`);
    const buf = Buffer.from(pdf.result.data, 'base64');
    fs.writeFileSync(path.join(OUT, name), buf);
    console.log(`Ch ${id} → bio-notes/pdf/${name} (${Math.round(buf.length / 1024)}KB)`);
    ws.close();
  }
  // 예전 파일 지우기 · bio-book.js 에 파일 이름 적기
  for (const f of fs.readdirSync(OUT)) if (!Object.values(made).includes(f)) fs.rmSync(path.join(OUT, f));
  const bookPath = path.join(ROOT, 'bio-book.js');
  const book = fs.readFileSync(bookPath, 'utf8');
  const re = /\/\*PDFS\*\/[\s\S]*?\/\*\/PDFS\*\//;
  if (!re.test(book)) throw new Error('bio-book.js 에 /*PDFS*/ … /*/PDFS*/ 자리가 없음');
  fs.writeFileSync(bookPath, book.replace(re, '/*PDFS*/' + JSON.stringify(made) + '/*/PDFS*/'));
  console.log('bio-book.js PDFS 갱신 — sw.js 의 CACHE 를 올리세요');
} finally {
  ch.kill(); srv.close();
  await sleep(800); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
}
