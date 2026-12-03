#!/usr/bin/env python3
"""MADRID2 counter (planned/MADRID2_PREREG.md): MADRID1 with climb timing tied to each drone's own performance.

MADRID1 scaled each flight's above-terrain profile to a new cruise height but kept the original time stamps, so a higher cruise meant a
faster climb than the aircraft can do (pointed out by the dataset's author, 25 Nov 2026). Here each interval between samples is re-timed:
  limit for that interval = the higher of (a) the drone's own performance, the fastest climb (or descent) it shows in its purely vertical
  take-off climb (or landing descent) in the files, and (b) the vertical rate that same interval already has in the files;
  new duration = max(old duration, new height change / limit).
A drone flown at its original heights is therefore unchanged; a higher cruise takes longer, and everything after it shifts later. The
return leg (-B) of a delivery starts later by however much its outbound leg (-F) now ends later. Horizontal positions are unchanged.
Counting is MADRID1's (planned/madrid1.py): routes in creation order, each counted once at its first conflict, 20 m / 5 m, 1 s.
Usage: python3 planned/madrid2.py RUN.csv.gz MODE SEED  -> one JSON line on stdout
"""
import sys, json, os
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import madrid_conflicts as MC, madrid1 as M1

FLEET_MEDIAN = 3.85   # m/s, median climb rate in run 1 (fallback when a flight has no purely vertical interval)

def perf(t, x, y, agl):
    dt = np.diff(t); h = np.hypot(np.diff(x), np.diff(y)); dz = np.diff(agl); ok = (dt > 0) & (h < 0.5)
    r = dz[ok] / dt[ok]; up = r[r > 0.2]; dn = -r[r < -0.2]
    return (float(up.max()) if len(up) else FLEET_MEDIAN), (float(dn.max()) if len(dn) else FLEET_MEDIAN)

def retime(t, x, y, agl, k):
    """Original samples (t, x, y, agl) and scale k; returns new time stamps and scaled agl."""
    if abs(k - 1) < 1e-12: return t.astype(float).copy(), agl.astype(float).copy()
    vu, vd = perf(t, x, y, agl); dt = np.diff(t).astype(float); dz = np.diff(agl).astype(float); new = agl * k; dzn = np.diff(new)
    with np.errstate(divide='ignore', invalid='ignore'): orate = np.where(dt > 0, np.abs(dz) / dt, 0.0)
    lim = np.maximum(np.where(dzn >= 0, vu, vd), orate); lim = np.where(lim > 0, lim, FLEET_MEDIAN)
    dtn = np.maximum(dt, np.abs(dzn) / lim)
    return np.concatenate([[float(t[0])], float(t[0]) + np.cumsum(dtn)]), new

def tracks(d, tg):
    raw = {}
    for fid, g in d.groupby('Flight', sort=False):
        g = g.sort_values('t'); raw[fid] = (g.t.values.astype(float), g.x.values, g.y.values, g['Alt-FP'].values.astype(float), g.Alt_DEM.values.astype(float))
    newt, shift = {}, {}
    for fid, (t, x, y, agl, dem) in raw.items():
        if tg is None: k = 1.0
        else:   # nominal cruise height as MADRID1 (median of the top half), on whole-second samples
            ts = np.arange(np.ceil(t[0]), np.floor(t[-1]) + 1); a = np.sort(np.interp(ts, t, agl)) if len(ts) else np.sort(agl)
            k = tg[fid] / max(float(np.median(a[len(a) // 2:])), 1.0)
        tn, an = retime(t, x, y, agl, k); newt[fid] = (tn, an)
        if fid.endswith('-F'): shift[fid[:-2] + '-B'] = max(0.0, tn[-1] - t[-1])
    out, added = {}, []
    for fid, (t, x, y, agl, dem) in raw.items():
        tn, an = newt[fid]; tn = tn + shift.get(fid, 0.0); added.append(tn[-1] - t[-1])
        ts = np.arange(np.ceil(tn[0]), np.floor(tn[-1]) + 1)
        if len(ts) == 0: continue
        out[fid] = (ts.astype(int), np.interp(ts, tn, x), np.interp(ts, tn, y), np.interp(ts, tn, dem) + np.interp(ts, tn, an))
    return out, np.array(added)

def run(path, mode, seed):
    d = MC.load(path); tr, added = tracks(d, M1.targets(d, mode, seed))
    order = {f: i for i, f in enumerate(sorted(tr, key=lambda f: (tr[f][0][0], f)))}
    pairs, episodes = M1.conflict_pairs(d, tr); later = {}
    for a, b in pairs:
        f, g = (b, a) if order[b] > order[a] else (a, b); later.setdefault(f, set()).add(g)
    counted = sorted(later); between = sum(1 for f in counted if any(g[:2] != f[:2] for g in later[f])); byop = {}
    for f in counted: byop[f[:2]] = byop.get(f[:2], 0) + 1
    n_out = int(d.Flight[d.Flight.str.endswith('-F')].nunique())
    return {'run': os.path.basename(path), 'mode': mode, 'seed': seed, 'flights': len(tr), 'deliveries': n_out, 'counted': len(counted),
            'counted_with_other_operator': between, 'counted_by_operator': byop, 'per3500': round(len(counted) * 3500 / n_out, 2),
            'pairs': len(pairs), 'pair_episodes': episodes, 'pairs_between': sum(1 for a, b in pairs if a[:2] != b[:2]),
            'added_s_mean': round(float(added.mean()), 2), 'added_s_p95': round(float(np.percentile(added, 95)), 2), 'added_s_max': round(float(added.max()), 2)}

if __name__ == '__main__':
    print(json.dumps(run(sys.argv[1], sys.argv[2], int(sys.argv[3]))))
