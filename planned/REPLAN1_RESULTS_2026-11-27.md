# REPLAN1 results (2026-11-27)

Pre-registration: planned/REPLAN1_PREREG.md (fingerprinted; K1-K4 passed before the study runs). Check planned/replan.js, runner planned/replan1_run.js, analysis planned/replan1_analyze.py, full table planned/replan1_results_table.md, raw rows planned/raw/out_replan1.tar.xz. 54 of 54 runs. No deviations.

**2 of 8 predictions passed (P3, P4). By the pre-registered decision rule, no correction to v1.7.0 is needed: with both re-planning options, Amazon is still held for 99.6 % (Houston) and 95.6 % (DFW) of its flights under the shared-out heights. But the study did not test what it set out to test for Amazon (below), so the claim is only partly checked.**

## The gap found after the results (read this first)
The height option never applied to Amazon. Following planned/coordx.js, a height move is allowed only if every point of the flight above 20 m stays inside the company's band. Amazon's filed climb rises vertically to 35 m before its ramp, below its 55 m band floor, so every move was refused: 0 % of Amazon's accepted flights used another height in any layout. Wing could move (36-39 % of its accepted flights did under today's heights). So REPLAN1 tested sideways detours for Amazon but **not height re-planning**. This is a design error in the study, not a finding about Amazon; it was caught by the "which plan was used" table. A follow-up (REPLAN2) applies the band to the cruise part only.

## Plain summary
- **Detours do not rescue Amazon.** Amazon used a sideways detour for 44-47 % of its accepted flights under today's and the shared-out heights, yet its held share did not move (99.5 to 99.6 % Houston, 96.9 to 95.6 % DFW). Its flights are blocked along most of their length; a 300 m detour does not clear that.
- **Re-planning helps everyone else a lot, mainly through Wing's height moves.** Under today's heights, overall held share falls from 45 % to 17-19 % with both options (Wing 46 % to 11 %, Zipline 39-41 % to 13-15 %). Under the shared-out heights it falls from 12-14 % to 9-13 %.
- **So the height layout matters less once flights can re-plan.** Today's heights hold 1.4-1.8 times the shared-out heights' share with both options, against 3-4 times without (P8 failed: predicted at least 2 times).
- **GAP1's spacing with ±13.5 m plans gains from detours:** Amazon held 40.5 % to 31.6 % (Houston) and 21.0 % to 16.6 % (DFW); overall 2.3 %. Not the 15 % predicted (P6 failed).

## Predictions

| | Houston | DFW |
|---|---|---|
| P1 BOTH cuts Amazon held (A2/N2) by >= 20 points | **FAIL** 99.5 to 99.6 % | **FAIL** 96.9 to 95.6 % |
| P2 Amazon cancelled < 50 % (A2/N2, BOTH) | **FAIL** 83.6 % | **FAIL** 63.8 % |
| P3 FLEX helps Amazon more than DET | PASS 99.4 vs 99.5 % (trivially: Amazon could not move) | PASS 96.0 vs 96.3 % (same) |
| P4 Amazon still most held (A2/N2, BOTH) | PASS (Wing 0.8, Zipline 5.8, Amazon 99.6 %) | PASS (1.1 / 9.3 / 95.6 %) |
| P5 overall held <= 10 % (A2/N2, BOTH) | 9.1 % | **FAIL** 13.3 % |
| P6 Amazon held <= 15 % (G1/V135, BOTH) | **FAIL** 31.6 % | **FAIL** 16.6 % |
| P7 detoured flights <= 5 % farther (every run mean) | **FAIL** 0.6-25.4 % | PASS 0.4-0.8 % |
| P8 A0 holds >= 2x A2 with BOTH | **FAIL** 16.6 vs 9.1 % (1.8x) | **FAIL** 18.5 vs 13.3 % (1.4x) |

P5 and P7 are pooled over both metros as registered, so each failed on one metro. P3 passed only because Amazon's height option was unavailable. P7's Houston maximum comes from short trips (a 300 m offset on a 1-2 km trip) and Houston Zipline's three legs.

## What it means for the public claim
- The published direction holds against the one re-planning option that Amazon could use: sideways detours do not free Amazon's flights.
- Whether moving Amazon up or down inside its band would free them is **not yet tested**. Until REPLAN2 reports, the v1.7.0 caveat stands as written ("a real operator could reroute, so read Amazon's figures as a direction, not a forecast").
- New and worth reporting: with re-planning, today's heights lose much less to the shared-out heights for Wing and Zipline, so the case for sharing out heights rests more on Amazon than the earlier figures suggested.

## Limits
Two re-planning options of fixed form (5 m height steps; one 300 m detour each side); detour waypoints not checked against airport squares; same limits as PHYS1 and CAPACITY1 (assumed lunch peak, ±14 m plans at average GPS, 2 measured hours, 3 seeds, between-company check only, accepted plans never moved). Only the plan-sharing cost is reported.
