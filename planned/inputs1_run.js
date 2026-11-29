'use strict';
// INPUTS1 runner (planned/INPUTS1_PREREG.md). Peak-hour overflights per home under the filings' siting rule (OSM commercial land) and published volumes.
//   node planned/inputs1_run.js checks | <shard> <n>   -> out/inputs1/r_<shard>.jsonl
// Counting exactly as HUB1 part A (planned/hub1_run.js runA), with the site list supplied per arm.
const fs = require('fs'), CN = require('./cumnoise1_run.js'), H1 = require('./hub1_run.js'), RS = require('./realsites.js'), HR = require('./houreal.js'), DR = require('./dfwreal.js'), BO = require('./buildout.js');
const MET = { houston: HR, dfw: DR }, KEY = { houston: 'hou', dfw: 'dfw' }, OPS = ['wing', 'zipline', 'amazon'], TH = [4, 12, 30], ZDAY = 0.95, HOURS = 15;
const PACE = Math.round(400000 / 89 / 66 * 10) / 10;   // Walmart, 29 May 2026: 40 % of 1 M deliveries in FY27 Q1 (89 days), 66 stores -> 68.1
const rateOf = (op, daily) => daily * (op === 'zipline' ? ZDAY : 1) / HOURS;
const OSM = JSON.parse(fs.readFileSync(__dirname + '/../data/osm_commercial_hou_dfw.json', 'utf8'));
function areas(m) { const z = RS.M[KEY[m]].zone; return OSM[m].rows.map(r => ({ id: r[4], a: r[2], c: MET[m].toXY(r[0], r[1]) })).filter(p => p.a >= 10000 && p.a <= 5e6 && Math.abs(p.c[0]) <= z && Math.abs(p.c[1]) <= z); }
function rng(seed) { let s = (seed * 2654435761 + 70001) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function sitesArm(m, seed, arm) {
  const base = CN.sitesFor(m, seed, 'FILED');
  if (arm === 'BASE') return base;
  if (arm === 'COMM') { const P = areas(m), r = rng(seed), used = new Set(); let tot = P.reduce((a, p) => a + p.a, 0);
    const S = base.S.map(s => { if (s.real !== 'random') return s; let u = r() * tot, k = 0; for (; k < P.length; k++) { if (used.has(k)) continue; u -= P[k].a; if (u <= 0) break; } if (k >= P.length) k = P.findIndex((_, i) => !used.has(i));
      used.add(k); tot -= P[k].a; return Object.assign({}, s, { c: P[k].c.slice(), real: 'random', placed: 'osm:' + P[k].id }); });
    return { zone: base.zone, S }; }
  if (arm === 'PACE') return { zone: base.zone, S: base.S.map(s => Object.assign({}, s, { rate: s.op === 'amazon' ? s.rate : rateOf(s.op, PACE) })) };
  if (arm === 'TODAY') { if (m !== 'houston') throw new Error('TODAY is Houston only');
    const S = base.S.filter(s => (s.op === 'wing' && s.real === 'operating') || (s.op === 'zipline' && s.real === 'cypress')).map(s => Object.assign({}, s, { rate: rateOf(s.op, PACE) }));
    const a = HR.AMAZON.find(x => x[0] === 'HOU6'); S.push({ op: 'amazon', c: HR.toXY(a[1], a[2]), real: 'amazon', rate: rateOf('amazon', 1000) }); return { zone: base.zone, S }; }
  throw new Error('arm ' + arm); }
function run(m, arm, seed) {
  const t0 = Date.now(), { zone, S } = sitesArm(m, seed, arm), fl = H1.peakTracks(m, seed, S), G = CN.makeGrid(zone), cnt = {};
  for (const op of OPS) cnt[op] = new Float32Array(G.N); H1.rasterTimed(G, fl, cnt); const ok = CN.receiverMask(G, S);
  const pop = new Float64Array(G.N), hu = new Float64Array(G.N), nearHub = new Uint8Array(G.N);
  for (const b of H1.blocks(m)) { const k = G.idx(b.c[0], b.c[1]); if (k >= 0) { pop[k] += b.pop; hu[k] += b.hu; } }
  for (const s of S) { const r = Math.ceil(1000 / 50), k0 = G.idx(s.c[0], s.c[1]); if (k0 < 0) continue; const i0 = k0 % G.n, j0 = Math.floor(k0 / G.n);
    for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= G.n || j >= G.n) continue; const k = j * G.n + i, c = G.ctr(k); if (Math.hypot(c[0] - s.c[0], c[1] - s.c[1]) <= 1000) nearHub[k] = 1; } }
  const lv = {}; for (const t of TH) lv[t] = { rec: 0, pop: 0, hu: 0, popNearHub: 0, huNearHub: 0, byOp: { wing: 0, zipline: 0, amazon: 0 } }; let mx = 0;
  for (let k = 0; k < G.N; k++) { if (!ok[k]) continue; const tot = cnt.wing[k] + cnt.zipline[k] + cnt.amazon[k]; if (tot <= 0) continue; if (tot > mx) mx = tot;
    for (const t of TH) if (tot >= t) { const L = lv[t]; L.rec++; L.pop += pop[k]; L.hu += hu[k]; if (nearHub[k]) { L.popNearHub += pop[k]; L.huNearHub += hu[k]; } for (const op of OPS) L.byOp[op] += cnt[op][k]; } }
  for (const t of TH) for (const f of ['pop', 'hu', 'popNearHub', 'huNearHub']) lv[t][f] = Math.round(lv[t][f]);
  const inHour = Object.fromEntries(OPS.map(op => [op, fl.filter(f => f.op === op && f.t0 >= 3600 && f.t0 < 7200).length]));
  return { metro: m, arm, seed, sites: Object.fromEntries(OPS.map(op => [op, S.filter(s => s.op === op).length])), moved: S.filter(s => s.placed).length, flightsStartingInPeakHour: inHour, busiest: mx, levels: lv, wall_s: (Date.now() - t0) / 1000 }; }
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], J = [];
for (const m of ['houston', 'dfw']) for (const arm of (m === 'houston' ? ['BASE', 'COMM', 'PACE', 'TODAY'] : ['BASE', 'COMM', 'PACE'])) for (const s of SEEDS) J.push([m, arm, s]);
if (require.main === module) {
  if (process.argv[2] === 'checks') { let bad = 0; const ok = (n, c, i) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + n + (i !== undefined ? ' ' + JSON.stringify(i) : '')); if (!c) bad++; };
    const H = fs.readdirSync('out/hub1').filter(f => f.endsWith('.jsonl')).flatMap(f => fs.readFileSync('out/hub1/' + f, 'utf8').split('\n').filter(Boolean).map(JSON.parse)).filter(r => r.part === 'a' && r.vol === 'FILED');
    for (const m of ['houston', 'dfw']) for (const s of [1, 2, 3]) { const r = run(m, 'BASE', s), h = H.find(x => x.metro === m && x.seed === s), same = TH.every(t => ['rec', 'pop', 'hu', 'popNearHub', 'huNearHub'].every(f => r.levels[t][f] === h.levels[t][f]));
      ok(`K1 ${m} seed ${s} BASE reproduces HUB1 part A (FILED)`, same, same ? undefined : { got: r.levels[12], hub1: h.levels[12] }); }
    const want = { houston: { wing: 6, zipline: 64 }, dfw: { wing: 16, zipline: 18 } };
    for (const m of ['houston', 'dfw']) { const b = sitesArm(m, 1, 'BASE').S, c = sitesArm(m, 1, 'COMM').S, z = RS.M[KEY[m]].zone, ids = c.filter(s => s.placed).map(s => s.placed);
      const moved = Object.fromEntries(['wing', 'zipline'].map(op => [op, c.filter(s => s.op === op && s.placed).length])), unchanged = b.every((s, i) => s.real === 'random' || (s.c[0] === c[i].c[0] && s.c[1] === c[i].c[1]));
      ok(`K2 ${m} COMM moves exactly the random sites, to distinct qualifying areas inside the square; others unchanged`, JSON.stringify(moved) === JSON.stringify(want[m]) && new Set(ids).size === ids.length && unchanged && c.every(s => Math.abs(s.c[0]) <= z && Math.abs(s.c[1]) <= z), { moved, distinct: new Set(ids).size, areas: areas(m).length }); }
    ok('K3a pace arithmetic 400,000 / 89 / 66 = 68.1', PACE === 68.1, PACE);
    for (const [m, arm] of [['houston', 'PACE'], ['dfw', 'PACE'], ['houston', 'TODAY']]) { const { S } = sitesArm(m, 1, arm), fl = H1.peakTracks(m, 1, S), got = {}, wnt = {};
      for (const op of OPS) { got[op] = fl.filter(f => f.op === op && f.t0 >= 3600 && f.t0 < 7200).length; wnt[op] = S.filter(s => s.op === op).reduce((a, s) => a + s.rate, 0) * 2; }
      ok(`K3b ${m} ${arm} flights starting 12:00-13:00 about twice the hourly mean (within 15 %, or 3 Poisson SD below 50: D1)`, OPS.every(op => Math.abs(got[op] / wnt[op] - 1) <= 0.15 || (wnt[op] < 50 && Math.abs(got[op] - wnt[op]) <= 3 * Math.sqrt(wnt[op]))), { got, want: Object.fromEntries(OPS.map(op => [op, Math.round(wnt[op])])) }); }
    console.log('jobs', J.length, bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); }
  const k = +process.argv[2], n = +process.argv[3]; if (!(k >= 0 && n > 0)) { console.error('usage: checks | <shard> <n>'); process.exit(2); }
  fs.mkdirSync('out/inputs1', { recursive: true });
  const done = new Set(); for (const f of fs.readdirSync('out/inputs1').filter(f => f.endsWith('.jsonl'))) for (const l of fs.readFileSync('out/inputs1/' + f, 'utf8').split('\n')) if (l.trim()) { const r = JSON.parse(l); done.add([r.metro, r.arm, r.seed].join('|')); }
  for (const j of J.filter((_, i) => i % n === k)) { if (done.has(j.join('|'))) continue; const r = run(...j); fs.appendFileSync(`out/inputs1/r_${k}.jsonl`, JSON.stringify(r) + '\n'); console.log(j.join(' '), r.wall_s, 'busiest', r.busiest); } }
module.exports = { run, sitesArm, areas, J, PACE };
