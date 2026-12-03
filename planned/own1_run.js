'use strict';
// OWN1 runner (planned/OWN1_PREREG.md). INTENT2's cost runner (INTENT1's one(), mode 'own') with the check swapped for planned/ownx.js when a
// company's own flights are checked (site exclusion on). Cross-company checking ('cross') is unchanged.
//   node planned/own1_run.js checks | <shard> <n>   -> out/own1/c_<shard>.jsonl
const fs = require('fs'), path = require('path'), X = require('./coordx.js'), OX = require('./ownx.js');
const ORIG = X.check; X.check = (cfg, fl, vol, opt = {}) => opt.own ? OX.check(cfg, fl, vol, Object.assign({}, opt, { site: true })) : ORIG(cfg, fl, vol, opt);
function load(file, cutAt, exp) { let src = fs.readFileSync(path.join(__dirname, file), 'utf8'); src = src.slice(0, src.indexOf(cutAt));
  const M = {}; new Function('require', '__dirname', 'module', src + `\nmodule.exports = { ${exp} };`)(require, __dirname, M); return M.exports; }
const I2 = load('intent2_run.js', '\nconst J = [];', 'one, H');
I2.H.G1 = { wing: [46, 46], aOut: 73.5, zip: 101, aIn: 73.5 };   // GAP1's layout
Object.assign(X.VOL, { V135: { w: 10, v: 13.5, h0: 10, g: 0.05 } });
const J = [];
for (const m of ['houston', 'dfw']) for (let s = 1; s <= 5; s++) { for (const h of ['A2', 'M1', 'G1']) for (const v of ['N1', 'V135', 'N2']) J.push([m, h, s, v, 'own']); J.push([m, 'A2', s, 'V135', 'cross']); }
const run = j => Object.assign({ part: 'c' }, I2.one(j[0], j[1], j[2], j[3], j[4], false));
const keyOf = r => [r.metro, r.heights, r.seed, r.vol, r.mode];
if (process.argv[2] === 'checks') { let bad = 0; const ok = (n, c, i) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + n + (i !== undefined ? ' ' + JSON.stringify(i) : '')); if (!c) bad++; };
  const rd = d => fs.readdirSync(d).filter(f => f.endsWith('.jsonl')).flatMap(f => fs.readFileSync(path.join(d, f), 'utf8').split('\n').filter(Boolean).map(JSON.parse));
  const t = require('child_process').spawnSync('node', ['planned/test_ownx.js'], { encoding: 'utf8' }), t2 = require('child_process').spawnSync('node', ['planned/test_coordx.js'], { encoding: 'utf8' });
  ok('K1 planned/test_ownx.js and planned/test_coordx.js pass', t.status === 0 && t2.status === 0);
  const I = rd('out/intent2'), o = I.find(x => x.part === 'c' && x.metro === 'houston' && x.heights === 'M1' && x.seed === 1 && x.vol === 'N2'), r = I2.one('houston', 'M1', 1, 'N2', 'cross', false);
  ok('K2 cross-company checking unchanged: reproduces INTENT2 M1 N2 (Houston seed 1)', o && JSON.stringify(r.cost) === JSON.stringify(o.cost), [r.cost.all.delayed, o && o.cost.all.delayed]);
  const G = rd('out/gap1'), g = G.find(x => x.part === 'c' && x.metro === 'dfw' && x.heights === 'G1' && x.seed === 1 && x.vol === 'V135'), rg = I2.one('dfw', 'G1', 1, 'V135', 'cross', false);
  ok('K3 G1 and V135 match GAP1 (DFW seed 1, cross)', g && JSON.stringify(rg.cost) === JSON.stringify(g.cost), [rg.cost.all.delayed, g && g.cost.all.delayed]);
  const t0 = Date.now(), w = I2.one('houston', 'G1', 1, 'N1', 'own', false);
  ok('K4 own-company run completes and checks every company', ['wing', 'zipline', 'amazon'].every(k => w.cost[k] && w.cost[k].n > 0) && w.mode === 'own', { held: w.cost.all.delayed + w.cost.all.cancelled, n: w.cost.all.n, s: (Date.now() - t0) / 1000 });
  console.log('jobs', J.length, bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); }
const k = +process.argv[2], n = +process.argv[3]; if (!(k >= 0 && n > 0)) { console.error('usage: checks | <shard> <n>'); process.exit(2); }
fs.mkdirSync('out/own1', { recursive: true });
const done = new Set(); for (const f of fs.readdirSync('out/own1').filter(f => f.endsWith('.jsonl'))) for (const l of fs.readFileSync('out/own1/' + f, 'utf8').split('\n')) if (l.trim()) done.add(keyOf(JSON.parse(l)).join('|'));
for (const j of J.filter((_, i) => i % n === k)) { if (done.has(j.join('|'))) continue; const t = Date.now(), r = run(j); r.wall_s = (Date.now() - t) / 1000; fs.appendFileSync(`out/own1/c_${k}.jsonl`, JSON.stringify(r) + '\n'); console.log(j.join(' '), r.wall_s); }
