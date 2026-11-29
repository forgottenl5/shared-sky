'use strict';
// EVENT1 runner (planned/EVENT1_PREREG.md). Per-event levels from the filings; en route events above 50 / 55 / 60 dBA per home (part A)
// and loud Amazon delivery events at neighbours' homes (part B, analytic).
//   node planned/event1_run.js checks | <shard> <n>   -> out/event1/r_<shard>.jsonl
const fs = require('fs'), CN = require('./cumnoise1_run.js'), H1 = require('./hub1_run.js'), I1 = require('./inputs1_run.js'), RS = require('./realsites.js'), HR = require('./houreal.js'), DR = require('./dfwreal.js');
const OPS = ['wing', 'zipline', 'amazon'], TH = [50, 55, 60], LEV = [1, 10, 100], STEP = 25, FT = 0.3048, MPH = 0.44704, KT = 0.514444;
const lmax0 = (sel, h, v) => sel - 10 * Math.log10(Math.PI * h / v);
const SRC = { wing: { L: lmax0(62.0, 165 * FT, 59 * MPH), h: 165 * FT }, amazon: { L: lmax0(62.4, 200 * FT, 73 * MPH), h: 200 * FT },
  zipLOW: { L: lmax0(63.2, 330 * FT, 66 * KT), h: 330 * FT }, zipHIGH: { L: lmax0(69.1, 330 * FT, 41 * KT), h: 330 * FT } };
const levelAt = (src, r) => src.L - 20 * Math.log10(r / src.h);
// horizontal radius within which a drone at height z gives at least T dBA (slant radius rs = h_ref * 10^((L - T) / 20))
const radius = (src, z, T) => { const rs = src.h * Math.pow(10, (src.L - T) / 20); return rs > z ? Math.sqrt(rs * rs - z * z) : -1; };
function rasterEvents(G, fl, bracket) {   // cnt[T][op]: a leg counts once in a cell if any sample on level flight gives >= T there
  const cnt = {}, stamp = {}; for (const T of TH) { cnt[T] = {}; for (const op of OPS) cnt[T][op] = new Float32Array(G.N); stamp[T] = new Int32Array(G.N); }
  let tag = 0;
  for (const f of fl) { const src = f.op === 'zipline' ? SRC['zip' + bracket] : SRC[f.op], w = CN.WCOUNT[f.op]; let lastLeg = null;
    for (const s of f.sg) { const [, , x0, y0, z0, x1, y1, z1, ph, leg] = s; if (leg !== lastLeg) { tag++; lastLeg = leg; } if (ph !== 'cruise') continue;
      const L = Math.hypot(x1 - x0, y1 - y0); if (L < 1e-6) continue; const ns = Math.max(1, Math.ceil(L / STEP));
      for (let q = 0; q <= ns; q++) { const x = x0 + (x1 - x0) * q / ns, y = y0 + (y1 - y0) * q / ns, z = z0 + (z1 - z0) * q / ns;
        for (const T of TH) { const R = radius(src, z, T); if (R < 0) continue; const k0 = G.idx(x, y); if (k0 < 0) continue; const i0 = k0 % G.n, j0 = Math.floor(k0 / G.n), m = Math.ceil(R / 50) + 1;
          for (let j = j0 - m; j <= j0 + m; j++) for (let i = i0 - m; i <= i0 + m; i++) { if (i < 0 || j < 0 || i >= G.n || j >= G.n) continue; const k = j * G.n + i; if (stamp[T][k] === tag) continue; const c = G.ctr(k);
            if (Math.hypot(c[0] - x, c[1] - y) <= R) { stamp[T][k] = tag; cnt[T][f.op][k] += w; } } } } } }
  return cnt; }
