#!/usr/bin/env python3
"""RICH1 analysis (planned/RICH1_PREREG.md)."""
import json, glob, statistics as st
R = [json.loads(l) for f in glob.glob('out/rich1/*.jsonl') for l in open(f) if l.strip()]
def rs(rate, routing): return sorted([r for r in R if r['rate'] == rate and r['routing'] == routing], key=lambda r: r['seed'])
def m(rate, routing, dist, key): return st.mean(r[dist][key] for r in rs(rate, routing))
res = []
def pred(name, ok, txt): res.append(ok); print(('PASS ' if ok else 'FAIL ') + name + ' ' + txt)
v = m(150, 'DIRECT', 'n150', 'max'); pred('R1', v < 52, f'DIRECT 150/day, busiest home within 1.6 km: {v:.1f} passes a day within 150 m (resident: 52 on a slow day)')
v = m(150, 'GATE', 'n150', 'p99'); pred('R2', v >= 52, f'GATE 150/day, 99th-percentile home: {v:.1f} passes a day within 150 m')
v = m(200, 'DIRECT', 'n150', 'p50'); pred('R3', v < 10, f'DIRECT 200/day, median home: {v:.1f} passes a day within 150 m')
a, b = m(250, 'DIRECT', 'n150', 'max'), m(250, 'GATE', 'n150', 'max'); pred('R4', a < 390 and b < 390, f'250/day busiest home within 150 m: DIRECT {a:.0f}, GATE {b:.0f} (every 2 min over 13 h = 390)')
v = m(1000, 'GATE', 'n150', 'max'); pred('R5', v >= 390, f'GATE 1,000/day busiest home within 150 m: {v:.0f}')
print(f'{sum(res)} of {len(res)} passed')
print('\n## Passes a day per home within 1.6 km of STX8 (mean of 5 seeds): median / 90th / 99th percentile / busiest; homes with >= 52')
for rate in [150, 200, 250, 1000]:
    for routing in ['DIRECT', 'GATE']:
        if not rs(rate, routing): continue
        parts = []
        for dist, lab in [('over', 'overhead'), ('n150', 'within 150 m'), ('n300', 'within 300 m')]:
            parts.append(f"{lab}: {m(rate, routing, dist, 'p50'):.0f} / {m(rate, routing, dist, 'p90'):.0f} / {m(rate, routing, dist, 'p99'):.0f} / {m(rate, routing, dist, 'max'):.0f}; >=52: {m(rate, routing, dist, 'homesAt52'):,.0f} homes")
        print(f"{rate}/day {routing} (homes within 1.6 km: {rs(rate, routing)[0]['homes']:,}; flights {st.mean(r['flights'] for r in rs(rate, routing)):.0f}):\n  " + '\n  '.join(parts))
print('\nPeak level of one pass directly under the outbound track at 68.6 m (EVENT1 conversion): 53.7 dBA; return at 105 m: 50.0 dBA')
