# RICH1 results: model vs observed counts at one operating site (2026-11-30)

Pre-registration: planned/RICH1_PREREG.md (fingerprinted; K1-K3 passed before the study runs after deviations D1 and D1b, check tolerances logged before any run). Runner planned/rich1_run.js, analysis planned/rich1_analyze.py, full table planned/rich1_results_table.md, raw rows planned/raw/out_rich1.tar.xz. 40 of 40 runs. No post-hoc analyses.

**2 of 5 predictions passed (R1, R4). R2, R3 and R5 failed.**

## Plain summary
A validation study: the project's first comparison of model output with counts made on the ground. Amazon's operating site STX8 (Richardson, Texas) is modelled at the operator's stated average of 150-250 flights a day, with its February change to an average 225 ft outbound height, both with direct routes and with every flight channelled through one departure gate. Counts are per home within 1 mile (1.6 km) of the site, 3,679 homes. Residents' counts have no stated detection distance, so three are shown.

| Passes a day at the busiest homes within 1 mile (mean of 5 simulated days) | 150 flights a day | 200 | 250 | 1,000 (FAA maximum) |
|---|---|---|---|---|
| Directly overhead (within 50 m) | 12-13 | 13-16 | 16-17 | 57-65 |
| Within 150 m | 36-44 | 48-56 | 61-73 | 220-292 |
| Within 300 m (gated routing reaches more near the gate) | 67-314 | 91-411 | 116-516 | 449-1,991 |
| Homes with 52 or more passes a day within 300 m | 400-555 | 1,050-1,240 | 1,580-1,950 | almost all |

(Ranges span direct and gated routing.)

- **The resident's count is the right order of magnitude.** One resident logged 52 drones on a day she called slow. At Amazon's stated volume the model gives the busiest homes 36-73 passes a day within 150 m and 67-116 within 300 m (more along the gate corridor), and 400-1,950 of the 3,679 homes get 52 or more within 300 m. Residents' "dozens, if not more than a hundred, every day" falls in the same range. This is consistency, not proof: one resident, one day, unknown detection distance, and no public track data.
- **"Every two minutes" all day is not reproduced at the stated volume.** That would be about 390 passes over the 13 operating hours; at 250 a day the busiest home gets 61-73 within 150 m. Only the FAA maximum of 1,000 a day reaches such counts, within 300 m (449 direct, up to 1,991 along a gate corridor). Bursts within an hour were not measured.
- **Directly overhead is rarer than nearby.** Even the busiest home gets 12-17 passes a day directly overhead at the stated volume; most of what residents count passes within a few hundred metres.
- **Each pass is moderate.** At 225 ft outbound, a pass directly overhead peaks at about 54 dBA (about 50 dBA for returns at 105 m), by the EVENT1 conversion from Amazon's filed sound energy.

## Predictions

| | Result |
|---|---|
| R1 direct, 150 a day: no home reaches 52 a day within 150 m | PASS: busiest 36 |
| R2 gate, 150 a day: 99th-percentile home reaches 52 within 150 m | **FAIL**: 33 |
| R3 direct, 200 a day: median home under 10 a day within 150 m | **FAIL**: 18 |
| R4 250 a day: no home reaches 390 within 150 m, either routing | PASS: 61 and 73 |
| R5 gate, 1,000 a day: busiest home reaches 390 within 150 m | **FAIL**: 292 |

## What it means
- As a check on the engine: at the operator's stated volume, model and ground counts agree in order of magnitude (tens to around a hundred drones a day near the site); a sustained rate of every two minutes is not reproduced at that volume.
- At the FAA's approved maximum (1,000 a day) every count rises about four to six times.
- Whether routes are spread or channelled changes who carries the traffic more than how much: a gate concentrates passes along one corridor (up to several hundred a day within 300 m there at the stated volume).

## Limits
Residents' counts have no stated detection distance and come from one tracker on one day and press quotes; Amazon's routes, daily volumes and customer locations are not public (customers drawn from Census population); 150-250 is Amazon's stated average; one site and one company; hourly bursts not measured; peak levels converted from filed sound energy, not measured. Neutral reporting: a model check only; numbers only, no recommendation, no view on the site, any local decision, any rule, or the pending court petition about the national review.
