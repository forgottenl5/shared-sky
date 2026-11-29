# FREQ1: how often drones pass over a spot in the busiest hour (written 2026-11-29 before any study run)
Status: new study. Residents report how often drones pass ("every two minutes", Richardson; KERA, 25 Sep 2026); the FAA's significance test averages noise over a day (DNL), which CUMNOISE1 found stays well below its 65 dB line. FREQ1 counts passes per hour at the lunch peak, for each company and all combined, in both metros. Pre-registered before the runner's study jobs or any analysis are run.

## Model
- **Sites, volumes, grid, receivers, people:** as CUMNOISE1 (planned/cumnoise1_run.js helpers): REALSITES full build-out on real store and Amazon sites; FILED (Wing 400, Amazon 1,000, Zipline 1,000 Houston / 400 DFW deliveries a day per site, Zipline 95 % in daytime) and CAP (every hub at the national cap, 1,150); 50 m receivers more than 200 m from every site; people as Census 2020 block-group population at the block group's mean centre (coarse).
- **Tracks:** planned/realops.js with all PHYS1 factors on, **including the lunch peak** (assumed: busiest hour 12:00-13:00 at twice the daily hourly mean, as PHYS1 and CAPACITY1; no hourly data are published); today's heights A0; direct routes with airport detours. Flights are generated from 11:00; a leg counts once in a cell only if it crosses that cell between 12:00 and 13:00 (each point's own time). No weights: a pass is a pass.
- **Levels:** at least 4 passes in the hour (every 15 minutes), 12 (every 5 minutes), 30 (every 2 minutes).
- **Runs:** 2 metros x 2 volumes x seeds 1-3 = 12.

## Predictions (FILED unless stated)
- **F1:** the busiest receiver gets at least 30 passes in the peak hour (one every 2 minutes) in every seed, both metros. [CUMNOISE1's busiest spots, about 650-1,000 a day, times 2 / 15.]
- **F2:** the people living in receivers with at least 12 passes an hour in Houston are at least 10 times DFW's (mean of seeds) (Houston Zipline's 3 legs per delivery at 1,000 a day per site).
- **F3:** in every seed and both metros, at least 20 % of receivers with at least 4 passes an hour reach that level only when the companies are added together.
- **F4:** in DFW, the people at 12 or more an hour at CAP are at least 3 times those at FILED.
- **F5:** in Houston, Zipline contributes the largest share of passes at receivers with 12 or more an hour, in every seed.
- **F6:** in DFW, at receivers 1-3 km from Amazon's Richardson site (STX8), Amazon's busiest receiver gets fewer than 30 passes in the peak hour in every seed: direct routing at the filed volume does not reproduce "every two minutes" there. [CUMNOISE1: at most about 76 a day, about 10 in the peak hour.] Context, not validation: Amazon's actual Richardson volume is not published.
- Reported, not predicted: every level by company and combined; CAP vs FILED; flights starting in the peak hour.

## Checks (after fingerprinting, before the study runs)
- **K1:** flights starting 12:00-13:00 are twice the daily hourly mean per company (within 10 %), seed 1, both metros.
- **K2:** a leg that straddles 12:00 counts only the cells it crosses after 12:00.

## Limits stated in advance
The lunch peak is assumed; a flatter or sharper peak scales every count. Direct routes; ROUTE1 showed gates concentrate traffic. Random sites beyond real stores. People at block-group centres (coarse: about 1,700 people per point). Passes are counted within a 50 m cell (directly overhead by the FAA's definition), not by loudness. One hour, three seeds. Neutral reporting: the FAA's national review is the subject of a pending court petition; numbers only, no recommendation.

## Rules
Runner and analysis committed before any study run; no changes after the data is in; deviations logged below.

## Deviation log
(none yet)
