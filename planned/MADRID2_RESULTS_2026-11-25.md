# MADRID2 results (25 Nov 2026): MADRID1 with climb times the aircraft can fly
Registration planned/MADRID2_PREREG.md (fingerprint in planned/MADRID2_PREREG.md.sha256; counter and analysis committed before any run). K1-K3 passed after deviation D1 (a check tolerance for floating-point rounding; counter unchanged). 24 counts, all completed. Table: planned/madrid2_results_table.md. Raw counts: out/madrid2/counts.jsonl.

## Result in one line
**With each drone climbing and descending no faster than its own data shows, the MADRID1 conclusion holds: one height per operator gives 3.1 times (FR run) and 2.6 times (LFR run) the conflicted routes of random heights (256 vs 83 and 204 vs 80 per 3,500 deliveries).** All counts rose a little (2-10 %) because flights are now slightly longer. 4 of 5 predictions passed; the failure was the added flight time, which was larger than predicted in the FR run.

## Predictions
- **P1 PASS** one height per operator at least twice random heights: 3.09x (FR), 2.56x (LFR).
- **P2 PASS** random heights within a factor of 2 of the paper's means before deconfliction: 82.7 vs 62 (FR), 79.6 vs 88 (LFR).
- **P3 PASS** order holds: one height per operator > operator bands > random heights (256 > 211 > 83; 204 > 177 > 80).
- **P4 PASS** every mode within 25 % of MADRID1: rises of 2-10 % (FR oper 232 to 256 the largest).
- **P5 FAIL** with one height per operator, legs end 16.8 s later on average in the FR run (9.0 s in LFR), not under 10 s in both. A few flights end several minutes later (maximum 352 s FR, 581 s LFR): flights whose cruise height rises most and whose own vertical take-off was slow.

## Reading
- The dataset's author was right that keeping the time stamps made climbs faster than the aircraft can fly; correcting it changes the counts by a few per cent and not the conclusion.
- In Madrid, where each operator flies from its own hub, one height per operator multiplies conflicts about three times against spreading drones over the height band, with or without realistic climb timing.

## Limits
Each drone's climb and descent performance is read from its own vertical take-off and landing in the files (fallback 3.85 m/s), not from a manufacturer figure; paths, acceleration and turns as in the files. Two runs.
