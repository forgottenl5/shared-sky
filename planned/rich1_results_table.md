# RICH1 results table (output of planned/rich1_analyze.py)

```
PASS R1 DIRECT 150/day, busiest home within 1.6 km: 36.4 passes a day within 150 m (resident: 52 on a slow day)
FAIL R2 GATE 150/day, 99th-percentile home: 33.2 passes a day within 150 m
FAIL R3 DIRECT 200/day, median home: 18.4 passes a day within 150 m
PASS R4 250/day busiest home within 150 m: DIRECT 61, GATE 73 (every 2 min over 13 h = 390)
FAIL R5 GATE 1,000/day busiest home within 150 m: 292
2 of 5 passed

## Passes a day per home within 1.6 km of STX8 (mean of 5 seeds): median / 90th / 99th percentile / busiest; homes with >= 52
150/day DIRECT (homes within 1.6 km: 3,679; flights 158):
  overhead: 2 / 6 / 12 / 13; >=52: 0 homes
  within 150 m: 13 / 28 / 36 / 36; >=52: 0 homes
  within 300 m: 29 / 61 / 66 / 67; >=52: 555 homes
150/day GATE (homes within 1.6 km: 3,679; flights 158):
  overhead: 3 / 6 / 10 / 12; >=52: 0 homes
  within 150 m: 15 / 27 / 33 / 44; >=52: 7 homes
  within 300 m: 34 / 50 / 59 / 314; >=52: 399 homes
200/day DIRECT (homes within 1.6 km: 3,679; flights 207):
  overhead: 4 / 8 / 15 / 16; >=52: 0 homes
  within 150 m: 18 / 38 / 48 / 48; >=52: 17 homes
  within 300 m: 38 / 85 / 91 / 91; >=52: 1,049 homes
200/day GATE (homes within 1.6 km: 3,679; flights 207):
  overhead: 4 / 9 / 12 / 13; >=52: 0 homes
  within 150 m: 19 / 34 / 42 / 56; >=52: 14 homes
  within 300 m: 44 / 66 / 75 / 411; >=52: 1,240 homes
250/day DIRECT (homes within 1.6 km: 3,679; flights 261):
  overhead: 4 / 11 / 17 / 17; >=52: 0 homes
  within 150 m: 23 / 48 / 61 / 61; >=52: 316 homes
  within 300 m: 46 / 106 / 116 / 116; >=52: 1,576 homes
250/day GATE (homes within 1.6 km: 3,679; flights 261):
  overhead: 4 / 10 / 14 / 16; >=52: 0 homes
  within 150 m: 25 / 42 / 53 / 73; >=52: 119 homes
  within 300 m: 54 / 80 / 95 / 516; >=52: 1,945 homes
1000/day DIRECT (homes within 1.6 km: 3,679; flights 1004):
  overhead: 17 / 34 / 57 / 57; >=52: 50 homes
  within 150 m: 86 / 178 / 220 / 220; >=52: 3,264 homes
  within 300 m: 167 / 395 / 449 / 449; >=52: 3,679 homes
1000/day GATE (homes within 1.6 km: 3,679; flights 1004):
  overhead: 18 / 38 / 53 / 65; >=52: 88 homes
  within 150 m: 96 / 159 / 191 / 292; >=52: 3,093 homes
  within 300 m: 205 / 286 / 331 / 1991; >=52: 3,669 homes

Peak level of one pass directly under the outbound track at 68.6 m (EVENT1 conversion): 53.7 dBA; return at 105 m: 50.0 dBA
```
