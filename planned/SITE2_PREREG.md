# SITE2: per-hub overflight numbers at today's pace and under realistic siting (written 2026-11-30 before any study run)
Status: new study, extending SITE1 for the public hub site reports (docs/sites.html). SITE1's per-hub numbers assume full build-out at filed volumes with unnamed sites placed uniformly at random. INPUTS1 showed, metro-wide, that today's published pace cuts the counts to 6-13 % and that the filing's own siting rule (commercial land) raises Houston's counts. SITE2 computes both effects hub by hub, so a planner sees the range, and checks one surprise in SITE1: DFW's two most-burdened hubs are Amazon sites whose traffic is mostly Amazon's own.

## Model
- **Hubs:** SITE1's 197 hubs at real locations, same order (they do not move in any arm).
- **Counting:** exactly SITE1's per-hub burden (planned/site1_run.js): homes (Census 2020 housing units) in 50 m receivers within 1 km of the hub and more than 200 m from every site, with at least 4 and at least 12 passes in the peak hour (12:00-13:00, assumed lunch peak), the busiest receiver within 1 km, and the share of passes over homes at 4 or more an hour from companies other than the hub's own.
- **Arms (sites and rates from planned/inputs1_run.js):** BASE (filed volumes, unnamed sites uniformly random: SITE1); COMM (filed volumes, unnamed sites on OSM commercial and retail land, INPUTS1); PACE (Wing and Zipline at Walmart's published 68.1 deliveries per site per day, Amazon at its filed 1,000 as an upper bound, random siting); COMMPACE (COMM sites at PACE rates).
- **Seeds 1-10** per arm (SITE1 used 1-3); per hub, the mean and the range across seeds. 2 metros x 4 arms x 10 seeds = 80 runs.
- Runner planned/site2_run.js, analysis planned/site2_analyze.py (writes planned/site2_sites.csv).

## Predictions
- **S1:** at the median store hub (Wing and Zipline, both metros), homes within 1 km at 4 or more passes an hour under PACE are at most 25 % of BASE.
- **S2:** under PACE, at least 90 % of all homes at 12 or more passes an hour within 1 km of any hub (summed over hubs) are within 1 km of an Amazon site, both metros.
- **S3:** in Houston, the median store hub's homes at 12 or more an hour within 1 km are higher under COMM than under BASE.
- **S4:** the hub ranking by homes at 12 or more an hour is stable to siting: Spearman rank correlation between BASE and COMM at least 0.7 in each metro (store hubs).
- **S5:** DFW's Amazon sites DAL3 and STX3 stay among the 5 DFW hubs with the most homes at 12 or more an hour under BASE with 10 seeds, and under COMM, and their other-company share stays under 25 % in both.
- **Reported, not predicted:** every hub, every arm (mean and range), written to planned/site2_sites.csv for the site reports.

## Checks (after fingerprinting, before the study runs)
- **K1:** BASE seeds 1-3 reproduce SITE1's per-hub homes at 4 and 12 an hour and busiest receiver (out/site1/sites.json) exactly.
- **K2:** in COMM, PACE and COMMPACE every real hub keeps its BASE position; COMM moves only random sites.
- **K3:** PACE and COMMPACE rates: Wing and Zipline 68.1 a day per site (Zipline 95 % in daytime), Amazon 1,000.

## Limits stated in advance
SITE1's and INPUTS1's limits: block points stand in for homes; the lunch peak is assumed; direct routes; OSM land use is a proxy for zoning; Walmart's pace is a quarterly average over two companies and five metros (applied to Houston Zipline, whose sites are not Walmart stores); Amazon's volume is unpublished, so PACE figures near Amazon sites are upper bounds. Which Walmart stores get hubs is still the model's build-out, except Houston's 13 operating Wing nests. A site report is a model scenario, not a finding about a real store. Neutral reporting: numbers only, no recommendation, no view on any rule or on the pending court petition about the national review.

## Rules
Runner and analysis committed before any study run; no changes after the data is in; deviations logged below.

## Deviation log
(none yet)
