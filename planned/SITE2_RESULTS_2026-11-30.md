# SITE2 results (2026-11-30)

Pre-registration: planned/SITE2_PREREG.md (fingerprinted; K1-K3 passed before the study runs, K1 reproducing SITE1 exactly). Runner planned/site2_run.js, analysis planned/site2_analyze.py, full table planned/site2_results_table.md, per-hub table planned/site2_sites.csv, raw rows planned/raw/out_site2.tar.xz. 80 of 80 runs (10 seeds per arm). No post-hoc analyses; no deviations.

**3 of 5 predictions passed. S2 (DFW) and S4 (Houston) failed.**

## Plain summary
SITE1 gave each of 197 real hubs one set of overflight numbers, at full build-out with filed volumes and with unnamed sites placed at random. SITE2 recomputes every hub under realistic siting (unnamed sites on commercial land, as Zipline's filing requires) and at today's published pace (Wing and Zipline at about 68 deliveries per site a day; Amazon at its filed 1,000, which it does not publish), with 10 seeds instead of 3.

- **At today's pace, frequent overflights near store hubs nearly disappear.** At the median Wing or Zipline hub, homes within 1 km under a drone at least every 15 minutes fall to 5.7 % of the filed-volume figure. No Houston store hub, and only 2 of 116 DFW store hubs, has any home under a drone every 5 minutes.
- **What remains at today's pace is Amazon's.** In Houston every such home is within 1 km of an Amazon site (STX5, SAHx). In DFW, 76 % are; the rest are next to Zipline store 5147, where 99 % of the passes are other companies' (Amazon's), in some seeds.
- **Realistic siting raises Houston's numbers and reshuffles its ranking.** The median Houston store hub goes from 49 to 160 homes under a drone every 5 minutes within 1 km. Which Houston hubs rank highest changes: the rank correlation between random and commercial siting is 0.57 (DFW 0.78). A single per-hub number therefore overstates certainty; the site reports show both sitings and the range across seeds.
- **The DFW Amazon finding holds.** Amazon's STX3 and DAL3 are DFW's two most-burdened hubs under both sitings, and 13-19 % of their passes are other companies'. Their burden is Amazon's own traffic, unlike Houston's top hubs, where 54-86 % of passes are other companies'.

## Predictions

| | Result |
|---|---|
| S1 median store hub at today's pace: at most 25 % of filed (every 15 min) | PASS: 5.7 % |
| S2 at today's pace, at least 90 % of every-5-minutes homes in Amazon sites' 1 km circles, both metros | **FAIL** in DFW: 76 % (Houston 100 %) |
| S3 Houston median store hub, every-5-min homes higher with commercial siting | PASS: 160 vs 49 |
| S4 ranking stable to siting (Spearman at least 0.7), both metros | **FAIL** in Houston: 0.57 (DFW 0.78) |
| S5 DAL3 and STX3 in DFW's top 5 under both sitings, other-company share under 25 % | PASS: ranks 1-2, 13-19 % |

## What it means
- For a planner looking at one store hub, the honest range is wide: from almost nothing at today's pace to hundreds of homes under frequent overflights at filed volumes, and in Houston the filed-volume figure depends on where the unnamed sites end up.
- The near-term question is Amazon's volume, which no public document gives; at today's published Wing and Zipline pace, Amazon sites carry nearly all frequent overflights.
- Per-hub rankings at filed volumes are robust in DFW and only partly robust in Houston.

## Limits
SITE1's and INPUTS1's limits: Census block points stand in for homes; the lunch peak is assumed; direct routes; OSM land use stands in for zoning; Walmart's pace is a quarterly average across two companies and five metros (applied to Houston Zipline, whose sites are not Walmart stores); Amazon's figures are upper bounds. Which Walmart stores get hubs is the model's build-out, except Houston's 13 operating Wing nests. Neutral reporting: numbers only, no recommendation, no view on any rule or on the pending court petition about the national review.
