# REPLAN2 results (2026-11-27)

Pre-registration: planned/REPLAN2_PREREG.md (fingerprinted; K1-K2 passed before the study runs). Runner planned/replan2_run.js, analysis planned/replan2_analyze.py, full table planned/replan2_results_table.md, raw rows planned/raw/out_replan2.tar.xz. 36 of 36 runs. No deviations.

**2 of 4 predictions passed (Q1, Q2). By the pre-registered decision rule the published claim stands: with height moves inside its band now available, plus detours, Amazon is still held for 98.7 % (Houston) and 92.8 % (DFW) of its flights under the shared-out heights.**

## Plain summary
- **The fix worked:** with the band applied to cruise only, Amazon used another height for 95 % (Houston) and 83 % (DFW) of its accepted flights under the shared-out heights (Q2 PASS), against 0 % in REPLAN1.
- **Amazon is still held almost always (Q1 PASS):** 98.7 % and 92.8 % with both options, against 99.5 % and 96.9 % with none.
- **But far fewer of its flights are cancelled.** Moving down lets most held Amazon flights get away after a delay instead of being cancelled: cancelled 83 % to 55 % (Houston) and 70 % to 33 % (DFW). So the published phrase "most of them cancelled in the model" depends on re-planning; "almost all held" does not.
- **Amazon's moves cost the others.** Moving down puts Amazon into Wing's and Zipline's way: overall held share under the shared-out heights rises from 9.1 % (REPLAN1, detours only) to 16.1 % (Houston) and from 13.3 % to 17.5 % (DFW) (Q4 FAIL); Wing 0.8 % to 10.2 %, Zipline 5.8 % to 12.4 % (Houston).
- **GAP1's spacing gains nothing from height moves (Q3 FAIL):** Amazon used another height for 0-1 % of flights; its held share stays at REPLAN1's 31.6 % / 16.6 %. Its waiting there is not a height problem.

## Predictions

| | Houston | DFW |
|---|---|---|
| Q1 Amazon held >= 90 % (A2/N2, BOTH2) | PASS 98.7 % | PASS 92.8 % |
| Q2 Amazon uses another height >= 10 % (A2/N2, FLEX2) | PASS 95.4 % | PASS 82.6 % |
| Q3 G1/V135 Amazon held 5 points below REPLAN1 BOTH | **FAIL** 31.6 vs 31.6 % | **FAIL** 16.6 vs 16.6 % |
| Q4 overall held within 2 points of REPLAN1 BOTH (A2/N2) | **FAIL** 16.1 vs 9.1 % | **FAIL** 17.5 vs 13.3 % |

## What it means for the public claim (v1.7.0)
- **Stands:** with plans shared, the shared-out heights do not help Amazon; it is held for 93-99 % of flights even when it may detour or move inside its band.
- **Needs rewording at the next release:** "most of them cancelled" should become "many of them cancelled in the model (33-83 % depending on how flights may re-plan)", citing REPLAN1 and REPLAN2.
- **New:** letting Amazon move inside its band trades its cancellations for other companies' waiting. Who should get the room when bands overlap is a policy question the model can inform but not answer.

## Limits
As REPLAN1: the whole flight moves by one amount (no separate move per leg), 5 m steps, one 300 m detour each side, Zipline cannot move (it files one height), plans ±14 m at average GPS, assumed lunch peak, 2 measured hours, 3 seeds, between-company check only.
