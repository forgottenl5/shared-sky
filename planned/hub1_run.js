'use strict';
// HUB1 runner (planned/HUB1_PREREG.md). Homes around real hubs and per-hour overflights at Census 2020 block resolution.
//   node planned/hub1_run.js checks | <shard> <n>   -> out/hub1/{a,b}_<shard>.jsonl
// Part A: FREQ1's peak-hour counting (planned/freq1_run.js logic, imported) with people and housing units from Census blocks.
// Part B: for every hub at a real location (Walmart / operating Wing stores, Walmart Zipline docks, Amazon sites), housing units and people
//         whose block internal point lies within 200 ft (Northglenn CB-2043 setback), the FAA national review's DNL 65 dB hub extent for the
//         hub's filed volume (Final PEA Appendix C Table 4-1), and 611 ft (the review's hub noise range).
const fs = require('fs'), RO = require('./realops.js'), CN = require('./cumnoise1_run.js'), RS = require('./realsites.js'), HR = require('./houreal.js'), DR = require('./dfwreal.js');
const val = v => typeof v === 'function' ? v() : v, MET = { houston: HR, dfw: DR }, KEY = { houston: 'hou', dfw: 'dfw' }, OPS = ['wing', 'zipline', 'amazon'];
const FT = 0.3048, A0 = { wing: [46, 91], aOut: 61, zip: 101, aIn: 105 }, CFG = { warm: 3600, meas: 3600 }, T0 = 3600, T1 = 7200, STEP = 5, TH = [4, 12, 30];
// PEA Table 4-1, DNL 65 dB extent (feet) by average daily DNL-equivalent deliveries ("<=" rows); beyond 1,150 the table does not apply.
const T41 = [[1, 0], [5, 0], [10, 0], [20, 0], [30, 0], [40, 0], [50, 42], [100, 71], [200, 110], [300, 144], [400, 174], [500, 202], [600, 221], [700, 238], [800, 253], [900, 268], [1000, 282], [1100, 295], [1150, 302]];
const dnl65ft = eq => { for (const [n, ft] of T41) if (eq <= n + 1e-9) return ft; return null; };
const DNLEQ = { houston: { wing: 400, amazon: 1000, zipline: 1000 * 1.45 }, dfw: { wing: 400, amazon: 1000, zipline: 400 * 1.45 } };   // night share (Zipline 5 %) counted 10x, as the PEA's DNL-equivalent deliveries
let BLK = null; function blocks(m) { if (!BLK) { BLK = { houston: [], dfw: [] }; const L = fs.readFileSync('data/census/blocks2020_hou_dfw.csv', 'utf8').trim().split('\n').slice(1);
  for (const l of L) { const [mm, g, p, h, la, lo] = l.split(','); BLK[mm].push({ g, pop: +p, hu: +h, la: +la, lo: +lo }); }
  for (const mm of ['houston', 'dfw']) for (const b of BLK[mm]) b.c = MET[mm].toXY(b.la, b.lo); } return BLK[m]; }
function peakTracks(m, seed, S) { const R = MET[m]; return RO.flights(CFG, S, seed, A0, { metro: m, toXY: R.toXY, lat0: val(R.lat0), lon0: val(R.lon0), Pk: 2, factors: {} }); }
function rasterTimed(G, fl, cnt) { const stamp = new Int32Array(G.N); let tag = 0;
  for (const f of fl) { const A = cnt[f.op]; let lastLeg = null;
    for (const s of f.sg) { const [t, d, x0, y0, , x1, y1, , , leg] = s, L = Math.hypot(x1 - x0, y1 - y0); if (L < 1e-6) continue; if (leg !== lastLeg) { tag++; lastLeg = leg; } if (t + d < T0 || t >= T1) continue;
      const ns = Math.max(1, Math.ceil(L / STEP)); for (let q = 0; q <= ns; q++) { const tq = t + d * q / ns; if (tq < T0 || tq >= T1) continue; const k = G.idx(x0 + (x1 - x0) * q / ns, y0 + (y1 - y0) * q / ns); if (k < 0 || stamp[k] === tag) continue; stamp[k] = tag; A[k] += 1; } } } }
function runA(m, vol, seed) {
  const t0 = Date.now(), { zone, S } = CN.sitesFor(m, seed, vol), fl = peakTracks(m, seed, S), G = CN.makeGrid(zone), cnt = {};
  for (const op of OPS) cnt[op] = new Float32Array(G.N); rasterTimed(G, fl, cnt); const ok = CN.receiverMask(G, S);
  const pop = new Float64Array(G.N), hu = new Float64Array(G.N), nearHub = new Uint8Array(G.N);
  for (const b of blocks(m)) { const k = G.idx(b.c[0], b.c[1]); if (k >= 0) { pop[k] += b.pop; hu[k] += b.hu; } }
  for (const s of S) { const r = Math.ceil(1000 / 50), k0 = G.idx(s.c[0], s.c[1]); if (k0 < 0) continue; const i0 = k0 % G.n, j0 = Math.floor(k0 / G.n);
    for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= G.n || j >= G.n) continue; const k = j * G.n + i, c = G.ctr(k); if (Math.hypot(c[0] - s.c[0], c[1] - s.c[1]) <= 1000) nearHub[k] = 1; } }
  const lv = {}; for (const t of TH) lv[t] = { rec: 0, pop: 0, hu: 0, popNearHub: 0, huNearHub: 0 }; let popZone = 0, huZone = 0;
  for (let k = 0; k < G.N; k++) { popZone += pop[k]; huZone += hu[k]; if (!ok[k]) continue; const tot = cnt.wing[k] + cnt.zipline[k] + cnt.amazon[k]; if (tot <= 0) continue;
    for (const t of TH) if (tot >= t) { const L = lv[t]; L.rec++; L.pop += pop[k]; L.hu += hu[k]; if (nearHub[k]) { L.popNearHub += pop[k]; L.huNearHub += hu[k]; } } }
  for (const t of TH) for (const f of ['pop', 'hu', 'popNearHub', 'huNearHub']) lv[t][f] = Math.round(lv[t][f]);
  return { part: 'a', metro: m, vol, seed, levels: lv, popZone: Math.round(popZone), huZone: Math.round(huZone), wall_s: (Date.now() - t0) / 1000 }; }
