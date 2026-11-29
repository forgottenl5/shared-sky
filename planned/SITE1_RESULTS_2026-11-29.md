# SITE1 results (2026-11-29)

Pre-registration: planned/SITE1_PREREG.md (fingerprinted; K1-K3 passed before the study runs). Runner planned/site1_run.js, analysis planned/site1_analyze.py, full table planned/site1_results_table.md, per-site table planned/site1_sites.csv (197 hubs), sample reports planned/site1_reports/, raw output planned/raw/out_site1.tar.xz. No deviations.

**3 of 4 predictions passed. S2 failed.**

## Plain summary
For each of the 197 hubs at real locations, SITE1 lists what a city would ask: homes within a 200 ft setback, homes inside the FAA national review's own 65 dB hub contour, homes within 611 ft, and homes within 1 km with a drone overhead every 15 or every 5 minutes at the lunch peak, with the share of those passes coming from other companies. Model scenario: filed volumes, full build-out of all three companies, direct routes, assumed lunch peak. Most Walmart-store hubs are the model's build-out choices, not announced hubs.

- **A setback rule and the overflight burden pick out different hubs.** Across the 186 store hubs (Wing and Zipline), the rank correlation between homes within 200 ft and homes under a drone every 5 minutes within 1 km is **0.01**: no relation (S1).
- **None of the 10 most-burdened hubs would be caught by a 200 ft setback** (S3: 0 of 10 in common). All 10 have no housing within 200 ft; they have 257-843 homes each within 1 km under a drone every 5 minutes.
- **90 % of the homes under a drone every 5 minutes near store hubs are around hubs that would meet a Northglenn-style setback** (S4: 9,135 of 10,111).
- **Much of the burden near a hub is not that hub's traffic.** At 9 of the 10 most-burdened hubs, other companies supply 52-93 % of the passes over nearby homes; across all store hubs it is more than half at 37 of 186 (20 %, short of the 25 % predicted: S2 failed).

## Predictions

| | Result |
|---|---|
| S1 rank correlation (200 ft vs every-5-minutes within 1 km) below 0.5 | PASS: 0.01 |
| S2 other companies supply > half the passes at >= 25 % of store hubs | **FAIL**: 37 of 186 (20 %) |
| S3 top-10 overlap at most 3 | PASS: 0 |
| S4 hubs meeting a 200 ft setback carry >= 70 % of the every-5-minutes homes | PASS: 90 % |

## What it means
- **A setback protects the hub's immediate neighbours from the hub; it does not describe the overflight burden around it**, which depends on how many homes lie under the departure and arrival paths within about 1 km, and on other companies' traffic. The two measures are unrelated across these hubs.
- **Most of the burden near a busy hub can come from other companies**, which that hub's own approval does not cover. This is the local form of the cumulative question CUMNOISE1 raised.
- **The per-site numbers can be produced for any proposed site from public data** (filings, Census blocks, store locations). The sample reports show the format.

## Limits
- Model scenario: which Walmart stores get hubs is the model's build-out (except the 13 operating Houston Wing nests); volumes are filed volumes at full build-out, above today's.
- Other companies' share depends on where their hubs are; Houston Zipline sites beyond Cypress and some Wing nests are random, so per-site shares in Houston are illustrative.
- HUB1's limits (block points for homes, mapped store points, national PEA contour, no zoning) and FREQ1's (assumed lunch peak, direct routes, passes within 50 m).
- Neutral reporting: numbers only, no recommendation, no view on any city's rule or on the pending court petition about the national review. Site reports are model scenarios, not findings about real stores.
