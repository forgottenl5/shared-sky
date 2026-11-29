# HUB1: homes around real hubs and per-hour overflights at Census block resolution (written 2026-11-29 before any study run)
Status: new study. Cities are deciding where delivery hubs may go without numbers for the homes around them. Northglenn, Colorado passed CB-2043 on 26 Oct 2026 (9-0): hubs at least 200 ft from residentially zoned lots, schools, childcare and critical facilities; 65 dB at the property line for ground operations; 7 am to 10 pm (DroneXL 28 Sep 2026; The Drone U). The FAA's national review (Final PEA, Appendix C Table 4-1, p. 4-2) gives the distance from a hub to its DNL 65 dB contour by daily DNL-equivalent deliveries: 174 ft at 400, 221 ft at 600, 282 ft at 1,000, 302 ft at the 1,150 cap; its hub noise range ends at 611 ft. FREQ1 counted people at Census block-group centres (coarse). HUB1 uses Census 2020 blocks (population and housing units at each block's internal point; data/CENSUS_BLOCKS_SOURCE.md).

## Part A: passes in the busiest hour, at block resolution
FREQ1's model unchanged (REALSITES full build-out, FILED and CAP volumes, PHYS1 factors with the assumed lunch peak, today's heights A0, direct routes; a leg counts once in a 50 m receiver if it crosses it between 12:00 and 13:00; receivers more than 200 m from every site), with people and housing units from blocks. Adds: how many of them live within 1 km of a hub (any company). 2 metros x 2 volumes x seeds 1-3 = 12 runs.

## Part B: homes around hubs at real locations
Hubs placed at real locations by REALSITES (Wing at Walmart or operating stores: Houston 69, DFW 59; Zipline at Walmart: DFW 57, Houston 1 at Cypress; Amazon's filed sites: Houston 5, DFW 6); random sites excluded. For each hub: housing units and people whose block internal point lies within 200 ft (Northglenn's setback), within the PEA's DNL 65 dB extent for the hub's filed volume (Wing 400 a day: 174 ft; Amazon 1,000: 282 ft; DFW Zipline 400 with 5 % at night counted ten times = 580 DNL-equivalent: 221 ft; Houston Zipline 1,000 = 1,450 DNL-equivalent, beyond the table), within 302 ft (the cap's extent) and 611 ft; and the distance to the nearest block with housing. The hub point is the store's or site's mapped point (OpenStreetMap or filing), not the actual pad in the car park.

## Predictions
- **H1:** block-level people at 12 or more passes in the peak hour (FILED, mean of seeds) are within 30 % of FREQ1's block-group counts, both metros.
- **H2:** in each metro with any housing units at 30 or more passes an hour (FILED), at least half of them are within 1 km of a hub.
- **H3:** at least 10 % of real hubs (both metros, all companies) have housing (a block with housing units) within 200 ft.
- **H4:** real Wing hubs have at least 100 housing units in total inside their own filed DNL 65 dB extent (174 ft).
- **H5:** Amazon's sites have fewer than 50 housing units in total inside their own DNL 65 dB extent (282 ft).
- **H6:** housing units at 12 or more passes an hour at CAP are at least 3 times those at FILED, both metros.
- Reported, not predicted: every level and volume; per company and metro hub tables; median distance to housing.

## Checks (after fingerprinting, before the study runs)
- **K1:** block population inside each zone equals block-group population within 0.5 %.
- **K2:** the Table 4-1 lookup gives 174, 221, 282 and 302 ft for 400, 580, 1,000 and 1,150, and none for 1,450.
- **K3:** real hub counts as listed above.

## Limits stated in advance
- **Block internal points, not homes.** A block's people and housing units sit at one point; near a hub (tens of metres) this misplaces homes, and a large block next to a store can put its point inside or outside a radius by chance. Part B counts are approximate, and the hub point is the mapped store point, not the pad.
- No zoning data: "housing within 200 ft" is a proxy for Northglenn's "residentially zoned lots".
- The PEA table is a national, conservative contour (all operations on one path); it is not a measurement at these sites, and no hub is checked against the 65 dB ground-operations limit (that concerns ground equipment).
- Part A has FREQ1's limits (assumed lunch peak, direct routes, random sites beyond real stores, passes counted within 50 m).
- Neutral reporting: the national review is the subject of a pending court petition; numbers only, no recommendation, no view on any city's rule.

## Rules
Runner and analysis committed before any study run; no changes after the data is in; deviations logged below.

## Deviation log
(none yet)
