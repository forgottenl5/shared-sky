'use strict';
// RICH1 runner (planned/RICH1_PREREG.md). Amazon STX8 (Richardson) at its stated 150-250 flights a day and the filed 1,000, outbound 68.6 m,
// DIRECT vs GATE routing; daily passes per home within 1.6 km, overhead / within 150 m / within 300 m.
//   node planned/rich1_run.js checks | <shard> <n>   -> out/rich1/r_<shard>.jsonl
const fs = require('fs'), RO = require('./realops.js'), CN = require('./cumnoise1_run.js'), H1 = require('./hub1_run.js'), DR = require('./dfwreal.js'), RS = require('./realsites.js');
const val = v => typeof v === 'function' ? v() : v, HOURS = 15, CFG = { warm: 0, meas: HOURS * 3600 }, A = { wing: [46, 91], aOut: 68.6, zip: 101, aIn: 105 };
const STX8 = DR.AMAZON.find(a => a[0] === 'STX8'), P0 = DR.toXY(STX8[1], STX8[2]), R_HOMES = 1609, STEP = 25, RADII = [150, 300];
const site = rate => ({ op: 'amazon', c: P0.slice(), real: 'amazon', rate: rate / HOURS });
const tracks = (rate, seed, routing) => RO.flights(CFG, [site(rate)], seed, A, Object.assign({ metro: 'dfw', toXY: DR.toXY, lat0: val(DR.lat0), lon0: val(DR.lon0), Pk: 2, factors: { peak: false } }, routing === 'GATE' ? { gates: 'one' } : {}));
function count(fl) {   // per 50 m cell near the site: legs overhead (crossing), within 150 m, within 300 m
  const zone = 4000, G = CN.makeGrid(zone), over = new Float32Array(G.N), near = { 150: new Float32Array(G.N), 300: new Float32Array(G.N) }, st = { o: new Int32Array(G.N), 150: new Int32Array(G.N), 300: new Int32Array(G.N) };
  let tag = 0;
  for (const f of fl) { let lastLeg = null;
    for (const s of f.sg) { const [, , x0, y0, , x1, y1, , , leg] = s; if (leg !== lastLeg) { tag++; lastLeg = leg; } const L = Math.hypot(x1 - x0, y1 - y0); if (L < 1e-6) continue;
      const ns = Math.max(1, Math.ceil(L / 5));
      for (let q = 0; q <= ns; q++) { const x = x0 + (x1 - x0) * q / ns, y = y0 + (y1 - y0) * q / ns, k = G.idx(x, y); if (k >= 0 && st.o[k] !== tag) { st.o[k] = tag; over[k]++; }
        if (q % 5 !== 0 && q !== ns) continue;   // radius marking every 25 m
        for (const R of RADII) { const m = Math.ceil(R / 50) + 1, k0 = G.idx(x, y); if (k0 < 0) continue; const i0 = k0 % G.n, j0 = Math.floor(k0 / G.n);
          for (let j = j0 - m; j <= j0 + m; j++) for (let i = i0 - m; i <= i0 + m; i++) { if (i < 0 || j < 0 || i >= G.n || j >= G.n) continue; const kk = j * G.n + i; if (st[R][kk] === tag) continue; const c = G.ctr(kk);
            if (Math.hypot(c[0] - x, c[1] - y) <= R) { st[R][kk] = tag; near[R][kk]++; } } } } } }
  return { G, over, near }; }
function homes(G) { const hu = new Float64Array(G.N); for (const b of H1.blocks('dfw')) { const k = G.idx(b.c[0] - P0[0], b.c[1] - P0[1]); if (k >= 0) hu[k] += b.hu; } return hu; }
function run(rate, routing, seed) {
  const t0 = Date.now(), fl = tracks(rate, seed, routing).map(f => Object.assign({}, f, { sg: f.sg.map(s => { const t = s.slice(); t[2] -= P0[0]; t[3] -= P0[1]; t[5] -= P0[0]; t[6] -= P0[1]; return t; }) }));
  const { G, over, near } = count(fl), hu = homes(G), rows = [];
  for (let k = 0; k < G.N; k++) { if (hu[k] <= 0) continue; const d = Math.hypot(...G.ctr(k)); if (d < 200 || d > R_HOMES) continue; rows.push({ hu: hu[k], d, o: over[k], n150: near[150][k], n300: near[300][k] }); }
  const H = rows.reduce((a, r) => a + r.hu, 0), stat = f => { const v = rows.map(r => [r[f], r.hu]).sort((a, b) => a[0] - b[0]); const q = p => { let c = 0; for (const [x, w] of v) { c += w; if (c >= p * H) return x; } return v[v.length - 1][0]; };
    return { p50: q(0.5), p90: q(0.9), p99: q(0.99), max: v[v.length - 1][0], homesAt52: Math.round(v.reduce((a, [x, w]) => a + (x >= 52 ? w : 0), 0)), homesAt390: Math.round(v.reduce((a, [x, w]) => a + (x >= 390 ? w : 0), 0)) }; };
  return { rate, routing, seed, flights: fl.length, homes: Math.round(H), over: stat('o'), n150: stat('n150'), n300: stat('n300'), wall_s: (Date.now() - t0) / 1000 }; }