function runA(m, vol, bracket, seed) {
  const t0 = Date.now(), { zone, S } = vol === 'FILED' ? CN.sitesFor(m, seed, 'FILED') : I1.sitesArm(m, seed, 'PACE'), fl = CN.tracks(m, seed, S), G = CN.makeGrid(zone), cnt = rasterEvents(G, fl, bracket), ok = CN.receiverMask(G, S);
  const pop = new Float64Array(G.N), hu = new Float64Array(G.N); for (const b of H1.blocks(m)) { const k = G.idx(b.c[0], b.c[1]); if (k >= 0) { pop[k] += b.pop; hu[k] += b.hu; } }
  const out = {}; for (const T of TH) { out[T] = { maxEvents: 0 }; for (const n of LEV) out[T][n] = { rec: 0, pop: 0, hu: 0, byOp: { wing: 0, zipline: 0, amazon: 0 } };
    for (let k = 0; k < G.N; k++) { if (!ok[k]) continue; const tot = cnt[T].wing[k] + cnt[T].zipline[k] + cnt[T].amazon[k]; if (tot <= 0) continue; if (tot > out[T].maxEvents) out[T].maxEvents = Math.round(tot);
      for (const n of LEV) if (tot >= n) { const o = out[T][n]; o.rec++; o.pop += pop[k]; o.hu += hu[k]; for (const op of OPS) o.byOp[op] += cnt[T][op][k]; } }
    for (const n of LEV) { out[T][n].pop = Math.round(out[T][n].pop); out[T][n].hu = Math.round(out[T][n].hu); for (const op of OPS) out[T][n].byOp[op] = Math.round(out[T][n].byOp[op]); } }
  return { part: 'a', metro: m, vol, bracket, seed, flights: Object.fromEntries(OPS.map(op => [op, fl.filter(f => f.op === op).length])), events: out, wall_s: (Date.now() - t0) / 1000 }; }
// ---- part B: Amazon delivery events at neighbours' homes (analytic)
const AMZ_TAB = [[16.4, 52.5], [25, 50.6], [50, 47.7], [75, 46.3], [100, 45.2], [125, 44.6]];   // Texas EA Table 3-7, 5 deliveries a day, no overlap
const selFromDNL = dnl => dnl - 10 * Math.log10(5) + 49.4, LEQ_S = 49, R_DEL = 125 * FT, RAD_AMZ = 12070, DENS_R = 250;
const amzSites = (m, which) => { const R = m === 'houston' ? HR : DR, all = R.AMAZON.map(a => ({ code: a[0], c: R.toXY(a[1], a[2]) }));
  if (which === 'today') return all.filter(a => a.code === (m === 'houston' ? 'HOU6' : 'STX8')); const { S } = CN.sitesFor(m, 1, 'FILED'); return S.filter(s => s.op === 'amazon').map(s => ({ c: s.c })); };
function partB(B, sites, perSite) {   // B: blocks {c, hu}; sites: [{c}]; returns per-home daily events (rows [events, hu]) for homes inside any site's radius
  const cell = 125, idx = new Map(), key = (x, y) => Math.floor(x / cell) + ',' + Math.floor(y / cell);
  for (const b of B) { const k = key(b.c[0], b.c[1]); if (!idx.has(k)) idx.set(k, []); idx.get(k).push(b); }
  const near = (p, r) => { let h = 0; const m2 = Math.ceil(r / cell), i0 = Math.floor(p[0] / cell), j0 = Math.floor(p[1] / cell); for (let i = i0 - m2; i <= i0 + m2; i++) for (let j = j0 - m2; j <= j0 + m2; j++) { const L = idx.get(i + ',' + j); if (L) for (const b of L) if (Math.hypot(b.c[0] - p[0], b.c[1] - p[1]) <= r) h += b.hu; } return h; };
  const HUs = sites.map(s => B.reduce((a, b) => a + (Math.hypot(b.c[0] - s.c[0], b.c[1] - s.c[1]) <= RAD_AMZ ? b.hu : 0), 0)), area = Math.PI * R_DEL * R_DEL, rows = [];
  for (const b of B) { let inAny = false, ev = 0; const rho = near(b.c, DENS_R) / (Math.PI * DENS_R * DENS_R);
    sites.forEach((s, i) => { if (Math.hypot(b.c[0] - s.c[0], b.c[1] - s.c[1]) <= RAD_AMZ) { inAny = true; ev += perSite * rho / HUs[i] * area; } }); if (inAny) rows.push([ev, b.hu]); }
  return { rows, HUs }; }
function runB(m, which, perSite) {
  const sites = amzSites(m, which), { rows, HUs } = partB(H1.blocks(m).filter(b => b.hu > 0), sites, perSite);
  rows.sort((a, b) => a[0] - b[0]); const H = rows.reduce((a, r) => a + r[1], 0), q = p => { let c = 0; for (const r of rows) { c += r[1]; if (c >= p * H) return r[0]; } return rows.length ? rows[rows.length - 1][0] : 0; };
  const share = th => rows.reduce((a, r) => a + (r[0] >= th ? r[1] : 0), 0) / H;
  return { part: 'b', metro: m, sites: which, perSite, nSites: sites.length, homesInArea: H, homesPerSite: HUs, perHomePerDay: { p50: q(0.5), p90: q(0.9), p95: q(0.95), p99: q(0.99), max: rows.length ? rows[rows.length - 1][0] : 0 },
    shareAtLeastWeekly: share(1 / 7), shareAtLeastDaily: share(1), totalEventsPerDay: rows.reduce((a, r) => a + r[0] * r[1], 0) }; }
