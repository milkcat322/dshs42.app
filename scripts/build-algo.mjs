// 공부 탭 자료구조와 알고리즘 '코드 빈칸'(algo.html)의 문제 넣기.
//   node scripts/build-algo.mjs          기대 출력이 없는 테스트만 Compiler Explorer 로 돌려 algo.html 에 넣음
//   node scripts/build-algo.mjs --fresh  모든 테스트를 다시 돌림
// 문제 원본은 scripts/algo-problems.mjs, 돌린 결과는 scripts/algo-outputs.json 에 기억한다 (같은 코드 · 입력이면 다시 안 돌림).
// 원리 이해(algograph.html)의 재생 화면 아래 입출력 예시(`const IO_EX`)도 같은 테스트로 채운다 (IO_MAP).
// algo.html 은 중간고사 웹(dshs-algorithm.netlify.app)을 옮겨 온 페이지라, 이 스크립트는 그 안의 `const BUILTIN = [...]` 한 줄만 바꾼다.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { PROBLEMS as ALL } from "./algo-problems.mjs";
// skip = 시험에 안 나와 코드 빈칸에서 뺀 문제. 그래도 IO_MAP 에 있으면(원리 이해에 코드를 보여 주는 MST 등) 돌려서 입출력 예시에 씀

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HTML = path.join(ROOT, "algo.html");
const GRAPH = path.join(ROOT, "algograph.html");
// 원리 이해(algograph.html) 재생 화면 → 같은 코드의 문제와, 재생 화면과 같은 입력인 테스트 번호(0부터 · 값은 표시할 말)
const IO_MAP = {
  mst: { "mst-kruskal": { 1: "A~G = 1~7" }, "mst-prim": { 1: "A~G = 1~7" } },
  topo: { "topo-work": { 0: true } },
  dij: { "sp-dijkstra": { 0: true } },
  bf: { "sp-timemachine": { 0: "타임머신 예제 1", 1: "예제 2 (음수 사이클)" } },
  nm: { "n-m1": { 1: true } },
  nq: { "n-queen": { 0: true } },
};
const CACHE = path.join(ROOT, "scripts", "algo-outputs.json");
const fresh = process.argv.includes("--fresh");

// 빈칸을 모두 정답으로 채운 코드 (algo.html 의 fillCode 와 같은 규칙)
const BLOCK_RE = /^[ \t]*@@@(?:begin|fn!?)(?:[ \t]+[^\n]*?\S)?[ \t]*\n[\s\S]*?\n[ \t]*@@@code\n([\s\S]*?)\n[ \t]*@@@end[ \t]*(?:\n|$)/gm;
const refCode = (code) => code.replace(BLOCK_RE, (_, ref) => ref + "\n").replace(/@@([^\n]+?)@@/g, "$1");

const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, "utf8")) : {};
const key = (src, input) => crypto.createHash("sha1").update(src + "\0" + input).digest("hex").slice(0, 16);

async function run(source, stdin) {
  const comp = "g132";
  const res = await fetch(`https://godbolt.org/api/compiler/${comp}/compile`, {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      source, compiler: comp, lang: "c++", allowStoreCodeDebug: false,
      options: { userArguments: "-std=c++17 -O2", executeParameters: { args: [], stdin },
        compilerOptions: { executorRequest: true, skipAsm: true }, filters: { execute: true }, tools: [], libraries: [] },
    }),
  });
  if (!res.ok) throw new Error(`godbolt ${res.status}`);
  const j = await res.json();
  const build = j.buildResult || {};
  if (build.code !== 0 && !(build.code === undefined && j.didExecute)) throw new Error("컴파일 실패\n" + (build.stderr || []).map((l) => l.text).join("\n"));
  if (j.timedOut) throw new Error("시간 초과");
  if (j.code !== 0) throw new Error(`실행 오류 (exit ${j.code})\n` + (j.stderr || []).map((l) => l.text).join("\n"));
  const lines = (j.stdout || []).map((l) => l.text);
  return lines.join("\n") + (lines.length ? "\n" : "");
}

const inIo = new Set(Object.values(IO_MAP).flatMap((m) => Object.keys(m)));
const PROBLEMS = ALL.filter((p) => !p.skip || inIo.has(p.id));
const out = [], used = new Set();
for (const p of PROBLEMS) {
  const src = refCode(p.code);
  const tests = [];
  for (const t of p.tests) {
    const k = key(src, t.in);
    used.add(k);
    if (fresh || cache[k] === undefined) {
      process.stdout.write(`${p.id} 테스트 ${tests.length + 1} 실행 … `);
      cache[k] = await run(src, t.in);
      console.log("ok");
    }
    tests.push({ in: t.in, out: cache[k] });
  }
  const { tests: _, skip, ...rest } = p;
  out.push({ ...rest, tests, skip });
}
for (const k of Object.keys(cache)) if (!used.has(k)) delete cache[k];   // 지금 문제에 없는 결과는 지움
fs.writeFileSync(CACHE, JSON.stringify(cache, null, 1) + "\n");

let html = fs.readFileSync(HTML, "utf8");
const line = "const BUILTIN = " + JSON.stringify(out.filter((p) => !p.skip).map(({ skip, ...p }) => p)).replace(/<\/script/gi, "<\\/script") + ";";
if (!/^const BUILTIN = .*;$/m.test(html)) throw new Error("algo.html 에 const BUILTIN 줄이 없어요");
html = html.replace(/^const BUILTIN = .*;$/m, () => line);
fs.writeFileSync(HTML, html);
console.log(`algo.html: 문제 ${out.filter((p) => !p.skip).length}개`);

const io = {};
for (const [key, probs] of Object.entries(IO_MAP)) {
  io[key] = Object.entries(probs).map(([id, same]) => {
    const p = out.find((x) => x.id === id);
    if (!p) throw new Error(`IO_MAP 의 문제 ${id} 가 없어요`);
    return { title: p.title, tests: p.tests.map((t, i) => ({ in: t.in, out: t.out, ...(same[i] ? { same: same[i] } : {}) })) };
  });
}
let g = fs.readFileSync(GRAPH, "utf8");
if (!/^const IO_EX = .*;$/m.test(g)) throw new Error("algograph.html 에 const IO_EX 줄이 없어요");
g = g.replace(/^const IO_EX = .*;$/m, () => "const IO_EX = " + JSON.stringify(io).replace(/<\/script/gi, "<\\/script") + ";");
// MST 칸 '코드로 이해하기' 위의 프린트 원본 코드: <!--src 문제id--> … <!--/src--> 사이를 그 문제의 정답 코드로 채운다
const escH = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
g = g.replace(/<!--src ([\w-]+)-->[\s\S]*?<!--\/src-->/g, (_, id) => {
  const p = ALL.find((x) => x.id === id);
  if (!p) throw new Error(`algograph.html 의 원본 코드 칸 ${id} 문제가 없어요`);
  return `<!--src ${id}--><pre>${escH(refCode(p.code).replace(/\n+$/, ""))}</pre><!--/src-->`;
});
fs.writeFileSync(GRAPH, g);
console.log(`algograph.html: 입출력 예시 ${Object.keys(io).length}칸`);
for (const p of out) if (!p.skip) console.log(`- ${p.id}: ${p.tests.map((t) => JSON.stringify(t.out.slice(0, 60))).join(" | ")}`);
