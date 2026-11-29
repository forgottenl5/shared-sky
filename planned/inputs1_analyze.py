#!/usr/bin/env python3
"""INPUTS1 analysis (planned/INPUTS1_PREREG.md)."""
import json, glob, statistics as st
R = [json.loads(l) for f in glob.glob('out/inputs1/*.jsonl') for l in open(f) if l.strip()]
def rows(m, arm): return sorted([r for r in R if r['metro'] == m and r['arm'] == arm], key=lambda r: r['seed'])
def lv(m, arm, t, f='pop'): return [r['levels'][str(t)][f] for r in rows(m, arm)]
def mean(m, arm, t, f='pop'): v = lv(m, arm, t, f); return st.mean(v) if v else float('nan')
res = []
def pred(name, ok, txt): res.append(ok); print(('PASS ' if ok else 'FAIL ') + name + ' ' + txt)
b4, c4 = mean('houston', 'BASE', 4), mean('houston', 'COMM', 4)
pred('I1', abs(c4 / b4 - 1) <= 0.25, f'Houston people at >= 4/h: COMM {c4:,.0f} vs BASE {b4:,.0f} ({c4 / b4 - 1:+.0%})')
b12, c12 = mean('houston', 'BASE', 12), mean('houston', 'COMM', 12)
pred('I2', c12 < b12, f'Houston people at >= 12/h: COMM {c12:,.0f} vs BASE {b12:,.0f} ({c12 / b12 - 1:+.0%})')
txt, ok = [], True
for m in ['houston', 'dfw']:
    v = lv(m, 'BASE', 12); rr = max(v) / min(v) if min(v) > 0 else float('inf'); ok &= rr >= 1.5; txt.append(f'{m} BASE >= 12/h range {min(v):,}-{max(v):,} (x{rr:.2f})')
pred('I3', ok, '; '.join(txt))
txt, ok = [], True
for m in ['houston', 'dfw']:
    p, b = mean(m, 'PACE', 4), mean(m, 'BASE', 4); ok &= p <= 0.5 * b; txt.append(f'{m} >= 4/h PACE {p:,.0f} vs BASE {b:,.0f} ({p / b:.0%})')
pred('I4', ok, '; '.join(txt))
txt, ok = [], True
for m in ['houston', 'dfw']:
    p, b = mean(m, 'PACE', 12), mean(m, 'BASE', 12); ok &= p <= 0.1 * b; txt.append(f'{m} >= 12/h PACE {p:,.0f} vs BASE {b:,.0f} ({p / b:.1%})')
pred('I5', ok, '; '.join(txt))
v = lv('houston', 'TODAY', 12)
pred('I6', bool(v) and max(v) < 1000, f'Houston TODAY people at >= 12/h by seed {v}')
print(f'{sum(res)} of {len(res)} passed')
print('\n## Reported (mean of seeds; min-max in brackets)')
for m in ['houston', 'dfw']:
    for arm in ['BASE', 'COMM', 'PACE', 'TODAY']:
        if not rows(m, arm): continue
        out = []
        for t in [4, 12, 30]:
            p, h = lv(m, arm, t), lv(m, arm, t, 'hu'); nh = mean(m, arm, t, 'huNearHub'); hm = st.mean(h)
            out.append(f'>= {t}/h people {st.mean(p):,.0f} [{min(p):,}-{max(p):,}] homes {hm:,.0f} (near hub {nh / hm:.0%})' if hm else f'>= {t}/h people 0')
        sh = []
        for r in rows(m, arm):
            b = r['levels']['12']['byOp']; s = sum(b.values()); sh.append({k: b[k] / s for k in b} if s else None)
        sh = [x for x in sh if x]; shs = ', '.join(f"{k} {st.mean(x[k] for x in sh):.0%}" for k in ['wing', 'zipline', 'amazon']) if sh else 'none'
        bz = [r['busiest'] for r in rows(m, arm)]
        print(f'{m} {arm} (n={len(rows(m, arm))}, sites {rows(m, arm)[0]["sites"]}): ' + '; '.join(out) + f'; share of passes at >= 12/h: {shs}; busiest {min(bz):.0f}-{max(bz):.0f}')
