# Madrid data audit (22 Nov 2026): done before any Madrid pre-registration
Data: GEMMA Madrid trajectories, Barrado C. (2026), doi:10.5281/zenodo.22097403, CC BY 4.0 (used in Melgosa et al., Drones 10(9):656). Two runs downloaded by the founder: run 1 (FR, HIGH 45-90 m, seed 1305, file Routes_06-08-2026_1125) and run 41 (LFR, HIGH, seed 1305, Routes_06-08-2026_1303). Not redistributed.

## Format (checked)
One row per second per flight: Time, Flight (operator code IN/SO/UB/WE/WI + number + -F outbound / -B return; 6 IDs without a suffix), Lon, Lat, Alt (above sea level), Alt-FP (above terrain), Alt_DEM (terrain), speeds, point type. FR: 7,138 flights, 3,530 outbound legs; LFR: 6,915 and 3,413. Flights sample at different sub-second offsets, so the counter interpolates every flight to whole seconds.

## Check against the paper (planned/madrid_conflicts.py, their definition: 20 m sideways, < 5 m vertically, ignore 50 m around a distribution centre)
| run | conflicts counted | between operators | within one operator | paper, before their re-planning (mean of 10 runs, per 3,500 operations) |
|---|---|---|---|---|
| FR HIGH | 14 | 2 | 12 | 62 |
| LFR HIGH | 13 (338 before excluding a delivery's own out/back legs) | 2 | 11 | 88 |
First count: LFR 338, of which 325 were a delivery's own outbound and return legs touching at the customer (not a conflict); the counter now skips those.

## What this means
- The counter does **not** reproduce the paper's pre-resolution counts (14 vs 62; 13 vs 88). The paper reports that their re-planning (random height reassignment, up to 10 tries) resolves 100 % of HIGH conflicts, so the files most likely hold the plans **after** re-planning; the small remainder would come from differences in sampling. This is a reading, not confirmed: the record does not say which stage the files hold.
- Only 2 conflicts per run are between different operators. In this layout each operator flies from its own hub, so its traffic meets other operators' traffic rarely; but after re-planning this ratio says little about the plans before it.
- Consequence: the planned test (give each operator its own height and compare with their designs, before re-planning) cannot be run fairly on these files: their baseline has already been deconflicted. No Madrid pre-registration is written until two questions are answered by the authors or the record: (1) do the Routes files hold plans before or after re-planning; (2) how exactly are conflicts counted (sampling, look-ahead, same-operator pairs, the 50 m zone).
