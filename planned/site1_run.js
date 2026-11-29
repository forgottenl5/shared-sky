'use strict';
// SITE1 runner (planned/SITE1_PREREG.md). One row per hub at a real location: the numbers a city would ask for.
//   node planned/site1_run.js checks | run     -> out/site1/sites.json
// Reuses planned/hub1_run.js (blocks, peak-hour counting) and planned/cumnoise1_run.js (sites, grid, receivers). FILED volumes, seeds 1-3.
const fs = require('fs'), H = require('./hub1_run.js'), CN = require('./cumnoise1_run.js'), RS = require('./realsites.js');
const OPS = ['wing', 'zipline', 'amazon'], FT = 0.3048, R1K = 1000, TH = [4, 12];
const KEY = { houston: 'hou', dfw: 'dfw' }, FILE = { houston: 'data/walmart_houston_osm.json', dfw: 'data/walmart_dfw_osm.json' };
function storeOf(m, c) { const R = H.MET[m]; let best = null, bd = Infinity;
  for (const e of JSON.parse(fs.readFileSync(FILE[m], 'utf8')).elements) { const t = e.tags || {}, la = e.lat !== undefined ? e.lat : e.center && e.center.lat, lo = e.lon !== undefined ? e.lon : e.center && e.center.lon; if (la === undefined) continue;
    const p = R.toXY(la, lo), d = Math.hypot(p[0] - c[0], p[1] - c[1]); if (d < bd) { bd = d; best = { ref: t['ref:walmart'] || t.ref || 'osm' + e.id, name: t.name || 'Walmart', city: t['addr:city'] || '', zip: t['addr:postcode'] || '', d: Math.round(d) }; } }
  return best; }
function siteRows(m) {   // real hubs (seed-independent) with HUB1 part B numbers
  const B = H.runB(m).hubs, { S } = CN.sitesFor(m, 1, 'FILED'), real = S.filter(s => s.real && s.real !== 'random');
  return real.map((s, i) => { const b = B[i], R = H.MET[m]; const id = s.op === 'amazon' ? { ref: R.AMAZON.find(a => { const p = R.toXY(a[1], a[2]); return Math.hypot(p[0] - s.c[0], p[1] - s.c[1]) < 5; })[0], name: 'Amazon site', city: '', zip: '' } : storeOf(m, s.c);
    return { metro: m, op: s.op, real: s.real, id, c: s.c, own65ft: b.own65ft, hu200: b.r200.hu, huOwn65: b.own65 ? b.own65.hu : null, hu611: b.r611.hu, nearestHousingFt: b.nearestHousingFt }; }); }
function burden(m, rows, seed) {   // per hub: homes within 1 km at >= 4 and >= 12 passes in the peak hour, and passes by company over those homes
  const { zone, S } = CN.sitesFor(m, seed, 'FILED'), fl = H.peakTracks(m, seed, S), G = CN.makeGrid(zone), cnt = {};
  for (const op of OPS) cnt[op] = new Float32Array(G.N); H.rasterTimed(G, fl, cnt); const ok = CN.receiverMask(G, S), hu = new Float64Array(G.N);
  for (const b of H.blocks(m)) { const k = G.idx(b.c[0], b.c[1]); if (k >= 0) hu[k] += b.hu; }
  return rows.map(r => { const out = { hu4: 0, hu12: 0, busiest: 0, passesByOp: { wing: 0, zipline: 0, amazon: 0 } }, rr = Math.ceil(R1K / 50), k0 = G.idx(r.c[0], r.c[1]); if (k0 < 0) return out;
    const i0 = k0 % G.n, j0 = Math.floor(k0 / G.n);
    for (let j = j0 - rr; j <= j0 + rr; j++) for (let i = i0 - rr; i <= i0 + rr; i++) { if (i < 0 || j < 0 || i >= G.n || j >= G.n) continue; const k = j * G.n + i; if (!ok[k]) continue; const c = G.ctr(k); if (Math.hypot(c[0] - r.c[0], c[1] - r.c[1]) > R1K) continue;
      const tot = cnt.wing[k] + cnt.zipline[k] + cnt.amazon[k]; if (tot > out.busiest) out.busiest = tot;
      if (tot >= 4) { out.hu4 += hu[k]; OPS.forEach(op => out.passesByOp[op] += cnt[op][k] * hu[k]); } if (tot >= 12) out.hu12 += hu[k]; }
    return out; }); }
function run() { const all = [];
  for (const m of ['houston', 'dfw']) { const rows = siteRows(m), per = [1, 2, 3].map(s => burden(m, rows, s));
    rows.forEach((r, i) => { const x = per.map(p => p[i]), mean = f => x.reduce((a, b) => a + f(b), 0) / x.length, pb = {}; OPS.forEach(op => pb[op] = mean(b => b.passesByOp[op]));
      const tot = OPS.reduce((a, op) => a + pb[op], 0); Object.assign(r, { hu4: Math.round(mean(b => b.hu4)), hu12: Math.round(mean(b => b.hu12)), busiest: +mean(b => b.busiest).toFixed(1), otherShare: tot > 0 ? +(1 - pb[r.op] / tot).toFixed(3) : null }); delete r.c; all.push(r); }); }
  return all; }
if (require.main === module) {
  if (process.argv[2] === 'checks') { let bad = 0; const ok = (n, c, i) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + n + (i !== undefined ? ' ' + JSON.stringify(i) : '')); if (!c) bad++; };
    const rows = ['houston', 'dfw'].flatMap(siteRows), hubB = ['houston', 'dfw'].flatMap(m => H.runB(m).hubs);
    ok('K1 197 real hubs, same order and numbers as HUB1 part B', rows.length === 197 && rows.every((r, i) => r.hu200 === hubB[i].r200.hu && r.hu611 === hubB[i].r611.hu), rows.length);
    const st = rows.filter(r => r.real === 'walmart'); ok('K2 every Walmart-store hub matches a mapped Walmart store within 50 m (operating Wing nests keep their own coordinates)', st.every(r => r.id && r.id.d <= 50), st.filter(r => !(r.id && r.id.d <= 50)).length);
    const codes = new Set([...H.MET.houston.AMAZON, ...H.MET.dfw.AMAZON].map(a => a[0])), am = rows.filter(r => r.op === 'amazon');
    ok('K3 every Amazon hub matches one of its filed site codes', am.length === 11 && am.every(r => codes.has(r.id.ref)), am.map(r => r.id.ref));
    process.exit(bad ? 1 : 0); }
  if (process.argv[2] === 'run') { fs.mkdirSync('out/site1', { recursive: true }); const t = Date.now(), all = run(); fs.writeFileSync('out/site1/sites.json', JSON.stringify(all)); console.log('sites', all.length, (Date.now() - t) / 1000, 's'); } }
module.exports = { run };
