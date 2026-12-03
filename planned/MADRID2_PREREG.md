# MADRID2: MADRID1 with climb times the aircraft can actually fly (written 2026-11-25 before any study run)
Status: correction study. The dataset's author pointed out (25 Nov 2026, email; permission to cite her clarifications given the same day) that changing only the altitude is not accurate, because aircraft performance fixes the time needed to reach an altitude. MADRID1 kept the original time stamps, so a higher cruise meant a faster climb than the aircraft can fly. MADRID1 stays held private; this study decides what is published.

## Method (planned/madrid2.py; counting unchanged from planned/madrid1.py)
Each flight's above-terrain profile is scaled to the target cruise height as in MADRID1, then each interval between samples is re-timed:
- limit for the interval = the higher of (a) the drone's own performance, its fastest climb (or descent) in its purely vertical take-off climb (or landing descent) in the files (fallback 3.85 m/s, run 1's median climb rate, when a flight has none), and (b) the vertical rate that same interval already has in the files (terrain following in cruise);
- new duration = the longer of the old duration and (new height change / limit). Nothing is made faster.
A flight at its original heights is unchanged. A higher cruise takes longer; everything after it shifts later; a delivery's return leg starts later by however much its outbound leg now ends later. Horizontal paths unchanged. Terrain from the files' terrain column, as before (heights follow the terrain).
Modes as MADRID1: asis, rnd (seeds 1-5), oper, band (seeds 1-5); runs 1 (FR) and 41 (LFR); 24 counts.

## Predictions (per run; rnd and band as means of seeds 1-5; MADRID1 figures in brackets)
- **P1:** one height per operator still gives at least twice the counted routes of random heights, in both runs [MADRID1: 2.9x and 2.6x].
- **P2:** random heights stay within a factor of 2 of the paper's means before deconfliction (FR 31-124; LFR 44-176 per 3,500).
- **P3:** the order holds: one height per operator > operator bands > random heights, in both runs.
- **P4:** each of rnd, oper and band changes by less than 25 % against MADRID1 on the same run.
- **P5:** with one height per operator, legs end on average less than 10 s later than in the files, in both runs.
- Reported, not predicted: added flight time (mean, 95th percentile, maximum) in every mode; counts by operator.

## Checks (K)
- **K1:** asis reproduces MADRID1 exactly (pair episodes 14 and 13; tracks identical).
- **K2:** under oper, no re-timed interval climbs or descends faster than its limit.
- **K3:** with scale 1 the re-timing returns the original time stamps and heights exactly.

## Limits stated in advance
The drone's performance is read from its own vertical take-off and landing in the files, not from a manufacturer's figure; acceleration and turns are as in the files (unchanged paths). Timing shifts only lengthen flights, so traffic is slightly spread out, never compressed. Two runs.

## Rules
Counter and analysis committed before any run; no changes after the data is in; deviations logged below.

## Deviation log
(none yet)
- **D1 (2026-11-25, before any run):** K2 as coded allowed 1e-9 m/s and failed with a worst excess of 5.4e-6 (run 1) and 7.2e-5 m/s (run 41): floating-point rounding when the new time stamps (about 25,000 s) are rebuilt by cumulative sums and differenced again. Tolerance set to 1e-3 m/s; the counter is unchanged.
