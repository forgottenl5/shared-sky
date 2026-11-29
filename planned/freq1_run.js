'use strict';
// FREQ1 runner (planned/FREQ1_PREREG.md). How often drones pass over each spot in the busiest hour (12:00-13:00, the assumed lunch peak).
//   node planned/freq1_run.js checks | <shard> <n>   -> out/freq1/r_<shard>.jsonl
// Sites, volumes, grid, receivers and people from planned/cumnoise1_run.js; tracks from planned/realops.js (all PHYS1 factors, peak ON, Pk = 2),
// today's heights A0. Flights are generated from 11:00 (engine clock) and a leg counts in a cell only if it crosses the cell between 12:00 and 13:00.
const fs = require('fs'), RO = require('./realops.js'), CN = require('./cumnoise1_run.js'), HR = require('./houreal.js'), DR = require('./dfwreal.js');
const val = v => typeof v === 'function' ? v() : v, MET = { houston: HR, dfw: DR }, OPS = ['wing', 'zipline', 'amazon'];
const A0 = { wing: [46, 91], aOut: 61, zip: 101, aIn: 105 }, CFG = { warm: 3600, meas: 3600 }, T0 = 3600, T1 = 7200, STEP = 5, TH = [4, 12, 30];   // per hour: every 15, 5, 2 minutes
function peakTracks(m, seed, S) { const R = MET[m]; return RO.flights(CFG, S, seed, A0, { metro: m, toXY: R.toXY, lat0: val(R.lat0), lon0: val(R.lon0), Pk: 2, factors: {} }); }
function rasterTimed(G, fl, cnt) {   // a leg counts once per cell, only if it crosses the cell inside [T0, T1)
  const stamp = new Int32Array(G.N); let tag = 0;
  for (const f of fl) { const A = cnt[f.op]; let lastLeg = null;
    for (const s of f.sg) { const [t, d, x0, y0, , x1, y1, , , leg] = s, L = Math.hypot(x1 - x0, y1 - y0); if (L < 1e-6) continue;
      if (leg !== lastLeg) { tag++; lastLeg = leg; } if (t + d < T0 || t >= T1) continue;
      const ns = Math.max(1, Math.ceil(L / STEP));
      for (let q = 0; q <= ns; q++) { const tq = t + d * q / ns; if (tq < T0 || tq >= T1) continue; const k = G.idx(x0 + (x1 - x0) * q / ns, y0 + (y1 - y0) * q / ns); if (k < 0 || stamp[k] === tag) continue; stamp[k] = tag; A[k] += 1; } } } }
function run(m, vol, seed) {
  const t0 = Date.now(), { zone, S } = CN.sitesFor(m, seed, vol), fl = peakTracks(m, seed, S), G = CN.makeGrid(zone), cnt = {};
  for (const op of OPS) cnt[op] = new Float32Array(G.N);
  rasterTimed(G, fl, cnt); const ok = CN.receiverMask(G, S), people = new Float64Array(G.N);
  for (const b of CN.bg(m)) { const k = G.idx(b.c[0], b.c[1]); if (k >= 0) people[k] += b.pop; }
  const res = { all: {}, only: {}, byOp: {} }; for (const t of TH) { res.all[t] = { rec: 0, pop: 0 }; res.only[t] = { rec: 0, pop: 0 }; res.byOp[t] = { wing: 0, zipline: 0, amazon: 0 }; }
  let mx = 0, mxOp = null; const top = []; const share = { wing: 0, zipline: 0, amazon: 0 };
  for (let k = 0; k < G.N; k++) { if (!ok[k]) continue; const c = OPS.map(op => cnt[op][k]), tot = c[0] + c[1] + c[2]; if (tot <= 0) continue;
    if (tot > mx) { mx = tot; mxOp = Object.fromEntries(OPS.map((op, i) => [op, c[i]])); }
    for (const t of TH) if (tot >= t) { res.all[t].rec++; res.all[t].pop += people[k]; OPS.forEach((op, i) => res.byOp[t][op] += c[i]); if (c.every(v => v < t)) { res.only[t].rec++; res.only[t].pop += people[k]; } } }
  for (const t of TH) { res.all[t].pop = Math.round(res.all[t].pop); res.only[t].pop = Math.round(res.only[t].pop); }
  let rich = null; if (m === 'dfw') { const st = DR.AMAZON.find(a => a[0] === 'STX8'), p = DR.toXY(st[1], st[2]), a = [];
    for (let k = 0; k < G.N; k++) { if (!ok[k]) continue; const c = G.ctr(k), d = Math.hypot(c[0] - p[0], c[1] - p[1]); if (d >= 1000 && d <= 3000) a.push(cnt.amazon[k]); }
    a.sort((x, y) => x - y); rich = { receivers: a.length, max: a[a.length - 1], p90: a[Math.floor(0.9 * (a.length - 1))], p50: a[Math.floor(0.5 * (a.length - 1))] }; }
  const inHour = Object.fromEntries(OPS.map(op => [op, fl.filter(f => f.op === op && f.t0 >= T0 && f.t0 < T1).length]));
  return { metro: m, vol, seed, sites: Object.fromEntries(OPS.map(op => [op, S.filter(s => s.op === op).length])), flightsStartingInPeakHour: inHour, busiest: mx, busiestByOp: mxOp, levels: res, richardson: rich, wall_s: (Date.now() - t0) / 1000 }; }
