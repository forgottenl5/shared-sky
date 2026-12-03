#!/usr/bin/env python3
"""Conflict counter for GEMMA Madrid trajectories (Barrado 2026, doi:10.5281/zenodo.22097403, CC BY 4.0;
used in Melgosa et al., Drones 10(9):656). Data are not redistributed here.

Usage: python3 planned/madrid_conflicts.py Routes_*.csv.gz [--heights MODE] [--json OUT]
Reads one run (1 s samples per flight: Time, Flight, Lon, Lat, Alt [MSL], Alt-FP [above terrain], Alt_DEM).
Interpolates every flight to whole seconds, then counts meetings of two flights within D m horizontally and
less than H m vertically (absolute altitude), ignoring meetings within R m of any distribution centre.
A meeting is counted once per continuous stretch (a pair in conflict at t and not at t-1).

Height modes (applied to each flight's height above terrain, so terrain-following is kept):
  asis        heights as generated
  operator    each operator flies its own nominal cruise height (OPER_H below); each flight's
              above-terrain profile is scaled by OPER_H[op] / its own nominal cruise height
"""
import sys, json, argparse
import numpy as np, pandas as pd

D, H, R = 20.0, 5.0, 50.0                      # Melgosa et al. sec. 4.2 and 4.5
OPER_H = {"IN": 45.0, "SO": 56.25, "WE": 67.5, "UB": 78.75, "WI": 90.0}   # 5 operators, equal steps in 45-90 m

def load(path):
    d = pd.read_csv(path, sep="\t", dtype={"Flight": str},
                    usecols=["Time", "Flight", "Lon", "Lat", "Alt", "Alt-FP", "Alt_DEM", "Pnt_type"])
    hms = d.Time.str.split(":", expand=True).astype(float)
    d["t"] = hms[0] * 3600 + hms[1] * 60 + hms[2]
    lat0 = np.deg2rad(40.4168); R_E = 6371008.8
    d["x"] = np.deg2rad(d.Lon) * R_E * np.cos(lat0)
    d["y"] = np.deg2rad(d.Lat) * R_E
    d["op"] = d.Flight.str[:2]
    return d

def nominal_height(g):
    # flight's nominal cruise height above terrain: median of the top half of its above-terrain heights
    a = np.sort(g["Alt-FP"].values); return float(np.median(a[len(a) // 2:]))

def tracks(d, mode):
    out = {}
    for fid, g in d.groupby("Flight", sort=False):
        g = g.sort_values("t")
        t = g.t.values; agl = g["Alt-FP"].values.astype(float)
        if mode == "operator":
            agl = agl * (OPER_H[fid[:2]] / max(nominal_height(g), 1.0))
        z = g.Alt_DEM.values + agl
        ts = np.arange(np.ceil(t[0]), np.floor(t[-1]) + 1)
        if len(ts) == 0: continue
        out[fid] = (ts.astype(int), np.interp(ts, t, g.x.values), np.interp(ts, t, g.y.values), np.interp(ts, t, z))
    return out

def count(d, tr):
    dcs = d[d.Pnt_type == "ORG"].groupby("op")[["x", "y"]].median()
    dcxy = dcs.values
    T = {}
    for fid, (ts, x, y, z) in tr.items():
        for k in range(len(ts)):
            T.setdefault(ts[k], []).append((fid, x[k], y[k], z[k]))
    prev, ev = set(), {"between": 0, "within": 0}; pairs = {"between": set(), "within": set()}; bypair = {}
    for t in sorted(T):
        cur = set(); grid = {}
        for fid, x, y, z in T[t]:
            gx, gy = int(x // D), int(y // D)
            for ax in (-1, 0, 1):
                for ay in (-1, 0, 1):
                    for (f2, x2, y2, z2) in grid.get((gx + ax, gy + ay), ()):
                        if f2.split('-')[0] == fid.split('-')[0]: continue   # a delivery's own out and back legs touch at the customer: not a conflict
                        if abs(z - z2) < H and (x - x2) ** 2 + (y - y2) ** 2 < D * D:
                            mx, my = (x + x2) / 2, (y + y2) / 2
                            if np.min(np.hypot(dcxy[:, 0] - mx, dcxy[:, 1] - my)) < R: continue
                            cur.add((f2, fid) if f2 < fid else (fid, f2))
            grid.setdefault((gx, gy), []).append((fid, x, y, z))
        for p in cur - prev:
            kind = "between" if p[0][:2] != p[1][:2] else "within"
            ev[kind] += 1; pairs[kind].add(p)
            key = "-".join(sorted((p[0][:2], p[1][:2]))); bypair[key] = bypair.get(key, 0) + 1
        prev = cur
    return ev, {k: len(v) for k, v in pairs.items()}, bypair

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("path"); ap.add_argument("--heights", default="asis"); ap.add_argument("--json")
    a = ap.parse_args()
    d = load(a.path); tr = tracks(d, a.heights)
    ops = int(d.Flight.str.endswith("-F").sum() and d[d.Flight.str.endswith("-F")].Flight.nunique())
    ev, up, bp = count(d, tr)
    tot = ev["between"] + ev["within"]
    res = {"file": a.path.split("/")[-1], "heights": a.heights, "flights": len(tr), "operations_F": ops,
           "events": ev, "events_all": tot, "events_all_per_3500_ops": round(tot * 3500 / max(ops, 1), 1),
           "unique_pairs": up, "by_operator_pair": bp}
    print(json.dumps(res))
    if a.json: json.dump(res, open(a.json, "w"))
