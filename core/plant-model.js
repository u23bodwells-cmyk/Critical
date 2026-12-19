/* GENERATED from plant.js by tools/extract_model.js: do not edit. Run the tool again after changing the model.
   Educational model. Checked against textbook equations by tests/physics; NOT validated against a real plant. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make; else root.CRIT_MODEL = make; })(typeof self === 'object' ? self : this, function createModel(opts) {
'use strict';
opts = opts || {};
/* A seeded random source, so a run can be repeated exactly. */
var _s = (opts.seed == null ? 1 : opts.seed) >>> 0;
var Math = Object.create(globalThis.Math); Math.random = function () { _s = (_s + 0x6D2B79F5) >>> 0; var t = _s; t = globalThis.Math.imul(t ^ (t >>> 15), t | 1); t ^= t + globalThis.Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* Stand-ins for the parts of the game that the model mentions. */
var S = opts.log ? { addLog: opts.log } : null, DBF_AUTO = 0, OPS = { locked: {} }, ATWS = { fail: function () {} };
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

/* ================================================================ the plant model ================================================================
   A 4-loop Westinghouse-style PWR, 3411 MW thermal (about 1200 MW electric), in UK units (bar, °C, 50 Hz).
   Neutronics: point kinetics with 6 delayed neutron groups and a neutron source, solved implicitly so it stays stable at any time step.
   Reactivity (pcm) = control rods + boron + Doppler (fuel temperature) + moderator temperature + (later sections: xenon, samarium, burnup). */
var BI = [0.000215, 0.001424, 0.001274, 0.002568, 0.000748, 0.000273], LI = [0.0124, 0.0305, 0.111, 0.301, 1.14, 3.01], BETA = 0.006502, GEN = 2.0e-5, SRC = 1.1e-6;
var FULL = 3411, MWE = 1150, TBMAX = 1250, KX = 1, UNITK = 'w4', ETA_I = 0.98 * 3411 / 1150 /* steam MWt per MWe: 1150 MWe gross is exactly 100 % thermal */, TOP = 228, T0 = 291.7, PSP = 0 /* set below from the steam tables */, UA = 150, CRCS = 1800;
var BANKS = ['SA', 'SB', 'SC', 'SD', 'CA', 'CB', 'CC', 'CD'], SDB = ['SA', 'SB', 'SC', 'SD'], CTB = ['CA', 'CB', 'CC', 'CD'];
var WORTH = { SA: 1150, SB: 1050, SC: 850, SD: 850, CA: 650, CB: 900, CC: 1150, CD: 1250 };
var NROD = { SA: 8, SB: 8, SC: 4, SD: 4, CA: 8, CB: 8, CC: 8, CD: 5 };
var BW = 9.5, AD = -2.3, AM = -25, BORON0 = 1200, ECP_D = 120, OVL = 128, PCMAX = 3 * OVL + TOP;
function bankF(z) { var x = clamp(z / TOP, 0, 1); return x - Math.sin(2 * Math.PI * x) / (2 * Math.PI); }
var RHO0 = WORTH.CD * (1 - bankF(ECP_D)) + BORON0 * BW; /* so the reactor goes critical with bank D at about 120 steps */
/* IAPWS-IF97 region 4: the real saturation line of water. Pressures in the control room are gauge (bar g), so add 1.013 for absolute. */
var IF4 = [0, 0.11670521452767e4, -0.72421316703206e6, -0.17073846940092e2, 0.12020824702470e5, -0.32325550322333e7, 0.14915108613530e2, -0.48232657361591e4, 0.40511340542057e6, -0.23855557567849, 0.65017534844798e3];
function if97Ts(pMPa) { var n = IF4, b = Math.pow(pMPa, 0.25), E = b * b + n[3] * b + n[6], F = n[1] * b * b + n[4] * b + n[7], G = n[2] * b * b + n[5] * b + n[8], D = 2 * G / (-F - Math.sqrt(F * F - 4 * E * G)), a = n[10] + D; return (a - Math.sqrt(a * a - 4 * (n[9] + n[10] * D))) / 2; }
function if97Ps(TK) { var n = IF4, th = TK + n[9] / (TK - n[10]), A = th * th + n[1] * th + n[2], B = n[3] * th * th + n[4] * th + n[5], C = n[6] * th * th + n[7] * th + n[8]; return Math.pow(2 * C / (-B + Math.sqrt(B * B - 4 * A * C)), 4); }
function tsat(P) { return if97Ts(clamp(P + 1.013, 0.05, 220) / 10) - 273.15; }
function psat(T) { return if97Ps(clamp(T, 1, 373) + 273.15) * 10 - 1.013; }
PSP = Math.round(psat(T0 - 0.4) * 10) / 10; /* no-load steam pressure: saturation just under no-load Tavg */
function setOverlap(p) { p.rods.CA = clamp(p.pc, 0, TOP); p.rods.CB = clamp(p.pc - OVL, 0, TOP); p.rods.CC = clamp(p.pc - 2 * OVL, 0, TOP); p.rods.CD = clamp(p.pc - 3 * OVL, 0, TOP); }
/* moderator temperature coefficient: boron makes it less negative (water expands, boron leaves the core), about -12 pcm/°C at 1200 ppm, -38 with no boron */
function mtc(p) { return -38 + 0.022 * p.boron; }
/* decay heat: 7 groups fitted to the Untermyer-Weills curve for a year at power (within 3% from 0 s to 30 days). DHF = share of power, DHT = time constant in s */
var DHF = [0.0111, 0.0184, 0.0124, 0.00791, 0.00508, 0.00309, 0.00176], DHT = [10, 100, 1e3, 1e4, 1e5, 1e6, 1e7], DHP = 1 - DHF.reduce(function (a, b) { return a + b; }, 0);
/* the groups after a long run at power n, then s seconds shut down */
function dhAfter(n, s) { return DHF.map(function (f, i) { return f * n * Math.exp(-s / DHT[i]); }); }
/* saved games from before the 7 groups: full set if at power, otherwise keep the heat they had */
function dhFix(p) { var o = p.dh || []; if (o.length !== DHF.length) p.dh = p.n > 0.01 ? dhAfter(p.n, 0) : DHF.map(function (f, i) { return o[i] || 0; }); }
function rhoParts(p) { var rods = 0; BANKS.forEach(function (b) { rods -= WORTH[b] * (1 - bankF(p.rods[b])); }); return { base: RHO0, rods: rods, boron: -p.boron * BW, dop: AD * (p.Tf - T0), mod: mtc(p) * (p.Tavg - T0), xe: xeRho(p), burn: -((p.x && p.x.bu) || 0) * 0.42, drop: p.x && p.x.f && p.x.f.drop ? -260 : 0, rbmk: p.rbmk ? rbmkRho(p) : 0 }; }
function rhoPcm(p) { var r = rhoParts(p); return r.base + r.rods + r.boron + r.dop + r.mod + r.xe + r.burn + r.drop + (r.rbmk || 0); }
function pcName(pc) { if (pc <= 0) return 'all control banks in'; if (pc >= PCMAX) return 'all control banks out'; var b = pc >= 3 * OVL ? 'D' : pc >= 2 * OVL ? 'C' : pc >= OVL ? 'B' : 'A', z = b === 'D' ? pc - 3 * OVL : b === 'C' ? pc - 2 * OVL : b === 'B' ? pc - OVL : pc; return 'bank ' + b + ' at ' + Math.round(z) + ' steps'; }

function freshPlant() {
  var p = { t: 0, n: 1e-10, c: [0, 0, 0, 0, 0, 0], rods: {}, pc: 0, rtb: [false, false], tripped: true, dropping: false, dropped: false, firstOut: '', boron: BORON0,
    Tavg: T0, Tf: T0, Ps: PSP, dI: 0.01, dump: 0, rcs: 155, pzr: 25, srBlk: [false, false], audio: true, sel: 'SA', lever: 0, stepAcc: 0, steps: 0,
    dh: dhAfter(0, 0), drop0: null, dropT: 0, sur: 0, lnPrev: null, srAvg: 0, oneM: [], c0: null, stillT: 0, lastPc: null, lastSdb: '', hist: [], histT: 0, everCrit: false, maxSur: 0, trips: 0 };
  BANKS.forEach(function (b) { p.rods[b] = 0; });
  var rho = rhoPcm(p) * 1e-5; p.n = SRC * GEN / -rho; for (var i = 0; i < 6; i++) p.c[i] = BI[i] * p.n / (GEN * LI[i]);
  p.x = bop0(); p._q = true; for (var k = 0; k < 6000; k++) plantStep(p, 0.05, true); /* let temperatures and the steam dumps settle */ p._q = false;
  p.t = 0; p.hist = []; p.srAvg = 3e11 * p.n; p.lnPrev = Math.log(p.n); p.sur = 0;
  return p;
}
/* one implicit (backward Euler) kinetics step: unconditionally stable, closed form, no matrix solve */
function kin(p, rho, dt) {
  var a = 1 - dt * (rho - BETA) / GEN, rhs = p.n + dt * SRC;
  for (var i = 0; i < 6; i++) { var d = 1 + dt * LI[i]; a -= dt * dt * LI[i] * BI[i] / (GEN * d); rhs += dt * LI[i] * p.c[i] / d; }
  var n1 = rhs / a; if (!(n1 > 0)) n1 = p.n * 2;
  for (i = 0; i < 6; i++) p.c[i] = (p.c[i] + dt * BI[i] / GEN * n1) / (1 + dt * LI[i]);
  p.n = Math.min(Math.max(n1, 1e-14), 50);
}
var SPM_S = 64, SPM_C = 48;
function moveRods(p, dt) {
  if (p.dropping) { /* free fall under gravity: distance goes as time squared, a full-height rod takes 1.7 s */ p.dropT = (p.dropT || 0) + dt; var any = false, fall = p.rbmk ? TOP * p.dropT / 18 /* RBMK rods: 18 s */ : TOP * Math.pow(p.dropT / 1.7, 2); BANKS.forEach(function (b) { p.rods[b] = Math.max(0, (p.drop0 ? p.drop0[b] : p.rods[b]) - fall); if (p.rods[b] > 0) any = true; }); if (!any) { p.dropping = false; p.pc = 0; } return; }
  if (!p.lever || !(p.rtb[0] && p.rtb[1]) || p.sel === 'AUTO') { p.stepAcc = 0; return; }
  p.stepAcc += (SDB.indexOf(p.sel) >= 0 ? SPM_S : SPM_C) / 60 * dt;
  while (p.stepAcc >= 1) { p.stepAcc -= 1; if (!stepOnce(p, p.sel, p.lever)) { p.stepAcc = 0; p.blocked = p.lever; break; } }
}
function stepOnce(p, sel, dir) {
  if (dir > 0 && p.rodStop && CTB.concat(['MAN']).indexOf(sel) >= 0) { p.rodStopHit = p.t; return false; } /* C-3 / C-4: OTΔT or OPΔT rod withdrawal stop */
  if (sel === 'MAN') { var np = clamp(p.pc + dir, 0, PCMAX); if (np === p.pc) return false; p.pc = np; setOverlap(p); }
  else { var z = clamp(p.rods[sel] + dir, 0, TOP); if (z === p.rods[sel]) return false; p.rods[sel] = z; }
  p.steps++; p.moveT = p.t; return true;
}
function plantStep(p, dt, quiet) {
  moveRods(p, dt); if (p.rbmk) rbmkStep(p, dt);
  var rho = rhoPcm(p) * 1e-5, h = rho > 0.7 * BETA ? 0.0005 : rho > 0.3 * BETA ? 0.004 : dt;
  for (var tt = 0; tt < dt - 1e-9; tt += h) kin(p, rho, Math.min(h, dt - tt));
  /* heat: core power, 4 reactor coolant pumps (20 MW), the steam generators pull heat out to the steam side, the steam dumps hold steam pressure */
  dhFix(p); var dhs = 0; for (var di = 0; di < DHF.length; di++) { p.dh[di] += (DHF[di] * p.n - p.dh[di]) * (1 - Math.exp(-dt / DHT[di])); dhs += p.dh[di]; }
  /* about 6% of the heat comes late, from fission products decaying: it carries on after a trip */
  var Q = FULL * (p.n * DHP + dhs);
  /* everything else (coolant pumps, steam generators, pressuriser, boron, feed, turbine, electrics...) lives in the balance-of-plant model */
  bopStep(p, dt, Q);
  /* the axial core, thermal margins, loop temperatures and the calorimetric live in the realism layer */
  coreStep(p, dt, Q);
  /* startup rate from how fast the neutron population is changing: SUR (decades per minute) = 26.06 / period */
  var ln = Math.log(p.n); if (p.lnPrev == null) p.lnPrev = ln; var raw = 26.06 * (ln - p.lnPrev) / dt; p.lnPrev = ln;
  p.sur += (raw - p.sur) * (1 - Math.exp(-dt / 2.5));
  if (quiet) return;
  p.t += dt;
  if (rho >= 0 && p.sur > 0.05 && p.n > 1e-9) p.everCrit = true; if (p.sur > p.maxSur) p.maxSur = p.sur;
  p.histT += dt; if (p.histT >= 1) { p.histT = 0; p.hist.push([Math.round(p.t), +p.n.toExponential(4), +p.Tavg.toFixed(2), +p.sur.toFixed(3), +p.Ps.toFixed(2), p.x ? +p.x.pz.P.toFixed(1) : null, p.x ? Math.round(p.x.tb.mw) : null, p.x ? Math.round(Math.min(p.x.sg[0].L, p.x.sg[1].L, p.x.sg[2].L, p.x.sg[3].L)) : null]); if (p.hist.length > 3600) p.hist.shift(); }
}

/* ---------- nuclear instruments: what the meters actually read (with counting noise) ---------- */
var SRG = [1.0, 0.93], IRG = [1.0, 1.07], PRG = [1.0, 0.994, 1.008, 0.991];
function srTrue(p, i) { return 3e11 * p.n * SRG[i]; }
function irAmps(p, i) { return 1e-3 * p.n * IRG[i] + 4e-12; }
function prPct(p, i) { return 100 * p.n * prResp(p, i); }
function p6(p) { return irAmps(p, 0) > 1e-10 || irAmps(p, 1) > 1e-10; }
function p10(p) { var n = 0; for (var i = 0; i < 4; i++) if (prPct(p, i) > 10) n++; return n >= 2; }
function blkd(p, k) { return !!(p[k] && p[k][0] && p[k][1]); }
var NI = { sr: [80, 75], surSr: [0, 0], pr: [0, 0, 0, 0], ir: [1e-11, 1e-11] };
function poisson(mu) { if (mu < 30) { var L = Math.exp(-mu), k = 0, q = 1; do { k++; q *= Math.random(); } while (q > L && k < 200); return k - 1; } return Math.max(0, Math.round(mu + Math.sqrt(mu) * gauss())); }
function niTick(p, dt) {
  for (var i = 0; i < 2; i++) {
    var hv = !p.srBlk[i], c = hv ? srTrue(p, i) : 0, s = hv ? poisson(c * dt) / dt : 0, a = 1 - Math.exp(-dt / 1.2);
    NI.sr[i] = hv ? Math.max(0.5, NI.sr[i] + (s - NI.sr[i]) * a) : NI.sr[i] * Math.exp(-dt * 3);
    NI.surSr[i] = hv ? p.sur + gauss() * Math.min(0.4, 2 / Math.sqrt(Math.max(1, c))) * 0.6 : 0;
    NI.ir[i] = irAmps(p, i) * (1 + gauss() * 0.01);
  }
  for (var j = 0; j < 4; j++) NI.pr[j] = Math.max(0, prPct(p, j) + gauss() * 0.04); var nf = p.x && p.x.inF; if (nf && nf.id === 'pr') NI.pr[1] = 120; if (nf && nf.id === 'prl') NI.pr[2] = 0;
  p.srAvg += (srTrue(p, 0) - p.srAvg) * (1 - Math.exp(-dt / 8));
}

/* ---------- reactor protection (Section 1 set: source range, intermediate range and power range high flux, manual) ---------- */
var TRIPS = { SR: 'Source range high flux (100,000 cps)', IR: 'Intermediate range high flux (25%)', PRL: 'Power range high flux, low setpoint (25%)', PRH: 'Power range high flux, high setpoint (109%)', MAN: 'Manual reactor trip' };
function rps(p) {
  if (p.tripped) return null;
  var c = null, prs = [0, 1, 2, 3].map(function (i) { return prPct(p, i); }), over = function (v) { return prs.filter(function (x) { return x > v; }).length >= 2; };
  if (p.rbmk) { /* RBMK mode: no PWR startup-range trips, only the overpower AZ-5 */ if (over(109)) { doTrip(p, 'PRH'); return 'PRH'; } return rpsBop(p); }
  if ((srTrue(p, 0) > 1e5 && !p.srBlk[0]) || (srTrue(p, 1) > 1e5 && !p.srBlk[1])) c = 'SR';
  else if ((irAmps(p, 0) > 2.5e-4 && !(p.irBlk && p.irBlk[0])) || (irAmps(p, 1) > 2.5e-4 && !(p.irBlk && p.irBlk[1]))) c = 'IR';
  else if (over(109)) c = 'PRH';
  else if (over(25) && !blkd(p, 'prBlk')) c = 'PRL';
  if (c) doTrip(p, c); else c = rpsBop(p);
  return c;
}
function doTrip(p, cause) {
  if (p.tripped) return; if (p.x && p.x.f && p.x.f.atws && cause !== 'MG') { ATWS.fail(p, cause); return; } var out = BANKS.some(function (b) { return p.rods[b] > 0; });
  p.tripped = true; p.tripT = p.t; p.rtb = [false, false]; p.lever = 0; p.firstOut = cause; p.trips++; if (p.x && p.x.tb.latched && cause !== 'TT') turbTrip(p, 'reactor trip'); if (out) { p.dropping = true; p.dropped = true; p.dropT = 0; p.drop0 = {}; BANKS.forEach(function (b) { p.drop0[b] = p.rods[b]; }); }
  if (S && S.onTrip) S.onTrip(cause);
}
/* P-6 gone (power back below 1E-10 A): the source range blocks reset by themselves and the detectors come back on */
function permissives(p) { if (!p6(p) && (p.srBlk[0] || p.srBlk[1])) { p.srBlk = [false, false]; if (S && S.toast) S.toast('Below P-6: the source range detectors have switched back on by themselves.'); }
  if (!p10(p) && ((p.irBlk && (p.irBlk[0] || p.irBlk[1])) || (p.prBlk && (p.prBlk[0] || p.prBlk[1])))) { p.irBlk = [false, false]; p.prBlk = [false, false]; if (S && S.toast) S.toast('Below P-10: the intermediate range and power range low trips have reset by themselves.'); } }

/* ---------- 1/M: inverse count rate ratio, plotted against control bank withdrawal to predict where the reactor will go critical ---------- */
function oneMTick(p, dt) {
  var moving = p.t - (p.moveT || -99) < 0.5; if (moving) { p.stillT = 0; return; } p.stillT += dt;
  if (p.srBlk[0] || srTrue(p, 0) > 9e5) return;
  var sdOut = SDB.every(function (b) { return p.rods[b] >= TOP; });
  if (!sdOut || p.tripped) return;
  if (p.c0 == null) { if (p.pc === 0 && p.stillT > 20) { p.c0 = p.srAvg; p.oneM = [[0, 1]]; p.lastPc = 0; if (S && S.toast) S.toast('1/M reference count rate recorded: ' + Math.round(p.c0) + ' cps. 1/M starts at 1.0.'); } return; }
  if (p.stillT > 25 && p.lastPc != null && Math.abs(p.pc - p.lastPc) >= 20 && p.pc > p.lastPc) { var m = clamp(p.c0 / Math.max(1, p.srAvg), 0, 1.2); p.oneM.push([p.pc, m]); p.lastPc = p.pc; if (S && S.toast) S.toast('1/M point plotted: ' + m.toFixed(2) + ' at ' + pcName(p.pc) + '.'); }
}
function ecpFromOneM(p) { var o = p.oneM; if (!o || o.length < 2) return null; var a = o[o.length - 2], b = o[o.length - 1]; if (!(a[1] > b[1])) return null; return b[0] + b[1] * (b[0] - a[0]) / (a[1] - b[1]); }

/* ================================================================ the rest of the plant ================================================================
   Everything outside the core: pressuriser, reactor coolant pumps, chemical & volume control (boron), steam generators,
   feedwater, main steam, turbine, generator and grid, electrical buses and diesels, cooling water, instrument air,
   safety injection, containment, xenon. Simple physics, but every switch on the boards changes something real here. */
var GRIDF = 50, VRCS = 270, LPRG = function (T) { return clamp(25 + (T - T0) * 2.35, 25, 61); };
function bop0() {
  return {
    rcp: [1, 1, 1, 1], rcpOn: [true, true, true, true], brgT: [55, 55, 55, 55],
    pz: { P: 155, L: 25, prop: 0.45, backup: false, spray: 0, porv: [false, false], porvMode: ['AUTO', 'AUTO'], blk: [true, true], master: 'AUTO', manDem: 0.45, lvl: 'AUTO', heaters: true, bkup: 'AUTO', sprayMan: 'AUTO', sprayDem: 0, prt: 70, prtP: 0.3, safety: false, pI: 0 },
    cv: { ccp: [true, false], pd: false, orif: [false, true, false], ltdIso: false, chg: 17.8, ltd: 17.0, chgMode: 'AUTO', chgDem: 17.8, lI: 0, vct: 46, mode: 'AUTO', run: false, dilF: 10, baF: 2, batch: 1000, done: 0, bat: 82, baPump: [true, false], seal: 3.1, mkup: 0, divert: false },
    sg: [0, 1, 2, 3].map(function () { return { L: 50, Lm: 50, msiv: true, frv: 0, frvMode: 'AUTO', frvDem: 0, fI: 0, afwV: 0.3, afwMode: 'AUTO', afwDem: 0.3, porv: false, porvMode: 'AUTO', feed: 0, steam: 0, sf: 0, sfS: 0 }; }),
    mfp: [false, false], mdafw: [true, true], tdafw: false, cond: [true, true], cw: [true, true, false, false], vac: 0.062, hotwell: 61,
    dumpMode: 'PRESS', dumpCtl: 'AUTO', dumpDem: 0, sgPorvSet: 79,
    tb: { latched: false, rpm: 31, set: 0, rate: 150, tg: true, sv: 0, gv: 0, steam: 0, mw: 0, load: 0, lrate: 30, gen: false, field: false, exc: 0, kv: 0, phase: 0, mvar: 0, mvarSet: 0, trip: true, tripWhy: '', syncSel: 'OFF' },
    el: { stn: true, unitTx: false, busA: true, busB: true, esbA: true, esbB: true, tieA: true, tieB: true, edg: [{ run: false, rpm: 0, bkr: false, mode: 'AUTO', kw: 0 }, { run: false, rpm: 0, bkr: false, mode: 'AUTO', kw: 0 }], dc: [130, 130], chg: [true, true], grid: true },
    aux: { ccw: [true, true, false], sw: [true, true, false, false], air: [true, false], airP: 7.0, fan: [true, true, true, false], ccwT: 31, swT: 12.4, hvac: true },
    si: { on: false, at: -1, blkP: false, blkS: false, pumps: [false, false], rhr: [false, false], acc: [true, true, true, true], cs: [false, false], phaseA: false, rwst: 96, flow: 0 },
    ct: { P: 0.0, T: 32, hum: 40, sump: 2 },
    xe: { I: 0, X: 0 },
    ar: 'MAN', rodAuto: 0, firstHeat: false, log: []
  };
}
function bop(p) { if (!p.x) p.x = bop0(); return p.x; }
function xeRho(p) { return -(p.x ? p.x.xe.X : 0); }
/* which buses have power: everything on the unit boards needs the station transformer (grid) or the unit transformer (generator) */
function busOn(x, b) { var e = x.el; if (b === 'A') return e.busA && (e.stn && e.grid || e.unitTx && x.tb.gen); if (b === 'B') return e.busB && (e.stn && e.grid || e.unitTx && x.tb.gen);
  if (b === 'EA') return (e.tieA && busOn(x, 'A')) || (e.edg[0].bkr && e.edg[0].rpm > 2900) || !!e.altA; if (b === 'EB') return (e.tieB && busOn(x, 'B')) || (e.edg[1].bkr && e.edg[1].rpm > 2900) || !!e.altB; return true; }
var PUMPBUS = { rcp: ['A', 'B', 'A', 'B'], ccp: ['EA', 'EB'], pd: 'A', mfp: ['A', 'B'], mdafw: ['EA', 'EB'], cond: ['A', 'B'], cw: ['A', 'B', 'A', 'B'], ccw: ['EA', 'EB', 'EA'], sw: ['EA', 'EB', 'EA', 'EB'], air: ['A', 'B'], sip: ['EA', 'EB'], rhr: ['EA', 'EB'], cs: ['EA', 'EB'], fan: ['EA', 'EB', 'EA', 'EB'], bap: ['EA', 'EB'] };
function pwr(x, kind, i) { if (OPS.locked[kind + i]) return false; var b = PUMPBUS[kind]; return busOn(x, typeof b === 'string' ? b : b[i]); }
function bopLog(p, t) { if (p._q) return; if (typeof S !== 'undefined' && S && S.addLog) { DBF_AUTO = 1; S.addLog(t); DBF_AUTO = 0; } }
function trefC(x) { return T0 + 15.3 * clamp(x.tb.mw / MWE, 0, 1); }
/* thermal-hydraulics + everything else, called from plantStep */
function bopStep(p, dt, Q) {
  var x = bop(p), pz = x.pz, cv = x.cv, tb = x.tb, i, f = x.f || (x.f = {});
  /* instructor faults */
  if (f.grid) { x.el.grid = false; if (tb.gen) { tb.gen = false; x.el.unitTx = false; bopLog(p, 'Generator breaker opened: grid lost'); turbTrip(p, 'loss of grid (load rejection)'); } } if (f.ccw) x.aux.ccw = [false, false, false]; if (f.mfpA) x.mfp[0] = false; if (f.cw) x.cw = [false, false, false, false];
  /* ---- reactor coolant pumps: coast down over ~40 s when stopped ---- */
  var ccwOK = x.aux.ccw.some(function (c, k) { return c && pwr(x, 'ccw', k); }) && x.aux.sw.some(function (c, k) { return c && pwr(x, 'sw', k); });
  for (i = 0; i < 4; i++) { var on = x.rcpOn[i] && pwr(x, 'rcp', i); if (x.rcpOn[i] && !pwr(x, 'rcp', i)) { x.rcpOn[i] = false; bopLog(p, 'RCP ' + (i + 1) + ' tripped: no power on its board'); }
    x.rcp[i] += ((on ? 1 : 0) - x.rcp[i]) * (1 - Math.exp(-dt / (on ? 6 : 14)));
    x.brgT[i] += ((on ? (ccwOK ? 55 : 120) : 40) - x.brgT[i]) * (1 - Math.exp(-dt / 180)); if (x.rcpOn[i] && x.brgT[i] > 95) { x.rcpOn[i] = false; bopLog(p, 'RCP ' + (i + 1) + ' tripped on high bearing temperature (no cooling water)'); } }
  var W = Math.max(0.035, (x.rcp[0] + x.rcp[1] + x.rcp[2] + x.rcp[3]) / 4), rcpQ = 5 * KX * (x.rcp[0] + x.rcp[1] + x.rcp[2] + x.rcp[3]);
  /* ---- steam generators: heat goes into those with water, steam leaves through the MSIVs ---- */
  var ts = tsat(p.Ps), wet = x.sg.filter(function (s) { return s.Lm > 3; }).length / 4, ua = UA * (0.35 + 0.65 * Math.sqrt(W)) * wet, qsg = sgHeat(p, x, W, dt);
  p.Tf += ((p.Tavg + 460 * Math.min(p.n, 1.3) / Math.sqrt(Math.max(W, 0.2))) - p.Tf) * (1 - Math.exp(-dt / 5));
  var dT0 = p.Tavg; p.Tavg += (Q + rcpQ - qsg - 1.5 * KX - rhrQ(p) * KX + - (x.si.flow + (x.core && x.core.brk > 50 ? x.core.brk * 0.5 : 0)) * Math.max(0, p.Tavg - 25) * 0.00117 * KX) / CRCS * dt; var dTdt = (p.Tavg - dT0) / dt;
  /* ---- turbine and generator ---- */
  var anyMsiv = x.sg.some(function (s) { return s.msiv; }), vacOK = x.vac < 0.2;
  if (tb.latched) { tb.tg = false;
    if (!tb.gen) { var tgt = tb.set; tb.rpm += clamp(tgt - tb.rpm, -tb.rate / 60 * dt * 2, tb.rate / 60 * dt); tb.steam = (anyMsiv ? 1 : 0) * 0.02 * FULL * Math.pow(tb.rpm / 3000, 2); if (!anyMsiv || p.Ps < 20) { tb.rpm = Math.max(0, tb.rpm - 20 * dt); } }
    else { tb.rpm = GRIDF * 60; if (p.runback) { tb.load = Math.max(200, tb.load - 17 * dt); tb.mw = Math.max(tb.load, tb.mw - 17 * dt); } var lim = p.Ps > 55 && anyMsiv ? 1 : clamp((p.Ps - 35) / 20, 0, 1); var tl = Math.min(tb.load, TBMAX * lim); tb.mw += clamp(tl - tb.mw, -tb.lrate / 60 * dt * 3, tb.lrate / 60 * dt); tb.steam = tb.mw * ETA_I * heatRateK(x, tb.mw) + 0.02 * FULL; }
    if (tb.rpm > 3300) turbTrip(p, 'overspeed'); if (!vacOK) turbTrip(p, 'low condenser vacuum'); }
  else { tb.steam = 0; tb.mw += (0 - tb.mw) * (1 - Math.exp(-dt / 0.5)); if (!tb.gen) tb.rpm = Math.max(tb.tg ? 31 : 0, tb.rpm - (tb.rpm > 400 ? 6 : 2) * dt); if (tb.gen) tb.rpm = GRIDF * 60; }
  tb.gv = tb.latched ? clamp(tb.steam / (FULL * 0.34), 0, 1) : 0; tb.sv = tb.latched ? 1 : 0;
  if (tb.gen && !tb.latched) { tb.motT = (tb.motT || 0) + dt; if (tb.motT > 2) { tb.gen = false; x.el.unitTx = false; tb.motT = 0; bopLog(p, 'Generator breaker opened by reverse power protection (turbine tripped)'); } } else tb.motT = 0;
  tb.exc += ((tb.field ? (tb.excSet == null ? 1 : tb.excSet) : 0) - tb.exc) * (1 - Math.exp(-dt / 2.5)); tb.kv = 22 * tb.exc * Math.min(1, tb.rpm / 3000);
  if (!tb.gen) tb.phase = ((tb.phase + 360 * (tb.rpm / 60 - GRIDF) * dt) % 360 + 540) % 360 - 180; else tb.phase = 0;
  tb.mvar += ((tb.gen ? tb.mvarSet : 0) - tb.mvar) * (1 - Math.exp(-dt / 3));
  /* ---- steam dumps: STEAM PRESSURE mode holds 74.8 bar; TAVG mode opens on a hot-leg excess over Tref; blocked by P-12 (Tavg < 286 °C) and without condenser vacuum (C-9) ---- */
  var c9 = vacOK && x.cw.filter(function (c, k) { return c && pwr(x, 'cw', k); }).length >= 1, p12 = p.Tavg < 286 && !x.p12b, dem = 0, err = p.Ps - (x.dumpSet || PSP);
  if (x.dumpMode === 'PRESS') { p.dI = clamp(p.dI + err * dt * 0.015, 0, 1); dem = x.dumpCtl === 'AUTO' ? clamp(0.35 * err + p.dI, 0, 1) : x.dumpDem; }
  else if (x.dumpMode === 'TAVG') { p.dI = clamp(p.dI - dt * 0.02, 0, 1); dem = clamp((p.Tavg - trefC(x) - 1.7) / 8, 0, 1); }
  if (!c9 || p12 || !anyMsiv || x.aux.airP < 4) dem = 0;
  p.dump += (dem - p.dump) * (1 - Math.exp(-dt / 1.2));
  var porvQ = 0; x.sg.forEach(function (s) { s.porv = s.porvMode === 'OPEN' || (s.porvMode === 'AUTO' && p.Ps > x.sgPorvSet + (s.porv ? -1 : 0)); if (s.porv) porvQ += 0.025 * FULL * clamp((p.Ps - 10) / 70, 0, 1.2); });
  var relief = p.Ps > 84 ? (p.Ps - 84) * 600 * KX : 0, steamOut = p.dump * 0.4 * FULL + tb.steam + porvQ + relief + (x.tdafw ? 6 : 0) * KX + 4 * KX + x.sg.reduce(function (a, s) { return a + (s.msiv ? s.brk || 0 : 0); }, 0);
  /* loss of feedwater heating: feed arrives ~40 °C colder, so making the same steam takes about 7.5 % more heat out of the primary */
  p.Ps += (qsg - steamOut - (f.fwh ? tb.steam * 0.075 : 0)) / (400 * KX) * dt; if (p.Ps < 1) p.Ps = 1;
  /* ---- steam generator levels: feed in, steam out, with swell (level jumps up briefly when steam flow increases) ---- */
  var stmPct = steamOut / FULL * 100, msivN = x.sg.filter(function (s) { return s.msiv; }).length || 1, airOK = x.aux.airP > 4;
  var mfpN = x.mfp.filter(function (m, k) { return m && pwr(x, 'mfp', k) && x.cond.some(function (c, j) { return c && pwr(x, 'cond', j); }); }).length;
  if (mfpN === 0) x.mfp.forEach(function (m, k) { if (m && !x.cond.some(function (c, j) { return c && pwr(x, 'cond', j); })) { x.mfp[k] = false; bopLog(p, 'Main feed pump ' + 'AB'[k] + ' tripped: no condensate pumps'); } });
  x.sg.forEach(function (s, k) {
    s.steam = s.msiv ? (stmPct - (s.porv ? 0 : 0)) / msivN * (msivN / 4) * 4 / 4 : (s.porv ? 2.5 : 0); if (!s.msiv && s.porv) s.steam = porvQ / FULL * 100 / 4;
    if (s.msiv) s.steam = (p.dump * 0.4 * FULL + tb.steam + relief) / FULL * 100 / msivN + (s.porv ? 0.025 * 100 : 0) * clamp((p.Ps - 10) / 70, 0, 1.2) + 4 * KX / FULL * 100 / 4;
    s.steam += (s.brk || 0) / FULL * 100;
    s.sfS += (s.steam - s.sfS) * (1 - Math.exp(-dt / 25));
    /* main feed through the feed regulating valve (3-element control: feed matches steam, trimmed by level) */
    if (s.frvMode === 'AUTO') { var lc = s.L + (k === 2 && infOn(x, 'sgl') ? 25 : 0); s.fI = clamp(s.fI + (50 - lc) * 0.0015 * dt, -0.3, 0.3); s.frvDem = clamp(s.steam / 28 + 0.04 * (50 - lc) + s.fI, 0, 1); }
    s.frv += ((airOK && !x.fwIso ? s.frvDem : 0) - s.frv) * (1 - Math.exp(-dt / 3));
    var mf = mfpN ? s.frv * 14 * mfpN : 0;
    var afwSrc = (x.mdafw[k < 2 ? 0 : 1] && pwr(x, 'mdafw', k < 2 ? 0 : 1) ? 3 : 0) + (x.tdafw && p.Ps > 8 ? 2.5 : 0);
    if (s.afwMode === 'AUTO') s.afwDem = clamp(0.3 + (50 - s.L) * 0.05 + s.steam / 4, 0, 1);
    s.afwV += ((airOK ? s.afwDem : 1) - s.afwV) * (1 - Math.exp(-dt / 4)); var af = afwSrc * s.afwV;
    s.feed = mf + af; s.Lm = clamp(s.Lm + (s.feed - s.steam) * 0.02 * dt, 0, 100);
    s.L = clamp(s.Lm + 6 * (s.steam - s.sfS) / 25, 0, 100);
  });
  /* ---- condenser, circulating water ---- */
  var cwN = x.cw.filter(function (c, k) { return c && pwr(x, 'cw', k); }).length; x.vac += ((cwN >= 1 ? vac0(x) + (steamOut / FULL) * 0.03 * (cwN >= 2 ? 1 : 2) : 1.0) - x.vac) * (1 - Math.exp(-dt / (cwN ? 30 : 60)));
  /* ---- pressuriser: heaters raise pressure, spray (needs loops 1-2 pumps) lowers it, PORVs at 162 bar, safeties at 172 bar ---- */
  var e = pz.P + (infOn(x, 'pzp') ? 12 : 0) - (x.pzSet || 155);
  if (pz.master === 'AUTO') { pz.pI = clamp(pz.pI - e * dt * 0.004, -0.5, 0.5); pz.prop = clamp(0.45 - e / 1.5 + pz.pI, 0, 1); if (pz.bkup === 'AUTO') pz.backup = e < -1.7 ? true : e > -0.7 ? false : pz.backup; if (pz.sprayMan === 'AUTO') pz.spray = clamp((e - 1.7) / 4, 0, 1); }
  else { pz.prop = pz.manDem; if (pz.sprayMan === 'AUTO') pz.spray = clamp((e - 1.7) / 4, 0, 1); }
  if (pz.sprayMan === 'MAN') pz.spray = pz.sprayDem;
  if (pz.bkup === 'ON') pz.backup = true; if (pz.bkup === 'OFF') pz.backup = false;
  var htrOK = pz.L > 17 && busOn(x, 'EA'), heatMW = htrOK && pz.heaters ? 1.8 * pz.prop + (pz.backup ? 1.6 : 0) : 0, sprayEff = pz.spray * Math.max(x.rcp[0], x.rcp[1]) * (airOK ? 1 : 0);
  for (i = 0; i < 2; i++) { var o = pz.porvMode[i] === 'OPEN' || (pz.porvMode[i] === 'AUTO' && pz.P > (pz.porv[i] ? 160.5 : 162.3)); pz.porv[i] = o && airOK; } if (f.porv) pz.porv[0] = true;
  var porvN = (pz.porv[0] && pz.blk[0] ? 1 : 0) + (pz.porv[1] && pz.blk[1] ? 1 : 0); pz.safety = pz.P > 172;
  /* level: thermal expansion of the coolant plus charging minus letdown */
  var sealIn = cv.ccp.some(Boolean) || cv.pd ? 2.0 : -1.2, siIn = x.si.flow + accFlow(x, pz, dt);
  var cr = x.core || (x.core = core0());
  /* small-break LOCA: a 3 cm hole in a cold leg. Subcooled critical flow goes as the square root of pressure; once the coolant is two-phase much less mass gets out */
  var brk = f.loca ? 7.2 * (x.locaK || 1) * Math.sqrt(Math.max(0, pz.P - x.ct.P)) * (1 - 0.58 * clamp(cr.vv / 5, 0, 1)) : 0; if (f.lb) brk += lbBreak(x, cr, pz); cr.brk = brk;
  var sgtl = f.sgtl ? 6 * clamp((pz.P - p.Ps) / 80, 0, 1) : 0; if (sgtl) x.sg[0].Lm = Math.min(100, x.sg[0].Lm + sgtl * 0.0004 * dt);
  var dLdt = 2.35 * dTdt + (cv.chg + sealIn + siIn - cv.ltd - porvN * 4 - (pz.safety ? 40 : 0) - sgtl - brk) / 3600 / 0.51;
  /* RCS inventory: when the pressuriser is empty, any further loss leaves steam voids in the loops and the reactor vessel (0.51 m³ per % of pressuriser level) */
  var Ln = pz.L + dLdt * dt; if (Ln < 0) { cr.vv += -Ln * 0.51; Ln = 0; } else if (cr.vv > 0 && Ln > 0) { var tk = Math.min(cr.vv, Ln * 0.51); cr.vv -= tk; Ln -= tk / 0.51; } var drain = pz.L <= 0.01 && dLdt < 0; if (cr.vv > 0) dLdt = Math.min(dLdt, 0);
  pz.L = clamp(Ln, 0, 100);
  pz.P += (0.0062 * (heatMW - 0.6 - sprayEff * 15) + (dLdt < 0 ? 0.9 : 0.55) * dLdt - porvN * 0.45 * Math.sqrt(pz.P / 155) - (pz.safety ? 3 : 0)) * dt;
  /* below saturation the hottest coolant flashes to steam, which holds pressure up (and swells the pressuriser level, as at Three Mile Island) */
  var pf = psat(cr.Th + (cr.vv > 0 ? 1.5 : 0)); /* large break: below accumulator pressure the hole (about 0.4 m²) lets steam out as fast as it is made, so the loops settle about 1 bar above containment instead of holding saturation pressure */ if (f.lb && pz.P < 44) { pf = Math.min(pf, x.ct.P + 1); if (pz.P > pf) pz.P += (pf - pz.P) * (1 - Math.exp(-dt / 5)); } else if (drain && pz.P > pf) pz.P += (pf - pz.P) * (1 - Math.exp(-dt / 10)); /* pressuriser empty and water still leaving: pressure collapses to saturation */ if (pz.P < pf) { pz.P += (pf - pz.P) * (1 - Math.exp(-dt / 6)); pz.L = clamp(pz.L + (pf - pz.P) * 0.05 * dt, 0, 100); } pz.P = clamp(pz.P, 1, 185);
  if (porvN || pz.safety) { pz.prt = Math.min(100, pz.prt + (porvN * 0.05 + (pz.safety ? 0.4 : 0)) * dt); pz.prtP = Math.min(7, pz.prtP + (porvN * 0.004 + (pz.safety ? 0.05 : 0)) * dt); }
  p.rcs = pz.P; p.pzr = pz.L;
  /* ---- chemical & volume control: charging holds pressuriser level on programme, letdown through the orifices ---- */
  var chgPumps = cv.ccp.filter(function (c, k) { return c && pwr(x, 'ccp', k); }).length + (cv.pd && pwr(x, 'pd') ? 1 : 0);
  if (cv.chgMode === 'AUTO') { var le = LPRG(p.Tavg) - pz.L; cv.lI = clamp(cv.lI + le * dt * 0.02, -15, 15); cv.chgDem = clamp(cv.ltd - 2 + le * 2.5 + cv.lI, 0, 30); }
  cv.chg += ((chgPumps && airOK ? cv.chgDem : 0) - cv.chg) * (1 - Math.exp(-dt / 3));
  if (!cv.ltdIso && (pz.L < 17 || !chgPumps || !airOK || x.si.phaseA)) { cv.ltdIso = true; bopLog(p, 'Letdown isolated' + (pz.L < 17 ? ' (pressuriser level low)' : !chgPumps ? ' (no charging flow)' : x.si.phaseA ? ' (containment isolation)' : ' (no instrument air)')); }
  var orifQ = (cv.orif[0] ? 10.2 : 0) + (cv.orif[1] ? 17.0 : 0) + (cv.orif[2] ? 17.0 : 0); cv.ltd += ((cv.ltdIso ? 0 : orifQ * Math.sqrt(pz.P / 155)) - cv.ltd) * (1 - Math.exp(-dt / 2));
  /* makeup: boration and dilution change the RCS boron concentration (mixing through 270 m³ of coolant) */
  cv.mkup = 0; var cin = p.boron, rate = 0;
  if (cv.run) { if (cv.mode === 'DIL' || cv.mode === 'ALTDIL') { rate = cv.dilF; cin = 0; } else if (cv.mode === 'BOR') { rate = cv.baF; cin = 7000; } else if (cv.mode === 'MAN') { rate = cv.dilF + cv.baF; cin = (cv.baF * 7000) / Math.max(0.1, rate); }
    var bapOK = cv.baPump.some(function (b, k) { return b && pwr(x, 'bap', k); }); if (cin > 0 && !bapOK) { rate = cv.mode === 'MAN' ? cv.dilF : 0; cin = 0; }
    cv.done += rate / 3.6 * dt; if (cv.mode === 'DIL' || cv.mode === 'ALTDIL') cv.dilTot = (cv.dilTot || 0) + rate / 3.6 * dt; if (cv.mode === 'BOR') cv.borTot = (cv.borTot || 0) + rate / 3.6 * dt; cv.mkup = rate; if (cin > 0) cv.bat = Math.max(0, cv.bat - (cv.mode === 'BOR' ? rate : cv.baF) * dt / 3600 * 2);
    if (cv.done >= cv.batch) { cv.run = false; bopLog(p, 'Make-up batch complete: ' + Math.round(cv.done) + ' litres'); } }
  if (cv.mode === 'AUTO' && cv.vct < 20) cv.autoMk = true; if (cv.vct > 40) cv.autoMk = false; if (cv.autoMk) { cv.mkup = 18; }
  var chgEff = rate * (cv.mode === 'ALTDIL' ? 1.4 : 1); if (chgEff > 0 && chgPumps) p.boron += (cin - p.boron) * chgEff / VRCS / 3600 * dt; /* make-up blends in the VCT and reaches the core through the charging pumps */
  if (siIn > 0) p.boron += (2400 - p.boron) * siIn / VRCS / 3600 * dt;
  p.boron = clamp(p.boron, 0, 4000); if (cv.pb == null) cv.pb = p.boron; cv.bTr = (cv.bTr || 0) + ((p.boron - cv.pb) / dt * 60 - (cv.bTr || 0)) * (1 - Math.exp(-dt / 8)); cv.pb = p.boron;
  cv.divert = cv.vct > 87; cv.vct = clamp(cv.vct + (cv.ltd + (sealIn < 0 ? 0 : 1.2) - cv.chg - (sealIn > 0 ? 3.1 : 0) + cv.mkup - (cv.divert ? 15 : 0)) / 0.1 / 3600 * 0.1 * dt * 10, 0, 100);
  /* ---- safety injection: pressuriser pressure < 127 bar or steam pressure < 41 bar (unless blocked below P-11), or containment pressure high ---- */
  var p11 = pz.P < 136; if (!p11) { x.si.blkP = false; x.si.blkS = false; }
  if (!x.si.on && ((pz.P < 127 && !x.si.blkP) || (minPs(x, p) < 41 && !x.si.blkS) || x.ct.P > 0.3)) siActuate(p, pz.P < 127 ? 'pressuriser pressure low' : minPs(x, p) < 41 ? 'steam line pressure low' : 'containment pressure high');
  /* main steam line isolation: low steam line pressure shuts every MSIV (unless blocked below P-11) */
  if (minPs(x, p) < 41 && !x.si.blkS && x.sg.some(function (s) { return s.msiv; })) { x.sg.forEach(function (s) { s.msiv = false; }); bopLog(p, 'Main steam line isolation: all MSIVs shut (steam line pressure low)'); }
  var siHead = 0; if (x.si.on || x.si.pumps.some(Boolean)) { x.si.pumps.forEach(function (on2, k) { if (on2 && pwr(x, 'sip', k)) siHead += clamp((115 - pz.P) / 30, 0, 1) * 60; }); }
  cv.ccp.forEach(function (on2, k) { if (on2 && pwr(x, 'ccp', k) && x.si.on) siHead += clamp((175 - pz.P) / 60, 0, 1) * 25; });
  x.si.rhr.forEach(function (on2, k) { if (on2 && pwr(x, 'rhr', k)) siHead += clamp((14 - pz.P) / 10, 0, 1) * 300; });
  x.si.flow = (x.si.on || siHead > 0) && x.si.rwst > 0 ? siHead : 0; if (!isEPR()) x.si.rwst = Math.max(0, x.si.rwst - x.si.flow / 3600 / 18 * dt);
  /* ---- containment ---- */
  var leakT = (pz.safety || porvN) && pz.prtP > 6 ? 1 : 0, leak = Math.max(leakT, clamp(brk / 50, 0, 1.6)), fans = x.aux.fan.filter(function (f, k) { return f && pwr(x, 'fan', k); }).length, sprays = x.si.cs.filter(function (c, k) { return c && pwr(x, 'cs', k); }).length;
  x.ct.T += ((32 + leakT * 60 + brk / 90 * 13) - x.ct.T - fans * 0.5 * (x.ct.T > 33 ? 1 : 0)) * (1 - Math.exp(-dt / 600)) - sprays * 0.01 * dt; x.ct.P = clamp(x.ct.P + ((leak * 0.01) * (brk > 0 ? 0.025 : 1) - sprays * 0.003 - fans * 0.0003 * (brk > 0 ? 0.3 : 1)) * dt, -0.02, 4); x.ct.P = clamp(x.ct.P + (brk * 2e-6 + x.sg.reduce(function (a, s) { return a + (s.brk || 0); }, 0) * 1.5e-5) * dt * (x.ct.P > 3 ? 0.1 : 1), -0.02, 4.5); x.ct.sump = clamp(x.ct.sump + brk / 3600 * dt * 0.05 + (x.si.cs.some(Boolean) ? 0.002 * dt : 0), 0, 100); x.ct.hum = clamp(x.ct.hum + (brk > 0 ? 0.02 : (40 - x.ct.hum) * 0.001) * dt, 0, 100); if (x.ct.P < 0) x.ct.P += 0.0005 * dt;
  if (x.ct.P > 1.0 && !x.si.cs.every(Boolean)) { x.si.cs = [true, true]; bopLog(p, 'Containment spray actuated (containment pressure high-3)'); }
  /* ---- electrical: diesels start on bus undervoltage or SI, come up to 3000 rpm (50 Hz) in about 10 s ---- */
  x.el.edg.forEach(function (g, k) { var bus = k ? 'EB' : 'EA', dead = !((k ? x.el.tieB : x.el.tieA) && busOn(x, k ? 'B' : 'A'));
    if (f['flood' + k]) { if (g.run) bopLog(p, 'Diesel generator ' + 'AB'[k] + ' tripped: diesel building flooded'); g.run = false; g.bkr = false; }
    if (g.mode === 'AUTO' && !g.run && !f['flood' + k] && (dead || x.si.on)) { g.run = true; bopLog(p, 'Diesel generator ' + 'AB'[k] + ' auto-started (' + (dead ? 'bus undervoltage' : 'safety injection') + ')'); }
    g.rpm += ((g.run ? 3000 : 0) - g.rpm) * (1 - Math.exp(-dt / (g.run ? 3 : 8))); if (g.mode === 'AUTO' && g.run && g.rpm > 2900 && dead && !g.bkr) { g.bkr = true; if (k) x.el.tieB = false; else x.el.tieA = false; bopLog(p, 'Diesel generator ' + 'AB'[k] + ' breaker closed onto the dead safety bus'); }
    if (!g.run) g.bkr = false; g.kw = g.bkr ? 2100 + 300 * Math.sin(p.t / 7 + k) : g.run ? 80 : 0; });
  x.el.dc.forEach(function (v, k) { x.el.dc[k] += (((x.el.chg[k] && busOn(x, k ? 'EB' : 'EA')) ? 131 : (x.haz && x.haz.drain ? 96 : 118)) - v) * (1 - Math.exp(-dt / (x.haz && x.haz.drain && x.haz.shed ? 1500 : 600))); });
  /* ---- instrument air: compressors hold 7 bar; without them pressure bleeds away and air-operated valves fail safe ---- */
  var airN = f.air ? 0 : x.aux.air.filter(function (a, k) { return a && pwr(x, 'air', k); }).length; x.aux.airP = clamp(x.aux.airP + (airN ? (7.2 - x.aux.airP) * 0.05 : -0.004) * dt, 0, 7.5);
  x.aux.ccwT += ((ccwOK ? 31 + p.n * 8 : 50) - x.aux.ccwT) * (1 - Math.exp(-dt / 300));
  /* xenon-135 is tracked node by node in the axial core model (coreStep) */
  /* ---- automatic rod control: rods follow Tavg to Tref once the turbine is above 15% load (C-5) ---- */
  if (p.sel === 'AUTO' && p.rtb[0] && p.rtb[1] && tb.mw > 170) { var te = p.Tavg + (infOn(x, 'tav') ? 6 : 0) - trefC(x), spm = Math.abs(te) < 0.8 ? 0 : clamp(8 + (Math.abs(te) - 0.8) * 24, 8, 72); x.rodAuto += spm / 60 * dt;
    while (x.rodAuto >= 1) { x.rodAuto -= 1; stepOnce(p, 'MAN', te > 0 ? -1 : 1); } } else x.rodAuto = 0;
}
function turbTrip(p, why) { var x = bop(p), tb = x.tb; if (!tb.latched) return; tb.latched = false; tb.trip = true; tb.tripWhy = why; tb.set = 0; bopLog(p, 'TURBINE TRIP: ' + why);
  if (typeof S !== 'undefined' && S && S.toast) S.toast('⚠ Turbine trip: ' + why, 'bad'); if (p.n > 0.5 && !p.tripped) doTrip(p, 'TT'); if (x.dumpMode === 'PRESS' && p.n > 0.1) { /* the dumps take the steam */ } }
function siActuate(p, why) { var x = bop(p), si = x.si; if (si.on) return; si.on = true; si.at = p.t; si.pumps = [true, true]; si.rhr = [true, true]; x.cv.ccp = [true, true]; si.phaseA = true; x.mfp = [false, false]; x.fwIso = true; x.mdafw = [true, true]; x.tdafw = true;
  bopLog(p, 'SAFETY INJECTION: ' + why); if (typeof S !== 'undefined' && S && S.toast) S.toast('⚠ Safety injection: ' + why, 'bad'); if (!p.tripped) doTrip(p, 'SI'); turbTrip(p, 'safety injection'); }
/* extra reactor protection trips that need the rest of the plant */
function rpsBop(p) {
  if (p.tripped || !p.x) return null; var x = p.x, pr = p.n * 100, p7 = pr > 10 || x.tb.mw > 0.1 * MWE, c = null, low = x.rcp.filter(function (r) { return r < 0.9; }).length;
  if (p7 && x.pz.P < 134) c = 'PZRPL'; else if (x.pz.P > 166) c = 'PZRPH'; else if (p7 && x.pz.L > 92) c = 'PZRL';
  else if ((pr > 30 && low >= 1) || (p7 && low >= 2)) c = 'LOFLOW'; else if (x.sg.some(function (s) { return s.L < 17; })) c = 'SGLL';
  else c = rpsCore(p); /* overtemperature and overpower ΔT, from the realism layer */
  if (c) doTrip(p, c); if (x.sg.some(function (s) { return s.L > 85; }) && !x.p14) { x.p14 = true; x.mfp = [false, false]; x.fwIso = true; turbTrip(p, 'steam generator level high-high (P-14)'); } if (x.sg.every(function (s) { return s.L < 75; })) x.p14 = false;
  return c;
}
Object.assign(TRIPS, { PZRPL: 'Pressuriser pressure low (134 bar)', PZRPH: 'Pressuriser pressure high (166 bar)', PZRL: 'Pressuriser level high (92%)', LOFLOW: 'Reactor coolant flow low', SGLL: 'Steam generator level low-low (17%)', OTDT: 'Overtemperature ΔT', OPDT: 'Overpower ΔT', TT: 'Turbine trip above P-9 (50% power)', SI: 'Safety injection' });

/* ================================================================ realism layer ================================================================
   A 12-node axial core: one-group diffusion solved quasi-statically every step (shifted inverse iteration), with local moderator
   temperature, Doppler, control rod tips and xenon/iodine in every node. That gives the axial power shape, axial flux difference
   and real xenon oscillations. On top: loop hot/cold leg temperatures from the core energy balance, hot-channel DNBR from the
   W-3 correlation, peak linear heat rate and fuel centreline temperature, overtemperature and overpower ΔT with their f(ΔI)
   penalties and C-3/C-4 rod stops and runbacks, RCS voiding and core uncovery for small-break LOCAs, core exit thermocouples,
   subcooling margin, RVLIS, and the secondary calorimetric heat balance that the power range detectors are calibrated against. */
var AXB = 700, NZ = 12, M2Z = 0.062 /* migration area / node height², sets how loosely coupled top and bottom are */, WCORE = 18600 /* kg/s with 4 pumps */, CPW = 5.6;
var QAVG = 0.596 /* average heat flux at 100%, MW/m² */, LHGR0 = 17.9 /* average linear heat rate at 100%, kW/m */, DTN = 3411e3 / (18600 * 5.6) /* loop ΔT at 100% (ΔT0) */, TAVF = T0 + 15.3;
var SATP = [[1, 417.4, 2675.0], [5, 640.1, 2748.1], [10, 762.7, 2777.1], [20, 908.5, 2798.4], [30, 1008.3, 2803.2], [40, 1087.4, 2800.8], [50, 1154.5, 2794.2], [60, 1213.7, 2784.6], [70, 1267.4, 2772.6], [80, 1317.1, 2758.7], [90, 1363.7, 2742.9], [100, 1408.1, 2725.5], [120, 1491.5, 2685.4], [140, 1571.0, 2637.9], [160, 1650.5, 2580.8], [180, 1734.0, 2509.5], [200, 1826.6, 2411.4], [220.6, 2087.5, 2087.5]];
/* saturated liquid and steam enthalpy (kJ/kg) at a gauge pressure in bar */
function satH(Pg) { var P = Pg + 1.013, T = SATP; if (P <= T[0][0]) return [T[0][1], T[0][2]]; for (var i = 1; i < T.length; i++) if (P <= T[i][0]) { var a = T[i - 1], b = T[i], f = (P - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; } return [T[T.length - 1][1], T[T.length - 1][2]]; }
var HLT = [[0, 0], [20, 83.9], [40, 167.5], [60, 251.1], [100, 419.1], [150, 632.2], [180, 763.1], [200, 852.3], [220, 943.6], [240, 1037.6], [260, 1134.8], [280, 1236.8], [290, 1290.0], [300, 1338.0], [310, 1393.0], [320, 1451.0], [330, 1513.0], [340, 1581.0], [350, 1656.0]];
/* enthalpy of compressed water at temperature T (°C), at RCS-like pressure */
function hLiq(T) { var t = HLT; if (T <= 0) return 0; for (var i = 1; i < t.length; i++) if (T <= t[i][0]) { var a = t[i - 1], b = t[i]; return a[1] + (b[1] - a[1]) * (T - a[0]) / (b[0] - a[0]); } return t[t.length - 1][1] + (T - t[t.length - 1][0]) * 8; }
/* the W-3 critical heat flux correlation (Tong), in its original British units; returns MW/m² */
function w3(psia, xq, Gl, hfB, hinB) { var xx = clamp(xq, -0.3, 0.3), a = (2.022 - 0.0004302 * psia) + (0.1722 - 0.0000984 * psia) * Math.exp((18.177 - 0.004129 * psia) * xx), b = (0.1484 - 1.596 * xx + 0.1729 * xx * Math.abs(xx)) * Gl / 1e6 + 1.037, c = 1.157 - 0.869 * xx, d = 0.2664 + 0.8357 * Math.exp(-3.151 * 0.465), e = 0.8258 + 0.000794 * Math.max(0, hfB - hinB);
  var q = a * Math.max(0.1, b) * c * d * e * 1e6; if (xq > 0.3) q *= Math.max(0.03, 1 - (xq - 0.3) * 2.5); return q * 3.1546e-6; }
/* UO2 thermal conductivity (W/m·K, T in K), the usual lattice + electronic form */
function kUO2(TK) { return 1 / (0.0375 + 2.165e-4 * TK) + 4.715e9 / (TK * TK) * Math.exp(-16361 / TK); }
function fuelCL(tps, qkw) { var need = qkw * 1000 / (4 * Math.PI), T = tps + 273.15, acc = 0, st = 8; while (acc < need && T < 3500) { var kk = kUO2(T + st / 2); if (acc + kk * st > need) { T += (need - acc) / kk; break; } acc += kk * st; T += st; } return T - 273.15; }
function core0() { var s = [], z = []; for (var i = 0; i < NZ; i++) { s.push(Math.sin(Math.PI * (i + 0.5) / NZ) * Math.PI / 2); z.push(0); }
  return { s: s, I: z.slice(), X: z.slice(), dr: z.slice(), tm: z.slice(), k: 1, dT: 0, Th: T0, Tc: T0, afd: 0, ao: 0, afdI: 0, fz: 1.5, fxy: 1.35, fdh: 1.45, fq: 2.0, dnbr: 9, dnbZ: 6, lhgr: 0, tcl: T0, tclad: T0, cet: T0, sub: 50, vv: 0, rvl: 100, unc: 0, dmg: false, dnbT: 0,
    otsp: 1.17, opsp: 1.09, ratio: 0, c3: false, c4: false, brk: 0, Tfw: 40, mfw: [0, 0, 0, 0], qcal: 0, best: 0, avg8: [], a8T: 0, mT: 0, lastP: 0 }; }
function cal0() { return { fv: 1.0, d: [0, 0, 0, 0], g: PRG.slice(), eT: gauss() * 0.25, eP: gauss() * 0.08, dao: [0.01, -0.015, 0.02, -0.01], last: null, lastT: -1e12, log: [] }; }
/* what each power range channel reads per unit of true power: its gain pot, slow detector drift, downcomer water temperature and the axial shape it sees */
function prResp(p, i) { var x = p.x; if (!x) return PRG[i]; var c = x.cal || (x.cal = cal0()), cr = x.core; var tc = cr ? cr.Tc : T0, ao = cr ? cr.ao : 0;
  return c.g[i] * (1 + c.d[i]) * (1 + 0.004 * (tc - (TAVF - DTN / 2))) * (1 + 0.1 * ao) * (cr && cr.qt ? cr.qt[i] : 1); }
/* rod insertion limit: the control banks must stay above this line (Tech Spec 3.1.6), in overlap steps, against power */
function rilPc(pw) { return 300 + 1.7 * clamp(pw, 0, 100); }
function coreShape(p) {
  var x = p.x, cr = x.core, s = cr.s, i, mt = mtc(p), dTf = p.Tf - p.Tavg, cum = 0, mean = 0, wsum = 0;
  for (i = 0; i < NZ; i++) { var zt = (i + 1) / NZ, zb = i / NZ, rod = 0;
    for (var bi = 0; bi < BANKS.length; bi++) { var b = BANKS[bi], hb = p.rods[b] / TOP; if (hb < zt) rod += WORTH[b] * clamp((zt - Math.max(zb, hb)) * NZ, 0, 1); }
    var tm = cr.Tc + cr.dT * (cum + s[i] / 2) / NZ; cum += s[i]; cr.tm[i] = tm;
    cr.dr[i] = -rod + mt * (tm - p.Tavg) + AD * dTf * (s[i] - 1) - cr.X[i] + (i === 0 || i === NZ - 1 ? -250 : 0) /* low-enrichment end blankets */ + AXB * ((i + 0.5) / NZ - 0.5) * 2 /* last cycle burnt the bottom harder */;
    mean += cr.dr[i] * s[i] * s[i]; wsum += s[i] * s[i]; }
  mean /= wsum;
  var kf = cr.kf || (cr.kf = []), c = M2Z, y = [], cp = [], dp = [];
  for (i = 0; i < NZ; i++) kf[i] = 1 + (cr.dr[i] - mean) * 1e-5;
  for (var it = 0; it < 2; it++) {
    var sig = 1 / (cr.k + 0.012);
    for (i = 0; i < NZ; i++) { var bb = 1 + 2 * c - sig * kf[i], rhs = kf[i] * s[i]; if (i === 0) { cp[i] = -c / bb; dp[i] = rhs / bb; } else { var m = bb + c * cp[i - 1]; cp[i] = -c / m; dp[i] = (rhs + c * dp[i - 1]) / m; } }
    y[NZ - 1] = dp[NZ - 1]; for (i = NZ - 2; i >= 0; i--) y[i] = dp[i] - cp[i] * y[i + 1];
    var ok = true, sm = 0; for (i = 0; i < NZ; i++) { if (!(y[i] > 0)) ok = false; sm += y[i]; }
    if (!ok) { cr.k = 0.97; continue; }
    for (i = 0; i < NZ; i++) s[i] = y[i] * NZ / sm;
    var num = 0, den = 0; for (i = 0; i < NZ; i++) { var As = (1 + 2 * c) * s[i] - c * ((i ? s[i - 1] : 0) + (i < NZ - 1 ? s[i + 1] : 0)); num += s[i] * kf[i] * s[i]; den += s[i] * As; } cr.k = num / den;
  }
}
/* set xenon and iodine to equilibrium for the present power and shape (for a plant that has been at power for days) */
function coreEq(p) { var x = p.x, cr = x.core || (x.core = core0()), i; cr.dT = DTN * p.n; cr.Th = p.Tavg + cr.dT / 2; cr.Tc = p.Tavg - cr.dT / 2;
  for (var r = 0; r < 14; r++) { for (i = 0; i < NZ; i++) { var ph = p.n * cr.s[i]; cr.I[i] = 0.2418 * ph / 2.87e-5; cr.X[i] = (0.0127 * ph + 2.87e-5 * cr.I[i]) / (2.09e-5 + 7e-5 * ph); } for (var k = 0; k < 25; k++) coreShape(p); }
  xeSum(p); }
function xeSum(p) { var cr = p.x.core, xw = 0, sw = 0, is = 0; for (var i = 0; i < NZ; i++) { var w = cr.s[i] * cr.s[i]; xw += w * cr.X[i]; sw += w; is += cr.I[i]; } p.x.xe.X = xw / sw; p.x.xe.I = is / NZ; }
function coreStep(p, dt, Q) {
  var x = p.x, cr = x.core || (x.core = core0()), c = x.cal || (x.cal = cal0()), s = cr.s, i, n = Math.max(p.n, 0);
  /* ---- loop temperatures: the core heats the coolant by Q / (flow × cp) ---- */
  var W = Math.max(0.035, (x.rcp[0] + x.rcp[1] + x.rcp[2] + x.rcp[3]) / 4); if (cr.vv > 30 && W < 0.1) W *= clamp(1 - (cr.vv - 30) / 60, 0.25, 1); /* steam in the SG tubes blocks natural circulation */
  var Qc = Q == null ? FULL * n : Q, dTt = Math.min(80, Qc * 1000 / (WCORE * W * CPW)); cr.dT += (dTt - cr.dT) * (1 - Math.exp(-dt / 4)); cr.W = W;
  cr.Th = p.Tavg + cr.dT / 2; cr.Tc = p.Tavg - cr.dT / 2; var Ts = tsat(x.pz.P); if (cr.Th > Ts + 0.5) cr.Th = Ts + 0.5;
  /* ---- axial power shape, loops and quadrants ---- */
  coreShape(p); loopStep(p, dt); chemStep(p, dt);
  /* ---- xenon and iodine, node by node ---- */
  for (i = 0; i < NZ; i++) { var ph = n * s[i]; cr.I[i] += (0.2418 * ph - 2.87e-5 * cr.I[i]) * dt; cr.X[i] += (0.0127 * ph + 2.87e-5 * cr.I[i] - 2.09e-5 * cr.X[i] - 7e-5 * ph * cr.X[i]) * dt; if (cr.X[i] < 0) cr.X[i] = 0; }
  xeSum(p);
  /* ---- axial flux difference: ΔI = (top half − bottom half) power, in % of rated ---- */
  var top = 0, bot = 0; for (i = 0; i < NZ; i++) { if (i >= NZ / 2) top += s[i]; else bot += s[i]; } cr.ao = (top - bot) / (top + bot); cr.afd = cr.ao * n * 100;
  var ai = 0; for (i = 0; i < 4; i++) ai += cr.ao * (1 + c.dao[i]) * prPct(p, i); cr.afdI = ai / 4;
  /* ---- feedwater temperature (extraction steam heats it as the turbine loads up) ---- */
  var mfp = x.mfp.some(Boolean), tfw = mfp ? (x.tb.gen ? 40 + 187 * Math.pow(clamp(x.tb.mw / MWE, 0, 1), 0.55) : 105) : 25; cr.Tfw += (tfw - cr.Tfw) * (1 - Math.exp(-dt / 240));
  /* ---- secondary calorimetric, run continuously by the plant computer: core power = Σ feed flow × (steam enthalpy − feed enthalpy) − pump heat + losses ---- */
  var sh = satH(p.Ps), hs = sh[0] + 0.9975 * (sh[1] - sh[0]), hfw = hLiq(cr.Tfw), dh = Math.max(200, hs - hfw), qs = 0;
  for (i = 0; i < 4; i++) { cr.mfw[i] = x.sg[i].feed / 100 * FULL * 1000 / dh; }
  var shm = satH(p.Ps + c.eP), hsm = shm[0] + 0.9975 * (shm[1] - shm[0]), hfm = hLiq(cr.Tfw + c.eT), rcpN = x.rcpOn.filter(Boolean).length;
  for (i = 0; i < 4; i++) qs += cr.mfw[i] * c.fv * (c.corr || 1) * (hsm - hfm) / 1000; cr.qcal = qs - 5 * rcpN + 1.5; cr.hs = hsm; cr.hfw = hfm;
  cr.best += (cr.qcal - cr.best) * (1 - Math.exp(-dt / 20)); cr.a8T += dt; if (cr.a8T >= 60) { cr.a8T = 0; cr.avg8.push(Math.round(cr.best)); if (cr.avg8.length > 480) cr.avg8.shift(); }
  /* slow instrument drift: feedwater venturi fouling, ion chamber sensitivity */
  c.fv += dt * 1.2e-8; for (i = 0; i < 4; i++) c.d[i] = clamp(c.d[i] + gauss() * Math.sqrt(dt) * 1.1e-5, -0.04, 0.04);
  /* ---- overtemperature and overpower ΔT (protect against DNB and fuel melting); C-3 / C-4 stop rod withdrawal and run the turbine back 3% before the trip ---- */
  var dI = cr.afdI, f1 = dI < -24 ? 0.024 * (-24 - dI) : dI > 10 ? 0.024 * (dI - 10) : 0, f2 = dI < -30 ? 0.02 * (-30 - dI) : dI > 20 ? 0.02 * (dI - 20) : 0;
  cr.otsp = 1.17 - 0.0245 * (p.Tavg - TAVF) + 0.00973 * (x.pz.P - 155) - f1; cr.opsp = 1.09 - 0.0023 * Math.max(0, p.Tavg - TAVF) - f2; cr.ratio = W > 0.5 ? cr.dT / DTN : 0;
  cr.c3 = cr.ratio > cr.otsp - 0.03; cr.c4 = cr.ratio > cr.opsp - 0.03; p.rodStop = !p.tripped && (cr.c3 || cr.c4); p.runback = p.rodStop && x.tb.gen && !p._q;
  /* ---- thermal margins (every quarter of a second is plenty) ---- */
  cr.mT += dt; if (cr.mT >= 0.25 || Q == null) { cr.mT = 0; margins(p, Qc, W); }
  /* ---- RCS inventory: RVLIS, core uncovery, clad heat-up ---- */
  cr.rvl = clamp(100 - Math.max(0, cr.vv - 4) * 0.8, 0, 100); var rcpOn = x.rcp.some(function (r) { return r > 0.5; });
  cr.unc = rcpOn && cr.vv < 70 ? 0 : clamp((62 - cr.rvl) / 38, 0, 1);
  var qf = Qc / FULL, tsurf = cr.tm[cr.dnbZ] + 15 * qf;
  if (x.f && x.f.lb) lbCore(p, cr, Ts, qf, tsurf, dt); else if (cr.unc > 0) cr.tclad += (140 * qf * cr.unc - 0.004 * (cr.tclad - Ts) * (1 - cr.unc)) * dt; else cr.tclad += (tsurf + 12 * qf - cr.tclad) * (1 - Math.exp(-dt / 8));
  cr.tclad = Math.min(cr.tclad, 2800); /* the fuel itself melts at about 2,800 °C: the model goes no further than core damage */
  if (cr.tclad > 1204 && !cr.dmg) { cr.dmg = true; cr.dmgWhy = 'clad temperature passed 1204 °C with the core uncovered'; bopLog(p, 'CORE DAMAGE: ' + cr.dmgWhy); if (typeof S !== 'undefined' && S && S.toast) S.toast('☢ Core damage: the fuel cladding passed 1204 °C', 'bad'); }
  /* ---- core exit thermocouples and subcooling margin ---- */
  var cet = Math.min(cr.Tc + 1.12 * cr.dT, Ts + 0.3); if (cr.unc > 0.05) cet = Math.max(cet, Ts + (cr.tclad - Ts) * 0.55); cr.cet += (cet - cr.cet) * (1 - Math.exp(-dt / 3)); cr.sub = Ts - cr.cet;
  if (!rcpOn && cr.vv > 60) { /* pumps would cavitate */ }
  if (rcpOn && cr.vv > 45) { x.rcp.forEach(function (r, k) { if (x.rcpOn[k] && Math.random() < dt / 90) { x.rcpOn[k] = false; bopLog(p, 'RCP ' + (k + 1) + ' tripped on high vibration (pumping a steam-water mixture)'); } }); }
}
function margins(p, Qc, W) {
  var x = p.x, cr = x.core, s = cr.s, i, qf = Qc / FULL;
  var dIn = 1 - p.rods.CD / TOP, cIn = 1 - p.rods.CC / TOP, j = 0; for (i = 1; i < NZ; i++) if (s[i] > s[j]) j = i;
  cr.fz = s[j] * 1.04; cr.fdh = 1.43 + 0.09 * dIn + 0.04 * cIn; var rodHere = (j + 1) / NZ > p.rods.CD / TOP ? 0.1 : 0; cr.fxy = 1.34 + 0.08 * dIn + rodHere;
  cr.fq = cr.fz * cr.fxy * 1.03 * 1.05 * (cr.qptr || 1); cr.fdh *= (cr.qptr || 1); cr.lhgr = LHGR0 * qf * 0.974 * cr.fq;
  /* hottest fuel pellet: coolant + film + clad + gap, then integrate the pellet's conductivity to the centre */
  var q1 = cr.lhgr, tps = cr.tm[j] + q1 * (0.9 + 1.4 + 6.5); cr.tcl = q1 > 0.2 ? fuelCL(tps, q1) : cr.tm[j]; cr.tclZ = j;
  /* hot channel DNBR, node by node */
  var Pa = Math.max(5, x.pz.P + 1.013), psia = Pa * 14.5038, sh = satH(x.pz.P), hf = sh[0], hfg = Math.max(50, sh[1] - sh[0]), hin = hLiq(cr.Tc), G = 3700 * W, Gl = G * 737.34;
  var dhc = Qc * 0.974 * 1.08 * 1000 / (WCORE * 0.955 * W) /* × engineering enthalpy-rise factor */, qav = QAVG * qf, cum = 0, md = 99, mz = cr.dnbZ;
  for (i = 0; i < NZ; i++) { var cm = (cum + s[i] / 2) / NZ; cum += s[i]; var h = hin + cr.fdh * dhc * cm, xq = (h - hf) / hfg, q = qav * cr.fdh * s[i] * 1.03 * 1.18 /* × W-3 non-uniform flux factor */; if (q < 0.01) continue;
    var r = w3(psia, xq, Gl, hf * 0.429923, hin * 0.429923) / q; if (r < md) { md = r; mz = i; } }
  cr.dnbr = md; cr.dnbZ = mz;
  if (md < 1.0 && qf > 0.05) { cr.dnbT += 0.25; if (cr.dnbT > 2 && !cr.dmg) { cr.dmg = true; cr.dmgWhy = 'departure from nucleate boiling (DNBR below 1.0)'; bopLog(p, 'FUEL DAMAGE: ' + cr.dmgWhy); if (typeof S !== 'undefined' && S && S.toast) S.toast('☢ Fuel damage: the hottest rods went into film boiling (DNBR < 1)', 'bad'); } } else cr.dnbT = 0;
  if (cr.tcl > 2800 && !cr.dmg) { cr.dmg = true; cr.dmgWhy = 'fuel centreline melting'; bopLog(p, 'FUEL DAMAGE: ' + cr.dmgWhy); }
}
/* overtemperature / overpower ΔT trips (2 of 4 loops; the loops read alike here) */
function rpsCore(p) { var cr = p.x && p.x.core; if (!cr || cr.ratio <= 0) return null; if (cr.ratio > cr.otsp) return 'OTDT'; if (cr.ratio > cr.opsp) return 'OPDT'; return null; }

/* ================================================================ four separate loops, core quadrants, fuel burnup ================================================================
   Each steam generator has its own pressure and heat transfer; an SG with its MSIV shut (or a steam line break upstream of it)
   follows its own pressure. Each loop's cold leg is set by what its own SG takes out, and feeds its own core quadrant, so a
   cold loop makes a hot quadrant (quadrant power tilt). A dropped rod pushes power out of its quadrant. Burnup lowers the
   excess reactivity through the 18-month cycle. */
var BRK_SG = 1;
function sgHeat(p, x, W, dt) { var q = 0, uaS = UA * (0.35 + 0.65 * Math.sqrt(W)) / 4, f = x.f || {};
  x.sg.forEach(function (s, k) { if (s.P == null) s.P = p.Ps; var lw = Math.max(0.035, x.rcp[k]); s.q = s.Lm > 3 ? uaS * Math.sqrt(lw / Math.max(W, 0.035)) * Math.max(0, p.Tavg - tsat(s.P)) : 0; q += s.q;
    s.brk = f.msb && k === BRK_SG ? 0.32 * FULL * Math.sqrt(Math.max(0, s.P) / 70) : 0;
    if (s.msiv) s.P = p.Ps; else { var po = s.porv ? 0.025 * FULL * clamp((s.P - 10) / 70, 0, 1.2) : 0; s.P = Math.max(0, s.P + (s.q - po - s.brk - KX) / (100 * KX) * dt); } });
  return q; }
function minPs(x, p) { var m = p.Ps; x.sg.forEach(function (s) { if (s.P != null && s.P < m) m = s.P; }); return m; }
function loopStep(p, dt) { var x = p.x, cr = x.core, mt = mtc(p), tcs = [], m = 0, i;
  for (i = 0; i < 4; i++) { var s = x.sg[i], lw = Math.max(0.035, x.rcp[i]) * (cr.vv > 30 ? 0.5 : 1); var tc = cr.Th - (s.q || 0) * 1000 / (WCORE / 4 * lw * CPW); tc = clamp(tc, Math.min(cr.Th, tsat(s.P == null ? p.Ps : s.P)), cr.Th); tcs.push(tc); m += tc / 4; }
  cr.lp = tcs; var d = [], dm = 0, dropK = (x.f && x.f.drop) ? 1 : -1;
  for (i = 0; i < 4; i++) { d[i] = mt * (tcs[i] - m) * (x.rcp.some(function (r) { return r > 0.5; }) ? 0.55 : 1) + (i === dropK ? -420 : 0); dm += d[i] / 4; }
  var qt = [], sm = 0; for (i = 0; i < 4; i++) { qt[i] = Math.exp(0.00035 * (d[i] - dm)); sm += qt[i]; } cr.qt = qt.map(function (v) { return v * 4 / sm; }); cr.qptr = Math.max.apply(null, cr.qt);
  x.bu = (x.bu || 0) + Math.max(0, p.n) * 38 / 86400 * dt; }
/* the large-break LOCA (double-ended cold leg break) and the accumulators */
function lbBreak(x, cr, pz) { var vf = clamp(cr.vv / 160, 0, 1); var dp = Math.max(0, pz.P - x.ct.P); return 3600 * Math.sqrt(dp) * Math.pow(Math.min(1, dp / 40), 1.5) * (1 - 0.88 * vf); }
/* ---- large-break LOCA: blowdown, refill, reflood (docs/notes/A3-large-break.md) ----
   One lumped hot rod at the hottest spot. Its heat capacity and surface come from 17x17 fuel (pellet 8.19 mm, UO2 10.4 g/cm3 at
   about 300 J/kg K; Zircaloy clad 9.50 by 8.36 mm, 6.55 g/cm3, about 330 J/kg K): 199 J per metre per kelvin, 0.0298 m2 per metre.
   It starts at its own stored heat (pellet average, surface + half the surface-to-centre rise) and is heated by decay heat.
     blowdown: water and steam still rush past (some cooling) until the loops are near containment pressure
     refill:   the lower plenum fills; the broken loop's share of injection spills out; the rod is nearly adiabatic
     reflood:  a quench front climbs the core (3.66 m) at a speed set by injection less boil-off, capped because the excess
               spills out of the break; precursory cooling above it; the rod quenches when the front passes it
   Tuned to published results (not sourced constants): VLP, HB, VQ, HR. See the notes for how and against what. */
var LBPH = { blow: 'Blowdown: water and steam rushing out', refill: 'Refill: filling the vessel below the core', reflood: 'Reflood: water rising through the core' };
var LB = { C: 199, PM: 0.0298, A: 5.3 /* core flow area, m2: 193 assemblies, 21.5 cm pitch, less 264 rods each */, H: 3.66, ZH: 0.6 /* hot spot, fraction of core height */, HFG: 2.26e6, RHO: 950,
  VLP: 12 /* m3 to refill below the core (tuned) */, HB: 1500 /* W/m2 K in blowdown (tuned) */, VQ: 0.03 /* m/s, fastest quench front (tuned) */, HR: 40 /* W/m2 K above the front in reflood (tuned) */,
  RP: 1 / (8 * Math.PI * 3) /* m K/W, pellet average to surface, conductivity 3 W/m K */, TP: 4.4 /* s, pellet time constant: rho cp r2 / 4k */ };
function lbCore(p, cr, Ts, qf, tsurf, dt) {
  var x = p.x, L = x.lb; if (!L) L = x.lb = { ph: 'blow', t: 0, Tr: tsurf + (cr.tcl - tsurf) / 2, Tc: cr.tclad, q0: cr.lhgr * 1000 / Math.max(qf, 0.05), lp: 0, z: 0, pct: 0, bpk: 0, tq: 0 };
  L.t += dt; var s = x.si, inj = ((s.accQ || 0) + (s.flow || 0)) * 0.75 /* m3/h reaching the core: one loop in four spills */, qd = qf * FULL * 1e6 /* W */, boil = qd / LB.HFG / LB.RHO * 3600 /* m3/h */;
  var ql = L.q0 * qf /* W/m at the hot spot */, h = 0;
  if (L.ph === 'blow') { h = LB.HB; if (x.pz.P < x.ct.P + 3) { L.ph = 'refill'; bopLog(p, 'Large break: blowdown over after ' + Math.round(L.t) + ' s, the vessel is refilling'); } cr.rvl += (0 - cr.rvl) * (1 - Math.exp(-dt / 6)); cr.unc = clamp(1 - cr.rvl / 62, 0, 1); }
  else if (L.ph === 'refill') { L.lp += inj / 3600 * dt; if (L.lp >= LB.VLP) { L.ph = 'reflood'; L.tr = L.t; bopLog(p, 'Large break: water has reached the bottom of the core, reflood starting'); } cr.rvl = 0; cr.unc = 1; }
  else { var v = Math.min(LB.VQ, (inj - boil) / 3600 / LB.A); L.z = clamp(L.z + v * dt / LB.H, 0, 1); if (L.z > 0 && v > 0) h = LB.HR;
    cr.rvl = L.z >= 1 ? Math.min(71, cr.rvl + dt) : 62 * L.z; cr.unc = clamp(1 - L.z, 0, 1); }
  if (L.ph === 'reflood' && L.z >= LB.ZH) { if (!L.tq) { L.tq = L.t; bopLog(p, 'Large break: the hottest fuel is quenched, peak cladding ' + Math.round(L.pct) + ' °C'); } L.Tr += (Ts + 10 - L.Tr) * (1 - Math.exp(-dt / 4)); L.Tc += (Ts + 10 - L.Tc) * (1 - Math.exp(-dt / 2)); }
  else { var hp = h * LB.PM, tc = (L.Tr + hp * LB.RP * Ts) / (1 + hp * LB.RP); /* clad where conduction from the pellet meets cooling at the surface */
    L.Tc += (tc - L.Tc) * (1 - Math.exp(-dt / LB.TP)); L.Tr += (ql - hp * (L.Tc - Ts)) / LB.C * dt; }
  L.Tc = Math.min(L.Tc, 2800); L.Tr = Math.min(L.Tr, 2800); cr.tclad = L.Tc; L.pct = Math.max(L.pct, L.Tc); if (L.ph === 'blow') L.bpk = Math.max(L.bpk, L.Tc); cr.vv = 4 + (100 - cr.rvl) / 0.8; }
function accFlow(x, pz, dt) { var s = x.si, f = 0; if (s.accV == null) s.accV = [30, 30, 30, 30]; s.acc.forEach(function (o, k) { if (o && pz.P < 44 && s.accV[k] > 0) { var q = 900 * Math.sqrt((44 - pz.P) / 44 + 0.05); s.accV[k] = Math.max(0, s.accV[k] - q / 3600 * dt); f += q; } }); s.accQ = f; return f; }
function setBurnup(p, bu) { var r0 = rhoPcm(p); p.x.bu = bu; p.boron = clamp(p.boron + (rhoPcm(p) - r0) / BW, 0, 2500); }

/* ---- model functions from later in plant.js ---- */
var RBMK_MWT = 3200, RBMK_VC = 2500;
function vac0(x) { var T = (x.aux && x.aux.swT != null ? x.aux.swT : 12.4) + 25; return 0.062 * Math.exp(17.27 * T / (T + 237.3) - 17.27 * 37.4 / 274.7); }
function heatRateK(x, mw) { return clamp(1 + 0.9 * (x.vac - (0.062 + 0.03 * mw / MWE)), 0.97, 1.15); }
function rhrQ(p) { var x = p.x; if (!x.sdc || x.pz.P > 30) return 0; var n = (busOn(x, 'EA') ? 1 : 0) + (busOn(x, 'EB') ? 1 : 0); var dhs = (p.dh || []).reduce(function (a, b) { return a + b; }, 0);
  /* 0.45 MW/°C a train is an estimate, chosen so two trains reach 60 °C within about a day. The flow is throttled to hold the cooldown near 50 °C/h (limit 55) */
  return Math.min(n * 0.45 * Math.max(0, p.Tavg - 35), 3411 * dhs + 1800 * 50 / 3600); }
function infOn(x, id) { var f = x.inF; return !!(f && f.id === id && !f.sel); }
function chem(p) { var x = p.x, c = x.chem || (x.chem = { req: [], last: null, i131: 0.02, h2: 32, o2: 0.005 }); return c; }
function chemStep(p, dt) { var x = p.x, c = chem(p), cr = x.core; c.i131 += ((cr && cr.dmg ? 85 : (x.f && x.f.sgtl ? 0.03 : 0.02)) - c.i131) * (1 - Math.exp(-dt / (cr && cr.dmg ? 1800 : 3600)));
  c.o2 += ((p.Tavg < 120 ? 0.5 : 0.005) - c.o2) * (1 - Math.exp(-dt / 3600)); c.h2 += ((p.Tavg < 120 ? 5 : 32) - c.h2) * (1 - Math.exp(-dt / 7200));
  c.req = c.req.filter(function (r) { if (p.t < r.due) return true; c.last = { t: p.t, at: r.t, B: Math.round(r.B + gauss() * 3), I: +(r.I * (1 + gauss() * 0.05)).toFixed(3), H: Math.round(r.H), O: +r.O.toFixed(3) }; bopLog(p, 'Chemistry: boron ' + c.last.B + ' ppm, DE I-131 ' + c.last.I + ' µCi/g (sampled ' + Math.round((p.t - r.t) / 60) + ' min ago)'); if (typeof S !== 'undefined' && S && S.toast) S.toast('🧪 Lab result: boron ' + c.last.B + ' ppm, iodine ' + c.last.I + ' µCi/g', 'ok'); return false; });
  /* control room habitability: radiation reaches the control room after fuel damage with a containment leak path; emergency ventilation (CREVS) filters it */
  var src = (cr && cr.dmg ? 40 : 0) * (cr && cr.brk > 0.2 || x.ct.P > 0.3 ? 1 : 0.1) + 0.08; if ((x.si.on || src > 1) && !x.crev && !x.crevOff) { x.crev = true; bopLog(p, 'Control room emergency ventilation started (' + (x.si.on ? 'safety injection' : 'high radiation') + ')'); }
  x.crRad = 0.08 + (src - 0.08) * (x.crev ? 0.04 : 1); x.crDose = (x.crDose || 0) + x.crRad / 3600 * dt / 1000; }
function poahPlant() {
  var p = freshPlant(); p.rtb = [true, true]; p.tripped = false; SDB.forEach(function (b) { p.rods[b] = TOP; }); p.pc = 3 * OVL + ECP_D; setOverlap(p); p.srBlk = [true, true]; p.sel = 'MAN';
  p.n = 0.012; for (var i = 0; i < 6; i++) p.c[i] = BI[i] * p.n / (GEN * LI[i]); p.lnPrev = Math.log(p.n); p.sur = 0;
  for (var k = 0; k < 2400; k++) { plantStep(p, 0.25, true); if (k % 2) continue; var want = p.n > 0.014 ? -1 : p.n < 0.01 ? 1 : 0, s = p.sur;
    if (s > 0.03 || (want < 0 && s > -0.03)) { p.pc = Math.max(0, p.pc - 1); setOverlap(p); } else if (s < -0.03 || (want > 0 && s < 0.03)) { p.pc = Math.min(PCMAX, p.pc + 1); setOverlap(p); } }
  p.t = 0; p.hist = []; p.everCrit = true; p.c0 = null; p.oneM = []; p.srAvg = 3e11 * p.n; p.steps = 0; p.lever = 0; p.audio = true; return p;
}
function atPowerPlant(mw) {
  var p = poahPlant(), x = p.x, t = x.tb, fr = (mw * ETA_I + 0.02 * FULL) / FULL;
  x.mfp = [true, true]; x.mdafw = [false, false]; t.latched = true; t.trip = false; t.tg = false; t.rpm = 3000; t.set = 3000; t.field = true; t.exc = 1; t.kv = 22; t.syncSel = 'OFF'; t.gen = true; x.el.unitTx = true; t.load = mw; t.mw = mw;
  x.dumpMode = 'TAVG'; p.sel = 'AUTO'; p.irBlk = [true, true]; p.prBlk = [true, true]; x.cw = [true, true, true, false]; x.cv.ccp = [true, false];
  p.n = fr / 0.95; for (var i = 0; i < 6; i++) p.c[i] = BI[i] * p.n / (GEN * LI[i]); p.dh = dhAfter(p.n, 0); p.Tavg = trefC(x); x.pz.L = LPRG(p.Tavg); x.cv.vct = 46; p.Tf = p.Tavg + 460 * p.n; p.lnPrev = Math.log(p.n); p.Ps = 74 - 18 * fr; p.dI = 0;
  var crit = function () { p.boron = clamp(p.boron + (rhoPcm(p) - 0) / BW, 0, 2500); };
  p.pc = 3 * OVL + 190; setOverlap(p); coreEq(p); crit(); x.sg.forEach(function (s) { s.L = s.Lm = 50; s.frvDem = s.frv = s.steam / 28 || 0.6; });
  for (var k = 0; k < 2400; k++) { plantStep(p, 0.25, true); if (k % 8 === 0 && k < 2000) { var r = rhoPcm(p); if (Math.abs(r) > 2) p.boron = clamp(p.boron + r / BW * 0.3, 0, 2500); } }
  var cl = x.cal || (x.cal = cal0()); cl.fv = 1.003 + Math.random() * 0.006; cl.d = [0, 1, 2, 3].map(function () { return gauss() * 0.009; }); cl.lastT = -20 * 3600; x.core.p15T = -40 * 3600; x.core.best = x.core.qcal; x.core.avg8 = [];
  p.tripped = false; p.rtb = [true, true]; p.t = 0; p.hist = []; p.sur = 0; p.lnPrev = Math.log(p.n); p.oneM = []; p.everCrit = true; return p;
}
function isEPR() { return UNITK === 'epr'; }
function applyUnit(k) { UNITK = k === 'epr' ? 'epr' : 'w4'; var e = UNITK === 'epr'; FULL = e ? 4524 : 3411; MWE = e ? 1720 : 1150; KX = FULL / 3411; TBMAX = Math.round(MWE * 1250 / 1150); UA = 150 * KX; CRCS = 1800 * KX; WCORE = 18600 * KX; ETA_I = 0.98 * FULL / MWE;
  if (typeof TS !== 'undefined' && TS.L) TS.L.forEach(function (q) { if (q.id === 'Licence 2.C(1)') q.lim = 'Core thermal power ≤ ' + FULL + ' MWt (100%) averaged over 8 hours, and never above 102%'; }); }
function rbmkOrmRods(rods) { var ins = 0; BANKS.forEach(function (b) { ins += WORTH[b] * (1 - bankF(rods[b] || 0)); }); return ins / 37; }
function rbmkRho(p) { var r = p.rbmk; if (!r) return 0; var ps = 0; if (r.psT != null) { var t = p.t - r.psT; ps = r.ps * (t < 1 ? t : t < 3 ? 1 : t < 6 ? (6 - t) / 3 : 0); } return RBMK_VC * r.a + ps + r.ar; }
function rbmkStep(p, dt) { var r = p.rbmk; if (!r) return;
  var fT = r.test != null ? 0.55 + 0.45 * Math.exp(-Math.max(0, p.t - r.test) / 15) : 1; r.f += (fT - r.f) * (1 - Math.exp(-dt / 2));
  var at = 0.7 * (1 - Math.exp(-Math.max(0, p.n) / (0.5 * r.f * r.f))); r.a += (at - r.a) * (1 - Math.exp(-dt / 3));
  if (p.tripped) r.auto = false;
  r.E = (r.E || 0) + Math.max(0, p.n - 1.1) * dt; /* energy dumped into the fuel above 110%: about 0.6 full-power-seconds shatters it */
  if (r.auto) { var err = (p.n - r.sp) / Math.max(0.02, r.sp); r.ar = clamp(r.ar - clamp(err * 200, -40, 40) * dt, -250, 250); }
  if (p.dropping && r.psT == null) { r.psT = p.t; r.ormTrip = rbmkOrmRods(p.drop0 || p.rods); r.ps = 1300 * Math.pow(1 - Math.min(30, r.ormTrip) / 30, 2); } }

return { freshPlant: freshPlant, atPowerPlant: atPowerPlant, plantStep: plantStep, kin: kin, rps: rps, doTrip: doTrip, permissives: permissives, niTick: niTick, NI: NI,
  rhoPcm: rhoPcm, rhoParts: rhoParts, coreEq: coreEq, tsat: tsat, psat: psat, w3: w3, satH: satH, mtc: mtc, setOverlap: setOverlap, setBurnup: setBurnup, applyUnit: applyUnit, sgHeat: sgHeat,
  get FULL() { return FULL; }, get MWE() { return MWE; }, BI: BI, LI: LI, BETA: BETA, GEN: GEN, SRC: SRC, BANKS: BANKS, TOP: TOP, NZ: NZ, DHF: DHF, DHT: DHT };
});
