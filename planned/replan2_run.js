'use strict';
// REPLAN2 runner (planned/REPLAN2_PREREG.md): REPLAN1's runner with height moves checked on cruise segments only (replan.js opt.cruiseBand).
// Copied from planned/replan1_run.js; differences: ARMS, the cruiseBand option, jobs, output folder and checks K1-K2.
// REPLAN1 runner (planned/REPLAN1_PREREG.md). PHYS1's realistic model at filed volume; when a shared plan clashes, try other heights inside the
// company's filed band (FLEX) and / or a sideways detour (DET) before waiting; cancel after 20 min as before.
//   node planned/replan1_run.js checks | <shard> <n>   -> out/replan2/c_<shard>.jsonl
// BASE rows (no alternatives) are CAPACITY1's stored k = 1 rows (identical by check K1).
const fs = require('fs'), path = require('path');
let src = fs.readFileSync(path.join(__dirname, 'phys1_run.js'), 'utf8'); src = src.slice(0, src.indexOf('\nconst J = [];'));
const M0 = {}; new Function('require', '__dirname', 'module', src + '\nmodule.exports = { c, MET, RO };')(require, __dirname, M0);
const { c, MET, RO } = M0.exports;
const X = require('./coordx.js'), W = require('./wind.js'), RP = require('./replan.js');
const OPS = ['wing', 'zipline', 'amazon'], BANDS = { wing: [46, 91], amazon: [55, 115], zipline: [101, 101] }, DET = 300;   // filed bands as INTENT1; Zipline files one height
const ARMS = { FLEX2: { flex: true, cruise: true }, BOTH2: { flex: true, det: true, cruise: true }, NONE: {} };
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
  LASTR = RP.check(cfg, fl, vol, Object.assign({}, opt, { flex: MODE.flex ? BANDS : opt.flex, alts: MODE.det ? detours : null, cruiseBand: !!MODE.cruise })); LASTR.planned = new Map(fl.map(f => [f.id, f])); return LASTR; };
function run(m, hk, vol, arm, seed) { MODE = ARMS[arm]; LASTR = null;
  try { const r = c(m, hk, seed, vol, {}), cfg = MET[m].cfg, use = {}, extra = { n: 0, sum: 0 };
    for (const op of OPS) use[op] = { accepted: 0, own: 0, flex: 0, det: 0 };
    for (const [id, D] of LASTR.delays) { const f = LASTR.planned.get(id); if (D === null || f.t0 < cfg.warm || f.t0 >= cfg.warm + cfg.meas) continue;
      const u = use[f.op], k = LASTR.kind.get(id) || 'own'; u.accepted++; u[k]++;
      if (k === 'det') { extra.n++; extra.sum += hlen(LASTR.chosen.get(id)) / hlen(f) - 1; } }
    return Object.assign(r, { part: 'c', arm, use, detourExtra: extra.n ? +(extra.sum / extra.n).toFixed(4) : null }); }
  finally { MODE = null; } }
const LAY = [['A0', 'N2'], ['A2', 'N2'], ['G1', 'V135']], J = [];
for (const m of ['houston', 'dfw']) for (const s of [1, 2, 3]) for (const [h, v] of LAY) for (const a of ['FLEX2', 'BOTH2']) J.push([m, h, v, a, s]);
const keyOf = r => [r.metro, r.heights, r.vol, r.arm, r.seed];
if (require.main === module) {
  if (process.argv[2] === 'checks') { let bad = 0; const ok = (n, cc, i) => { console.log((cc ? 'ok  ' : 'FAIL') + ' ' + n + (i !== undefined ? ' ' + JSON.stringify(i) : '')); if (!cc) bad++; };
    const rd = d => fs.readdirSync(d).filter(f => f.endsWith('.jsonl')).flatMap(f => fs.readFileSync(path.join(d, f), 'utf8').split('\n').filter(Boolean).map(JSON.parse));
    const cap = rd('out/capacity1').find(x => x.part === 'c' && x.metro === 'houston' && x.heights === 'A2' && x.vol === 'N2' && x.seed === 1 && x.axis === 'k' && x.x === 1), r0 = run('houston', 'A2', 'N2', 'NONE', 1);
    ok('K1 new check with no alternatives reproduces CAPACITY1 k = 1 (Houston A2 N2 seed 1)', cap && JSON.stringify(r0.cost) === JSON.stringify(cap.cost), [r0.cost.all.delayed, cap && cap.cost.all.delayed]);
    for (const m of ['houston', 'dfw']) { const cfg = MET[m].cfg, S = MET[m].R.sites(cfg, 1), R = MET[m].R, base = { metro: m, toXY: R.toXY, lat0: typeof R.lat0 === 'function' ? R.lat0() : R.lat0, lon0: typeof R.lon0 === 'function' ? R.lon0() : R.lon0, Pk: 2, factors: {} };
      const B = F0(cfg, S, 1, { wing: [46, 71], aOut: 81, zip: 101, aIn: 115 }, base), wing = B.filter(f => f.op === 'wing').slice(0, 500), amz = B.filter(f => f.op === 'amazon').slice(0, 500);
      const sameWing = wing.every(f => JSON.stringify(RP.movesCruise(f, BANDS.wing)) === JSON.stringify(X.moves(f, BANDS.wing)));
      const amzOK = amz.every(f => { const m2 = RP.movesCruise(f, BANDS.amazon); return m2.length > 1 && m2.every(d => d <= 0 && d >= -26); }), amzOld = amz.every(f => X.moves(f, BANDS.amazon).length === 1);
      ok(`K2 ${m} cruise-only band: Wing moves unchanged; Amazon (A2: 81 / 115 m) may now move down by up to 26 m, and could not before`, sameWing && amzOK && amzOld, [sameWing, amzOK, amzOld]); }
    console.log('jobs', J.length, bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); }
  const k = +process.argv[2], n = +process.argv[3]; if (!(k >= 0 && n > 0)) { console.error('usage: checks | <shard> <n>'); process.exit(2); }
  fs.mkdirSync('out/replan2', { recursive: true });
  const done = new Set(); for (const f of fs.readdirSync('out/replan2').filter(f => f.endsWith('.jsonl'))) for (const l of fs.readFileSync('out/replan2/' + f, 'utf8').split('\n')) if (l.trim()) done.add(keyOf(JSON.parse(l)).join('|'));
  for (const j of J.filter((_, i) => i % n === k)) { if (done.has(j.join('|'))) continue; const t = Date.now(), r = run(j[0], j[1], j[2], j[3], j[4]); r.wall_s = (Date.now() - t) / 1000; fs.appendFileSync(`out/replan2/c_${k}.jsonl`, JSON.stringify(r) + '\n'); console.log(j.join(' '), r.wall_s); } }
module.exports = { run, J };
