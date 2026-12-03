# OWN2 results (25 Nov 2026): meetings inside each company, by height layout
Registration planned/OWN2_PREREG.md (fingerprint in planned/OWN2_PREREG.md.sha256; runner and analysis committed before any run). K1-K3 passed. 30 runs, all completed. Table: planned/own2_results_table.md. No deviations.

## Result in one line
**In Texas too, meetings inside a company vastly outnumber meetings between companies: with the shared-out heights, 17,442 against 92 in Houston and 3,756 against 41 in Dallas-Fort Worth over 10 measured hours (30 m / 10 m, more than 50 m from the company's own sites).** Almost all of them are Zipline meeting Zipline at its single filed height of 101 m, which no height layout changes. GAP1's spacing cuts meetings between companies by about a third (92 to 61; 41 to 26) but adds Wing-Wing (x1.5) and Amazon-Amazon (x5-7) meetings, so in raw counts it has about 3 % (Houston) and 12 % (DFW) more meetings overall. All 6 predictions passed.

## Predictions (30 m / 10 m, same-company meetings at least 50 m from own sites, 5 seeds pooled)
- **O1 PASS** Wing-Wing meetings: G1 1,020 vs A2 648 (Houston); 871 vs 566 (DFW).
- **O2 PASS** less than double: 1.57 and 1.54 times.
- **O3 PASS** G1 and M1 within 15 %: 0.99 and 1.01.
- **O4 PASS** Amazon-Amazon meetings: G1 111 vs A2 17 (Houston); 198 vs 42 (DFW), because outbound and return now share one height.
- **O5 PASS** all meetings together: G1 17,969 vs A2 17,534 (Houston); 4,243 vs 3,797 (DFW).
- **O6 PASS** under A2, within companies 17,442 vs between 92 (Houston); 3,756 vs 41 (DFW).

## Figures (30 m / 10 m, 10 measured hours per cell)
| Houston / DFW | shared out (A2) | wider gaps (M1) | GAP1 spacing (G1) |
|---|---|---|---|
| Between companies | 92 / 41 | 69 / 26 | 61 / 26 |
| Wing-Wing | 648 / 566 | 1,031 / 866 | 1,020 / 871 |
| Amazon-Amazon | 17 / 42 | 109 / 191 | 111 / 198 |
| Zipline-Zipline | 16,777 / 3,148 | same | same |
| All meetings | 17,534 / 3,797 | 17,986 / 4,231 | 17,969 / 4,243 |
Under 50 m from a company's own site (excluded above, pad sequencing): about 49,000 (Houston) and 23,000 (DFW) more same-company meetings in every layout.

## Reading
- **The coordination problem between companies is small next to each company's own.** Even the uncoordinated count between companies (the headline's measure) is under 1 % of all meetings. The headline is still right about what it measures (how often companies' plans have to be shared and resolved), but it is not the main traffic problem in the sky: each company's own fleet is, above all Zipline's.
- **Operators already solve their own problem with their own systems** (a company plans all its own flights with full information); MADRID1 and OWN1 show the pre-flight plan check between companies is not the tool for it. A meeting inside a company is work for that company's planner, not a collision.
- **The trade GAP1 makes:** about a third fewer meetings between companies (the hard, shared kind) for about 3-12 % more inside companies (the kind each company resolves alone). Whether that is a good trade depends on how hard each kind is to resolve, which this project cannot measure. That is a judgement for operators and regulators, and the summaries will say so.
- **Zipline's own traffic dominates** because its 65-75 sites all fly at one filed height (101 m) over overlapping areas. A company-level fix (several heights inside Zipline's own operation) would matter far more for total meetings than any rule between companies; Zipline's filing gives one height, so that is outside the filed bands this project keeps to.

## Limits
Planned paths, no coordination. Pad areas excluded at 50 m (as the Madrid paper does around a distribution centre); the 50-200 m bin is reported separately. Fleet sizes are the filed full build-out. 5 seeds.
