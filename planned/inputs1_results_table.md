# INPUTS1 results table (output of planned/inputs1_analyze.py)

```
FAIL I1 Houston people at >= 4/h: COMM 2,724,216 vs BASE 2,152,350 (+27%)
FAIL I2 Houston people at >= 12/h: COMM 407,585 vs BASE 139,847 (+191%)
FAIL I3 houston BASE >= 12/h range 117,948-155,094 (x1.31); dfw BASE >= 12/h range 16,601-30,163 (x1.82)
PASS I4 houston >= 4/h PACE 121,197 vs BASE 2,152,350 (6%); dfw >= 4/h PACE 179,138 vs BASE 1,402,708 (13%)
FAIL I5 houston >= 12/h PACE 767 vs BASE 139,847 (0.5%); dfw >= 12/h PACE 2,708 vs BASE 22,772 (11.9%)
PASS I6 Houston TODAY people at >= 12/h by seed [0, 0, 0, 0, 244, 0, 244, 0, 0, 0]
2 of 6 passed

## Reported (mean of seeds; min-max in brackets)
houston BASE (n=10, sites {'wing': 75, 'zipline': 65, 'amazon': 5}): >= 4/h people 2,152,350 [1,977,737-2,329,062] homes 819,456 (near hub 16%); >= 12/h people 139,847 [117,948-155,094] homes 51,933 (near hub 39%); >= 30/h people 1,032 [336-2,749] homes 354 (near hub 85%); share of passes at >= 12/h: wing 12%, zipline 85%, amazon 3%; busiest 62-149
houston COMM (n=10, sites {'wing': 75, 'zipline': 65, 'amazon': 5}): >= 4/h people 2,724,216 [2,630,549-2,789,244] homes 1,095,800 (near hub 18%); >= 12/h people 407,585 [290,676-584,664] homes 172,931 (near hub 38%); >= 30/h people 5,039 [870-11,084] homes 2,242 (near hub 75%); share of passes at >= 12/h: wing 14%, zipline 82%, amazon 4%; busiest 59-112
houston PACE (n=10, sites {'wing': 75, 'zipline': 65, 'amazon': 5}): >= 4/h people 121,197 [105,005-141,110] homes 45,158 (near hub 21%); >= 12/h people 767 [0-1,598] homes 275 (near hub 97%); >= 30/h people 0; share of passes at >= 12/h: wing 1%, zipline 1%, amazon 98%; busiest 34-50
houston TODAY (n=10, sites {'wing': 13, 'zipline': 1, 'amazon': 1}): >= 4/h people 18,550 [12,814-23,552] homes 5,748 (near hub 14%); >= 12/h people 49 [0-244] homes 14 (near hub 100%); >= 30/h people 0; share of passes at >= 12/h: wing 0%, zipline 0%, amazon 100%; busiest 30-50
dfw BASE (n=10, sites {'wing': 75, 'zipline': 75, 'amazon': 6}): >= 4/h people 1,402,708 [1,360,944-1,473,293] homes 553,156 (near hub 21%); >= 12/h people 22,772 [16,601-30,163] homes 8,620 (near hub 54%); >= 30/h people 183 [0-352] homes 76 (near hub 99%); share of passes at >= 12/h: wing 28%, zipline 38%, amazon 34%; busiest 99-142
dfw COMM (n=10, sites {'wing': 75, 'zipline': 75, 'amazon': 6}): >= 4/h people 1,508,753 [1,444,739-1,592,028] homes 606,454 (near hub 22%); >= 12/h people 28,693 [22,240-39,050] homes 12,058 (near hub 59%); >= 30/h people 58 [0-246] homes 27 (near hub 100%); share of passes at >= 12/h: wing 30%, zipline 37%, amazon 33%; busiest 99-136
dfw PACE (n=10, sites {'wing': 75, 'zipline': 75, 'amazon': 6}): >= 4/h people 179,138 [167,052-187,809] homes 69,580 (near hub 19%); >= 12/h people 2,708 [1,389-4,797] homes 953 (near hub 63%); >= 30/h people 0; share of passes at >= 12/h: wing 1%, zipline 1%, amazon 98%; busiest 99-136
```
