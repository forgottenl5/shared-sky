'use strict';
// SITE2 runner (planned/SITE2_PREREG.md). SITE1's per-hub burden (planned/site1_run.js, same counting) under four arms:
// BASE, COMM, PACE, COMMPACE (sites and rates from planned/inputs1_run.js). Seeds 1-10.
//   node planned/site2_run.js checks | <shard> <n>   -> out/site2/r_<shard>.jsonl (one row per metro, arm, seed: per-hub values in SITE1 order)
const fs = require('fs'), H = require('./hub1_run.js'), CN = require('./cumnoise1_run.js'), I1 = require('./inputs1_run.js');
const OPS = ['wing', 'zipline', 'amazon'], R1K = 1000, ARMS = ['BASE', 'COMM', 'PACE', 'COMMPACE'], SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const realHubs = m => CN.sitesFor(m, 1, 'FILED').S.filter(s => s.real && s.real !== 'random').map(s => ({ op: s.op, c: s.c.slice() }));
function sitesArm(m, seed, arm) {
  if (arm !== 'COMMPACE') return I1.sitesArm(m, seed, arm);
  const comm = I1.sitesArm(m, seed, 'COMM'), pace = I1.sitesArm(m, seed, 'PACE').S;   // same site order; PACE only changes rates
  return { zone: comm.zone, S: comm.S.map((s, i) => Object.assign({}, s, { rate: pace[i].rate })) }; }
function burden(m, rows, seed, arm) {   // identical to planned/site1_run.js burden, with the arm's site list
  const { zone, S } = sitesArm(m, seed, arm), fl = H.peakTracks(m, seed, S), G = CN.makeGrid(zone), cnt = {};
  for (const op of OPS) cnt[op] = new Float32Array(G.N); H.rasterTimed(G, fl, cnt); const ok = CN.receiverMask(G, S), hu = new Float64Array(G.N);
  for (const b of H.blocks(m)) { const k = G.idx(b.c[0], b.c[1]); if (k >= 0) hu[k] += b.hu; }
  return rows.map(r => { const out = { hu4: 0, hu12: 0, busiest: 0, passesByOp: { wing: 0, zipline: 0, amazon: 0 } }, rr = Math.ceil(R1K / 50), k0 = G.idx(r.c[0], r.c[1]); if (k0 < 0) return out;
    const i0 = k0 % G.n, j0 = Math.floor(k0 / G.n);
    for (let j = j0 - rr; j <= j0 + rr; j++) for (let i = i0 - rr; i <= i0 + rr; i++) { if (i < 0 || j < 0 || i >= G.n || j >= G.n) continue; const k = j * G.n + i; if (!ok[k]) continue; const c = G.ctr(k); if (Math.hypot(c[0] - r.c[0], c[1] - r.c[1]) > R1K) continue;
      const tot = cnt.wing[k] + cnt.zipline[k] + cnt.amazon[k]; if (tot > out.busiest) out.busiest = tot;
      if (tot >= 4) { out.hu4 += hu[k]; OPS.forEach(op => out.passesByOp[op] += cnt[op][k] * hu[k]); } if (tot >= 12) out.hu12 += hu[k]; }
    return out; }); }
function run(m, arm, seed) { const t0 = Date.now(), rows = realHubs(m), per = burden(m, rows, seed, arm);
  return { metro: m, arm, seed, hubs: per.map((b, i) => ({ op: rows[i].op, hu4: Math.round(b.hu4), hu12: Math.round(b.hu12), busiest: +b.busiest.toFixed(1), pbo: Object.fromEntries(OPS.map(op => [op, Math.round(b.passesByOp[op])])) })), wall_s: (Date.now() - t0) / 1000 }; }
const J = []; for (const m of ['houston', 'dfw']) for (const arm of ARMS) for (const s of SEEDS) J.push([m, arm, s]);
if (require.main === module) {
  if (process.argv[2] === 'checks') { let bad = 0; const ok = (n, c, i) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + n + (i !== undefined ? ' ' + JSON.stringify(i) : '')); if (!c) bad++; };
    const S1 = JSON.parse(fs.readFileSync('out/site1/sites.json', 'utf8'));
    for (const m of ['houston', 'dfw']) { const rows = realHubs(m), per = [1, 2, 3].map(s => burden(m, rows, s, 'BASE')), ref = S1.filter(r => r.metro === m);
      const mism = rows.map((r, i) => { const x = per.map(p => p[i]), mean = f => x.reduce((a, b) => a + f(b), 0) / 3; return [Math.round(mean(b => b.hu4)) === ref[i].hu4, Math.round(mean(b => b.hu12)) === ref[i].hu12, +mean(b => b.busiest).toFixed(1) === ref[i].busiest]; }).filter(v => !v.every(Boolean)).length;
      ok(`K1 ${m} BASE seeds 1-3 reproduce SITE1 per-hub homes at 4 and 12 an hour and busiest receiver`, mism === 0 && rows.length === ref.length, { hubs: rows.length, mismatches: mism }); }
    for (const m of ['houston', 'dfw']) { const base = I1.sitesArm(m, 1, 'BASE').S; let fine = true;
      for (const arm of ['COMM', 'PACE', 'COMMPACE']) { const S = sitesArm(m, 1, arm).S; fine = fine && S.length === base.length && S.every((s, i) => base[i].real === 'random' ? (arm === 'PACE' ? s.c[0] === base[i].c[0] : true) : (s.c[0] === base[i].c[0] && s.c[1] === base[i].c[1])); }
      ok(`K2 ${m} real hubs keep their positions in every arm; only random sites move (COMM, COMMPACE)`, fine); }
    for (const m of ['houston', 'dfw']) for (const arm of ['PACE', 'COMMPACE']) { const S = sitesArm(m, 1, arm).S, d = op => [...new Set(S.filter(s => s.op === op).map(s => Math.round(s.rate * 15 / (op === 'zipline' ? 0.95 : 1) * 10) / 10))];
      ok(`K3 ${m} ${arm} rates: Wing and Zipline 68.1 a day, Amazon 1,000`, JSON.stringify(d('wing')) === '[68.1]' && JSON.stringify(d('zipline')) === '[68.1]' && JSON.stringify(d('amazon')) === '[1000]', { wing: d('wing'), zipline: d('zipline'), amazon: d('amazon') }); }
    console.log('jobs', J.length, bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); }
  const k = +process.argv[2], n = +process.argv[3]; if (!(k >= 0 && n > 0)) { console.error('usage: checks | <shard> <n>'); process.exit(2); }
  fs.mkdirSync('out/site2', { recursive: true });
  const done = new Set(); for (const f of fs.readdirSync('out/site2').filter(f => f.endsWith('.jsonl'))) for (const l of fs.readFileSync('out/site2/' + f, 'utf8').split('\n')) if (l.trim()) { const r = JSON.parse(l); done.add([r.metro, r.arm, r.seed].join('|')); }
  for (const j of J.filter((_, i) => i % n === k)) { if (done.has(j.join('|'))) continue; const r = run(...j); fs.appendFileSync(`out/site2/r_${k}.jsonl`, JSON.stringify(r) + '\n'); console.log(j.join(' '), r.wall_s); } }
module.exports = { run, J, realHubs };
