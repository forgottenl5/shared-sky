# REPLAN2: REPLAN1 with Amazon's height option actually available (written 2026-11-27 after REPLAN1, before any REPLAN2 run)
Status: follow-up to REPLAN1 (planned/REPLAN1_RESULTS_2026-11-27.md). REPLAN1 meant to let every flight try other heights inside its company's filed band before waiting, but its rule (inherited from planned/coordx.js: every point above 20 m must stay inside the band) refused every move for Amazon, whose filed climb passes 35 m, below its 55 m band floor. So REPLAN1 tested only sideways detours for Amazon. REPLAN2 applies the band to the cruise segments only.

## Model
As REPLAN1 (PHYS1 REAL at filed volume; same sites, windows, ±14 m plans, check planned/replan.js), with one change: a height move (5 m steps, smallest first) is allowed if every cruise segment (engine phase 'cruise') stays inside the company's filed band (Wing 46-91 m, Amazon 55-115 m; Zipline 101 m, cannot move); climbs and descents move with the flight (points above 20 m, as coordx.moved). Option replan.js opt.cruiseBand, off by default (REPLAN1 unchanged). Under the shared-out heights Amazon cruises out at 81 m and back at 115 m (its band top), so it may move down by up to 26 m; under today's heights (61 / 105 m) by -5 to +10 m; under GAP1's spacing (73.5 m both ways) by -15 to +40 m.
- **Arms:** FLEX2 (cruise-band heights only), BOTH2 (cruise-band heights, then REPLAN1's 300 m detours). Compared with BASE (CAPACITY1 k = 1) and REPLAN1's BOTH.
- **Layouts:** A0 / N2, A2 / N2, G1 / V135; both metros; seeds 1-3. 2 x 3 x 2 x 3 = 36 runs. Runner planned/replan2_run.js (a copy of replan1_run.js with the arms, option, jobs, output folder and checks changed).

## Predictions (pooled seeds; each in both metros)
- **Q1 (the published claim):** with BOTH2 under A2 / N2, Amazon's held share stays at 90 % or more. [Moving down brings its return leg (89-115 m) closer to Zipline at 101 m and its outbound leg toward Wing's 46-71 m; its climbs and descents still cross Zipline's layer.]
- **Q2 (the fix works):** with FLEX2 under A2 / N2, at least 10 % of Amazon's accepted flights use another height.
- **Q3:** under G1 / V135, BOTH2 lowers Amazon's held share by at least 5 points against REPLAN1's BOTH (31.6 % Houston, 16.6 % DFW), since GAP1 leaves Amazon room to move both ways.
- **Q4:** under A2 / N2, the overall held share with BOTH2 is within 2 points of REPLAN1's BOTH.

## Decision rule (stated in advance)
Amazon's held share under A2 / N2 with BOTH2: below 50 % in either metro -> public correction of v1.7.0 in the next release; 50-90 % in either metro -> public note that the figure depends on re-planning; 90 % or more in both -> the claim stands, with REPLAN1 and REPLAN2 cited as its robustness checks.

## Checks (after fingerprinting, before the study runs)
- **K1:** with no options the runner reproduces CAPACITY1's stored k = 1 cost row (Houston A2 N2 seed 1) exactly.
- **K2:** for 500 flights per metro, the cruise-only rule leaves Wing's allowed moves unchanged and gives Amazon (A2) moves between 0 and -26 m, where REPLAN1's rule gave none.

## Limits
As REPLAN1. The whole flight moves together (out and return legs by the same amount); separate moves per leg, or moving Zipline (it files one height), are not tested.

## Rules
Runner and analysis committed before any study run; no changes after the data is in; deviations logged below.

## Deviation log
(none yet)