const J = []; for (const m of ['houston', 'dfw']) for (const vol of ['FILED', 'CAP']) for (const s of [1, 2, 3]) J.push([m, vol, s]);
if (require.main === module) {
  if (process.argv[2] === 'checks') { let bad = 0; const ok = (n, c, i) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + n + (i !== undefined ? ' ' + JSON.stringify(i) : '')); if (!c) bad++; };
    for (const m of ['houston', 'dfw']) { const { S } = CN.sitesFor(m, 1, 'FILED'), fl = peakTracks(m, 1, S), got = {}, want = {};
      for (const op of OPS) { got[op] = fl.filter(f => f.op === op && f.t0 >= T0 && f.t0 < T1).length; want[op] = S.filter(s => s.op === op).length * CN.DAILY.FILED[m][op] * (op === 'zipline' ? 0.95 : 1) / 15 * 2; }
      ok(`K1 ${m} flights starting 12:00-13:00 are about twice the daily hourly mean (within 10 %)`, OPS.every(op => Math.abs(got[op] / want[op] - 1) <= 0.10), { got, want: Object.fromEntries(OPS.map(op => [op, Math.round(want[op])])) }); }
    const G = CN.makeGrid(2000), c = { wing: new Float32Array(G.N), zipline: new Float32Array(G.N), amazon: new Float32Array(G.N) };
    rasterTimed(G, [{ op: 'wing', sg: [[3000, 1200, -500, 25, 50, 500, 25, 50, 'cruise', 'out']] }], c);   // 11:50-12:10 over 1 km: only the half after 12:00 counts
    const n = c.wing.filter(v => v > 0).length; ok('K2 only the part of a leg inside 12:00-13:00 counts (half of a 1 km leg that straddles 12:00)', n >= 9 && n <= 12, n);
    console.log('jobs', J.length, bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); }
  const k = +process.argv[2], n = +process.argv[3]; if (!(k >= 0 && n > 0)) { console.error('usage: checks | <shard> <n>'); process.exit(2); }
  fs.mkdirSync('out/freq1', { recursive: true });
  const done = new Set(); for (const f of fs.readdirSync('out/freq1').filter(f => f.endsWith('.jsonl'))) for (const l of fs.readFileSync('out/freq1/' + f, 'utf8').split('\n')) if (l.trim()) { const r = JSON.parse(l); done.add([r.metro, r.vol, r.seed].join('|')); }
  for (const j of J.filter((_, i) => i % n === k)) { if (done.has(j.join('|'))) continue; const r = run(...j); fs.appendFileSync(`out/freq1/r_${k}.jsonl`, JSON.stringify(r) + '\n'); console.log(j.join(' '), r.wall_s, 'busiest', r.busiest); } }
module.exports = { run, J };
