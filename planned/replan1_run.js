'use strict';
// REPLAN1 runner (planned/REPLAN1_PREREG.md). PHYS1's realistic model at filed volume; when a shared plan clashes, try other heights inside the
// company's filed band (FLEX) and / or a sideways detour (DET) before waiting; cancel after 20 min as before.
//   node planned/replan1_run.js checks | <shard> <n>   -> out/replan1/c_<shard>.jsonl
// BASE rows (no alternatives) are CAPACITY1's stored k = 1 rows (identical by check K1).
const fs = require('fs'), path = require('path');
let src = fs.readFileSync(path.join(__dirname, 'phys1_run.js'), 'utf8'); src = src.slice(0, src.indexOf('\nconst J = [];'));
const M0 = {}; new Function('require', '__dirname', 'module', src + '\nmodule.exports = { c, MET, RO };')(require, __dirname, M0);
const { c, MET, RO } = M0.exports;
const X = require('./coordx.js'), W = require('./wind.js'), RP = require('./replan.js');
const OPS = ['wing', 'zipline', 'amazon'], BANDS = { wing: [46, 91], amazon: [55, 115], zipline: [101, 101] }, DET = 300;   // filed bands as INTENT1; Zipline files one height
const ARMS = { FLEX: { flex: true }, DET: { det: true }, BOTH: { flex: true, det: true }, NONE: {} };
let MODE = null, ARGS = new Map(), LASTH = null, LASTR = null;
const F0 = RO.flights; RO.flights = (cfg, S, seed, A, o) => { if (!MODE) return F0(cfg, S, seed, A, o); const fl = F0(cfg, S, seed, A, Object.assign({}, o, { keepArgs: true })); ARGS = new Map(fl.map(f => [f.id, f])); return fl; };
const R0 = W.retime; W.retime = (f, h) => { LASTH = h; return R0(f, h); };   // remembers the planning wind (the check runs after the planned copies are made)
const hlen = f => f.sg.reduce((a, s) => a + Math.hypot(s[5] - s[2], s[6] - s[3]), 0);
function rebuild(f0, via) { const a = f0.args;
  if (f0.op === 'wing') return RO.wingFlight(f0.t0, a.pad, a.cust, a.h, via, true);
  if (f0.op === 'amazon') return RO.amazonFlight(f0.t0, a.pad, a.cust, a.ho, a.hi, via);
  return RO.ziplineFlight(f0.t0, a.pad, a.box, a.cust, a.hz, via, a.dfw, a.prof); }
function detours(f) { const f0 = ARGS.get(f.id); if (!f0 || !f0.args || f0.args.via) return [];   // flights already detouring around an airport keep that route
  const { pad, cust } = f0.args, dx = cust[0] - pad[0], dy = cust[1] - pad[1], L0 = Math.hypot(dx, dy); if (L0 < 1000) return [];
  const mid = [(pad[0] + cust[0]) / 2, (pad[1] + cust[1]) / 2], px = -dy / L0, py = dx / L0, out = [];
  for (const s of [1, -1]) { const sg = rebuild(f0, [mid[0] + s * DET * px, mid[1] + s * DET * py]); if (!sg) continue;
    const g = R0({ id: f.id, op: f.op, t0: f.t0, sg, end: sg[sg.length - 1][0] + sg[sg.length - 1][1] }, LASTH); out.push({ kind: 'det', f: g }); }
  return out; }
const XC = X.check; X.check = (cfg, fl, vol, opt) => { if (!MODE) return XC(cfg, fl, vol, opt);
  LASTR = RP.check(cfg, fl, vol, Object.assign({}, opt, { flex: MODE.flex ? BANDS : opt.flex, alts: MODE.det ? detours : null })); LASTR.planned = new Map(fl.map(f => [f.id, f])); return LASTR; };
function run(m, hk, vol, arm, seed) { MODE = ARMS[arm]; LASTR = null;
  try { const r = c(m, hk, seed, vol, {}), cfg = MET[m].cfg, use = {}, extra = { n: 0, sum: 0 };
    for (const op of OPS) use[op] = { accepted: 0, own: 0, flex: 0, det: 0 };
    for (const [id, D] of LASTR.delays) { const f = LASTR.planned.get(id); if (D === null || f.t0 < cfg.warm || f.t0 >= cfg.warm + cfg.meas) continue;
      const u = use[f.op], k = LASTR.kind.get(id) || 'own'; u.accepted++; u[k]++;
      if (k === 'det') { extra.n++; extra.sum += hlen(LASTR.chosen.get(id)) / hlen(f) - 1; } }
    return Object.assign(r, { part: 'c', arm, use, detourExtra: extra.n ? +(extra.sum / extra.n).toFixed(4) : null }); }
  finally { MODE = null; } }
