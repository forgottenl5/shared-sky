# INPUTS1: how much do the frequency results depend on invented inputs? (written 2026-11-29 before any study run)
Status: new study. The 29 Nov verification of the outside brief found that the weakest inputs behind the published frequency numbers (FREQ1, HUB1, SITE1) are (a) hub sites nobody has named, placed uniformly at random (Houston: Zipline 64 of 65, Wing 6 of 75; DFW: Zipline 18 of 75, Wing 16 of 75), and (b) volumes at the filed maximum, which no operator reaches today. INPUTS1 replaces the uniform-random placement with the filings' own siting rule and adds two volume levels from published figures, then re-counts overflights per hour, both metros.

## New inputs (gathered 29 Nov, before this registration)
- **Siting rule.** Zipline's Texas draft EA (FAA, 11 Sep 2026; Houston up to 65 Chargers, 65,000 deliveries a day) limits charging and pickup sites to existing commercially zoned land (DroneXL 15 Sep and 11 Nov 2026; Zipline: chargers stay in "commercial areas because takeoff is the noisiest part of a flight"). Wing nests sit at Walmart stores (commercial). Proxy for commercial land: OpenStreetMap `landuse=commercial|retail` areas (data/osm_commercial_hou_dfw.json, Overpass query 29 Nov 2026, OSM base 2026-11-29T06:28Z; Houston 4,189 areas, DFW 7,193; ODbL). Rows whose outline did not close (multipolygon relations stitched from unordered members) give centroids outside the metro; they are removed by the filter below.
- **Known sites checked.** Houston Wing: 13 operating nests (5 on 15 Jan 2026, 13 by 8 Jul 2026: DroneLife 8 Jul 2026) as in REALSITES. Houston Zipline: Cypress base operating (since 29 Apr 2026); Katy charger approved 9 Nov 2026 at 27240 Katy Freeway (geocoded 29.7772, -95.8444) lies about 1.3 km outside the modelled Houston square and is not added. DFW: no operator publishes its site list; Zipline's DFW start is Mesquite (Walmart), as in REALSITES.
- **Today's per-store pace.** Walmart (29 May 2026): more than 1 million drone deliveries, 40 % of them in fiscal Q1 FY27 (1 Feb - 30 Apr 2026, 89 days), from 66 stores (Wing and Zipline). 400,000 / 89 / 66 = 68.1 deliveries per store per day; stores were added during the quarter, so the true average per operating store was at least this. No operator publishes a per-site figure; Amazon publishes none.

## Arms (seeds 1-10 each; peak-hour counting exactly as HUB1 part A: assumed lunch peak 12:00-13:00 at twice the hourly mean, today's heights A0, direct routes, Census 2020 blocks, 50 m receivers more than 200 m from every site)
- **BASE (both metros):** REALSITES full build-out at filed volumes, unchanged (reproduces HUB1 part A for seeds 1-3).
- **COMM (both metros):** as BASE, but every site that BASE places uniformly at random is placed instead at the centroid of an OSM commercial or retail area drawn with probability proportional to its area, from areas whose centroid lies inside the modelled square and whose area is 10,000 m2 to 5 km2 (a Zipline charger site is about 3 acres, 12,000 m2: Katy), one site per area. Known and Walmart-store sites unchanged.
- **PACE (both metros):** BASE sites, with Wing and Zipline at 68.1 deliveries per site per day (Walmart's published pace; for Houston Zipline, whose sites are not Walmart stores, this is an assumption) and Amazon at its filed 1,000 (no published pace: an upper bound).
- **TODAY (Houston only):** today's known sites: Wing's 13 operating nests and Zipline's Cypress base at 68.1 a day, Amazon's operating HOU6 at its filed 1,000 (upper bound). No DFW TODAY arm: no operator publishes its operating DFW site count.
- Runner planned/inputs1_run.js (helpers from planned/hub1_run.js and planned/cumnoise1_run.js, unchanged), analysis planned/inputs1_analyze.py.

## Predictions (mean of seeds unless stated)
- **I1:** in Houston, people at 4 or more passes in the peak hour under COMM are within 25 % of BASE.
- **I2:** in Houston, people at 12 or more passes in the peak hour under COMM are fewer than under BASE.
- **I3:** in both metros, the seed-to-seed range (max/min) of people at 12 or more an hour under BASE is at least 1.5.
- **I4:** in both metros, people at 4 or more an hour under PACE are at most half of BASE.
- **I5:** in both metros, people at 12 or more an hour under PACE are at most 10 % of BASE.
- **I6:** in Houston TODAY, fewer than 1,000 people live at 12 or more passes in the peak hour, in every seed.
- **Reported, not predicted:** every level for every arm; homes near hubs; each company's share of passes at 12 or more an hour; busiest receiver.

## Checks (after fingerprinting, before the study runs)
- **K1:** BASE seeds 1-3 reproduce HUB1 part A (FILED) levels exactly.
- **K2:** COMM moves exactly the sites BASE marks random (Houston Wing 6, Zipline 64; DFW Wing 16, Zipline 18), each to a distinct qualifying area inside the square; all other sites unchanged.
- **K3:** the pace arithmetic gives 68.1; PACE and TODAY flights starting 12:00-13:00 are about twice the daily hourly mean per company (within 15 %, seed 1).

## Limits stated in advance
OSM land-use tagging is incomplete and is not zoning; a centroid stands for a site; Zipline's 1,300 Houston Dropbox kiosks are not modelled as separate sites (its three legs per delivery are, as before). Walmart's pace mixes two companies and five metros, and is a quarterly average; the lunch peak is still assumed; Amazon has no published volume, so its PACE and TODAY figures are upper bounds. Direct routes only. Neutral reporting: numbers only, no recommendation, no view on any rule or on the pending court petition about the national review.

## Rules
Runner and analysis committed before any study run; no changes after the data is in; deviations logged below.

## Deviation log
(none yet)
- **D1 (2026-11-29, before any study run):** check K3b failed for Houston TODAY only: Zipline's single site started 7 flights in the peak hour against 9 expected (Wing +5 %, Amazon +10 %, both inside 15 %). With one site the expected count is about 9, so a Poisson spread of +-3 makes a 15 % band too tight; K1, K2, K3a and the PACE K3b rows passed. K3b for TODAY is re-read as "within 15 %, or within 3 standard deviations (Poisson) where the expected count is below 50". The runner's study code is unchanged; only the check line was edited.
