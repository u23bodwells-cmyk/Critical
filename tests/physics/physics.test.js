/* Physics checks: is the model solving its equations correctly?    node --test tests/physics/physics.test.js
   This is verification against textbook equations. It is NOT validation against a real plant.
   Sources are listed in docs/SCIENTIFIC_MODEL_SPECIFICATIONS.md. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), { make, play } = require('./scenarios.js');
const SA = require('../../src/app/0140-reactor-simulator-core.js'); /* the study app's smaller model */
const near = (a, b, tol, what) => assert.ok(Math.abs(a / b - 1) <= tol, `${what}: ${a} against ${b} (allowed ${tol * 100}%)`);
const M = make({ seed: 1 });

/* ---- point kinetics, against the exact solution for a step in reactivity ----
   The inhour equation  rho = w*L + sum(b_i*w/(w+l_i))  has seven roots. The exact power after a step from steady state is
   n(t) = sum over roots of  rho / (w*(L + sum(b_i*l_i/(w+l_i)^2))) * exp(w*t). */
function roots(rho) { const f = w => w * M.GEN + M.BI.reduce((s, b, i) => s + b * w / (w + M.LI[i]), 0) - rho, e = 1e-12, p = M.LI.slice().sort((a, b) => a - b), out = [];
  const solve = (a, b) => { for (let k = 0; k < 300; k++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } return (a + b) / 2; };
  out.push(solve(-p[0] + e, 1e5)); for (let i = 0; i < 5; i++) out.push(solve(-p[i + 1] + e, -p[i] - e)); out.push(solve(-1e5, -p[5] - e)); return out; }
function exact(rho, t) { return roots(rho).reduce((s, w) => s + rho / (w * (M.GEN + M.BI.reduce((q, b, i) => q + b * M.LI[i] / (w + M.LI[i]) ** 2, 0))) * Math.exp(w * t), 0); }
test('the exact solution starts at 1 (checks the test itself)', () => near(exact(0.001, 0), 1, 1e-6, 'n(0)'));
for (const pcm of [50, 100, 200, -100, -500]) test(`power after a ${pcm} pcm step matches the exact answer within 2%`, () => {
  const p = { n: 1, c: M.BI.map((b, i) => b / (M.GEN * M.LI[i])) }, dt = 0.01; let t = 0;
  for (const at of [1, 10, 30]) { while (t < at - 1e-9) { M.kin(p, pcm * 1e-5, dt); t += dt; } near(p.n, exact(pcm * 1e-5, at), 0.02, `n at ${at} s`); } });

/* ---- steam tables: IAPWS R7-97(2012) check values for the saturation line ---- */
for (const [MPa, K] of [[0.1, 372.755919], [1, 453.035632], [10, 584.149488]]) test(`water boils at the right temperature at ${MPa} MPa`, () => assert.ok(Math.abs(M.tsat(MPa * 10 - 1.013) + 273.15 - K) < 1e-4));
test('boiling point and boiling pressure undo each other', () => { for (const P of [5, 50, 100, 155]) assert.ok(Math.abs(M.psat(M.tsat(P)) - P) < 1e-3); });

/* ---- feedback has the right sign ---- */
test('hotter fuel and hotter water both reduce reactivity', () => { const p = M.atPowerPlant(1150), r = M.rhoPcm(p); p.Tf += 50; assert.ok(M.rhoPcm(p) < r); p.Tf -= 50; p.Tavg += 2; assert.ok(M.rhoPcm(p) < r); });

/* ---- energy has to go somewhere ---- */
test('at steady full power, heat made equals heat removed within 1%', () => { const p = M.atPowerPlant(1150); play(M, p, 3600); const made = M.FULL * (p.n * (1 - M.DHF.reduce((a, b) => a + b, 0)) + p.dh.reduce((a, b) => a + b, 0)) + 20; const out = p.x.sg.reduce((s, g) => s + g.q, 0) + 1.5; near(made, out, 0.01, 'MW'); near(p.x.core.qcal, M.FULL * p.n, 0.02, 'calorimetric against core power'); });

/* ---- xenon ---- */
test('xenon peaks 6 to 12 hours after a trip from full power, above its steady level', () => { const p = M.atPowerPlant(1150), eq = p.x.xe.X; M.doTrip(p, 'MAN'); let top = 0, when = 0; play(M, p, 20 * 3600, q => { if (q.x.xe.X > top) { top = q.x.xe.X; when = q.t; } }); assert.ok(when > 6 * 3600 && when < 12 * 3600, 'peak at ' + when / 3600 + ' h'); assert.ok(top > 1.3 * eq, top + ' against ' + eq); });

/* ---- decay heat, against the Untermyer-Weills formula for one year at power ---- */
const YEAR = 365 * 86400, uw = t => 0.1 * (t + 10) ** -0.2 - 0.087 * (t + 2e7) ** -0.2 - 0.1 * (t + YEAR + 10) ** -0.2 + 0.087 * (t + YEAR + 2e7) ** -0.2;
const TIMES = [10, 60, 600, 3600, 3 * 3600, 12 * 3600, 86400, 7 * 86400];
function decayCheck() { let last = 1; for (const t of TIMES) { const v = M.DHF.reduce((s, f, i) => s + f * Math.exp(-t / M.DHT[i]), 0); near(v, uw(t), 0.25, `decay heat at ${t} s`); assert.ok(v < last); last = v; } }
test('decay heat is within 25% of the reference from 10 s to 7 days', decayCheck);
test('study-app model: decay heat is within 45% of the reference up to a day', () => { for (const t of TIMES.filter(t => t <= 86400)) near(SA.SP.dh.reduce((s, g) => s + g[0] * Math.exp(-g[1] * t), 0), uw(t), 0.45, `decay heat at ${t} s`); });