const LAY = [['A0', 'N2'], ['A2', 'N2'], ['G1', 'V135']], J = [];
for (const m of ['houston', 'dfw']) for (const s of [1, 2, 3]) for (const [h, v] of LAY) for (const a of ['FLEX', 'DET', 'BOTH']) J.push([m, h, v, a, s]);
const keyOf = r => [r.metro, r.heights, r.vol, r.arm, r.seed];
if (require.main === module) {
  if (process.argv[2] === 'checks') { let bad = 0; const ok = (n, cc, i) => { console.log((cc ? 'ok  ' : 'FAIL') + ' ' + n + (i !== undefined ? ' ' + JSON.stringify(i) : '')); if (!cc) bad++; };
    const rd = d => fs.readdirSync(d).filter(f => f.endsWith('.jsonl')).flatMap(f => fs.readFileSync(path.join(d, f), 'utf8').split('\n').filter(Boolean).map(JSON.parse));
    const cap = rd('out/capacity1').find(x => x.part === 'c' && x.metro === 'houston' && x.heights === 'A2' && x.vol === 'N2' && x.seed === 1 && x.axis === 'k' && x.x === 1), r0 = run('houston', 'A2', 'N2', 'NONE', 1);
    ok('K1 new check with no alternatives reproduces CAPACITY1 k = 1 (Houston A2 N2 seed 1)', cap && JSON.stringify(r0.cost) === JSON.stringify(cap.cost), [r0.cost.all.delayed, cap && cap.cost.all.delayed]);
    for (const m of ['houston', 'dfw']) { const cfg = MET[m].cfg, S = MET[m].R.sites(cfg, 1), R = MET[m].R, base = { metro: m, toXY: R.toXY, lat0: typeof R.lat0 === 'function' ? R.lat0() : R.lat0, lon0: typeof R.lon0 === 'function' ? R.lon0() : R.lon0, Pk: 2, factors: {} };
      const A = F0(cfg, S, 1, { wing: [46, 71], aOut: 81, zip: 101, aIn: 115 }, base), B = F0(cfg, S, 1, { wing: [46, 71], aOut: 81, zip: 101, aIn: 115 }, Object.assign({}, base, { keepArgs: true }));
      ok(`K2 ${m} recording build inputs leaves every flight unchanged`, A.length === B.length && A.every((f, i) => JSON.stringify(f.sg) === JSON.stringify(B[i].sg)), [A.length, B.length]);
      let same = 0, tried = 0; for (const op of OPS) for (const f of B.filter(x => x.op === op).slice(0, 200)) { tried++; const sg = rebuild(f, f.args.via); if (sg && JSON.stringify(sg) === JSON.stringify(f.sg)) same++; }
      ok(`K3 ${m} rebuilding from the recorded inputs reproduces the flight exactly (600 flights)`, same === tried, [same, tried]);
      ARGS = new Map(B.map(f => [f.id, f])); LASTH = W.hourWind(4000); let withAlt = 0, off = 0, longer = 0, n = 0;
      for (const f of B.slice(0, 2000)) { n++; const d = detours(R0(f, LASTH)); if (d.length) withAlt++;
        for (const a of d) { if (hlen(a.f) > hlen(f)) longer++; } const f0 = f; if (d.length && !f0.args.via) { const { pad, cust } = f0.args, mid = [(pad[0] + cust[0]) / 2, (pad[1] + cust[1]) / 2];
          const pts = d[0].f.sg.map(s => [s[5], s[6]]), dm = Math.min(...pts.map(p => Math.hypot(p[0] - mid[0], p[1] - mid[1]))); if (Math.abs(dm - DET) > 60) off++; } }
      ok(`K4 ${m} at least half the flights get detour alternatives; each passes about 300 m from the midpoint and is longer`, withAlt / n >= 0.5 && off === 0 && longer === 2 * withAlt, [withAlt, n, off, longer]); }
    console.log('jobs', J.length, bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); }
  const k = +process.argv[2], n = +process.argv[3]; if (!(k >= 0 && n > 0)) { console.error('usage: checks | <shard> <n>'); process.exit(2); }
  fs.mkdirSync('out/replan1', { recursive: true });
  const done = new Set(); for (const f of fs.readdirSync('out/replan1').filter(f => f.endsWith('.jsonl'))) for (const l of fs.readFileSync('out/replan1/' + f, 'utf8').split('\n')) if (l.trim()) done.add(keyOf(JSON.parse(l)).join('|'));
  for (const j of J.filter((_, i) => i % n === k)) { if (done.has(j.join('|'))) continue; const t = Date.now(), r = run(j[0], j[1], j[2], j[3], j[4]); r.wall_s = (Date.now() - t) / 1000; fs.appendFileSync(`out/replan1/c_${k}.jsonl`, JSON.stringify(r) + '\n'); console.log(j.join(' '), r.wall_s); } }
module.exports = { run, J };
