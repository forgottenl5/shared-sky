#!/usr/bin/env python3
"""MADRID1 counter (planned/MADRID1_PREREG.md). GEMMA Madrid trajectories (Barrado 2026, doi:10.5281/zenodo.22097403, CC BY 4.0;
Melgosa et al., Drones 10(9):656). Data are not redistributed.

Counts conflicts the way the paper's naive deconfliction counts them (method as described by the dataset's author, 25 Nov 2026):
routes are taken in the order they are created (here: by first time stamp, then flight id); each new route is compared second by
second with every route already created; a route counts 1 at its first conflict and is not counted again. A conflict is two
flights within 20 m horizontally and less than 5 m vertically (paper sec. 4.2), ignoring meetings within 50 m of a distribution
centre (sec. 4.5) and a delivery's own outbound and return legs. Uses planned/madrid_conflicts.py for loading and track building.

Height modes (each flight's above-terrain profile is scaled to a target cruise height, so terrain following is kept):
  asis   heights in the files (after the paper's deconfliction)
  rnd    each flight a uniform random height in 45-90 m (stand-in for an uncoordinated initial assignment)
  oper   each operator at its own fixed height (45, 56.25, 67.5, 78.75, 90 m)
  band   each operator its own 9 m band centred on those heights, each flight uniform random inside it
Usage: python3 planned/madrid1.py RUN.csv.gz MODE SEED  -> one JSON line on stdout
"""
import sys, json, os
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import madrid_conflicts as MC

D, H, R = MC.D, MC.H, MC.R

def targets(d, mode, seed):
    ids = sorted(d.Flight.unique()); rng = np.random.default_rng(seed)
    if mode == 'rnd': u = rng.uniform(45.0, 90.0, len(ids)); return dict(zip(ids, u))
    if mode == 'band': u = rng.uniform(-4.5, 4.5, len(ids)); return {f: MC.OPER_H[f[:2]] + u[i] for i, f in enumerate(ids)}
    if mode == 'oper': return {f: MC.OPER_H[f[:2]] for f in ids}
    return None

def tracks(d, tg):
    out = {}
    for fid, g in d.groupby('Flight', sort=False):
        g = g.sort_values('t'); t = g.t.values; ts = np.arange(np.ceil(t[0]), np.floor(t[-1]) + 1)
        if len(ts) == 0: continue
        agl = np.interp(ts, t, g['Alt-FP'].values.astype(float)); dem = np.interp(ts, t, g.Alt_DEM.values.astype(float))
        if tg is not None:   # D1: nominal cruise height (median of the top half) taken on the same whole-second samples that are counted
            a = np.sort(agl); agl = agl * (tg[fid] / max(float(np.median(a[len(a) // 2:])), 1.0))
        out[fid] = (ts.astype(int), np.interp(ts, t, g.x.values), np.interp(ts, t, g.y.values), dem + agl)
    return out

def conflict_pairs(d, tr):
    dcxy = d[d.Pnt_type == 'ORG'].groupby('op')[['x', 'y']].median().values; T = {}
    for fid, (ts, x, y, z) in tr.items():
        for k in range(len(ts)): T.setdefault(ts[k], []).append((fid, x[k], y[k], z[k]))
    pairs, episodes, prev = set(), 0, set()
    for t in sorted(T):
        cur, grid = set(), {}
        for fid, x, y, z in T[t]:
            gx, gy = int(x // D), int(y // D)
            for ax in (-1, 0, 1):
                for ay in (-1, 0, 1):
                    for (f2, x2, y2, z2) in grid.get((gx + ax, gy + ay), ()):
                        if f2.split('-')[0] == fid.split('-')[0]: continue
                        if abs(z - z2) < H and (x - x2) ** 2 + (y - y2) ** 2 < D * D:
                            mx, my = (x + x2) / 2, (y + y2) / 2
                            if np.min(np.hypot(dcxy[:, 0] - mx, dcxy[:, 1] - my)) < R: continue
                            cur.add((f2, fid) if f2 < fid else (fid, f2))
            grid.setdefault((gx, gy), []).append((fid, x, y, z))
        episodes += len(cur - prev); pairs |= cur; prev = cur
    return pairs, episodes

def run(path, mode, seed):
    d = MC.load(path); tr = tracks(d, targets(d, mode, seed))
    order = {f: i for i, f in enumerate(sorted(tr, key=lambda f: (tr[f][0][0], f)))}
    pairs, episodes = conflict_pairs(d, tr)
    later = {}
    for a, b in pairs:
        f, g = (b, a) if order[b] > order[a] else (a, b)   # f = the later-created route of the pair
        later.setdefault(f, set()).add(g)
    counted = sorted(later); between = sum(1 for f in counted if any(g[:2] != f[:2] for g in later[f]))
    byop = {}
    for f in counted: byop[f[:2]] = byop.get(f[:2], 0) + 1
    n_out = int(d.Flight[d.Flight.str.endswith('-F')].nunique())
    return {'run': os.path.basename(path), 'mode': mode, 'seed': seed, 'flights': len(tr), 'deliveries': n_out,
            'counted': len(counted), 'counted_with_other_operator': between, 'counted_by_operator': byop,
            'per3500': round(len(counted) * 3500 / n_out, 2), 'pairs': len(pairs), 'pair_episodes': episodes,
            'pairs_between': sum(1 for a, b in pairs if a[:2] != b[:2])}

if __name__ == '__main__':
    print(json.dumps(run(sys.argv[1], sys.argv[2], int(sys.argv[3]))))
