'use strict';
// OWN2 runner (planned/OWN2_PREREG.md). Uncoordinated counts as HEADLINE2 / LAYOUT1 (30 m / 10 m, 4 checks a second, measured window), plus
// meetings between two drones of the SAME company, split by distance from that company's nearest own site (pad area excluded at 50 m; 200 m reported).
//   node planned/own2_run.js checks | <shard> <n>   -> out/own2/u_<shard>.jsonl
const fs = require('fs'), path = require('path'), L = require('../lab/lab_engine.js');
function load(file, cutAt, exp) { let src = fs.readFileSync(path.join(__dirname, file), 'utf8'); src = src.slice(0, src.indexOf(cutAt));
  const M = {}; new Function('require', '__dirname', 'module', src + `\nmodule.exports = { ${exp} };`)(require, __dirname, M); return M.exports; }
const LY = load('layout1_run.js', '\nconst J = [];', 'u, HL'), HL = LY.HL;
HL.H.G1 = { wing: [46, 46], aOut: 73.5, zip: 101, aIn: 73.5 };   // GAP1's layout (M1 and A2 already defined)
const TH = [['h30v10', 30, 10], ['h20v5', 20, 5]], OPS = ['wing', 'zipline', 'amazon'], BINS = [50, 200];
function one(m, arm, seed) {
  const cfg = HL.MET[m].cfg, S = HL.MET[m].R.sites(cfg, seed), fl = L.flights(cfg, S, seed, HL.H[arm]);
  const sites = Object.fromEntries(OPS.map(op => [op, S.filter(s => s.op === op).map(s => s.c)]));
  const near = (op, x, y) => { let d = Infinity; for (const c of sites[op]) d = Math.min(d, Math.hypot(c[0] - x, c[1] - y)); return d; };
  const own = {}; for (const [nm] of TH) { own[nm] = {}; for (const op of OPS) own[nm][op] = { lt50: 0, lt200: 0, far: 0 }; }
  const c = L.count(cfg, fl, { sub: 4, tEnd: cfg.warm + cfg.meas, th: TH, onMeet: (nm, A, B) => { if (A[1] !== B[1]) return;
    const d = near(A[1], (A[2] + B[2]) / 2, (A[3] + B[3]) / 2), o = own[nm][A[1]]; if (d < BINS[0]) o.lt50++; else if (d < BINS[1]) o.lt200++; else o.far++; } });
  const cross = {}, same = {}; for (const [nm] of TH) { cross[nm] = c[`${nm}|cross`] || 0; same[nm] = c[`${nm}|same`] || 0; }
  const pairs = {}; for (const k of Object.keys(c)) if (k.includes('|pair|')) pairs[k] = c[k];
  return { part: 'u', metro: m, arm, seed, flights: fl.length, byOp: Object.fromEntries(OPS.map(op => [op, fl.filter(f => f.op === op).length])), cross, same, own, pairs }; }
const J = []; for (const m of ['houston', 'dfw']) for (let s = 1; s <= 5; s++) for (const a of ['A2', 'M1', 'G1']) J.push([m, a, s]);
const keyOf = r => [r.metro, r.arm, r.seed];
if (process.argv[2] === 'checks') { let bad = 0; const ok = (n, c, i) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + n + (i !== undefined ? ' ' + JSON.stringify(i) : '')); if (!c) bad++; };
  const rd = d => fs.readdirSync(d).filter(f => f.endsWith('.jsonl')).flatMap(f => fs.readFileSync(path.join(d, f), 'utf8').split('\n').filter(Boolean).map(JSON.parse));
  const ou = rd('out/layout1').find(x => x.part === 'u' && x.metro === 'dfw' && x.arm === 'M1' && x.seed === 1), r = one('dfw', 'M1', 1);
  ok('K1 between-company count reproduces LAYOUT1 M1 (DFW seed 1, 30 m / 10 m)', ou && r.cross.h30v10 === ou.counts.h30v10, [r.cross.h30v10, ou && ou.counts.h30v10]);
  const tot = nm => OPS.reduce((a, op) => a + r.own[nm][op].lt50 + r.own[nm][op].lt200 + r.own[nm][op].far, 0);
  ok('K2 every same-company meeting is binned (30/10 and 20/5)', tot('h30v10') === r.same.h30v10 && tot('h20v5') === r.same.h20v5, [tot('h30v10'), r.same.h30v10]);
  const g = one('houston', 'G1', 1), hs = new Set(); for (const f of L.flights(HL.MET.houston.cfg, HL.MET.houston.R.sites(HL.MET.houston.cfg, 1), 1, HL.H.G1)) for (const s of f.sg) if (s[8] === 'cruise') hs.add(f.op + ' ' + s[4]);
  ok('K3 G1 cruise heights are Wing 46, Amazon 73.5, Zipline 101 only', [...hs].sort().join(',') === 'amazon 73.5,wing 46,zipline 101' && g.flights > 0, [...hs]);
  console.log('jobs', J.length, bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); }
const k = +process.argv[2], n = +process.argv[3]; if (!(k >= 0 && n > 0)) { console.error('usage: checks | <shard> <n>'); process.exit(2); }
fs.mkdirSync('out/own2', { recursive: true });
const done = new Set(); for (const f of fs.readdirSync('out/own2').filter(f => f.endsWith('.jsonl'))) for (const l of fs.readFileSync('out/own2/' + f, 'utf8').split('\n')) if (l.trim()) done.add(keyOf(JSON.parse(l)).join('|'));
for (const j of J.filter((_, i) => i % n === k)) { if (done.has(j.join('|'))) continue; const t = Date.now(), r = one(...j); r.wall_s = (Date.now() - t) / 1000; fs.appendFileSync(`out/own2/u_${k}.jsonl`, JSON.stringify(r) + '\n'); console.log(j.join(' '), r.wall_s); }
