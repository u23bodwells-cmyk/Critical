/* Fixed, repeatable runs of the reactor model. Every run uses a seeded random source, so it gives the same numbers each time. */
'use strict';
const make = require('../../core/plant-model.js');
const DT = 0.1;
function play(M, p, seconds, each) { const n = Math.round(seconds / DT); for (let i = 0; i < n; i++) { M.plantStep(p, DT); M.niTick(p, DT); M.rps(p); M.permissives(p); if (each) each(p, (i + 1) * DT); } }
function look(M, p) { const x = p.x, c = x.core; return { t: p.t, power: p.n, decay: p.dh.reduce((a, b) => a + b, 0), rho: M.rhoPcm(p), Tavg: p.Tavg, Tfuel: p.Tf, rcsP: x.pz.P, pzrL: x.pz.L, steamP: p.Ps, sg1L: x.sg[0].L, sg2L: x.sg[1].L, mw: x.tb.mw, xenon: x.xe.X, dnbr: c.dnbr, voids: c.vv, clad: c.tclad, tripped: p.tripped ? 1 : 0 }; }
const FAULTS = ['grid', 'porv', 'mfpA', 'air', 'ccw', 'fwh', 'sgtl', 'loca', 'msb', 'drop', 'lb', 'cw'];
const LIST = [
  { id: 'standby-1h', mw: 0, at: [60, 600, 3600] },
  { id: 'half-power-1h', mw: 575, at: [60, 600, 3600] },
  { id: 'full-power-1h', mw: 1150, at: [60, 600, 3600] },
  { id: 'trip-from-full-24h', mw: 1150, at: [1, 10, 60, 600, 3600, 10800, 28800, 86400], go: (M, p) => M.doTrip(p, 'MAN') },
  { id: 'trip-from-half-8h', mw: 575, at: [10, 60, 600, 3600, 28800], go: (M, p) => M.doTrip(p, 'MAN') },
  { id: 'load-100-to-70', mw: 1150, at: [60, 600, 1800, 7200], go: (M, p) => { p.x.tb.load = 805; } },
  { id: 'epr-full-power-1h', epr: true, mw: 1720, at: [60, 3600] }
].concat(FAULTS.map(f => ({ id: 'fault-' + f, mw: 575, at: [10, 60, 300, 900, 1800], go: (M, p) => { p.x.f = p.x.f || {}; p.x.f[f] = true; } })));
function run(sc) { const M = make({ seed: 12345 }); if (sc.epr) M.applyUnit('epr'); const p = sc.mw ? M.atPowerPlant(sc.mw) : M.freshPlant(); const out = [look(M, p)]; if (sc.go) sc.go(M, p); let t = 0; for (const at of sc.at) { play(M, p, at - t); t = at; out.push(look(M, p)); } return out; }
module.exports = { make, play, look, LIST, run, DT };
