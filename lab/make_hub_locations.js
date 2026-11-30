'use strict';
// Hub locations for the site-report page (docs/sites.html). Joins planned/site1_sites.csv (released SITE1 table, 197 real hubs)
// with each hub's coordinates from the same site list SITE1 used (planned/cumnoise1_run.js sitesFor, real sites only, same order).
//   node lab/make_hub_locations.js   -> lab/hub_locations.json
const fs = require('fs'), path = require('path'), CN = require('../planned/cumnoise1_run.js'), HR = require('../planned/houreal.js'), DR = require('../planned/dfwreal.js');
const val = v => typeof v === 'function' ? v() : v, MET = { houston: HR, dfw: DR };
const toLL = (m, c) => { const la0 = val(MET[m].lat0), lo0 = val(MET[m].lon0), ky = MET[m].toXY(la0 + 0.1, lo0)[1] / 0.1, kx = MET[m].toXY(la0, lo0 + 0.1)[0] / 0.1; return [la0 + c[1] / ky, lo0 + c[0] / kx]; };
const csv = fs.readFileSync(path.join(__dirname, '../planned/site1_sites.csv'), 'utf8').replace(/\r/g, '').trim().split('\n'), head = csv[0].split(','), rows = csv.slice(1).map(l => Object.fromEntries(l.split(',').map((v, i) => [head[i], v])));
const out = []; let i = 0;
for (const m of ['houston', 'dfw']) { const { S } = CN.sitesFor(m, 1, 'FILED'), real = S.filter(s => s.real && s.real !== 'random');
  for (const s of real) { const r = rows[i++]; if (!r || r.metro !== m || r.company !== s.op) throw new Error(`order mismatch at ${i}: ${r && r.metro} ${r && r.company} vs ${m} ${s.op}`);
    if (s.op === 'amazon') { const a = MET[m].AMAZON.find(a => { const p = MET[m].toXY(a[1], a[2]); return Math.hypot(p[0] - s.c[0], p[1] - s.c[1]) < 5; }); if (!a || a[0] !== r.site) throw new Error('Amazon site mismatch ' + r.site); }
    const [la, lo] = toLL(m, s.c), back = MET[m].toXY(la, lo); if (Math.hypot(back[0] - s.c[0], back[1] - s.c[1]) > 2) throw new Error('projection round trip > 2 m at ' + r.site);
    const num = k => r[k] === '' ? null : +r[k];
    out.push({ metro: m, company: r.company, placement: r.placement, site: r.site, name: r.name, city: r.city, zip: r.zip, lat: +la.toFixed(5), lon: +lo.toFixed(5), own65ft: num('own_dnl65_extent_ft'), hu200: num('homes_within_200ft'), huOwn65: num('homes_inside_own_65dB'), hu611: num('homes_within_611ft'), nearestFt: num('nearest_housing_ft'), hu4: num('homes_1km_4_per_hour'), hu12: num('homes_1km_12_per_hour'), busiest: num('busiest_spot_1km_per_hour'), other: num('share_of_passes_from_other_companies') }); } }
if (i !== rows.length || out.length !== 197) throw new Error(`expected 197 hubs, got ${out.length} of ${rows.length}`);
// SITE2 (planned/site2_sites.csv): per hub, per arm (base, comm, pace, commpace) mean and range over 10 seeds; same order as SITE1
const c2 = fs.readFileSync(path.join(__dirname, '../planned/site2_sites.csv'), 'utf8').replace(/\r/g, '').trim().split('\n'), h2 = c2[0].split(',');
c2.slice(1).forEach((l, j) => { const r = Object.fromEntries(l.split(',').map((v, k) => [h2[k], v])), h = out[j];
  if (r.metro !== h.metro || r.company !== h.company || r.site !== h.site) throw new Error('SITE2 order mismatch at ' + j);
  h.s2 = {}; for (const arm of ['base', 'comm', 'pace']) h.s2[arm] = Object.fromEntries(['hu4', 'hu4min', 'hu4max', 'hu12', 'hu12min', 'hu12max', 'busiest', 'other'].map(k => [k, r[arm + '_' + k] === '' ? null : +r[arm + '_' + k]])); });
if (c2.length - 1 !== out.length) throw new Error('SITE2 rows ' + (c2.length - 1));
fs.writeFileSync(path.join(__dirname, 'hub_locations.json'), JSON.stringify(out));
console.log('hubs', out.length, 'houston', out.filter(r => r.metro === 'houston').length, 'dfw', out.filter(r => r.metro === 'dfw').length);
