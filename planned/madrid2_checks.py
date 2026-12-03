#!/usr/bin/env python3
"""MADRID2 pre-checks K1-K3 (planned/MADRID2_PREREG.md)."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import madrid2 as M2, madrid1 as M1, madrid_conflicts as MC
IN = os.environ.get('MADRID_IN', '/mnt/user-data/uploads'); bad = 0
def ok(n, c, i=''):
    global bad; bad += not c; print(('ok  ' if c else 'FAIL') + ' ' + n + (' ' + str(i) if i != '' else ''))
for f, want in (('Routes_06-08-2026_1125_csv.gz', 14), ('Routes_06-08-2026_1303_csv.gz', 13)):
    d = MC.load(os.path.join(IN, f)); a, _ = M2.tracks(d, None); b = M1.tracks(d, None)
    same = set(a) == set(b) and all(np.array_equal(a[k][0], b[k][0]) and np.allclose(a[k][3], b[k][3], atol=1e-9) and np.allclose(a[k][1], b[k][1]) for k in a)
    _, ep = M1.conflict_pairs(d, a); ok(f'K1 {f}: asis tracks identical to MADRID1, pair episodes {ep} (MADRID1 {want})', same and ep == want)
    tg = M1.targets(d, 'oper', 0); worst = 0.0; n = 0
    for fid, g in d.groupby('Flight', sort=False):
        g = g.sort_values('t'); t, x, y, agl = g.t.values.astype(float), g.x.values, g.y.values, g['Alt-FP'].values.astype(float)
        ts = np.arange(np.ceil(t[0]), np.floor(t[-1]) + 1); s = np.sort(np.interp(ts, t, agl)) if len(ts) else np.sort(agl)
        k = tg[fid] / max(float(np.median(s[len(s) // 2:])), 1.0); tn, an = M2.retime(t, x, y, agl, k)
        vu, vd = M2.perf(t, x, y, agl); dt, dtn, dz, dzn = np.diff(t), np.diff(tn), np.diff(agl), np.diff(an)
        with np.errstate(divide='ignore', invalid='ignore'):
            orate = np.where(dt > 0, np.abs(dz) / dt, 0.0); lim = np.maximum(np.where(dzn >= 0, vu, vd), orate); lim = np.where(lim > 0, lim, M2.FLEET_MEDIAN)
            r = np.where(dtn > 0, np.abs(dzn) / dtn, 0.0)
        worst = max(worst, float(np.max(r - lim)) if len(r) else 0.0); n += 1
    ok(f'K2 {f}: oper never exceeds an interval limit ({n} flights, worst excess {worst:.2e} m/s)', worst <= 1e-3)
g = MC.load(os.path.join(IN, 'Routes_06-08-2026_1125_csv.gz')); g = g[g.Flight == g.Flight.iloc[0]].sort_values('t')
tn, an = M2.retime(g.t.values, g.x.values, g.y.values, g['Alt-FP'].values, 1.0)
ok('K3 scale 1 returns the original time stamps and heights', np.array_equal(tn, g.t.values.astype(float)) and np.array_equal(an, g['Alt-FP'].values.astype(float)))
print('ALL PASS' if not bad else f'{bad} FAILED'); sys.exit(1 if bad else 0)
