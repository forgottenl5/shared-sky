'use strict';
// OWN1 (planned/OWN1_PREREG.md): planned/coordx.js check() plus a site exclusion for own-company checking.
//   opt.site = true : a plan block that touches the flight's own site (its start or end point within 1 m of the flight's first point: the climb,
//   descent and hover at the pad and the first / last 1 km block of cruise) is not compared with any block of another flight of the SAME company
//   from the SAME site. This stands for the operator sequencing its own take-offs and landings at the pad (plan blocks are 1 km long, so two
//   flights leaving one pad in different directions share their first block's start point). Everything else is still checked: cruise blocks
//   away from the pad (including two flights from one site going the same way), climbs and descents at customers, overflights of another site
//   of the same company. Different companies are always compared.
// With opt.site unset it reproduces coordx.check exactly (K1 in the runner).
const L = require('../lab/lab_engine.js'), C = require('./coord.js'), X = require('./coordx.js');
const BUCKET = 60, STEP = 30, TRIES = 40, CELL = 1000;
const key = (cx, cy, b) => ((cx + 500) * 1000 + (cy + 500)) * 100000 + b;
function cellsOf(B, pad) { const x0 = Math.floor((Math.min(B.px, B.qx) - pad) / CELL), x1 = Math.floor((Math.max(B.px, B.qx) + pad) / CELL), y0 = Math.floor((Math.min(B.py, B.qy) - pad) / CELL), y1 = Math.floor((Math.max(B.py, B.qy) + pad) / CELL), o = [];
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) o.push([x, y]); return o; }
const homeTag = f => f.op + '@' + Math.round(f.sg[0][2]) + ',' + Math.round(f.sg[0][3]);
function padTag(f, B) { const hx = f.sg[0][2], hy = f.sg[0][3]; return Math.hypot(B.px - hx, B.py - hy) <= 1 || Math.hypot(B.qx - hx, B.qy - hy) <= 1 ? homeTag(f) : null; }
function check(cfg, fl, vol, opt = {}) {
  if (!opt.site) return X.check(cfg, fl, vol, opt);
  const order = fl.filter(f => opt.all || L.reachesZone(cfg, f, 30)).sort((a, b) => a.t0 - b.t0 || a.id - b.id), idx = new Map(), delays = new Map(), bl = new Map(), mv = new Map();
  let cancelled = 0, lastPrune = -Infinity;
  const fits = (BL, T, op) => { for (const B of BL) { const w0 = T + B.w0, w1 = T + B.w1;
      for (const [cx, cy] of cellsOf(B, 2 * vol.w)) for (let bk = Math.floor(w0 / BUCKET); bk <= Math.floor(w1 / BUCKET); bk++) { const Ls = idx.get(key(cx, cy, bk)); if (!Ls) continue;
        for (const O of Ls) { if (O.op === op && (!opt.own || (B.site && B.site === O.home) || (O.site && O.site === B.home))) continue;
          if (O.w0 > w1 || O.w1 < w0 || O.zlo >= B.zhi || B.zlo >= O.zhi) continue;
          if (C.segDist(B.px, B.py, B.qx, B.qy, O.px, O.py, O.qx, O.qy) < 2 * vol.w) return false; } } } return true; };
  for (const f of order) {
    if (f.t0 - lastPrune > 600) { const minB = Math.floor((f.t0 - 120) / BUCKET) - 1; for (const k of idx.keys()) if (k % 100000 < minB) idx.delete(k); lastPrune = f.t0; }
    const home = homeTag(f), cand = X.moves(f, opt.flex && opt.flex[f.op]).map(dz => ({ dz, BL: C.blocks(X.moved(f, dz), vol).map(B => Object.assign(B, { site: padTag(f, B), home })) }));
    let D = -1, pick = null;
    for (let tr = 0; tr < TRIES && D < 0; tr++) { const T = f.t0 + tr * STEP; for (const c of cand) if (fits(c.BL, T, f.op)) { D = tr * STEP; pick = c; break; } }
    if (D < 0) { cancelled++; delays.set(f.id, null); continue; }
    delays.set(f.id, D); bl.set(f.id, pick.BL); if (pick.dz) mv.set(f.id, pick.dz);
    const T = f.t0 + D;
    for (const B of pick.BL) { const O = { op: f.op, site: B.site, home: B.home, w0: T + B.w0, w1: T + B.w1, zlo: B.zlo, zhi: B.zhi, px: B.px, py: B.py, qx: B.qx, qy: B.qy };
      for (const [cx, cy] of cellsOf(B, vol.w)) for (let bk = Math.floor(O.w0 / BUCKET); bk <= Math.floor(O.w1 / BUCKET); bk++) { const k = key(cx, cy, bk); let Ls = idx.get(k); if (!Ls) idx.set(k, Ls = []); Ls.push(O); } } }
  return { delays, cancelled, checked: order.length, blocks: bl, moves: mv }; }
module.exports = { check, padTag, homeTag };