const J = []; for (const m of ['houston', 'dfw']) { for (const vol of ['FILED', 'PACE']) for (const br of ['LOW', 'HIGH']) for (const s of [1, 2, 3]) J.push(['a', m, vol, br, s]); for (const w of ['today', 'full']) for (const v of [1000, 100]) J.push(['b', m, w, v]); }
const keyOf = r => r.part === 'a' ? ['a', r.metro, r.vol, r.bracket, r.seed].join('|') : ['b', r.metro, r.sites, r.perSite].join('|');
if (require.main === module) {
  if (process.argv[2] === 'checks') { let bad = 0; const ok = (n, c, i) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + n + (i !== undefined ? ' ' + JSON.stringify(i) : '')); if (!c) bad++; };
    const L = Object.fromEntries(Object.entries(SRC).map(([k, v]) => [k, Math.round(v.L * 10) / 10]));
    ok('K1 overhead peaks 54.2 / 54.7 / 53.5 / 57.3 dBA and 6.02 dB per doubling', L.wing === 54.2 && L.amazon === 54.7 && L.zipLOW === 53.5 && L.zipHIGH === 57.3 && Math.abs(levelAt(SRC.wing, 100) - levelAt(SRC.wing, 200) - 6.02) < 0.01, L);
    const G = CN.makeGrid(2000), c = rasterEvents(G, [{ op: 'wing', sg: [[0, 100, -1000, 25, 50.3, 1000, 25, 50.3, 'cruise', 'out']] }], 'LOW');
    let maxD = 0, minMiss = Infinity; for (let k = 0; k < G.N; k++) { const d = Math.abs(G.ctr(k)[1] - 25), x = Math.abs(G.ctr(k)[0]); if (x > 900) continue; if (c[50].wing[k] > 0) maxD = Math.max(maxD, d); else minMiss = Math.min(minMiss, d); }
    ok('K2 a Wing leg at 50.3 m marks cells to about 65 m (50 dBA) and none beyond 90 m', maxD >= 50 && maxD <= 90 && minMiss >= 50, { maxMarked: maxD, nearestUnmarked: minMiss, r50: Math.round(radius(SRC.wing, 50.3, 50)) });
    const leq = AMZ_TAB.map(([ft, d]) => Math.round((selFromDNL(d) - 10 * Math.log10(LEQ_S)) * 10) / 10);
    ok('K3a Amazon delivery average levels 78.0 at 16.4 ft and 70.1 at 125 ft', leq[0] === 78.0 && leq[5] === 70.1, leq);
    { const B = []; for (let x = -15000; x <= 15000; x += 25) for (let y = -15000; y <= 15000; y += 25) B.push({ c: [x, y], hu: 0.625 });   // D1: 25 m lattice   // uniform 1,000 homes per km2
      const { rows, HUs } = partB(B, [{ c: [0, 0] }], 1000), inner = rows.filter((r, i) => true), tot = inner.reduce((a, r) => a + r[0] * r[1], 0), expv = 1000 * 1000e-6 * Math.PI * R_DEL * R_DEL;
      ok('K3b synthetic uniform 1,000 homes/km2: total events = deliveries x expected homes within 38.1 m (within 5 %)', Math.abs(tot / expv - 1) <= 0.05, { total: Math.round(tot * 10) / 10, expected: Math.round(expv * 10) / 10, homesInRadius: HUs[0] }); }
    console.log('jobs', J.length, bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); }
  const k = +process.argv[2], n = +process.argv[3]; if (!(k >= 0 && n > 0)) { console.error('usage: checks | <shard> <n>'); process.exit(2); }
  fs.mkdirSync('out/event1', { recursive: true });
  const done = new Set(); for (const f of fs.readdirSync('out/event1').filter(f => f.endsWith('.jsonl'))) for (const l of fs.readFileSync('out/event1/' + f, 'utf8').split('\n')) if (l.trim()) done.add(keyOf(JSON.parse(l)));
  for (const j of J.filter((_, i) => i % n === k)) { const kk = j.join('|'); if (done.has(kk)) continue; const r = j[0] === 'a' ? runA(j[1], j[2], j[3], j[4]) : runB(j[1], j[2], j[3]); fs.appendFileSync(`out/event1/r_${k}.jsonl`, JSON.stringify(r) + '\n'); console.log(kk, r.wall_s || ''); } }
module.exports = { SRC, radius, levelAt, rasterEvents, runA, runB, J };
