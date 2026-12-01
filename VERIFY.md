# Checking the study record

## For a reviewer: three checks, in order of effort
1. **Five minutes, one study.** `python3 tools/check_study.py list` names the studies that can be checked this way; `python3 tools/check_study.py SITE2` (any name from the list) unpacks that study's published raw outputs into a scratch copy, re-runs its analysis and compares the output line for line with the committed results table. Nothing in the repository is changed.
2. **Ten minutes, everything.** `python3 tools/reproduce.py` checks every registration fingerprint, re-runs every analysis on the published raw outputs (tables byte-identical), and checks every scorecard entry and page total against the record. It writes `planned/repro/REPORT.md`.
3. **From scratch.** `python3 tools/check_study.py RICH1 --rerun` also re-runs that study's simulation and compares the raw rows with the published ones (wall-clock times dropped). Checked this way on 30 Nov 2026: RICH1 (40 rows, under 2 minutes), INPUTS1 (70 rows) and SITE2 (80 rows), all identical. Larger studies take up to an hour or more.

Needs Python 3, Node.js 22 and tar with xz; no network.

## Fingerprints
Each study in `planned/` has a registration (`*_PREREG.md`) and a sha256 fingerprint (`*_PREREG.md.sha256` or `*_PREREG.sha256`) taken when the registration was written, before its runner or any run.
Later notes (pre-study checks, deviations, corrections) are only ever **appended** to the registration's Deviation log, each labelled "(Appended after fingerprint …)". So a plain `sha256sum -c` fails on most files by design; the fingerprint covers the text above the appended log.

    python3 planned/verify_prereg.py

checks all of them that way (as of 21 Nov 2026: 77 of the 80 registrations in the public copy pass; 3 are marked REDACTED because a private detail was removed, and were verified privately). Any edit above the log would fail.

## What "independent review" means in this record
Wherever the record (22–27 Oct 2026) says "independent review", "independent reviewer" or names a reviewer role such as "industry engineer", it means an AI agent: a fresh session of the AI assistant used to build the project, given the files but no part in producing the work. No person outside the project has reviewed it yet. Registrations that use the old wording are fingerprinted and are not edited; this note applies to them.

## Order of work

> **Public release:** this copy was published without the private working repository's git history. The order-of-work statements below describe that private history and cannot be checked from this copy; the fingerprint checks (`python3 planned/verify_prereg.py`, `python3 tools/reproduce.py`) work here.
Git history shows each registration committed before its runner, and the runner and analysis before the results, with these exceptions:
- **VALLOC, VALLOC2 and ROBUST** (22 Oct) committed registration, code and results in one commit. Their order cannot be checked from git.
- **FLEET** (22 Oct): its analysis script was written after its runs (logged in its results file).
- Studies before 22 Oct 2026 (the earlier engine) are not in this public copy.
- Commit times are set by the author's machine. The record shows internal consistency, not independent timing. No external timestamp was used.

## Reproducing a result
1. Node.js 22 (no npm packages) for runners; Python 3 with `requirements.txt` for analyses.
2. Each runner has a fast pre-study check: e.g. `node planned/todayvol_run.js checks`.
3. Run shards: `node planned/<study>_run.js <shard> <n>` (e.g. `0 2` and `1 2` on two cores). Raw outputs go to `out/` (not committed). Run times: from seconds (lab studies) to about 2 minutes per run (metro layouts).
4. `python3 planned/<study>_analyze.py` prints the tables in the matching `*_RESULTS_*.md`.

## Reproduce everything in one command (added 30 Oct 2026; updated 30 Nov 2026)
`python3 tools/reproduce.py --rerun` builds a clean copy of the committed repo and checks, in order: every registration fingerprint; every analysis script re-run on the committed raw outputs (`planned/raw/out_snapshot.tar.xz` and the per-study `planned/raw/out_*.tar.xz`; the RECHECK archives, which hold re-runs written into the folders of the studies they re-ran, are left out so they do not overwrite the original rows), with each results table byte-identical to the committed one; every scorecard entry in `lab/studies.json` against the pass/fail count read from its own results file (`tools/scorecard_map.json`, built by an independent record-by-record count); the totals on the built pages; two air-taxi studies (ROUTE1, VERTIPORT1) and one slice of RECOUNT1 re-run from scratch with byte-identical raw output, plus the shared-sky page data re-exported identically. The printed output of every analysis is also compared with a snapshot taken when the analysis was added (`planned/repro/stdout/`; `--add-missing-snapshots` records one for a new analysis and never overwrites an existing one), which guards against later drift but does not prove the original runs. The checked fingerprints are those in planned/; the older registrations at the repository root (20–22 Oct, earlier engine, not in the scorecard) are not checked. The last run's sheet is `planned/repro/REPORT.md`. It does not re-run every simulation (that takes many hours).

## Engine self-test
`node lab/test_lab_engine.js` needs the raw run outputs in `out/`. Extract them first: `tar -xJf planned/raw/out_snapshot.tar.xz` (from the repo root).
