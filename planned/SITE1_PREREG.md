# SITE1: does a setback rule pick out the hubs whose neighbours carry the most overflights? (written 2026-11-29 before any study run)
Status: new study, building on HUB1. Cities are adopting setback rules for hubs (Northglenn CB-2043, 26 Oct 2026: 200 ft from residentially zoned lots). A setback looks only at the hub's own footprint; residents report how often drones pass, and near a hub the passes come from every company flying there. SITE1 computes, for every hub at a real location, the numbers a city would ask for, and tests whether the setback view and the overflight view rank the same hubs as most affected. It also produces a per-site table and sample site reports.

## Model
- **Hubs:** the 197 hubs HUB1 places at real locations (Wing at Walmart or operating stores, Zipline at Walmart in DFW and Cypress in Houston, Amazon's filed sites), each identified by Walmart store number (OpenStreetMap ref) and city, or Amazon site code.
- **Per hub, from HUB1 part B (unchanged):** homes (Census 2020 housing units at block internal points) within 200 ft, inside the FAA national review's DNL 65 dB hub extent at the filed volume (Final PEA Table 4-1), within 611 ft; distance to nearest housing.
- **Per hub, new:** at filed volumes, full build-out, PHYS1 factors with the assumed lunch peak, today's heights, direct routes (HUB1 part A model, seeds 1-3, mean): homes in 50 m receivers within 1 km of the hub (and more than 200 m from every site) with at least 4 and at least 12 passes in the peak hour (12:00-13:00); the busiest receiver within 1 km; and the share of passes over those homes (receivers with at least 4 an hour, weighted by homes) from companies other than the hub's own. Receivers within 1 km of several hubs count for each.
- Runner planned/site1_run.js (helpers from planned/hub1_run.js, whose exports were extended without changing behaviour), analysis planned/site1_analyze.py.

## Predictions (store hubs = Wing and Zipline hubs, both metros, n = 186)
- **S1:** across store hubs, the rank correlation (Spearman) between homes within 200 ft and homes with at least 12 passes an hour within 1 km is below 0.5.
- **S2:** at 25 % or more of store hubs that have any homes at 4 or more passes an hour within 1 km, other companies supply more than half of those passes.
- **S3:** the 10 store hubs with the most homes at 12 or more passes an hour within 1 km share at most 3 hubs with the 10 that have the most homes within 200 ft.
- **S4:** store hubs with no housing within 200 ft (which would meet a Northglenn-style setback) account for at least 70 % of the homes at 12 or more passes an hour within 1 km of store hubs.
- **Reported, not predicted:** the per-site table for all 197 hubs (planned/site1_sites.csv) and one sample site report per metro (the store hub with the most homes at 12 or more passes an hour within 1 km).

## Checks (after fingerprinting, before the study runs)
- **K1:** 197 real hubs, in the same order and with the same part B numbers as HUB1.
- **K2:** every Walmart-store hub matches a mapped Walmart store within 50 m (operating Wing nests keep their own coordinates).
- **K3:** every Amazon hub matches one of its filed site codes.

## Limits stated in advance
HUB1's limits (block points stand in for homes; mapped store points, not pads; the PEA contour is national and conservative; no zoning data) and FREQ1's (assumed lunch peak, direct routes, random sites beyond real stores count toward passes, passes within 50 m). Which Walmart stores get hubs is the model's build-out, not any company's plan, except the 13 operating Houston Wing nests; reports say so. A site report is a model scenario, not a finding about a real store. Neutral reporting: numbers only, no recommendation, no view on any city's rule or on the pending court petition about the national review.

## Rules
Runner and analysis committed before any study run; no changes after the data is in; deviations logged below.

## Deviation log
(none yet)
