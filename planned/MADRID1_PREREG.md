# MADRID1: operator heights on the Madrid paper's own routes, counted the paper's way (written 2026-11-25 before any study run)
Status: new study. Follows planned/MADRID_AUDIT_2026-11-22.md, which stopped because two questions were open. The dataset's author answered them on 25 Nov 2026 by email: (1) the Routes files hold the routes after the paper's naive deconfliction; (2) each new route is compared second by second with every route already created, counts 1 at its first conflict and is not counted again (conflicts met while trying new altitudes are not counted; after 10 failed tries the route keeps its count of 1), with a 20 m x 5 m protection shape. Registered before any run of the modes below; the only counts seen so far are the audit's pair counts on the files as given (14 and 13).

## Data
GEMMA Madrid trajectories (Barrado 2026, doi:10.5281/zenodo.22097403, CC BY 4.0), two runs downloaded by the founder: run 1 (FR, HIGH 45-90 m, seed 1305) and run 41 (LFR, HIGH, seed 1305). Not redistributed. The paper (Melgosa et al., Drones 10(9):656) reports, before deconfliction, a mean of 62 (FR) and 88 (LFR) conflicts per 3,500 operations over 10 runs.

## Why
Deconfliction changes only heights, so the files keep the original paths and timings. Giving each operator its own height on those paths, and counting the paper's way, compares "own heights" with the paper's starting point on the same traffic. In Madrid each operator flies from its own hub, and the audit found 11-12 of 13-14 remaining conflicts were within one operator, so own heights may not help here.

## Method (planned/madrid1.py; loading and tracks as planned/madrid_conflicts.py)
Routes ordered by first time stamp (then id), each counted once if it conflicts with any earlier route: within 20 m horizontally and less than 5 m vertically at the same second, ignoring meetings within 50 m of a distribution centre and a delivery's own outbound and return legs. Counts per 3,500 deliveries (outbound legs). Creation order by departure time is my assumption; the author said "each new route compared with all the ones already created".
Height modes (each flight's above-terrain profile scaled to a target cruise height):
- **asis:** the files (after deconfliction).
- **rnd:** every flight a uniform random height in 45-90 m, seeds 1-5. A stand-in for an uncoordinated start; the paper's own FR / LFR assignment rules are not reproduced.
- **oper:** each operator at its own height: 45, 56.25, 67.5, 78.75, 90 m (11.25 m apart, more than twice the 5 m rule).
- **band:** each operator its own 9 m band centred on those heights, every flight uniform random inside it, seeds 1-5.
24 counts in all (2 runs x [1 + 5 + 1 + 5]).

## Predictions (per run; rnd and band as the mean of seeds 1-5)
- **P1:** asis: at most 14 routes counted per run (the files are after deconfliction).
- **P2:** rnd lies within a factor of 2 of the paper's mean before deconfliction (FR run: 31-124; LFR run: 44-176 per 3,500).
- **P3:** oper counts more than rnd, in both runs (each operator's own traffic is concentrated on one height; most Madrid conflicts are within one operator).
- **P4:** band counts fewer than oper, in both runs.
- **P5:** band counts more than rnd, in both runs (9 m of spread per operator against 45 m for everyone).
- **P6:** under oper, at most 10 % of counted routes have a conflict with another operator.
- Reported, not predicted: counts by operator, pair counts and pair episodes in every mode.

## Checks (K)
- **K1:** asis pair episodes equal the audit's counts (14 for run 1, 13 for run 41).
- **K2:** oper puts every operator's cruise at its own height (median above-terrain height of the top half of each flight within 0.5 m of its target).

## Rules
Counter and analysis committed before any run of the modes; no changes after the data is in; deviations logged below. Results go to the dataset's author before publication, as promised.

## Deviation log
(none yet)
- **D1 (2026-11-25, before any run of the modes):** pre-check K2 failed (worst flight 4.0 / 5.0 m from its operator height; a third of flights more than 0.5 m off): the counter scaled each flight by its nominal height measured on the raw sub-second samples but counted on whole-second samples. Fixed by measuring the nominal height on the same whole-second samples (and interpolating terrain height and above-terrain height separately before adding them). Files-as-given counts (K1) do not use the scaling and are unchanged.
