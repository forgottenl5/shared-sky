# EVENT1 results table (output of planned/event1_analyze.py)

```
PASS E1 most en route passes at >= 60 dBA at any receiver, any run: 0
PASS E2 Houston FILED LOW, most passes at >= 55 dBA at a receiver by seed: [0, 0, 0]
PASS E3 Houston FILED LOW people with >= 100 passes a day at >= 50 dBA: 1,311,592 (ROUTE1 DIRECT >= 100 overflights: 224,038)
PASS E4 houston PACE 124 vs FILED 1,311,592 (0.0%); dfw PACE 1,496 vs FILED 328,365 (0.5%)
PASS E5 houston median home 0.19 a week; dfw median home 0.23 a week
FAIL E6 houston homes with >= 1 a week 2.4%; dfw homes with >= 1 a week 6.9%
5 of 6 passed

## Part A: en route events per day (mean of seeds; people [min-max]); share of events by company at the >= 1 level
houston FILED Zipline LOW:
  50 dBA: >=1: 5,982,824 people [5,978,850-5,989,719], 2,282,419 homes; >=10: 5,799,155 people [5,777,540-5,824,329], 2,215,093 homes; >=100: 1,311,592 people [1,210,726-1,498,797], 471,396 homes; busiest receiver 1984 a day; shares (seed 1): wing 7%, zipline 92%, amazon 2%
  55 dBA: >=1: 0 people [0-0], 0 homes; >=10: 0 people [0-0], 0 homes; >=100: 0 people [0-0], 0 homes; busiest receiver 0 a day; shares (seed 1): none
  60 dBA: >=1: 0 people [0-0], 0 homes; >=10: 0 people [0-0], 0 homes; >=100: 0 people [0-0], 0 homes; busiest receiver 0 a day; shares (seed 1): none
houston FILED Zipline HIGH:
  50 dBA: >=1: 5,989,937 people [5,985,196-5,995,603], 2,284,953 homes; >=10: 5,913,446 people [5,900,928-5,926,373], 2,257,780 homes; >=100: 3,184,670 people [2,916,641-3,524,487], 1,184,129 homes; busiest receiver 2870 a day; shares (seed 1): wing 4%, zipline 96%, amazon 1%
  55 dBA: >=1: 5,962,875 people [5,956,679-5,969,633], 2,275,181 homes; >=10: 5,503,835 people [5,351,310-5,679,164], 2,101,974 homes; >=100: 579,398 people [505,543-638,962], 206,017 homes; busiest receiver 1486 a day; shares (seed 1): wing 0%, zipline 100%, amazon 0%
  60 dBA: >=1: 0 people [0-0], 0 homes; >=10: 0 people [0-0], 0 homes; >=100: 0 people [0-0], 0 homes; busiest receiver 0 a day; shares (seed 1): none
houston PACE Zipline LOW:
  50 dBA: >=1: 5,577,948 people [5,544,967-5,610,300], 2,127,371 homes; >=10: 1,506,565 people [1,447,547-1,603,109], 553,999 homes; >=100: 124 people [0-333], 43 homes; busiest receiver 151 a day; shares (seed 1): wing 13%, zipline 70%, amazon 17%
  55 dBA: >=1: 0 people [0-0], 0 homes; >=10: 0 people [0-0], 0 homes; >=100: 0 people [0-0], 0 homes; busiest receiver 0 a day; shares (seed 1): none
  60 dBA: >=1: 0 people [0-0], 0 homes; >=10: 0 people [0-0], 0 homes; >=100: 0 people [0-0], 0 homes; busiest receiver 0 a day; shares (seed 1): none
houston PACE Zipline HIGH:
  50 dBA: >=1: 5,800,148 people [5,767,075-5,821,112], 2,214,346 homes; >=10: 2,730,555 people [2,574,609-2,957,994], 1,013,802 homes; >=100: 1,618 people [1,085-2,198], 604 homes; busiest receiver 200 a day; shares (seed 1): wing 8%, zipline 82%, amazon 10%
  55 dBA: >=1: 4,858,517 people [4,736,950-4,982,171], 1,845,948 homes; >=10: 284,437 people [242,468-309,961], 100,976 homes; >=100: 0 people [0-0], 0 homes; busiest receiver 93 a day; shares (seed 1): wing 0%, zipline 100%, amazon 0%
  60 dBA: >=1: 0 people [0-0], 0 homes; >=10: 0 people [0-0], 0 homes; >=100: 0 people [0-0], 0 homes; busiest receiver 0 a day; shares (seed 1): none
dfw FILED Zipline LOW:
  50 dBA: >=1: 5,973,548 people [5,950,407-6,007,528], 2,330,261 homes; >=10: 5,330,926 people [5,279,539-5,402,281], 2,088,594 homes; >=100: 328,365 people [277,709-361,663], 126,905 homes; busiest receiver 840 a day; shares (seed 1): wing 16%, zipline 80%, amazon 5%
  55 dBA: >=1: 0 people [0-0], 0 homes; >=10: 0 people [0-0], 0 homes; >=100: 0 people [0-0], 0 homes; busiest receiver 0 a day; shares (seed 1): none
  60 dBA: >=1: 0 people [0-0], 0 homes; >=10: 0 people [0-0], 0 homes; >=100: 0 people [0-0], 0 homes; busiest receiver 0 a day; shares (seed 1): none
dfw FILED Zipline HIGH:
  50 dBA: >=1: 6,028,102 people [6,008,211-6,067,251], 2,351,415 homes; >=10: 5,606,792 people [5,508,368-5,738,045], 2,192,419 homes; >=100: 1,502,978 people [1,446,410-1,541,882], 587,683 homes; busiest receiver 1072 a day; shares (seed 1): wing 9%, zipline 88%, amazon 3%
  55 dBA: >=1: 5,383,997 people [5,142,239-5,647,476], 2,100,268 homes; >=10: 3,832,686 people [3,731,190-3,889,571], 1,495,755 homes; >=100: 87,421 people [69,034-103,322], 35,004 homes; busiest receiver 840 a day; shares (seed 1): wing 0%, zipline 100%, amazon 0%
  60 dBA: >=1: 0 people [0-0], 0 homes; >=10: 0 people [0-0], 0 homes; >=100: 0 people [0-0], 0 homes; busiest receiver 0 a day; shares (seed 1): none
dfw PACE Zipline LOW:
  50 dBA: >=1: 5,311,192 people [5,256,699-5,362,582], 2,077,557 homes; >=10: 2,000,461 people [1,953,069-2,051,376], 784,606 homes; >=100: 1,496 people [798-1,869], 577 homes; busiest receiver 543 a day; shares (seed 1): wing 13%, zipline 64%, amazon 22%
  55 dBA: >=1: 0 people [0-0], 0 homes; >=10: 0 people [0-0], 0 homes; >=100: 0 people [0-0], 0 homes; busiest receiver 0 a day; shares (seed 1): none
  60 dBA: >=1: 0 people [0-0], 0 homes; >=10: 0 people [0-0], 0 homes; >=100: 0 people [0-0], 0 homes; busiest receiver 0 a day; shares (seed 1): none
dfw PACE Zipline HIGH:
  50 dBA: >=1: 5,582,228 people [5,495,650-5,675,524], 2,181,770 homes; >=10: 3,189,275 people [3,128,320-3,242,545], 1,247,854 homes; >=100: 4,714 people [4,290-4,929], 1,753 homes; busiest receiver 543 a day; shares (seed 1): wing 8%, zipline 78%, amazon 14%
  55 dBA: >=1: 3,901,063 people [3,802,194-3,953,467], 1,520,364 homes; >=10: 815,227 people [797,872-847,639], 318,147 homes; >=100: 94 people [0-283], 35 homes; busiest receiver 126 a day; shares (seed 1): wing 0%, zipline 100%, amazon 0%
  60 dBA: >=1: 0 people [0-0], 0 homes; >=10: 0 people [0-0], 0 homes; >=100: 0 people [0-0], 0 homes; busiest receiver 0 a day; shares (seed 1): none

## Part B: Amazon delivery events of 70 dBA or more (49 s average, within 125 ft) per home per day
houston today (1 sites) at 1000/day per site: homes in area 178,704; per home per day median 0.0263 (0.18/week), p90 0.0647, p95 0.0860, p99 0.1327 (0.93/week), max 0.149; homes >= 1/week 0.7%, >= 1/day 0.00%; total events 5,934/day
houston today (1 sites) at 100/day per site: homes in area 178,704; per home per day median 0.0026 (0.02/week), p90 0.0065, p95 0.0086, p99 0.0133 (0.09/week), max 0.015; homes >= 1/week 0.0%, >= 1/day 0.00%; total events 593/day
houston full (5 sites) at 1000/day per site: homes in area 1,036,151; per home per day median 0.0275 (0.19/week), p90 0.0808, p95 0.1048, p99 0.1664 (1.16/week), max 0.268; homes >= 1/week 2.4%, >= 1/day 0.00%; total events 39,004/day
houston full (5 sites) at 100/day per site: homes in area 1,036,151; per home per day median 0.0027 (0.02/week), p90 0.0081, p95 0.0105, p99 0.0166 (0.12/week), max 0.027; homes >= 1/week 0.0%, >= 1/day 0.00%; total events 3,900/day
dfw today (1 sites) at 1000/day per site: homes in area 258,275; per home per day median 0.0168 (0.12/week), p90 0.0663, p95 0.0817, p99 0.1201 (0.84/week), max 0.179; homes >= 1/week 0.1%, >= 1/day 0.00%; total events 7,117/day
dfw today (1 sites) at 100/day per site: homes in area 258,275; per home per day median 0.0017 (0.01/week), p90 0.0066, p95 0.0082, p99 0.0120 (0.08/week), max 0.018; homes >= 1/week 0.0%, >= 1/day 0.00%; total events 712/day
dfw full (6 sites) at 1000/day per site: homes in area 902,644; per home per day median 0.0330 (0.23/week), p90 0.1180, p95 0.1659, p99 0.2989 (2.09/week), max 0.564; homes >= 1/week 6.9%, >= 1/day 0.00%; total events 47,947/day
dfw full (6 sites) at 100/day per site: homes in area 902,644; per home per day median 0.0033 (0.02/week), p90 0.0118, p95 0.0166, p99 0.0299 (0.21/week), max 0.056; homes >= 1/week 0.0%, >= 1/day 0.00%; total events 4,795/day
```