/* ---- two runs with the same seed agree exactly ---- */
test('a run can be repeated exactly', () => { const go = () => { const m = make({ seed: 7 }), p = m.atPowerPlant(575); play(m, p, 120); return JSON.stringify([p.n, p.Tavg, m.NI.pr]); }; assert.strictEqual(go(), go()); });

/* ---- the cooldown still works with realistic decay heat ---- */
function cooldown(trains) { const p = M.atPowerPlant(1150); M.doTrip(p, 'MAN'); play(M, p, 4 * 3600); const x = p.x; /* 4 h after the trip, boron added, steam generators shut off, on shutdown cooling */
  p.boron = 2200; p.Tavg = p.Tf = 175; x.pz.P = x.pzSet = 25; x.si.blkP = x.si.blkS = true; x.si.acc = [false, false, false, false]; x.rcpOn = [false, false, false, false]; x.sg.forEach(s => { s.msiv = false; }); x.sdc = true; if (trains === 1) x.el.tieB = false, x.el.edg[1].mode = 'OFF';
  let prev = p.Tavg, rate = 0, cold = 0; for (let i = 1; i <= 120; i++) { play(M, p, 900); rate = Math.max(rate, (prev - p.Tavg) * 4); prev = p.Tavg; if (!cold && p.Tavg < 60) cold = i / 4; } return { rate, cold, end: p.Tavg }; }
test('shutdown cooling gets from 175 to 60 C within a day, never faster than 55 C an hour', () => { const r = cooldown(2); assert.ok(r.cold > 0 && r.cold <= 24, 'below 60 C after ' + r.cold + ' h'); assert.ok(r.rate <= 55, r.rate + ' C/h'); assert.ok(r.end > 20, 'ended at ' + r.end); console.log('cooldown', r); });

/* ---- the large-break accident (docs/notes/A3-large-break.md) ----
   Four numbers in the model were tuned to one published analysis of a four-loop plant (Los Alamos TRAC: blowdown peak about
   950 K, lower plenum refilled at 36 s, whole core quenched at 175 s). The other cases below were NOT tuned: they check
   that the model still teaches what each safety system is for. */
function lbRun(cs, secs) { const m = make({ seed: 1 }), p = m.atPowerPlant(1150); p.x.f = { lb: true }; let zq = 0;
  play(m, p, secs, q => { const x = q.x;
    if (cs === 'noacc') x.si.acc = [false, false, false, false];
    if (cs === 'nopumps') { x.si.pumps = x.si.pumps.map(() => false); x.si.rhr = x.si.rhr.map(() => false); x.cv.ccp = x.cv.ccp.map(() => false); }
    if (cs === 'onetrain') { x.si.pumps[1] = false; x.si.rhr[1] = false; x.cv.ccp[1] = false; }
    if (x.lb && x.lb.z >= 1 && !zq) zq = q.t; });
  const L = p.x.lb; return { pctK: L.pct + 273, blowK: L.bpk + 273, refill: L.tr, quench: zq, dmg: !!p.x.core.dmg, end: p.x.core.tclad, P: p.x.pz.P }; }
test('large break, every safety system working: matches the published four-loop analysis', () => { const r = lbRun('all', 600); console.log('large break', r);
  assert.ok(r.blowK > 850 && r.blowK < 1050, 'blowdown peak ' + r.blowK.toFixed(0) + ' K (published about 950 K)');
  assert.ok(r.refill > 30 && r.refill < 42, 'lower plenum refilled at ' + r.refill.toFixed(1) + ' s (published 36 s)');
  assert.ok(r.quench > 150 && r.quench < 200, 'whole core quenched at ' + r.quench + ' s (published 175 s)');
  assert.ok(r.pctK < 1100, 'peak ' + r.pctK.toFixed(0) + ' K: below the LOFT measurement band and far below 1204 C');
  assert.ok(!r.dmg && r.end < 200, 'no damage, cladding back near boiling: ' + r.end.toFixed(0) + ' C');
  assert.ok(r.P < 3, 'loops near containment pressure: ' + r.P.toFixed(1) + ' bar'); });
test('large break, one pump train lost: still safe, quench takes longer', () => { const r = lbRun('onetrain', 1800), a = lbRun('all', 600);
  assert.ok(!r.dmg && r.pctK < 1204 + 273, 'peak ' + r.pctK.toFixed(0) + ' K'); assert.ok(r.quench > a.quench + 30, 'quench ' + r.quench + ' s against ' + a.quench + ' s'); });
test('large break, no accumulators: refill is much slower and the cladding runs much hotter', () => { const r = lbRun('noacc', 900), a = lbRun('all', 600);
  assert.ok(r.refill > a.refill * 2, 'refill ' + r.refill.toFixed(0) + ' s against ' + a.refill.toFixed(0) + ' s'); assert.ok(r.pctK > a.pctK + 150, 'peak ' + r.pctK.toFixed(0) + ' K against ' + a.pctK.toFixed(0) + ' K'); });
test('large break, no pumped injection: the accumulators are not enough, the core boils dry', () => { const r = lbRun('nopumps', 3600);
  assert.ok(r.dmg, 'core damage expected'); assert.ok(r.pctK <= 2800 + 273, 'model stops at fuel melting, ' + r.pctK.toFixed(0) + ' K'); });
test('a game saved before the decay-heat change still loads', () => { const p = M.atPowerPlant(575); p.dh = [0.03 * p.n, 0.02 * p.n, 0.015 * p.n]; M.plantStep(p, 0.1); assert.strictEqual(p.dh.length, M.DHF.length); near(p.dh.reduce((a, b) => a + b, 0), p.n * M.DHF.reduce((a, b) => a + b, 0), 0.01, 'decay heat'); });
