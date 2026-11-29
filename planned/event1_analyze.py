#!/usr/bin/env python3
"""EVENT1 analysis (planned/EVENT1_PREREG.md)."""
import json, glob, statistics as st
R = [json.loads(l) for f in glob.glob('out/event1/*.jsonl') for l in open(f) if l.strip()]
A = [r for r in R if r['part'] == 'a']; Bp = [r for r in R if r['part'] == 'b']
def a(m, vol, br): return sorted([r for r in A if r['metro'] == m and r['vol'] == vol and r['bracket'] == br], key=lambda r: r['seed'])
def b(m, w, v): return next((r for r in Bp if r['metro'] == m and r['sites'] == w and r['perSite'] == v), None)
def ev(r, T, n, f='pop'): return r['events'][str(T)][str(n)][f]
res = []
def pred(name, ok, txt): res.append(ok); print(('PASS ' if ok else 'FAIL ') + name + ' ' + txt)
mx60 = max(r['events']['60']['maxEvents'] for r in A)
pred('E1', mx60 == 0, f'most en route passes at >= 60 dBA at any receiver, any run: {mx60}')
v = [r['events']['55']['maxEvents'] for r in a('houston', 'FILED', 'LOW')]
pred('E2', all(x == 0 for x in v), f'Houston FILED LOW, most passes at >= 55 dBA at a receiver by seed: {v}')
p = st.mean(ev(r, 50, 100) for r in a('houston', 'FILED', 'LOW'))
pred('E3', p >= 224000, f'Houston FILED LOW people with >= 100 passes a day at >= 50 dBA: {p:,.0f} (ROUTE1 DIRECT >= 100 overflights: 224,038)')
txt, ok = [], True
for m in ['houston', 'dfw']:
    f, q = st.mean(ev(r, 50, 100) for r in a(m, 'FILED', 'LOW')), st.mean(ev(r, 50, 100) for r in a(m, 'PACE', 'LOW')); ok &= q < 0.1 * f
    txt.append(f'{m} PACE {q:,.0f} vs FILED {f:,.0f} ({q / f:.1%})' if f else f'{m} FILED 0')
pred('E4', ok, '; '.join(txt))
txt, ok = [], True
for m in ['houston', 'dfw']:
    r = b(m, 'full', 1000); ok &= r['perHomePerDay']['p50'] < 1 / 7; txt.append(f"{m} median home {r['perHomePerDay']['p50'] * 7:.2f} a week")
pred('E5', ok, '; '.join(txt))
txt, ok = [], True
for m in ['houston', 'dfw']:
    r = b(m, 'full', 1000); ok &= r['shareAtLeastWeekly'] >= 0.05; txt.append(f"{m} homes with >= 1 a week {r['shareAtLeastWeekly']:.1%}")
pred('E6', ok, '; '.join(txt))
print(f'{sum(res)} of {len(res)} passed')
print('\n## Part A: en route events per day (mean of seeds; people [min-max]); share of events by company at the >= 1 level')
for m in ['houston', 'dfw']:
    for vol in ['FILED', 'PACE']:
        for br in ['LOW', 'HIGH']:
            rs = a(m, vol, br)
            if not rs: continue
            parts = []
            for T in [50, 55, 60]:
                cells = []
                for n in [1, 10, 100]:
                    v = [ev(r, T, n) for r in rs]; h = st.mean(ev(r, T, n, 'hu') for r in rs)
                    cells.append(f'>={n}: {st.mean(v):,.0f} people [{min(v):,}-{max(v):,}], {h:,.0f} homes')
                bo = rs[0]['events'][str(T)]['1']['byOp']; s = sum(bo.values())
                sh = ', '.join(f'{k} {bo[k] / s:.0%}' for k in bo) if s else 'none'
                parts.append(f'  {T} dBA: ' + '; '.join(cells) + f'; busiest receiver {max(r["events"][str(T)]["maxEvents"] for r in rs)} a day; shares (seed 1): {sh}')
            print(f'{m} {vol} Zipline {br}:'); print('\n'.join(parts))
print('\n## Part B: Amazon delivery events of 70 dBA or more (49 s average, within 125 ft) per home per day')
for m in ['houston', 'dfw']:
    for w in ['today', 'full']:
        for v in [1000, 100]:
            r = b(m, w, v)
            if not r: continue
            q = r['perHomePerDay']
            print(f"{m} {w} ({r['nSites']} sites) at {v}/day per site: homes in area {r['homesInArea']:,}; per home per day median {q['p50']:.4f} ({q['p50'] * 7:.2f}/week), p90 {q['p90']:.4f}, p95 {q['p95']:.4f}, p99 {q['p99']:.4f} ({q['p99'] * 7:.2f}/week), max {q['max']:.3f}; homes >= 1/week {r['shareAtLeastWeekly']:.1%}, >= 1/day {r['shareAtLeastDaily']:.2%}; total events {r['totalEventsPerDay']:,.0f}/day")
