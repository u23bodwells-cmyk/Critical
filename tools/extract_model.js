#!/usr/bin/env node
/* Copies the reactor model out of plant.js, unchanged, into core/plant-model.js so it can be tested without the 3D game.
     node tools/extract_model.js           write core/plant-model.js
     node tools/extract_model.js --check   exit 1 if it is out of step with plant.js
   plant.js stays the single source. Never edit core/plant-model.js by hand. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'core', 'plant-model.js');
const src = fs.readFileSync(path.join(ROOT, 'plant.js'), 'utf8').replace(/\r\n/g, '\n');
const A = '/* ================================================================ the plant model', B = '/* ================================================================ drawing helpers';
const a = src.indexOf(A), b = src.indexOf(B);
if (a < 0 || b < a || src.indexOf(A, a + 1) >= 0) { console.error('Model markers not found (or not unique) in plant.js'); process.exit(1); }
/* Small helpers and the few model functions that live elsewhere in plant.js. */
const HELP = ['clamp', 'lerp', 'gauss'];
const LATE = ['vac0', 'heatRateK', 'rhrQ', 'infOn', 'chem', 'chemStep', 'poahPlant', 'atPowerPlant', 'isEPR', 'applyUnit', 'rbmkOrmRods', 'rbmkRho', 'rbmkStep'];
/* Cut out one top-level function by matching braces; strings, comments and regular expressions are skipped. */
function grab(name) {
  const key = '\nfunction ' + name + '(', s = src.indexOf(key); if (s < 0 || src.indexOf(key, s + 1) >= 0) throw new Error('function ' + name + ' not found once');
  let i = src.indexOf('{', s), d = 0, q = null;
  for (; i < src.length; i++) { const c = src[i], n = src[i + 1];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === '/' && n === '*') { i = src.indexOf('*/', i) + 1; continue; }
    if (c === '/' && n === '/') { i = src.indexOf('\n', i); continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; continue; }
    if (c === '{') d++; else if (c === '}' && --d === 0) return src.slice(s + 1, i + 1); }
  throw new Error('unclosed ' + name);
}
const rb = /\nvar RBMK_MWT[^\n]*/.exec(src);
if (!rb) throw new Error('RBMK constants not found');
const out = `/* GENERATED from plant.js by tools/extract_model.js: do not edit. Run the tool again after changing the model.
   Educational model. Checked against textbook equations by tests/physics; NOT validated against a real plant. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make; else root.CRIT_MODEL = make; })(typeof self === 'object' ? self : this, function createModel(opts) {
'use strict';
opts = opts || {};
/* A seeded random source, so a run can be repeated exactly. */
var _s = (opts.seed == null ? 1 : opts.seed) >>> 0;
var Math = Object.create(globalThis.Math); Math.random = function () { _s = (_s + 0x6D2B79F5) >>> 0; var t = _s; t = globalThis.Math.imul(t ^ (t >>> 15), t | 1); t ^= t + globalThis.Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* Stand-ins for the parts of the game that the model mentions. */
var S = opts.log ? { addLog: opts.log } : null, DBF_AUTO = 0, OPS = { locked: {} }, ATWS = { fail: function () {} };
${HELP.map(grab).join('\n')}

${src.slice(a, b).trimEnd()}

/* ---- model functions from later in plant.js ---- */
${rb[0].trim()}
${LATE.map(grab).join('\n')}

return { freshPlant: freshPlant, atPowerPlant: atPowerPlant, plantStep: plantStep, kin: kin, rps: rps, doTrip: doTrip, permissives: permissives, niTick: niTick, NI: NI,
  rhoPcm: rhoPcm, rhoParts: rhoParts, coreEq: coreEq, tsat: tsat, psat: psat, w3: w3, satH: satH, mtc: mtc, setOverlap: setOverlap, setBurnup: setBurnup, applyUnit: applyUnit, sgHeat: sgHeat,
  get FULL() { return FULL; }, get MWE() { return MWE; }, BI: BI, LI: LI, BETA: BETA, GEN: GEN, SRC: SRC, BANKS: BANKS, TOP: TOP, NZ: NZ, DHF: DHF, DHT: DHT };
});
`;
if (process.argv.includes('--check')) { const ok = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === out; console.log(ok ? 'core/plant-model.js matches plant.js' : 'core/plant-model.js is out of step: run node tools/extract_model.js'); process.exit(ok ? 0 : 1); }
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, out); console.log('wrote core/plant-model.js (' + out.split('\n').length + ' lines)');
