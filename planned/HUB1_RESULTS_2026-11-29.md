# HUB1 results (2026-11-29)

Pre-registration: planned/HUB1_PREREG.md (fingerprinted; K1-K3 passed before the study runs). Runner planned/hub1_run.js, analysis planned/hub1_analyze.py, full table planned/hub1_results_table.md, raw rows planned/raw/out_hub1.tar.xz. Census 2020 blocks: data/CENSUS_BLOCKS_SOURCE.md. 14 of 14 runs. No deviations.

**6 of 6 predictions passed.**

## Plain summary
**Homes around hubs at real locations** (197 hubs: Wing at Walmart and operating stores, Zipline at Walmart in DFW and Cypress in Houston, Amazon's filed sites; homes are Census 2020 housing units at each block's internal point, so counts near a hub are approximate):
- **28 of 197 real hubs (14 %) have housing within 200 ft**, the setback Northglenn, Colorado adopted on 26 Oct 2026. All are Walmart-store hubs (Wing 18, Zipline 10); none of Amazon's sites.
- **About 1,300 housing units lie inside the FAA national review's own 65 dB contour for these hubs at their filed volumes:** 568 around Wing hubs (174 ft at 400 deliveries a day) and 724 around DFW Zipline hubs (221 ft). None around Amazon's sites (282 ft), which are industrial (median nearest housing 1,300-1,900 ft).
- **About 11,000 housing units lie within 611 ft** (the review's hub noise range) of a real hub. Median distance from a Walmart-store hub to the nearest housing: 450-640 ft.
- **Houston's one real Zipline site, at 1,000 deliveries a day with 5 % at night, is beyond the review's table** (1,450 DNL-equivalent deliveries; the table stops at 1,150). Zipline's Houston operations are under their own environmental assessment, not the national review, so this is a comparison, not a breach.

**Overflights per hour, at block resolution** (full build-out, filed volumes, direct routes, assumed lunch peak):
- **The block counts confirm FREQ1's block-group counts** (within 3-15 %): about 2.1 million people (Houston) and 1.4 million (DFW) under a drone overhead at least every 15 minutes at 12:00-13:00; about 131,000 and 24,000 at least every 5 minutes (47,000 and 8,900 homes).
- **The most frequent overflights are next to hubs:** 80-95 % of the homes under a drone at least every 2 minutes are within 1 km of a hub (Houston 254 homes, 203 near a hub; DFW 37, 35).
- **At the national cap,** homes under a pass every 5 minutes rise 4 times in Houston (to 188,000) and 28 times in DFW (to 245,000).

## Predictions

| | Result |
|---|---|
| H1 block counts within 30 % of FREQ1 at >= 12 an hour | PASS: Houston 130,811 vs 134,332; DFW 23,648 vs 20,594 |
| H2 >= half of homes at >= 30 an hour within 1 km of a hub | PASS: Houston 203 of 254; DFW 35 of 37 |
| H3 >= 10 % of real hubs with housing within 200 ft | PASS: 28 of 197 |
| H4 real Wing hubs: >= 100 homes inside their own 65 dB extent | PASS: 568 |
| H5 Amazon sites: < 50 homes inside their own 65 dB extent | PASS: 0 |
| H6 homes at >= 12 an hour: cap >= 3x filed | PASS: Houston 3.98x, DFW 27.7x |

## What it means
- **Hub siting is where the national review's own contour meets homes.** At their filed volumes, roughly one in seven real Walmart-store hubs in this build-out would sit within 200 ft of housing, and about 1,300 homes would fall inside the review's 65 dB hub contour. Amazon's sites avoid this by being industrial.
- **For a city, the useful numbers are local:** homes within the setback, homes inside the 65 dB contour at the hub's volume, and homes under frequent overflights within about 1 km. All three can be computed per site from public data.
- **These are not violations.** The review's table is a conservative national contour (all flights on one path), not a measurement at these stores; real nests sit in car parks, not at the mapped store point; and whether a home is "residentially zoned" is not known here.

## Limits
Block internal points stand in for homes, so counts within tens of metres of a hub are approximate in both directions. Hub points are mapped store or site points. Which Walmart stores get hubs is the REALSITES build-out assumption (one company per store; co-located hubs not modelled). Part A has FREQ1's limits (assumed lunch peak, direct routes, random sites beyond real stores, passes within 50 m). Neutral reporting: the national review is the subject of a pending court petition; numbers only, no view on any city's rule.
