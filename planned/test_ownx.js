'use strict';
// Tests for planned/ownx.js on hand-made flights (segments: [t0, dur, x0, y0, z0, x1, y1, z1, phase, leg]).
const OX = require('./ownx.js'), X = require('./coordx.js'); let bad = 0; const ok = (n, c) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + n); if (!c) bad++; };
const cfg = { half: 20000, zone: 20000, warm: 0, meas: 7200 }, vol = { w: 10, v: 14, h0: 10, g: 0.05 };
const fl = (id, op, t0, sx, sy, ex, ey, z) => ({ id, op, t0, end: t0 + 400, sg: [[t0, 20, sx, sy, 0, sx, sy, z, 'vertical', 'out'], [t0 + 20, 300, sx, sy, z, ex, ey, z, 'cruise', 'out'], [t0 + 320, 20, ex, ey, z, ex, ey, 0, 'vertical', 'out']] });
// two Wing flights from the same nest, 30 s apart, leaving in opposite directions at the same height: only the pad climbs meet
const a = fl(1, 'wing', 0, 0, 0, 3000, 0, 46), b = fl(2, 'wing', 30, 0, 0, -3000, 0, 46);
ok('T1 without site option equals coordx (own on)', JSON.stringify([...OX.check(cfg, [a, b], vol, { own: true }).delays]) === JSON.stringify([...X.check(cfg, [a, b], vol, { own: true }).delays]));
ok('T2 own checking without exclusion holds the second departure', X.check(cfg, [a, b], vol, { own: true }).delays.get(2) > 0);
ok('T3 with the site exclusion the second departure is not held', OX.check(cfg, [a, b], vol, { own: true, site: true }).delays.get(2) === 0);
// same nest, same direction, same height, 30 s apart: their cruises overlap and must still clash
const c = fl(3, 'wing', 30, 0, 0, 3000, 0, 46);
ok('T4 same-direction cruise from the same nest is still held', OX.check(cfg, [a, c], vol, { own: true, site: true }).delays.get(3) > 0);
// a Wing flight from another nest overflying the first nest's climb is still checked
const d = { id: 4, op: 'wing', t0: 0, end: 400, sg: [[0, 300, -1500, 0, 46, 1500, 0, 46, 'cruise', 'out']] };
ok('T5 overflight of another nest of the same company is still checked', OX.check(cfg, [a, d], vol, { own: true, site: true }).delays.get(4) > 0);
// different companies at the same site point are always compared
const e = Object.assign(fl(5, 'amazon', 30, 0, 0, -3000, 0, 46));
ok('T6 different companies at the same point are still compared', OX.check(cfg, [a, e], vol, { own: true, site: true }).delays.get(5) > 0);
const C = require('./coord.js'), tg = C.blocks(a, vol).map(B => Boolean(OX.padTag(a, B)));
ok('T7 padTag marks the pad climb and the first cruise block only', JSON.stringify(tg) === '[true,true,false,false,false]');
process.exit(bad ? 1 : 0);
