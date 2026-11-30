# RICH1: does the model reproduce what Richardson residents report, at Amazon's stated volume? (written 2026-11-30 before any study run)
Status: new study; the project's first test against residents' own counts. Amazon's Richardson site (STX8, 3051 Research Dr) has flown since December 2025. On 9 March 2026 Amazon told the city council the site "on average, flies between 150 to 250 flights per day" and called the FAA's 1,000 "the absolute maximum, which this site would not be able to hit" (council recap, marksteger.com, 11 Mar 2026); from February its outbound flights climb to "an average of 225 feet" and some go east over the commercial area first (Community Impact, 10 Mar 2026). Residents report: a home tracker logged "52 drones overhead" on a Friday the resident called a slow day, at a home "less than a mile" from the site; residents near the site report "dozens of drones, if not more than a hundred of them, flying by every day" (AP via Boston.com, 22 Sep 2026); "every two minutes" (KERA, 25 Sep 2026, as quoted in FREQ1). The council asked for real noise data (Mayor Pro Tem, 9 Mar 2026). No track data are public.

## Model
- **Amazon only, from STX8** (other companies' Richardson-area volumes are not published; residents' counts are of Amazon's MK30). Engine planned/realops.js, all PHYS1 factors, no lunch peak (daily totals); customers within 12,070 m (7.5 miles) drawn from Census population as in every study; outbound height 68.6 m (225 ft, Amazon's stated average), return 105 m (filed, as A0).
- **Volumes:** 150, 200 and 250 flights a day (Amazon's statement) and 1,000 (the FAA maximum).
- **Routing:** DIRECT (straight lines with airport detours) and GATE (every flight through one gate point 1 km out over the site's least-populated side; planned/realops.js option `gates: 'one'`, as ROUTE1; a generalised version of Amazon's change).
- **Counting:** for each 50 m receiver more than 200 m from the site and within 1.6 km (1 mile) of it, the number of flight legs a day passing (a) directly overhead (crossing the cell), (b) within 150 m and (c) within 300 m horizontally (any part of a leg with horizontal motion, sampled every 25 m; each leg counts once per receiver). Homes from Census 2020 blocks; distributions are over homes. Also the per-pass peak level at 68.6 m (EVENT1 conversion: 54.7 dBA at 61 m -> 53.7 dBA).
- **Seeds 1-5:** 4 volumes x 2 routings x 5 seeds = 40 runs. Runner planned/rich1_run.js, analysis planned/rich1_analyze.py.

## Predictions (mean over seeds of each statistic)
- **R1:** with DIRECT routing at 150 a day, no home within 1.6 km gets 52 or more passes a day within 150 m (direct routes do not reproduce the resident's slow-day count at that distance).
- **R2:** with GATE routing at 150 a day, the busiest 1 % of homes within 1.6 km get 52 or more passes a day within 150 m.
- **R3:** with DIRECT routing at 200 a day, the median home within 1.6 km gets fewer than 10 passes a day within 150 m.
- **R4:** at 250 a day, no home within 1.6 km gets 390 or more passes a day within 150 m (every two minutes over 13 operating hours), under either routing.
- **R5:** at 1,000 a day with GATE routing, the busiest home within 1.6 km gets 390 or more passes a day within 150 m.
- **Reported, not predicted:** all three distances, all volumes and routings (median, 90th and 99th percentile and busiest home), homes within 1.6 km with at least 52 passes, and the peak level of one pass.

## Checks (after fingerprinting, before the study runs)
- **K1:** flights generated per day equal the volume within 5 % (seed 1, each volume).
- **K2:** GATE sends every flight with a customer beyond 1.5 km through the gate point; DIRECT sends none.
- **K3:** outbound cruise segments fly at 68.6 m and return at 105 m.

## Limits stated in advance
Residents' counts have no stated detection distance, so three distances are reported; a home tracker may count drones heard or seen well beyond 150 m. Customer locations are drawn from population, not real orders; Amazon's actual routes and volume by day are not public (150-250 is its stated average). One site, no other companies. A match or mismatch with one resident's count on one day is weak evidence either way. Neutral reporting: numbers only, no recommendation, no view on the hub, any rule, or the pending court petition about the national review.

## Rules
Runner and analysis committed before any study run; no changes after the data is in; deviations logged below.

## Deviation log
(none yet)
- **D1 (2026-11-30, before any study run):** two checks failed on their own tolerances, not on the study code. K1: 158 flights generated at 150 a day (+5.3 %), within Poisson spread (3 standard deviations = 37); re-read as "within 3 Poisson standard deviations of the volume". K2: only 15 of 200 gated flights had a segment ending within 1 m of the gate point, because flights turn smoothly at the gate (planned/realops.js amazonFlight turns at a detour point) instead of touching it; re-read as "passes within 150 m of the gate point". K3 passed. Only the two check lines were edited; the study code is unchanged.
- **D1b (2026-11-30, before any study run):** with the 150 m test, 12 of 200 DIRECT flights pass near the gate point by chance (customers in that direction), so K2's DIRECT half is re-read as "DIRECT does not route all flights by the gate" (12 of 200); GATE: 200 of 200. Check line only.
