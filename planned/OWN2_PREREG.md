# OWN2: meetings inside each company, by height layout (written 2026-11-25 before any study run)
Status: new study. Replaces OWN1, which was dropped before registration (planned/OWN1_PROBE_NOTE_2026-11-25.md: own-company plan checking holds 98-100 % of flights under every layout, so it measures the model's check, not the layouts). Motivated by MADRID1 (held private until the dataset's author has seen it): on the Madrid paper's routes one height per operator gave about three times the conflicts of random heights, because most Madrid conflicts are within one operator.

## Why
Every Texas result so far counts only meetings between companies; each company is assumed to keep its own fleet apart. GAP1's best layout puts all Wing flights at one height (46 m) and Amazon's outbound and return at one height (73.5 m). This study counts what that costs inside each company, with no coordination, the same way the headline counts meetings between companies.

## Method (planned/own2_run.js)
HEADLINE2 / LAYOUT1 counter unchanged (planned paths, 4 checks a second, 2 measured hours after a 1 h warm-up, the 34 km zone): a meeting is two drones within 30 m sideways and less than 10 m in height (also reported: 20 m / 5 m, the Madrid paper's rule). Meetings between two drones of the same company are binned by the distance from their midpoint to that company's nearest own site: under 50 m (take-off and landing area, excluded as the Madrid paper excludes 50 m around a distribution centre; the operator sequences its own pad), 50-200 m, and over 200 m. A flight's own outbound and return legs never count (same flight). Layouts: A2 (shared out: Wing 46-71, Amazon 81 / 115, Zipline 101), M1 (LAYOUT1: Wing 46-52, Amazon 76 / 76), G1 (GAP1: Wing 46, Amazon 73.5 / 73.5). 2 metros x 5 seeds x 3 layouts = 30 runs.

## Predictions (30 m / 10 m, same-company meetings at least 50 m from the company's own sites, pooled seeds 1-5, both metros each)
- **O1:** Wing-Wing meetings are more frequent under G1 than under A2.
- **O2:** ...but less than twice as frequent (A2's 25 m spread puts about two thirds of Wing pairs within 10 m of each other anyway).
- **O3:** Wing-Wing meetings under G1 and M1 are within 15 % of each other (M1's 6 m band is narrower than the 10 m rule).
- **O4:** Amazon-Amazon meetings are more frequent under G1 than under A2 (outbound and return now at one height).
- **O5:** counting both kinds together (between companies plus within companies), G1 has more meetings than A2: the extra meetings inside companies outweigh the saving between them.
- **O6:** under A2, meetings within companies outnumber meetings between companies.
- Reported, not predicted: every company and bin, the 20 m / 5 m rule, Zipline-Zipline (its height does not change).

## Checks (K)
- **K1:** the between-company count reproduces LAYOUT1's stored row (DFW M1 seed 1, 30 m / 10 m).
- **K2:** every same-company meeting is binned exactly once.
- **K3:** G1 flights cruise only at 46, 73.5 and 101 m.

## Limits stated in advance
Meetings are on planned paths with no coordination; a company may keep its own drones apart by its own routes, timing or in-flight avoidance, so a meeting is a measure of how much work the company has to do, not a collision. Fleet sizes are the filed full build-out. 5 seeds.

## Rules
Runner and analysis committed before any study run; no changes after the data is in; deviations logged below.

## Deviation log
(none yet)
