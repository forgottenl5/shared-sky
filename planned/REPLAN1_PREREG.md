# REPLAN1: is Amazon shut out by geometry or by the model's simple replanning rule? (written 2026-11-27 before any study run)
Status: robustness check of a published claim. v1.7.0 (PHYS1) states that with plans shared before take-off, 97-99 % of Amazon's flights are still held under the shared-out heights, most of them cancelled. In the model a clashing flight can only wait (30 s steps) and is cancelled after 20 minutes; a real operator could also re-plan. This study gives every flight two re-planning options before it waits, and asks whether Amazon's result survives.

## Model
PHYS1's realistic flights and operations, all factors on (REAL), filed volumes (k = 1), loaded unchanged from planned/phys1_run.js; same sites, windows, plan sizes and pre-flight check as CAPACITY1 at k = 1. The check (planned/replan.js) is planned/coordx.js's with one addition: at each 30 s delay step a flight tries, in order, (1) its own plan, (2) the same plan moved up or down in 5 m steps inside its company's filed band (Wing 46-91 m, Amazon 55-115 m; Zipline files one height and cannot move; smallest move first; coordx's existing option), (3) a sideways detour through a waypoint 300 m to either side of the midpoint between pad and customer, rebuilt by the engine's own flight builders (planned/realops.js, unchanged except an opt-in that records each flight's build inputs and draws no random numbers). Flights already detouring around an airport and trips under 1 km get no sideways detour. Only if none fits does it wait; still cancelled after 20 minutes.
- **Arms:** FLEX (heights only), DET (detours only), BOTH. BASE (no alternatives) is CAPACITY1's stored k = 1 rows, identical by check K1.
- **Layouts:** today's heights A0 / N2, shared-out heights A2 / N2, GAP1 spacing G1 / V135. Both metros, seeds 1-3. 3 x 3 x 2 x 3 = 54 runs.
- **Measures:** held share (delayed + cancelled) overall and by company; Amazon's cancelled share; which option accepted flights used; mean extra horizontal distance of detoured flights. Only the plan-sharing cost is reported (the flown tracks of detoured flights are not used for meeting counts).

## Predictions (pooled seeds; each in both metros)
- **P1:** BOTH lowers Amazon's held share under A2 / N2 by at least 20 points against BASE.
- **P2:** under A2 / N2 with BOTH, Amazon's cancelled share is below 50 % (BASE about 73-78 %).
- **P3:** FLEX alone lowers Amazon's held share under A2 / N2 more than DET alone (its blocking is a height problem: its climbs and descents cross Zipline's layer).
- **P4:** under A2 / N2 with BOTH, Amazon is still the most-held company (the direction of the published claim).
- **P5:** under A2 / N2 with BOTH, the overall held share is at most 10 %.
- **P6:** under G1 / V135 with BOTH, Amazon's held share is at most 15 % (BASE about 21-41 %).
- **P7:** detoured flights fly at most 5 % farther on average (every run's mean).
- **P8:** with BOTH, today's heights (A0 / N2) still hold at least twice the overall share of the shared-out heights (A2 / N2): the height layout still matters when flights can re-plan.

## Decision rule (stated in advance)
If, with BOTH under A2 / N2, Amazon's held share is below 50 % in either metro, the published statement that "97-99 % of Amazon's flights are still held" depends on the model's replanning rule, and a public correction will say so (with these numbers) in the next release. If it stays at 50 % or above in both metros, the statement stands as published, with REPLAN1 as its robustness check.

## Checks (run after this file is fingerprinted, before the study runs)
- **K1:** the new check with no alternatives reproduces CAPACITY1's stored k = 1 cost row (Houston A2 N2 seed 1) exactly.
- **K2:** recording build inputs leaves every flight unchanged (both metros, seed 1).
- **K3:** rebuilding a flight from its recorded inputs reproduces it exactly (200 flights per company, both metros).
- **K4:** at least half of the flights get detour alternatives; each detour passes about 300 m (+-60 m) from the midpoint and is longer than the direct flight.

## Limits stated in advance
- Two re-planning options of fixed form (5 m height steps inside filed bands; one 300 m sideways detour each side); real planners may search more widely (other detour sizes, speed changes, combined height and detour moves; not tested). Detour waypoints are not checked against airport squares.
- Same limits as PHYS1 and CAPACITY1: assumed lunch peak, plan sizes from the 95 % rule at average GPS, 2 measured hours, 3 seeds, between-company check only. First filed keeps its plan; accepted plans are never moved.

## Rules
Runner and analysis committed before any study run; no changes after the data is in; deviations logged below.

## Deviation log
(none yet)
