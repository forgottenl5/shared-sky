# SITE2 results table (output of planned/site2_analyze.py)

```
PASS S1 median store hub PACE/BASE homes at >= 4/h: 5.7% (n=186)
FAIL S2 PACE homes at >= 12/h in Amazon hubs' circles: houston 100% of 267; dfw 76% of 1,134
PASS S3 Houston median store hub homes at >= 12/h: COMM 160 vs BASE 49
FAIL S4 Spearman BASE vs COMM (store hubs, homes at >= 12/h): houston 0.57; dfw 0.78
PASS S5 BASE DAL3 rank 2, other 16%; BASE STX3 rank 1, other 13%; COMM DAL3 rank 2, other 19%; COMM STX3 rank 1, other 16%
3 of 5 passed

## Metro sums (homes within 1 km of a hub, summed over hubs; overlapping circles count for each hub)
houston: BASE >=4/h 79,153, >=12/h 7,811; COMM >=4/h 97,649, >=12/h 24,229; PACE >=4/h 7,610, >=12/h 267; COMMPACE >=4/h 8,990, >=12/h 267
dfw: BASE >=4/h 102,168, >=12/h 4,611; COMM >=4/h 109,959, >=12/h 6,184; PACE >=4/h 12,924, >=12/h 1,134; COMMPACE >=4/h 14,265, >=12/h 1,150

## Top 5 hubs by homes at >= 12/h within 1 km, each arm
houston BASE: wing 3302 672 (other 54%), wing 5094 423 (other 60%), wing 4538 417 (other 56%), wing 3542 414 (other 62%), wing 7357 393 (other 55%)
houston COMM: wing 2066 3,768 (other 86%), wing 3302 3,110 (other 72%), wing 3296 1,464 (other 74%), wing 3509 1,183 (other 72%), wing 3584 1,106 (other 79%)
houston PACE: amazon STX5 139 (other 4%), amazon SAHx 126 (other 3%), amazon STX4 2 (other 1%), amazon HOU6 0 (other 5%), amazon HOU2 0 (other 0%)
houston COMMPACE: amazon STX5 139 (other 5%), amazon SAHx 126 (other 6%), amazon STX4 2 (other 1%), amazon HOU6 0 (other 5%), amazon HOU2 0 (other 4%)
dfw BASE: amazon STX3 573 (other 13%), amazon DAL3 490 (other 16%), zipline 5147 320 (other 84%), zipline 5889 184 (other 3%), wing 3043 138 (other 50%)
dfw COMM: amazon STX3 671 (other 16%), amazon DAL3 543 (other 19%), wing 2996 494 (other 29%), zipline 5147 374 (other 81%), zipline 5823 329 (other 6%)
dfw PACE: amazon STX3 466 (other 2%), amazon DAL3 377 (other 2%), zipline 5147 267 (other 99%), wing 3043 8 (other 82%), amazon DFW7 8 (other 0%)
dfw COMMPACE: amazon STX3 467 (other 3%), amazon DAL3 377 (other 1%), zipline 5147 267 (other 99%), zipline 5889 14 (other 26%), wing 3043 8 (other 81%)

wrote planned/site2_sites.csv
```
