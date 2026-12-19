/* Shared files (signals, concepts, scenarios) and the scenario runner.
   node --test tests/physics/scenarios.test.js
   Every scenario must: be valid, link both ways to its concepts, name lesson units that exist, pass all its own checks,
   FAIL at least one check when its events are left out (so the checks really measure what the event does),
   and give "measured" values close to the ones written in the file (so a model change that alters a lesson is noticed). */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), SH = path.join(ROOT, 'shared');
const CR = require(path.join(SH, 'runner.js')), make = require(path.join(ROOT, 'core', 'plant-model.js'));
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const signals = read(path.join(SH, 'signals.json')), concepts = read(path.join(SH, 'concepts.json'));
const SC_DIR = path.join(SH, 'scenarios'), files = fs.readdirSync(SC_DIR).filter(f => f.endsWith('.json') && f !== 'index.json').sort();
const scenarios = files.map(f => ({ file: f, sc: read(path.join(SC_DIR, f)) }));
const ctx = { signals: signals.signals.map(s => s.id), concepts: concepts.concepts.map(c => c.id) };
const lessonIds = new Set(); (function walk(d) { fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (f.endsWith('.js')) for (const m of fs.readFileSync(f, 'utf8').matchAll(/\bid:\s*['"]([\w-]+)['"]/g)) lessonIds.add(m[1]); }); })(path.join(ROOT, 'src', 'content'));

test('signals.json and concepts.json are valid', () => { assert.deepStrictEqual(CR.validateSignals(signals), []); assert.deepStrictEqual(CR.validateConcepts(concepts), []); });
test('index.json lists every scenario once', () => { const L = read(path.join(SC_DIR, 'index.json')).scenarios; assert.deepStrictEqual(L.slice().sort(), scenarios.map(x => x.sc.id).sort()); });
test('there are eight scenarios', () => assert.strictEqual(scenarios.length, 8));
test('every concept has a scenario', () => concepts.concepts.forEach(c => assert.ok(c.scenarios.length, c.id + ' has none')));
test('a file with an unknown schemaVersion is refused', () => { assert.match(CR.validateSignals({ schemaVersion: 2, signals: [] })[0], /unknown schemaVersion 2/); assert.throws(() => CR.assertValid(CR.validateSignals({ schemaVersion: 2 }))); });
test('the validator catches a broken scenario', () => { const bad = JSON.parse(JSON.stringify(scenarios[0].sc)); bad.events.push({ at: 1e9, do: 'explode' }); bad.success[0].signal = 'no.such'; bad.debrief.rubric.pop(); const e = CR.validateScenario(bad, ctx).join('\n'); ['"do" must be one of', 'unknown signal', 'rubric'].forEach(s => assert.ok(e.includes(s), 'should mention ' + s + ':\n' + e)); });
test('every signal gives a finite number on a running plant', () => { const sc = { seed: 1, start: { powerMW: 1150 }, duration: 2, dt: 0.1, events: [], success: signals.signals.map(s => ({ id: s.id, signal: s.id, stat: 'final', min: -1e12 })) }; const r = CR.run(make, sc, signals); r.checks.forEach(c => assert.ok(Number.isFinite(c.value), c.id + ' gave ' + c.value)); });
test('concept lesson units exist in the study app', () => concepts.concepts.forEach(c => c.lessons.forEach(u => assert.ok(lessonIds.has(u), c.id + ': no lesson unit "' + u + '"'))));

for (const { file, sc } of scenarios) {
  test('scenario ' + sc.id + ': valid, named after its file, linked both ways', () => {
    assert.deepStrictEqual(CR.validateScenario(sc, ctx), []);
    assert.strictEqual(file, sc.id + '.json');
    sc.concepts.forEach(c => assert.ok(concepts.concepts.find(k => k.id === c).scenarios.includes(sc.id), 'concepts.json ' + c + ' should list ' + sc.id));
    sc.lessons.forEach(l => assert.ok(lessonIds.has(l.unit), 'no lesson unit "' + l.unit + '"'));
  });
  test('scenario ' + sc.id + ': passes its checks, and fails without its events', () => {
    const r = CR.run(make, sc, signals), say = x => x.checks.map(c => (c.pass ? 'ok   ' : 'FAIL ') + c.id + ' = ' + (+c.value.toPrecision(4))).join('\n');
    assert.ok(r.passed, 'with events:\n' + say(r));
    const idle = CR.run(make, sc, signals, { skipEvents: true });
    assert.ok(!idle.passed, 'still passes with nothing happening, so the checks do not test the event:\n' + say(idle));
    (sc.measured || []).forEach(m => { const v = CR.evalSpec(r, m), tol = Math.max(Math.abs(m.value) * 0.15, 0.05); assert.ok(Math.abs(v - m.value) <= tol, m.id + ': measured ' + v.toPrecision(4) + ', file says ' + m.value); });
  });
}
test('the same scenario gives the same numbers twice', () => { const sc = scenarios.find(s => s.sc.id === 'odd-one-out').sc; assert.strictEqual(JSON.stringify(CR.run(make, sc, signals)), JSON.stringify(CR.run(make, sc, signals))); });
for (const c of concepts.concepts) test('concept ' + c.id + ': its scenarios exist', () => c.scenarios.forEach(s => assert.ok(scenarios.some(x => x.sc.id === s), 'no scenario ' + s)));