const J = []; for (const rate of [150, 200, 250, 1000]) for (const routing of ['DIRECT', 'GATE']) for (let s = 1; s <= 5; s++) J.push([rate, routing, s]);
if (require.main === module) {
  if (process.argv[2] === 'checks') { let bad = 0; const ok = (n, c, i) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + n + (i !== undefined ? ' ' + JSON.stringify(i) : '')); if (!c) bad++; };
    const got = [150, 200, 250, 1000].map(r => [r, tracks(r, 1, 'DIRECT').length]); ok('K1 flights per day equal the volume within 3 Poisson SD (seed 1; D1)', got.every(([r, n]) => Math.abs(n - r) <= 3 * Math.sqrt(r)), got);
    const fd = tracks(200, 1, 'DIRECT'), fg = tracks(200, 1, 'GATE'), far = f => { const sg = f.sg, c = sg.find(s => s[9] === 'out' && s[8] === 'cruise'); return c; };
    const g = RO.gatesOf(site(200), { metro: 'dfw', toXY: DR.toXY, gates: 'one' }).G[0].p, viaGate = f => f.sg.some(s => { const L = Math.hypot(s[5] - s[2], s[6] - s[3]), n = Math.max(1, Math.ceil(L / 10)); for (let q = 0; q <= n; q++) if (Math.hypot(s[2] + (s[5] - s[2]) * q / n - g[0], s[3] + (s[6] - s[3]) * q / n - g[1]) < 150) return true; return false; }), beyond = f => { const fin = f.sg.filter(s => s[9] === 'out').pop(); return Math.hypot(fin[5] - P0[0], fin[6] - P0[1]) > 1500; };
    const gb = fg.filter(beyond), db = fd.filter(beyond);
    ok('K2 GATE routes every flight beyond 1.5 km within 150 m of the gate; DIRECT flights not all (D1)', gb.every(viaGate) && db.filter(viaGate).length < db.length / 2, { gateBeyond: gb.length, gateVia: gb.filter(viaGate).length, directVia: db.filter(viaGate).length });
    const zs = { out: new Set(), in: new Set() }; for (const f of fd) for (const s of f.sg) if (s[8] === 'cruise' && (s[9] === 'out' || s[9] === 'in')) zs[s[9]].add(Math.round(s[4] * 10) / 10);
    ok('K3 outbound cruise at 68.6 m, return at 105 m', [...zs.out].every(z => z === 68.6) && [...zs.in].every(z => z === 105), { out: [...zs.out], in: [...zs.in] });
    console.log('jobs', J.length, bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); }
  const k = +process.argv[2], n = +process.argv[3]; if (!(k >= 0 && n > 0)) { console.error('usage: checks | <shard> <n>'); process.exit(2); }
  fs.mkdirSync('out/rich1', { recursive: true });
  const done = new Set(); for (const f of fs.readdirSync('out/rich1').filter(f => f.endsWith('.jsonl'))) for (const l of fs.readFileSync('out/rich1/' + f, 'utf8').split('\n')) if (l.trim()) { const r = JSON.parse(l); done.add([r.rate, r.routing, r.seed].join('|')); }
  for (const j of J.filter((_, i) => i % n === k)) { if (done.has(j.join('|'))) continue; const r = run(...j); fs.appendFileSync(`out/rich1/r_${k}.jsonl`, JSON.stringify(r) + '\n'); console.log(j.join(' '), r.wall_s, 'max150', r.n150.max); } }
module.exports = { run, J, tracks };
