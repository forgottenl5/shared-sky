#!/usr/bin/env python3
"""SITE2 analysis (planned/SITE2_PREREG.md). Writes planned/site2_sites.csv (per hub, per arm: mean and range over seeds)."""
import json, glob, csv, statistics as st
R = [json.loads(l) for f in glob.glob('out/site2/*.jsonl') for l in open(f) if l.strip()]
HUBS = json.load(open('lab/hub_locations.json'))   # SITE1 order: metro, company, site (same order as each run's hubs)
ARMS = ['BASE', 'COMM', 'PACE', 'COMMPACE']; OPS = ['wing', 'zipline', 'amazon']
def runs(m, arm): return sorted([r for r in R if r['metro'] == m and r['arm'] == arm], key=lambda r: r['seed'])
per = {}   # (metro, arm) -> list over hubs of dicts
for m in ['houston', 'dfw']:
    ids = [h for h in HUBS if h['metro'] == m]
    for arm in ARMS:
        rs = runs(m, arm); rows = []
        for i, h in enumerate(ids):
            x = [r['hubs'][i] for r in rs]; assert all(v['op'] == h['company'] for v in x)
            pb = {op: st.mean(v['pbo'][op] for v in x) for op in OPS}; tot = sum(pb.values())
            rows.append({'hub': h, 'n': len(x), 'hu4': st.mean(v['hu4'] for v in x), 'hu4min': min(v['hu4'] for v in x), 'hu4max': max(v['hu4'] for v in x),
                         'hu12': st.mean(v['hu12'] for v in x), 'hu12min': min(v['hu12'] for v in x), 'hu12max': max(v['hu12'] for v in x),
                         'busiest': st.mean(v['busiest'] for v in x), 'other': (1 - pb[h['company']] / tot) if tot > 0 else None})
        per[(m, arm)] = rows
def rank(v):
    o = sorted(range(len(v)), key=lambda i: v[i]); r = [0.0] * len(v); i = 0
    while i < len(o):
        j = i
        while j + 1 < len(o) and v[o[j + 1]] == v[o[i]]: j += 1
        for k in range(i, j + 1): r[o[k]] = (i + j) / 2 + 1
        i = j + 1
    return r
def spearman(a, b):
    ra, rb = rank(a), rank(b); ma, mb = st.mean(ra), st.mean(rb)
    num = sum((x - ma) * (y - mb) for x, y in zip(ra, rb)); den = (sum((x - ma) ** 2 for x in ra) * sum((y - mb) ** 2 for y in rb)) ** 0.5
    return num / den if den else float('nan')
res = []
def pred(name, ok, txt): res.append(ok); print(('PASS ' if ok else 'FAIL ') + name + ' ' + txt)
store = lambda rows: [r for r in rows if r['hub']['company'] in ('wing', 'zipline')]
# S1 median store hub PACE/BASE for homes at >= 4 an hour (hubs with any such homes under BASE)
ratios = [p['hu4'] / b['hu4'] for m in ['houston', 'dfw'] for b, p in zip(store(per[(m, 'BASE')]), store(per[(m, 'PACE')])) if b['hu4'] > 0]
pred('S1', st.median(ratios) <= 0.25, f'median store hub PACE/BASE homes at >= 4/h: {st.median(ratios):.1%} (n={len(ratios)})')
# S2 share of summed homes at >= 12/h under PACE that lie in Amazon hubs' own 1 km circles (rows of Amazon hubs)
txt, ok = [], True
for m in ['houston', 'dfw']:
    rows = per[(m, 'PACE')]; tot = sum(r['hu12'] for r in rows); am = sum(r['hu12'] for r in rows if r['hub']['company'] == 'amazon'); sh = am / tot if tot else float('nan')
    ok &= tot > 0 and sh >= 0.9; txt.append(f'{m} {sh:.0%} of {tot:,.0f}')
pred('S2', ok, 'PACE homes at >= 12/h in Amazon hubs\' circles: ' + '; '.join(txt))
b = [r['hu12'] for r in store(per[('houston', 'BASE')])]; c = [r['hu12'] for r in store(per[('houston', 'COMM')])]
pred('S3', st.median(c) > st.median(b), f'Houston median store hub homes at >= 12/h: COMM {st.median(c):,.0f} vs BASE {st.median(b):,.0f}')
txt, ok = [], True
for m in ['houston', 'dfw']:
    rho = spearman([r['hu12'] for r in store(per[(m, 'BASE')])], [r['hu12'] for r in store(per[(m, 'COMM')])]); ok &= rho >= 0.7; txt.append(f'{m} {rho:.2f}')
pred('S4', ok, 'Spearman BASE vs COMM (store hubs, homes at >= 12/h): ' + '; '.join(txt))
txt, ok = [], True
for arm in ['BASE', 'COMM']:
    rows = sorted(per[('dfw', arm)], key=lambda r: -r['hu12']); top = [r['hub']['site'] for r in rows[:5]]
    for code in ['DAL3', 'STX3']:
        r = next(r for r in rows if r['hub']['site'] == code); ok &= code in top and r['other'] is not None and r['other'] < 0.25
        txt.append(f'{arm} {code} rank {rows.index(r) + 1}, other {r["other"]:.0%}')
pred('S5', ok, '; '.join(txt))
print(f'{sum(res)} of {len(res)} passed')
print('\n## Metro sums (homes within 1 km of a hub, summed over hubs; overlapping circles count for each hub)')
for m in ['houston', 'dfw']:
    print(m + ': ' + '; '.join(f"{arm} >=4/h {sum(r['hu4'] for r in per[(m, arm)]):,.0f}, >=12/h {sum(r['hu12'] for r in per[(m, arm)]):,.0f}" for arm in ARMS))
print('\n## Top 5 hubs by homes at >= 12/h within 1 km, each arm')
for m in ['houston', 'dfw']:
    for arm in ARMS:
        rows = sorted(per[(m, arm)], key=lambda r: -r['hu12'])[:5]
        print(f'{m} {arm}: ' + ', '.join(f"{r['hub']['company']} {r['hub']['site']} {r['hu12']:,.0f} (other {r['other']:.0%})" if r['other'] is not None else f"{r['hub']['company']} {r['hub']['site']} {r['hu12']:,.0f}" for r in rows))
with open('planned/site2_sites.csv', 'w', newline='') as f:
    w = csv.writer(f); cols = ['hu4', 'hu4min', 'hu4max', 'hu12', 'hu12min', 'hu12max', 'busiest', 'other']
    w.writerow(['metro', 'company', 'site'] + [f'{arm.lower()}_{c}' for arm in ARMS for c in cols])
    for m in ['houston', 'dfw']:
        for i, h in enumerate([h for h in HUBS if h['metro'] == m]):
            row = [m, h['company'], h['site']]
            for arm in ARMS:
                r = per[(m, arm)][i]; row += [round(r['hu4']), r['hu4min'], r['hu4max'], round(r['hu12']), r['hu12min'], r['hu12max'], round(r['busiest'], 1), '' if r['other'] is None else round(r['other'], 3)]
            w.writerow(row)
print('\nwrote planned/site2_sites.csv')
