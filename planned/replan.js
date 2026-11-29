'use strict';
// REPLAN1 (planned/REPLAN1_PREREG.md): planned/coordx.js check() where, at each delay step, a flight may also try alternatives before waiting:
//   opt.alts(f) -> [{ kind, f: alternative planned flight }] tried in order after the flight's own plan (and after opt.flex height moves, as coordx).
// With no opt.alts it is coordx.check exactly (checked by test K1 in planned/replan1_run.js).
const L = require('../lab/lab_engine.js'), C = require('./coord.js'), X = require('./coordx.js');
const BUCKET = 60, STEP = 30, TRIES = 40, CELL = 1000;
// REPLAN2 opt-in (opt.cruiseBand = true): a height move must keep the flight's cruise segments (phase 'cruise') inside the band; climbs and descents
// move with it (points above 20 m, as coordx.moved). Without it, coordx.moves (every point above 20 m must stay in the band) as in REPLAN1.
function movesCruise(f, band) { if (!band) return [0]; let lo = Infinity, hi = -Infinity; for (const s of f.sg) if (s[8] === 'cruise') for (const z of [s[4], s[7]]) { lo = Math.min(lo, z); hi = Math.max(hi, z); }
  if (lo === Infinity) return [0]; const out = [0]; for (let d = 5; d <= band[1] - band[0]; d += 5) for (const sg of [d, -d]) if (lo + sg >= band[0] - 1e-9 && hi + sg <= band[1] + 1e-9) out.push(sg); return out; }
const key = (cx, cy, b) => ((cx + 500) * 1000 + (cy + 500)) * 100000 + b;
function cellsOf(B, pad) { const x0 = Math.floor((Math.min(B.px, B.qx) - pad) / CELL), x1 = Math.floor((Math.max(B.px, B.qx) + pad) / CELL), y0 = Math.floor((Math.min(B.py, B.qy) - pad) / CELL), y1 = Math.floor((Math.max(B.py, B.qy) + pad) / CELL), o = [];
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) o.push([x, y]); return o; }
function check(cfg, fl, vol, opt = {}) {
  const order = fl.filter(f => opt.all || L.reachesZone(cfg, f, 30)).sort((a, b) => a.t0 - b.t0 || a.id - b.id), idx = new Map(), delays = new Map(), bl = new Map(), mv = new Map(), kind = new Map(), chosen = new Map();
  let cancelled = 0, lastPrune = -Infinity;
  const fits = (BL, T, op) => { for (const B of BL) { const w0 = T + B.w0, w1 = T + B.w1;
      for (const [cx, cy] of cellsOf(B, 2 * vol.w)) for (let bk = Math.floor(w0 / BUCKET); bk <= Math.floor(w1 / BUCKET); bk++) { const Ls = idx.get(key(cx, cy, bk)); if (!Ls) continue;
        for (const O of Ls) { if ((!opt.own && O.op === op) || O.w0 > w1 || O.w1 < w0 || O.zlo >= B.zhi || B.zlo >= O.zhi) continue;
          if (C.segDist(B.px, B.py, B.qx, B.qy, O.px, O.py, O.qx, O.qy) < 2 * vol.w) return false; } } } return true; };
  for (const f of order) {
    if (f.t0 - lastPrune > 600) { const minB = Math.floor((f.t0 - 120) / BUCKET) - 1; for (const k of idx.keys()) if (k % 100000 < minB) idx.delete(k); lastPrune = f.t0; }
    const cand = (opt.cruiseBand ? movesCruise : X.moves)(f, opt.flex && opt.flex[f.op]).map(dz => ({ kind: dz ? 'flex' : 'own', dz, g: f, BL: C.blocks(X.moved(f, dz), vol) }));
    if (opt.alts) for (const a of opt.alts(f)) cand.push({ kind: a.kind, dz: 0, g: a.f, BL: C.blocks(a.f, vol) });
    let D = -1, pick = null;
    for (let tr = 0; tr < TRIES && D < 0; tr++) { const T = f.t0 + tr * STEP; for (const c of cand) if (fits(c.BL, T, f.op)) { D = tr * STEP; pick = c; break; } }
    if (D < 0) { cancelled++; delays.set(f.id, null); continue; }
    delays.set(f.id, D); bl.set(f.id, pick.BL); if (pick.dz) mv.set(f.id, pick.dz); kind.set(f.id, pick.kind); if (pick.g !== f) chosen.set(f.id, pick.g);
    const T = f.t0 + D;
    for (const B of pick.BL) { const O = { op: f.op, w0: T + B.w0, w1: T + B.w1, zlo: B.zlo, zhi: B.zhi, px: B.px, py: B.py, qx: B.qx, qy: B.qy };
      for (const [cx, cy] of cellsOf(B, vol.w)) for (let bk = Math.floor(O.w0 / BUCKET); bk <= Math.floor(O.w1 / BUCKET); bk++) { const k = key(cx, cy, bk); let Ls = idx.get(k); if (!Ls) idx.set(k, Ls = []); Ls.push(O); } } }
  return { delays, cancelled, checked: order.length, blocks: bl, moves: mv, kind, chosen }; }
module.exports = { check, movesCruise };
