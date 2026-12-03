# MADRID1 results (25 Nov 2026): operator heights on the Madrid paper's routes, counted the paper's way
Registration planned/MADRID1_PREREG.md (fingerprint in planned/MADRID1_PREREG.md.sha256; counter and analysis committed before any run). K1-K2 passed after deviation D1 (scaling reference fixed before any run; logged in the registration). 24 counts, all completed. Table: planned/madrid1_results_table.md. Raw counts: out/madrid1/counts.jsonl (no trajectory data; the GEMMA files are not redistributed).

## Result in one line
**In Madrid, giving each operator its own height makes conflicts worse, not better: about 2.6-2.9 times as many routes hit a conflict as with random heights for everyone (232 vs 79 per 3,500 deliveries in the FR run, 198 vs 76 in the LFR run).** Each operator flies from its own hub, so most conflicts are between one operator's own drones, and one height per operator piles them together. A 9 m band per operator helps a little (192 / 166) but stays more than twice as bad as random heights. All 6 predictions passed.

## Predictions
- **P1 PASS** the files as given (after the paper's deconfliction): 14 (FR) and 13 (LFR) routes counted.
- **P2 PASS** random heights for everyone in 45-90 m: 79 (FR) and 76 (LFR) routes per 3,500 deliveries, against the paper's 62 and 88 before deconfliction (means of 10 runs). Counting the paper's way on its own paths lands close to its numbers.
- **P3 PASS** one height per operator: 232 (FR) and 198 (LFR), more than random heights.
- **P4 PASS** a 9 m band per operator: 192 and 166, fewer than one height per operator.
- **P5 PASS** the bands are still worse than random heights (192 vs 79; 166 vs 76).
- **P6 PASS** with one height per operator, 16 of 234 (FR) and 7 of 193 (LFR) counted routes meet another operator (7 % and 4 %): the heights separate operators in cruise; the rest are climbs and descents.

## Reading
- **Operator heights only help where operators' traffic mixes.** In Houston and Dallas-Fort Worth, Wing, Zipline and Amazon fly over the same neighbourhoods from many sites, so most meetings are between companies and separating companies by height cuts them (HEADLINE2, GAP1). In this Madrid scenario each operator serves its own area from its own hub; most meetings are within one operator, and stacking an operator's drones at one height multiplies them.
- **This bounds the project's headline.** The Texas studies do not count meetings within one company (each company is assumed to keep its own fleet apart). Madrid shows that assumption carries weight: where one company's own traffic is dense, a single height per company is a cost the company has to absorb.
- **Random heights spread one operator's own drones over 45 m**, which is why they beat both operator layouts here. The paper's own deconfliction then removes the rest (the files keep 13-14 counted routes).

## Limits
Two runs (one FR, one LFR, both HIGH, seed 1305), against the paper's means of 10 runs. Random heights are a stand-in for the paper's starting point, not its FR / LFR rules. Creation order is by departure time (my assumption). Counting follows the author's description; small differences (sampling, protection shape) are possible.
