# INPUTS1 results (2026-11-29)

Pre-registration: planned/INPUTS1_PREREG.md (fingerprinted; K1-K3 passed before the study runs after deviation D1, a check tolerance for one-site counts logged before any run). Runner planned/inputs1_run.js, analysis planned/inputs1_analyze.py, full table planned/inputs1_results_table.md, raw rows planned/raw/out_inputs1.tar.xz. 70 of 70 runs (10 seeds per arm). One post-hoc check, labelled below.

**2 of 6 predictions passed (I4, I6). I1, I2, I3 and I5 failed.**

## Plain summary
The published frequency numbers (FREQ1, HUB1, SITE1) placed hub sites that nobody has named uniformly at random, and ran every site at its filed maximum. INPUTS1 replaced both with real-world rules and figures.

- **Realistic siting raises Houston's numbers; it does not lower them.** Zipline's Texas filing limits its sites to commercially zoned land. Placing the unnamed sites on commercial and retail land (OpenStreetMap) instead of anywhere at random:

| People with a drone overhead in the lunch hour, filed volumes | Houston, random sites | Houston, commercial land | DFW, random sites | DFW, commercial land |
|---|---|---|---|---|
| at least every 15 minutes | 2.15 million | 2.72 million (+27 %) | 1.40 million | 1.51 million (+8 %) |
| at least every 5 minutes | 140,000 (118,000-155,000) | 408,000 (291,000-585,000) | 23,000 (17,000-30,000) | 29,000 (22,000-39,000) |
| at least every 2 minutes | about 1,000 | about 5,000 | about 180 | about 60 |

  Random placement put about 1 in 10 sites where fewer than 1,000 people live within 3 km (fields, marsh, water); commercial land sits among homes (median 40,000 people within 3 km of a Houston site, against 20,000). The effect is large in Houston, where 70 of 145 sites were unnamed, and small in DFW (34 of 156).
- **Volume decides almost everything.** At Walmart's published pace (about 68 deliveries per store a day, Feb-Apr 2026) instead of the filed 400-1,000, people under a drone every 15 minutes fall to 6 % (Houston) and 13 % (DFW) of the filed-volume figure, and almost no one has a drone every 5 minutes except near Amazon's sites, which have no published volume and stay at their filed 1,000 a day (98 % of the remaining frequent passes).
- **Houston today** (13 Wing nests and Zipline's Cypress base at the published pace, Amazon's HOU6 at its filed maximum): about 18,600 people (12,800-23,600) have a drone every 15 minutes at lunch; 0 in 8 of 10 seeds and 244 in 2 have one every 5 minutes, all next to HOU6.

## Predictions

| | Result |
|---|---|
| I1 Houston every-15-min, commercial within 25 % of random | **FAIL**: +27 % (2.72 M vs 2.15 M) |
| I2 Houston every-5-min, commercial below random | **FAIL**: nearly three times higher (408,000 vs 140,000) |
| I3 seed-to-seed range of every-5-min under random placement at least 1.5x, both metros | **FAIL**: Houston x1.31, DFW x1.82 |
| I4 at the published pace, every-15-min at most half of filed, both metros | PASS: 6 % and 13 % |
| I5 at the published pace, every-5-min at most 10 % of filed, both metros | **FAIL**: Houston 0.5 %, DFW 11.9 % (Amazon at its filed volume) |
| I6 Houston today, under 1,000 people at every-5-min, every seed | PASS: at most 244 |

## Post-hoc check (written after the results; not pre-registered)
Large retail areas are split into many small map polygons, so 15 % of Houston's commercially placed sites had another within 1 km (3 % under random placement). Re-running the commercial arm with placed sites kept at least 2 km from every other site (planned/inputs1_posthoc_spacing.js, 10 seeds): Houston every-5-min 394,000 (305,000-471,000), every-15-min 2.77 million; DFW 24,500 and 1.50 million. Clustering explains almost none of the rise; site location among homes does.

## What it means
- **The published Houston frequency figures are, if anything, low.** Under the filing's own siting rule Houston's every-5-minutes count at full build-out roughly triples. The published numbers should be read as a lower estimate for Houston; DFW changes little.
- **Frequency is a build-out question.** At today's published pace the frequent-overflight burden nearly disappears, except near sites flying at high volume. What matters for residents is how fast volumes grow toward the filed maxima, which no operator reports.
- **Amazon's volume is the largest unknown.** With Wing and Zipline at the published pace, nearly all remaining frequent passes are Amazon's, at its filed maximum. Amazon publishes no site volume.

## Limits
OSM land use is a proxy for zoning and is incomplete; a polygon centroid stands for a site; Zipline's Dropbox kiosks are not separate sites. Walmart's pace mixes two companies and five metros and is a quarterly average; it is applied to Houston Zipline sites, which are not Walmart stores. Amazon's PACE and TODAY figures are upper bounds. Zipline's approved Katy charger lies just outside the modelled square. The lunch peak is assumed; direct routes; no DFW "today" arm (no published site count). Neutral reporting: numbers only, no recommendation, no view on any rule or on the pending court petition about the national review.
