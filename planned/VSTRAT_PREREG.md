# Vertical strategies from Melgosa et al. 2026 against company layers, both metros (written 2026-11-21 before any study run)
Status: behaviour model of planned operations; no plan check, no avoidance; still air. Not a forecast or safety assessment.

## Why
Melgosa et al. (UPC, Drones 10(9):656, Aug 2026; read in full 21 Nov, see RELATED_WORK_DRONE note) simulate competing delivery operators over Madrid and find that **shared altitude layers produce more conflicts than letting each flight pick any height** (free route), and warn against imposing structure without evidence. Shared Sky's headline is that **giving each company its own height** inside its filed band cuts conflicts between companies by 72 % (Houston) and 73 % (DFW). On the surface these disagree. My reading is that they measure different things: their layers are shared by all operators and they count every pair of drones; ours split heights by company and count only pairs from different companies. This study puts both of their vertical strategies into this engine, on the same Houston and DFW traffic as HEADLINE2, and counts both ways, so the reading can pass or fail.

## Design
- Layouts, traffic, seeds and counting window exactly as HEADLINE2 (Houston: 5 Amazon, 75 Wing, 65 Zipline; DFW: 6 / 75 / 75; seeds 1-10; 1 h warm-up, 2 h measured; checks 4 times a second, bounded to the measured window). Flight times and routes are identical across arms for a given seed (heights only differ).
- Arms (heights in m):
  - **S1** as filed, best-sourced Amazon (HEADLINE2 S1): Wing 46-91, Amazon 69 out / back uniform 85-115, Zipline 101.
  - **A2** each company its own height (HEADLINE2 A2): Wing 46-71, Amazon 81 / 115, Zipline 101.
  - **FREE** (Melgosa free route, vertical part): every flight of every company, each cruise leg, uniform in 46-115 m. 46-115 is the room A2 uses, so FREE and A2 differ in how heights are allocated, not in how much room there is. Zipline and Amazon fly outside their filed profiles in this arm by design.
  - **SHARED** (Melgosa layered): as FREE, then snapped to the nearest of 5 shared layers 46, 61, 76, 91, 106 m (15 m apart, as their layers are).
  - Horizontal routes stay as each company's own (no grid); their grid design (CA) is not tested here.
- 2 metros x 4 arms x 10 seeds = 80 runs.
- Counts per run: between companies and within a company, for (a) the headline rule, 30 m horizontal and < 10 m vertical, and (b) Melgosa's rule, 20 m and < 5 m; each also with meetings whose midpoint is within 50 m of any site removed (their distribution-centre exclusion). "All pairs" = between + within.
- Interval: 95 % percentile bootstrap over seeds, paired (10,000 resamples). Cut(a vs b) = 1 - sum(a) / sum(b).
- Runner planned/vstrat_run.js; analysis planned/vstrat_analyze.py (both committed before any run). Engine change: optional per-flight Zipline height and layer snap (commit "Engine: optional per-flight Zipline height and shared-layer snap"), regression-checked against HEADLINE2.

## Predictions (point estimates; "both" = Houston and DFW)
- **P1 (does this engine reproduce their direction?):** all pairs, Melgosa rule, outside 50 m: FREE is 10-50 % below SHARED in both. PREDICTION: holds. (Uniform heights over 69 m give P(|dz| < 5) about 0.14; snapping to these 5 layers gives about 0.21.)
- **P2 (the crux, between companies):** headline rule: A2 at least 50 % below FREE in both. PREDICTION: holds. (FREE leaves P(|dz| < 10) about 0.27 for every cruise encounter; A2 removes cruise overlap between companies and leaves mainly climbs and descents.)
- **P3 (why the two papers can both be right):** all pairs, 30 m / 10 m, outside 50 m: FREE below A2 in both. PREDICTION: holds. (A2 stacks each company's own fleet in its own layer, so same-company meetings rise; FREE spreads them.)
- **P4:** between companies, headline rule: FREE below S1 in both. PREDICTION: holds.
- **P5:** between companies, Melgosa rule, outside 50 m: A2 below FREE in both. PREDICTION: holds.
- Reported regardless: per-arm means and seed ranges for all four metrics; cuts with intervals for A2/FREE/SHARED vs S1, A2 vs FREE, FREE vs SHARED, A2 vs SHARED, FREE vs A2; the v10 company-pair split.

## What would change the pages
If P2 holds, the pages can say the company-layer result survives against Melgosa et al.'s best vertical strategy, for conflicts between companies. If P3 holds, the pages must also say plainly that company layers increase conflicts **within** each company (which the companies plan for themselves) and that this is why a study counting all pairs prefers free heights. If P2 fails, the headline must be qualified: free heights for everyone would do as well or better. Results stay in the private repository until the authors have been contacted.

## Rules
No changes after the data is in; runner and analysis committed before runs; deviations logged below.
- **K1:** S1 and A2 reproduce HEADLINE2 for seed 1 (Houston S1 v10 between companies = 70; DFW A2 = 13).
- **K2:** Houston seed 1: FREE level-flight heights above 20 m all within 46-115; SHARED only at 46, 61, 76, 91, 106.

## Deviation log
(none yet)
- (Appended after fingerprint 570859af…; pre-study check only.) K1 PASS: Houston S1 seed 1 v10 between companies 70 (want 70); DFW A2 13 (want 13). K2 PASS: FREE 70 levels, 46-115; SHARED 5 levels, 46-106.
- (Appended after the runs, 21 Nov 2026, from an independent review.) D1, design wording: "every flight of every company, each cruise leg, uniform in 46-115 m" is true for Amazon (separate out and back heights) but Wing and Zipline draw one height per flight, used for both legs, as in every earlier study. Checked on Houston seed 1: at most 1 level height per Wing or Zipline flight, 2 per Amazon flight. Runs not changed.
- D2, analysis: the registered "v10 company-pair split" was not produced by vstrat_analyze.py; added after the runs as a reporting table only (no prediction uses it).
- D3, interpretation in the Why section: Melgosa et al. treat each of their 5 distribution centres as a separate operator, so their all-pairs counts mix pairs within and between operators (split not reported). The reading "they count all pairs, we count pairs between companies" therefore does not by itself explain the difference; see the results file.
