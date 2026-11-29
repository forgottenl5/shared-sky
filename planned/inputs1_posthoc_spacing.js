'use strict';
// INPUTS1 POST-HOC (written after the study results, labelled as such in INPUTS1_RESULTS): COMM with commercially placed sites kept >= 2 km
// from every other placed site and every known site, to measure how much of COMM's rise comes from clustering in fragmented retail polygons.
//   node planned/inputs1_posthoc_spacing.js -> out/inputs1_posthoc_spacing.json
const fs = require('fs'), I = require('./inputs1_run.js'), CN = require('./cumnoise1_run.js'), H1 = require('./hub1_run.js');
const src = fs.readFileSync(__dirname + '/inputs1_run.js', 'utf8'), body = src.slice(src.indexOf('function run('), src.indexOf('const SEEDS'));
function rng(seed) { let s = (seed * 2654435761 + 70001) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function spaced(m, seed) { const base = CN.sitesFor(m, seed, 'FILED'), P = I.areas(m), r = rng(seed), used = new Set(), keep = base.S.filter(s => s.real !== 'random').map(s => s.c);
  const S = base.S.map(s => { if (s.real !== 'random') return s; for (let tries = 0; tries < 20000; tries++) { let tot = 0; for (let i = 0; i < P.length; i++) if (!used.has(i)) tot += P[i].a; let u = r() * tot, k = 0;
      for (; k < P.length; k++) { if (used.has(k)) continue; u -= P[k].a; if (u <= 0) break; } used.add(k); if (keep.every(c => Math.hypot(c[0] - P[k].c[0], c[1] - P[k].c[1]) >= 2000)) { keep.push(P[k].c); return Object.assign({}, s, { c: P[k].c.slice(), placed: 'osm:' + P[k].id }); } }
    throw new Error('no spaced area'); });
  return { zone: base.zone, S }; }
const run = new Function('CN', 'H1', 'sitesArm', 'OPS', 'TH', body + '; return run;')(CN, H1, (m, seed) => spaced(m, seed), ['wing', 'zipline', 'amazon'], [4, 12, 30]);
const out = []; for (const m of ['houston', 'dfw']) for (let seed = 1; seed <= 10; seed++) { const r = run(m, 'COMM_SPACED', seed); out.push(r); console.log(m, seed, r.levels[4].pop, r.levels[12].pop); }
fs.writeFileSync('out/inputs1_posthoc_spacing.json', JSON.stringify(out));
const mean = (m, t) => out.filter(r => r.metro === m).reduce((a, r) => a + r.levels[t].pop, 0) / 10;
for (const m of ['houston', 'dfw']) console.log(m, 'COMM_SPACED mean people >= 4/h', Math.round(mean(m, 4)), '>= 12/h', Math.round(mean(m, 12)), '>= 30/h', Math.round(mean(m, 30)));