function runB(m) {   // real sites only; they do not depend on the seed
  const { S } = CN.sitesFor(m, 1, 'FILED'), real = S.filter(s => s.real && s.real !== 'random'), B = blocks(m), out = [];
  for (const s of real) { const ext = dnl65ft(DNLEQ[m][s.op]), radii = { r200: 200, own65: ext, r302: 302, r611: 611 }, res = { op: s.op, real: s.real, own65ft: ext };
    let nearest = Infinity; for (const b of B) { if (b.hu <= 0) continue; const d = Math.hypot(b.c[0] - s.c[0], b.c[1] - s.c[1]); if (d < nearest) nearest = d; }
    for (const [k, ft] of Object.entries(radii)) { if (ft === null) { res[k] = null; continue; } let h = 0, p = 0; for (const b of B) { const d = Math.hypot(b.c[0] - s.c[0], b.c[1] - s.c[1]); if (d <= ft * FT) { h += b.hu; p += b.pop; } } res[k] = { hu: h, pop: p }; }
    res.nearestHousingFt = Math.round(nearest / FT); out.push(res); }
  return { part: 'b', metro: m, hubs: out }; }
const J = []; for (const m of ['houston', 'dfw']) { J.push(['b', m]); for (const vol of ['FILED', 'CAP']) for (const s of [1, 2, 3]) J.push(['a', m, vol, s]); }
const keyOf = r => r.part === 'b' ? ['b', r.metro].join('|') : ['a', r.metro, r.vol, r.seed].join('|');
if (require.main === module) {
  if (process.argv[2] === 'checks') { let bad = 0; const ok = (n, c, i) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + n + (i !== undefined ? ' ' + JSON.stringify(i) : '')); if (!c) bad++; };
    for (const m of ['houston', 'dfw']) { const z = RS.M[KEY[m]].zone, pb = blocks(m).filter(b => Math.abs(b.c[0]) <= z && Math.abs(b.c[1]) <= z).reduce((a, b) => a + b.pop, 0), pg = CN.bg(m).filter(b => Math.abs(b.c[0]) <= z && Math.abs(b.c[1]) <= z).reduce((a, b) => a + b.pop, 0);
      ok(`K1 ${m} block population in the zone equals block-group population within 0.5 %`, Math.abs(pb / pg - 1) <= 0.005, [pb, pg]); }
    ok('K2 PEA Table 4-1 lookup: 400 -> 174 ft, 580 -> 221 ft, 1,000 -> 282 ft, 1,150 -> 302 ft, 1,450 -> none', dnl65ft(400) === 174 && dnl65ft(580) === 221 && dnl65ft(1000) === 282 && dnl65ft(1150) === 302 && dnl65ft(1450) === null);
    const counts = Object.fromEntries(['houston', 'dfw'].map(m => { const { S } = CN.sitesFor(m, 1, 'FILED'); return [m, Object.fromEntries(OPS.map(op => [op, S.filter(s => s.op === op && s.real && s.real !== 'random').length]))]; }));
    ok('K3 real hubs: Houston Wing 69, Zipline 1, Amazon 5; DFW Wing 59, Zipline 57, Amazon 6', JSON.stringify(counts) === JSON.stringify({ houston: { wing: 69, zipline: 1, amazon: 5 }, dfw: { wing: 59, zipline: 57, amazon: 6 } }), counts);
    console.log('jobs', J.length, bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); }
  const k = +process.argv[2], n = +process.argv[3]; if (!(k >= 0 && n > 0)) { console.error('usage: checks | <shard> <n>'); process.exit(2); }
  fs.mkdirSync('out/hub1', { recursive: true });
  const done = new Set(); for (const f of fs.readdirSync('out/hub1').filter(f => f.endsWith('.jsonl'))) for (const l of fs.readFileSync('out/hub1/' + f, 'utf8').split('\n')) if (l.trim()) done.add(keyOf(JSON.parse(l)));
  for (const j of J.filter((_, i) => i % n === k)) { const key = j.join('|'); if (done.has(key)) continue; const r = j[0] === 'b' ? runB(j[1]) : runA(j[1], j[2], j[3]); fs.appendFileSync(`out/hub1/${j[0]}_${k}.jsonl`, JSON.stringify(r) + '\n'); console.log(key, r.wall_s || ''); } }
module.exports = { runA, runB, J, dnl65ft, blocks, rasterTimed, peakTracks, DNLEQ, MET };
