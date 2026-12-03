#!/usr/bin/env python3
"""MADRID1 pre-checks K1-K2 (planned/MADRID1_PREREG.md). K1 uses only the files as given (the audit already counted them)."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import madrid1 as M, madrid_conflicts as MC
IN = os.environ.get('MADRID_IN', '/mnt/user-data/uploads'); bad = 0
for f, want in (('Routes_06-08-2026_1125_csv.gz', 14), ('Routes_06-08-2026_1303_csv.gz', 13)):
    d = MC.load(os.path.join(IN, f)); _, ep = M.conflict_pairs(d, M.tracks(d, None)); ok = ep == want; bad += not ok
    print('ok  ' if ok else 'FAIL', f'K1 {f}: asis pair episodes {ep} (audit {want})')
    tg = M.targets(d, 'oper', 0); tr = M.tracks(d, tg); worst = 0.0
    for fid, g in d.groupby('Flight', sort=False):
        if fid not in tr: continue
        ts, x, y, z = tr[fid]; gg = g.sort_values('t'); agl = np.interp(ts, gg.t.values, gg.Alt_DEM.values)
        a = np.sort(z - agl); worst = max(worst, abs(float(np.median(a[len(a) // 2:])) - tg[fid]))
    ok = worst <= 0.5; bad += not ok; print('ok  ' if ok else 'FAIL', f'K2 {f}: oper cruise within {worst:.3f} m of each operator height')
print('ALL PASS' if not bad else f'{bad} FAILED'); sys.exit(1 if bad else 0)
