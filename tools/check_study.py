#!/usr/bin/env python3
"""Check one study at a time (complements tools/reproduce.py, which checks the whole record).

  python3 tools/check_study.py list                 studies this script can check
  python3 tools/check_study.py SITE2                re-run the analysis on the published raw outputs and compare with the committed results table
  python3 tools/check_study.py SITE2 --rerun        also re-run the simulation from scratch and compare its raw outputs with the published ones
  python3 tools/check_study.py all                  every checkable study, analysis only

Works in a scratch copy, never touches planned/ or out/. Needs python3, node (18+) and tar with xz.
What "match" means: the analysis output equals the code block in planned/<study>_results_table.md line for line
(trailing spaces ignored), or, for older studies whose analysis writes that table itself, the regenerated table equals the committed one; with --rerun, the runner's output rows equal the published ones after dropping wall-clock times.
"""
import json, os, re, shutil, subprocess, sys, tempfile, glob, difflib
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)

def checkable():
    out = []
    for a in sorted(glob.glob(P('planned', 'raw', 'out_*.tar.xz'))):
        s = os.path.basename(a)[4:-7]
        if os.path.exists(P('planned', f'{s}_analyze.py')) and os.path.exists(P('planned', f'{s}_results_table.md')): out.append(s)
    return out

def table_block(s):
    t = open(P('planned', f'{s}_results_table.md'), encoding='utf-8').read()
    m = re.search(r'```\n(.*?)```', t, re.S)
    return None if not m else [l.rstrip() for l in m.group(1).rstrip('\n').split('\n')]

def scratch(s):
    d = tempfile.mkdtemp(prefix=f'repro_{s}_')
    for sub in ['planned', 'lab', 'city', 'tools']:
        if os.path.isdir(P(sub)): shutil.copytree(P(sub), os.path.join(d, sub), ignore=shutil.ignore_patterns('raw', 'node_modules'))
    for e in os.listdir(ROOT):   # everything else read-only by link; out/ is the scratch copy's own
        if e in ('planned', 'lab', 'city', 'tools', 'out', '.git') or os.path.exists(os.path.join(d, e)): continue
        os.symlink(P(e), os.path.join(d, e))
    return d

def unpack(s, d):
    # Other studies' archives first (some analyses read them, e.g. ROUTE1 reads CAPACITY1's rows), leaving out the re-check archives,
    # which write into the folders of the studies they re-ran; then the study's own archive, replacing whatever is in its folders.
    own = P('planned', 'raw', f'out_{s}.tar.xz')
    for a in sorted(glob.glob(P('planned', 'raw', 'out_*.tar.xz'))):
        if a != own and not os.path.basename(a).startswith('out_recheck'): subprocess.run(['tar', '-xJf', a, '-C', d], check=True)
    tops = {'/'.join(n.split('/')[:2]) for n in subprocess.run(['tar', '-tJf', own], capture_output=True, text=True, check=True).stdout.split() if n.count('/') >= 1}
    for t in tops:
        q = os.path.join(d, t)
        if os.path.isdir(q): shutil.rmtree(q)
        elif os.path.isfile(q): os.remove(q)
    subprocess.run(['tar', '-xJf', own, '-C', d], check=True)

def analysis(s, d):
    r = subprocess.run([sys.executable, os.path.join('planned', f'{s}_analyze.py')], cwd=d, capture_output=True, text=True)
    if r.returncode != 0: return None, r.stderr[-2000:]
    return [l.rstrip() for l in r.stdout.rstrip('\n').split('\n')], None

def rows(dirpath):
    out = []
    for f in sorted(glob.glob(os.path.join(dirpath, '*.jsonl'))):
        for l in open(f, encoding='utf-8'):
            if l.strip():
                r = json.loads(l); r.pop('wall_s', None); out.append(json.dumps(r, sort_keys=True))
    return sorted(out)

def check(s, rerun=False):
    want = table_block(s); d = scratch(s)
    try:
        unpack(s, d)
        tab = os.path.join(d, 'planned', f'{s}_results_table.md')
        if want is None:   # older studies: the analysis script writes the table itself, so regenerate it and compare whole files
            want = [l.rstrip() for l in open(tab, encoding='utf-8').read().rstrip('\n').split('\n')]; os.remove(tab)
            out, err = analysis(s, d)
            if out is None: print(f'{s}: ERROR running the analysis\n{err}'); return False
            if not os.path.exists(tab): print(f'{s}: SKIP (the analysis does not write its table and the table has no code block)'); return None
            got = [l.rstrip() for l in open(tab, encoding='utf-8').read().rstrip('\n').split('\n')]
        else:
            got, err = analysis(s, d)
            if got is None: print(f'{s}: ERROR running the analysis\n{err}'); return False
        ok = got == want
        print(f'{s}: analysis on published raw outputs {"MATCHES" if ok else "DIFFERS FROM"} planned/{s}_results_table.md ({len(want)} lines)')
        if not ok:
            for l in list(difflib.unified_diff(want, got, 'committed table', 'this run', lineterm='', n=0))[:20]: print('   ', l)
        if rerun:
            runner = P('planned', f'{s}_run.js')
            if not os.path.exists(runner): print(f'{s}: no runner planned/{s}_run.js; --rerun skipped'); return ok
            pub = rows(os.path.join(d, 'out', s)); shutil.rmtree(os.path.join(d, 'out', s))
            print(f'{s}: re-running the simulation from scratch (this can take from seconds to an hour) ...', flush=True)
            r = subprocess.run(['node', os.path.join('planned', f'{s}_run.js'), '0', '1'], cwd=d, capture_output=True, text=True)
            if r.returncode != 0: print(f'{s}: ERROR in the runner\n{r.stderr[-2000:]}'); return False
            new = rows(os.path.join(d, 'out', s)); same = new == pub
            print(f'{s}: re-run raw outputs {"MATCH" if same else "DIFFER FROM"} the published ones ({len(new)} rows vs {len(pub)})')
            ok = ok and same
        return ok
    finally:
        shutil.rmtree(d, ignore_errors=True)

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'): print(__doc__); sys.exit(0)
    if a[0] == 'list': print('\n'.join(s.upper() for s in checkable())); sys.exit(0)
    print('Fingerprints:', subprocess.run([sys.executable, P('planned', 'verify_prereg.py')], capture_output=True, text=True).stdout.strip().split('\n')[-1])
    todo = checkable() if a[0] == 'all' else [a[0].lower()]
    for s in todo:
        if s not in checkable(): print(f'{s}: not checkable (needs planned/raw/out_{s}.tar.xz, planned/{s}_analyze.py and planned/{s}_results_table.md)'); continue
    res = {s: check(s, rerun='--rerun' in a) for s in todo if s in checkable()}
    bad = [s for s, v in res.items() if v is False]
    print(f'\n{sum(1 for v in res.values() if v)} of {len(res)} matched' + (f'; differ or error: {", ".join(bad)}' if bad else ''))
    sys.exit(1 if bad else 0)
