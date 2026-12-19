#!/usr/bin/env node
/* Golden runs: has the reactor model changed?
     node tests/physics/golden.js            compare with tests/golden/plant.json
     node tests/physics/golden.js --update   accept the new numbers (only after a person has reviewed why they moved)
   This shows that behaviour is the SAME as before. It does not show that it is right: physics.test.js does that. */
'use strict';
const fs = require('fs'), path = require('path'), { LIST, run } = require('./scenarios.js');
const F = path.join(__dirname, '..', 'golden', 'plant.json'), FLOOR = { power: 1e-12, decay: 1e-7, rho: 0.5, mw: 0.5, voids: 0.05, xenon: 0.5 };
const now = {}; for (const s of LIST) now[s.id] = run(s).map(r => { const o = {}; for (const k in r) o[k] = +r[k].toPrecision(8); return o; });
if (process.argv.includes('--update')) { fs.mkdirSync(path.dirname(F), { recursive: true }); fs.writeFileSync(F, '{\n' + Object.keys(now).map(k => JSON.stringify(k) + ': [\n  ' + now[k].map(r => JSON.stringify(r)).join(',\n  ') + '\n]').join(',\n') + '\n}\n'); console.log('golden runs saved: ' + LIST.length); process.exit(0); }
const was = JSON.parse(fs.readFileSync(F, 'utf8')); let bad = 0;
for (const id of new Set(Object.keys(was).concat(Object.keys(now)))) { const a = was[id], b = now[id], diff = [];
  if (!a || !b || a.length !== b.length) diff.push('run is missing or a different length');
  else a.forEach((r, i) => { for (const k of new Set(Object.keys(r).concat(Object.keys(b[i])))) if (!(Math.abs(r[k] - b[i][k]) <= Math.max(FLOOR[k] || 0.01, Math.abs(r[k]) * 1e-3))) diff.push('t=' + r.t.toFixed(0) + 's ' + k + ' ' + r[k] + ' -> ' + b[i][k]); });
  if (diff.length) bad++; console.log((diff.length ? 'MOVED ' : 'same  ') + id + (diff.length ? '  ' + diff.slice(0, 4).join('; ') + (diff.length > 4 ? ' (+' + (diff.length - 4) + ')' : '') : '')); }
process.exit(bad ? 1 : 0);
