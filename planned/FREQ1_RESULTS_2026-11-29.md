# FREQ1 results (2026-11-29)

Pre-registration: planned/FREQ1_PREREG.md (fingerprinted; K1-K2 passed before the study runs). Runner planned/freq1_run.js, analysis planned/freq1_analyze.py, full table planned/freq1_results_table.md, raw rows planned/raw/out_freq1.tar.xz. 12 of 12 runs. No deviations.

**4 of 6 predictions passed. F2 and F3 failed.**

## Plain summary
How often drones pass directly overhead (within the same 50 m square) in the busiest hour, 12:00-13:00, with every company at its filed volume and full build-out on real sites, under direct routing. People are counted at Census block-group centres, so they are coarse (each point stands for about 1,700 people).

| Passes in the peak hour | Houston, filed | DFW, filed | Houston, national cap | DFW, national cap |
|---|---|---|---|---|
| At least 4 (every 15 minutes) | about 2.1 million people | about 1.4 million | 3.3 million | 3.7 million |
| At least 12 (every 5 minutes) | about 134,000 | about 21,000 | 551,000 | 641,000 |
| At least 30 (every 2 minutes) | about 1,600 | none counted | 6,500 | 7,400 |
| Busiest spot | 82-119 passes | 105-136 | 135 | 227 |

- **The frequency picture is very different from the noise picture.** CUMNOISE1 found day-night noise levels at least 14 dB below the FAA's 65 dB line everywhere. In the same scenario, about two million people in Houston live where a drone passes overhead at least every 15 minutes at lunchtime. The FAA's test does not count frequency.
- **Houston's frequent overflights are mostly Zipline (84-86 % of passes at spots with 12 or more an hour)**, because Zipline files 1,000 deliveries a day per Houston site with three legs each (dock, dropbox, customer).
- **At the national cap (every hub at 1,150 a day), people under a pass every 5 minutes rise 4 times in Houston and 31 times in DFW.**
- **Adding companies together matters at the low level:** 16-21 % of the spots passed at least every 15 minutes reach that level only when the companies are added.
- **Richardson: direct routing does not reproduce "every two minutes."** At Amazon's filed 1,000 flights a day, spots 1-3 km from its Richardson site get at most 14-16 Amazon passes in the peak hour (median 0, 90th percentile 3-4). A resident reporting a drone every two minutes (30 an hour) would need traffic concentrated along a route or a home right by the site, or a different time pattern. Amazon's actual volume there is not published, so this is context only.

## Predictions

| | Result |
|---|---|
| F1 busiest spot >= 30 an hour (filed, every seed) | PASS: Houston 82-119, DFW 105-136 |
| F2 Houston people at >= 12 an hour >= 10x DFW | **FAIL**: 134,000 vs 21,000 (6.5x) |
| F3 >= 20 % of >= 4-an-hour spots only because combined (every seed) | **FAIL**: Houston 21 %, DFW 16-18 % |
| F4 DFW people at >= 12 an hour, cap >= 3x filed | PASS: 641,000 vs 21,000 (31x) |
| F5 Zipline the largest share at Houston's >= 12-an-hour spots | PASS: 84-86 % |
| F6 Richardson: Amazon < 30 an hour 1-3 km from STX8 | PASS: at most 14-16 |

## What it means
- **A measure of frequency is missing from the approval process.** By the FAA's own day-night measure, combined drone noise is far below its significance line in both metros; by count of passes, large populations would hear a drone overhead every few minutes at lunchtime at full build-out. Both are true at once.
- **Which company drives frequency depends on the metro:** Zipline in Houston, because of its three-leg design and volume.
- **The national cap matters more for frequency than for noise.** Raising every hub from its filed volume to 1,150 a day multiplies the people under a pass every 5 minutes by 4 to 31.

## Limits
- **The lunch peak is assumed** (busiest hour twice the daily mean; no hourly data are published). A flatter peak lowers every count roughly in proportion.
- Direct routes to each customer (with airport detours); ROUTE1 showed gates or lanes concentrate traffic. Wing nests beyond the real stores and most Houston Zipline sites are random.
- People at block-group centres: the people counts are coarse and should be read as orders of magnitude, not counts of homes.
- A pass is counted within a 50 m square (directly overhead, the FAA's definition), not by how loud it is; drones passing 60 m to the side are not counted, so this undercounts what people hear.
- Full build-out at filed volumes is above today's traffic.
- Neutral reporting: the FAA's national review is the subject of a pending court petition (Second Circuit). Numbers only, no recommendation.
