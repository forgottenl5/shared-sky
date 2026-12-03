'use strict';
// Runner for VSTRAT_PREREG.md. node planned/vstrat_run.js checks | <shard> <n>   (RESUME=1 skips jobs already written)
const fs = require('fs'), L = require('../lab/lab_engine.js');
const MET = { houston: { R: require('./houreal.js'), cfg: { half: 34000 + 17000, zone: 34000, warm: 3600, meas: 7200 } },
  dfw: { R: require('./dfwreal.js'), cfg: { half: 40000 + 17000, zone: 40000, warm: 3600, meas: 7200 } } };
const BAND = [46, 115], LAYERS = [46, 61, 76, 91, 106];
const H = { S1: { wing: [46, 91], aOut: 69, zip: 101, aIn: [85, 115] },        // as filed, best-sourced Amazon (HEADLINE2 S1)
  A2: { wing: [46, 71], aOut: 81, zip: 101, aIn: 115 },                         // each company its own height (HEADLINE2 A2)
  FREE: { wing: BAND, aOut: BAND, zip: BAND, aIn: BAND },                       // Melgosa et al. free route: any height in the common band, every flight and leg
  SHARED: { wing: BAND, aOut: BAND, zip: BAND, aIn: BAND, layers: LAYERS } };   // Melgosa et al. layered: snapped to shared layers 15 m apart
const TH = [['v10', 30, 10], ['m20', 20, 5]];                                   // v10 = the headline rule; m20 = Melgosa et al. (20 m / 5 m)
const EXCL = 50;                                                                // Melgosa et al. ignore conflicts within 50 m of a distribution centre
function one(m, arm, seed) {
  const cfg = MET[m].cfg, S = MET[m].R.sites(cfg, seed), fl = L.flights(cfg, S, seed, H[arm]);
  const G = new Map(), C = 100, gk = (x, y) => Math.floor(x / C) * 100003 + Math.floor(y / C);
  for (const s of S) { const k = gk(s.c[0], s.c[1]); if (!G.has(k)) G.set(k, []); G.get(k).push(s.c); }
  const nearSite = (x, y) => { const ix = Math.floor(x / C), iy = Math.floor(y / C);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const c of G.get((ix + a) * 100003 + iy + b) || []) if (Math.hypot(x - c[0], y - c[1]) < EXCL) return true; return false; };
  const x50 = {}, add = k => { x50[k] = (x50[k] || 0) + 1; };
  const onMeet = (nm, A, B) => { if (nearSite((A[2] + B[2]) / 2, (A[3] + B[3]) / 2)) return; add(`${nm}|${A[1] !== B[1] ? 'cross' : 'same'}`); };
  const b = L.count(cfg, fl, { sub: 4, tEnd: cfg.warm + cfg.meas, th: TH, onMeet }), g = (o, k) => o[k] || 0, pairs = {};
  for (const k in b) { const q = k.match(/^v10\|pair\|(.+)$/); if (q) pairs[q[1]] = b[k]; }
  return { metro: m, arm, seed, flights: fl.length,
    v10_cross: g(b, 'v10|cross'), v10_same: g(b, 'v10|same'), m20_cross: g(b, 'm20|cross'), m20_same: g(b, 'm20|same'),
    v10_cross_x50: g(x50, 'v10|cross'), v10_same_x50: g(x50, 'v10|same'), m20_cross_x50: g(x50, 'm20|cross'), m20_same_x50: g(x50, 'm20|same'), pairs_v10: pairs };
}
const J = []; for (const m of ['houston', 'dfw']) for (const arm of ['S1', 'A2', 'FREE', 'SHARED']) for (let seed = 1; seed <= 10; seed++) J.push([m, arm, seed]);
if (process.argv[2] === 'checks') {
  // K1: S1 and A2 reproduce HEADLINE2 (seed 1: Houston S1 v10 70; DFW A2 v10 13). K2: level-flight heights per arm.
  const k1 = [['houston', 'S1', 70], ['dfw', 'A2', 13]].map(([m, arm, want]) => { const r = one(m, arm, 1); console.log('K1', m, arm, 'v10_cross', r.v10_cross, 'want', want); return r.v10_cross === want; });
  const cfg = MET.houston.cfg, S = MET.houston.R.sites(cfg, 1); let k2 = true;
  for (const arm of ['FREE', 'SHARED']) { const lv = new Set(); for (const f of L.flights(cfg, S, 1, H[arm])) for (const s of f.sg) if (s[4] === s[7] && s[4] > 20) lv.add(Math.round(s[4]));
    const ok = arm === 'FREE' ? [...lv].every(z => z >= BAND[0] && z <= BAND[1]) : [...lv].every(z => LAYERS.includes(z)); k2 = k2 && ok; console.log('K2', arm, lv.size, 'levels', Math.min(...lv) + '-' + Math.max(...lv), ok ? 'ok' : 'BAD'); }
  console.log('jobs', J.length, k1.every(Boolean) && k2 ? 'CHECKS PASS' : 'CHECKS FAIL');
} else {
  const k = +process.argv[2], n = +process.argv[3]; fs.mkdirSync('out/vstrat', { recursive: true });
  let JJ = J; if (process.env.RESUME) { const done = new Set(); for (const f of fs.readdirSync('out/vstrat')) for (const l of fs.readFileSync('out/vstrat/' + f, 'utf8').split('\n')) if (l.trim()) { const r = JSON.parse(l); done.add(r.metro + r.arm + r.seed); } JJ = J.filter(j => !done.has(j.join(''))); }
  for (const j of JJ.filter((_, i) => i % n === k)) { const t = Date.now(), r = one(...j); r.wall_s = (Date.now() - t) / 1000; fs.appendFileSync(`out/vstrat/runs_${k}.jsonl`, JSON.stringify(r) + '\n'); }
}
