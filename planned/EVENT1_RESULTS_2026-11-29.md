# EVENT1 results (2026-11-29)

Pre-registration: planned/EVENT1_PREREG.md (fingerprinted; K1-K3 passed before the study runs after deviation D1, a lattice-spacing fix to check K3b logged before any run). Runner planned/event1_run.js, analysis planned/event1_analyze.py, full table planned/event1_results_table.md, raw rows planned/raw/out_event1.tar.xz. 32 of 32 runs. No post-hoc analyses.

**5 of 6 predictions passed. E6 failed in Houston.**

## Plain summary
The operators' FAA filings give the sound energy of one drone event (SEL), not its peak. Converting with a textbook formula (moving point source, spherical spreading), a drone passing directly overhead at its filed height peaks at about 54 dBA (Wing at 165 ft), 55 dBA (Amazon at 200 ft) and 53-57 dBA (Zipline at 330 ft; its filings disagree, so two brackets). That is about the level of normal conversation. An Amazon delivery, by Amazon's own table, averages 70-78 dBA over about 49 seconds within 125 ft of the drop point.

- **No passing drone reaches 60 dBA at any home, in any run (E1).** With the lower Zipline figure, none reaches 55 dBA either (E2). Every pass at 55 dBA or more comes from the higher Zipline figure (DFW filing, slower 41 kt flights).
- **Passes at 50 dBA or more are frequent at filed volumes.** At full build-out and filed volumes, about 1.3 million people in Houston (3.2 million with the higher Zipline figure) and 0.33 million in DFW (1.5 million) get 100 or more such passes a day; Zipline supplies 80-96 % of them. Because a 50 dBA pass is heard up to 60-210 m to the side, these counts are larger than counts of drones directly overhead (E3).
- **At today's published pace they nearly vanish.** With Wing and Zipline at Walmart's published 68 deliveries per store a day, people with 100 or more passes a day at 50 dBA fall to about 120 (Houston) and 1,500 (DFW) (E4).
- **The loud events are deliveries next door, and they are rare per home.** Each Amazon delivery is a 70 dBA-or-louder event, about 50 seconds long, for the 6-8 homes within 125 ft of the drop point (by Census density). At Amazon's filed 1,000 deliveries a day per site on all its filed sites, the median home inside Amazon's service areas hears one about every 5 weeks (0.19 a week in Houston, 0.23 in DFW; E5). In the densest areas it is more: 2.4 % of homes in Houston and 6.9 % in DFW hear one or more a week (99th percentile 1.2 and 2.1 a week); none hears one a day. At 100 deliveries a day per site, everything is ten times lower.
- **Wing's and Zipline's deliveries are not loud events next door, by their own filings:** Wing's table puts every contour down to DNL 45 dB within 25 ft of the drop point; Zipline delivers from a 330 ft hover, about 55 dBA at 50 ft.

## Predictions

| | Result |
|---|---|
| E1 no en route pass at 60 dBA or more, any run | PASS: 0 |
| E2 Houston, lower Zipline figure: no pass at 55 dBA or more | PASS: 0 in every seed |
| E3 Houston: people with 100+ passes a day at 50 dBA at least 224,000 | PASS: 1,311,592 |
| E4 at the published pace, under 10 % of the filed count, both metros | PASS: 0.0 % and 0.5 % |
| E5 median home in Amazon's areas: under one loud delivery a week | PASS: 0.19 and 0.23 a week |
| E6 at least 5 % of those homes: one or more a week, both metros | **FAIL** in Houston: 2.4 % (DFW 6.9 %) |

## What it means
- **Two kinds of drone noise, with different answers.** Passing drones are frequent but moderate: each pass is around conversation level, and none reaches 60 dBA. Deliveries next door are loud (70 dBA or more for about a minute) but, per home, occasional: about once every five weeks for the median home at Amazon's filed maximum. The FAA's day-night average captures neither: it averages the frequent moderate passes into a low number and spreads the rare loud deliveries over a year.
- **The frequent-pass picture is a full-build-out picture.** At today's published pace, few homes get 100 or more audible passes a day.
- **Amazon's actual volume decides the delivery picture**, and Amazon publishes none; the counts above are at its filed maximum and scale with volume.
- **The filings disagree on Zipline's en route sound** (SEL 63.2 dBA in the 2026 Arizona study vs 69.1 in the DFW assessment); the higher figure multiplies the people with 100 or more 50 dBA passes a day by 2.4 (Houston) to 4.6 (DFW) and is the only source of passes at 55 dBA or more.

## Limits
Peak levels are derived from SEL with a textbook conversion (point source, spherical spreading, no directivity, ground effect or air absorption); Amazon's speed is its maximum, so its levels are upper bounds. Outdoor A-weighted levels; the tonal character of drone sound, which listening studies find more annoying than road traffic at the same level, is not modelled. Amazon's delivery table is its own conservative assessment; deliveries are spread in proportion to homes, not real orders; homes sit at Census block points and local density is averaged over 250 m. Assumed day pattern as CUMNOISE1; direct routes; REALSITES sites (INPUTS1 found realistic siting raises Houston counts). Neutral reporting: numbers only, no recommendation, no view on any rule or on the pending court petition about the national review.
