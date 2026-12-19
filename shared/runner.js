/* CRITICAL shared runner: loads a scenario, steps the reactor model, records readings and marks the success checks.
   Works in Node (require) and in a browser (window.CritRunner). No dependencies. It never edits the model; it only calls it.

   How a run works, in plain steps:
     1. build the model with the scenario's seed (same seed + same scenario = same numbers, every time)
     2. start a steady plant at the scenario's power
     3. every dt seconds: apply any events that are due, then step the model once
     4. every few seconds, copy the signals we care about into a history
     5. at the end, work out each check from the history and say pass or fail */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.CritRunner = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var VERSION = 1; // the only schemaVersion this reader understands

  /* ---------- validation: every function returns a list of problems; assertValid turns a non-empty list into one clear Error ---------- */
  var isNum = function (v) { return typeof v === 'number' && isFinite(v); };
  var isStr = function (v) { return typeof v === 'string' && v.length > 0; };
  function version(doc, what, errs) {
    if (!doc || typeof doc !== 'object') { errs.push(what + ': not a JSON object'); return false; }
    if (doc.schemaVersion !== VERSION) { errs.push(what + ': unknown schemaVersion ' + JSON.stringify(doc.schemaVersion) + ' (this reader understands ' + VERSION + ' only). Update the app or the file.'); return false; }
    return true;
  }
  function validateSignals(doc) {
    var errs = [], seen = {};
    if (!version(doc, 'signals.json', errs)) return errs;
    if (!Array.isArray(doc.signals) || !doc.signals.length) return ['signals.json: "signals" must be a non-empty list'];
    doc.signals.forEach(function (s, i) {
      var w = 'signals.json signal #' + i + (s && s.id ? ' (' + s.id + ')' : '');
      if (!s || !isStr(s.id)) return errs.push(w + ': needs a text "id"');
      if (seen[s.id]) errs.push(w + ': duplicate id');
      seen[s.id] = 1;
      ['name', 'unit', 'path'].forEach(function (k) { if (!isStr(s[k])) errs.push(w + ': needs a text "' + k + '"'); });
      if (!isNum(s.min) || !isNum(s.max) || s.min >= s.max) errs.push(w + ': "min" must be a number below "max"');
      if (s.scale != null && !isNum(s.scale)) errs.push(w + ': "scale" must be a number');
      if (!Array.isArray(s.concepts)) errs.push(w + ': "concepts" must be a list');
    });
    return errs;
  }
  function validateConcepts(doc) {
    var errs = [], seen = {};
    if (!version(doc, 'concepts.json', errs)) return errs;
    if (!Array.isArray(doc.concepts) || !doc.concepts.length) return ['concepts.json: "concepts" must be a non-empty list'];
    doc.concepts.forEach(function (c, i) {
      var w = 'concepts.json concept #' + i + (c && c.id ? ' (' + c.id + ')' : '');
      if (!c || !isStr(c.id)) return errs.push(w + ': needs a text "id"');
      if (seen[c.id]) errs.push(w + ': duplicate id');
      seen[c.id] = 1;
      if (!isStr(c.name)) errs.push(w + ': needs a "name"');
      if (!Array.isArray(c.lessons) || !c.lessons.length) errs.push(w + ': "lessons" must be a non-empty list');
      if (!Array.isArray(c.scenarios)) errs.push(w + ': "scenarios" must be a list (it may be empty)');
    });
    return errs;
  }
  var STATS = ['max', 'min', 'mean', 'final', 'first', 'at', 'timeOfMax', 'timeOfMin', 'range', 'change', 'period', 'ratio'];
  var EVENTS = { trip: [], setLoad: ['mw'], moveRods: ['steps'], fault: ['name', 'on'], instrument: ['id', 'on'] };
  function validateScenario(sc, ctx) { // ctx = { signals: [ids], concepts: [ids] }
    var errs = [], id = sc && sc.id, w = 'scenario ' + (id || '?');
    if (!version(sc, w, errs)) return errs;
    var sig = {}; (ctx.signals || []).forEach(function (s) { sig[s] = 1; });
    var need = function (c, m) { if (!c) errs.push(w + ': ' + m); };
    need(isStr(id) && /^[a-z0-9-]+$/.test(id), '"id" must be lower-case letters, digits and hyphens');
    need(isStr(sc.title), 'needs a "title"');
    need(Array.isArray(sc.concepts) && sc.concepts.length && sc.concepts.every(function (c) { return (ctx.concepts || []).indexOf(c) >= 0; }), '"concepts" must list known concept ids');
    need(sc.start && isNum(sc.start.powerMW) && sc.start.powerMW >= 0, '"start.powerMW" must be a number');
    need(!sc.start || sc.start.from == null || (isNum(sc.start.from) && isNum(sc.start.pc) && sc.start.from < sc.start.pc), '"start.from" must be a rod position below "start.pc"');
    need(!sc.start || sc.start.powerMW > 0 || isNum(sc.start.pc), 'a zero-power start needs "start.pc" (the control bank position to make critical at)');
    need(isNum(sc.seed), '"seed" must be a number');
    need(isNum(sc.duration) && sc.duration > 0, '"duration" (seconds) must be a positive number');
    need(sc.dt == null || (isNum(sc.dt) && sc.dt > 0 && sc.dt <= 0.5), '"dt" must be between 0 and 0.5 seconds');
    need(Array.isArray(sc.events), '"events" must be a list (it may be empty)');
    (sc.events || []).forEach(function (e, i) {
      var ew = w + ' event #' + i;
      if (!e || !EVENTS[e.do]) return errs.push(ew + ': "do" must be one of ' + Object.keys(EVENTS).join(', '));
      if (!isNum(e.at) || e.at < 0 || e.at > sc.duration) errs.push(ew + ': "at" must be between 0 and the duration');
      EVENTS[e.do].forEach(function (k) { if (e[k] == null) errs.push(ew + ' (' + e.do + '): missing "' + k + '"'); });
    });
    var p = sc.predict; need(p && isStr(p.question) && Array.isArray(p.options) && p.options.length >= 2 && Number.isInteger(p.answer) && p.answer >= 0 && p.answer < p.options.length && isStr(p.why), '"predict" needs question, options (2 or more), "answer" (index of the right option) and "why"');
    need(Array.isArray(sc.success) && sc.success.length > 0, '"success" needs at least one check');
    (sc.success || []).concat(sc.measured || []).forEach(function (c, i) {
      var cw = w + ' check/measure #' + i + (c && c.id ? ' (' + c.id + ')' : '');
      if (!c || !sig[c.signal]) return errs.push(cw + ': unknown signal ' + JSON.stringify(c && c.signal));
      if (STATS.indexOf(c.stat) < 0) errs.push(cw + ': "stat" must be one of ' + STATS.join(', '));
      if (c.stat === 'at' && !isNum(c.at)) errs.push(cw + ': stat "at" needs a time "at"');
      if (c.min == null && c.max == null && c.value == null) errs.push(cw + ': needs "min", "max" or (for measured) "value"');
    });
    (sc.chart || []).forEach(function (pn, i) { if (!pn || !Array.isArray(pn.signals) || !pn.signals.length) return errs.push(w + ' chart panel #' + i + ': needs a list of signals'); if (pn.log && pn.invm) errs.push(w + ' chart panel #' + i + ': choose log or invm, not both'); if (pn.signals.length > 1) errs.push(w + ' chart panel #' + i + ': one signal per panel (two units on one axis mislead)'); pn.signals.forEach(function (g) { if (!sig[g]) errs.push(w + ' chart panel #' + i + ': unknown signal ' + JSON.stringify(g)); }); });
    var d = sc.debrief, pts = d && Array.isArray(d.rubric) ? d.rubric.map(function (r) { return r && r.points; }).join() : '';
    need(d && isStr(d.question) && pts === '0,1,2,3' && d.rubric.every(function (r) { return isStr(r.answer); }), '"debrief" needs a question and a "rubric" of four answers worth 0, 1, 2 and 3 points, in that order');
    need(Array.isArray(sc.lessons) && sc.lessons.length > 0 && sc.lessons.every(function (l) { return isStr(l.unit); }), '"lessons" must list units, each with a "unit" id');
    return errs;
  }
  function assertValid(errs) { if (errs.length) throw new Error('Invalid shared file:\n - ' + errs.join('\n - ')); }

  /* ---------- reading a signal from the plant ---------- */
  /* A path such as "x.pz.P" walks into the plant object. Two roots are special:
       NI.pr.1   the nuclear instrument readings (they have counting noise), kept by the model, not by the plant
       rho.dop   a piece of the reactivity sum; rho.total is the whole sum (pcm) */
  function reader(sig, M) {
    var parts = sig.path.split('.'), scale = sig.scale == null ? 1 : sig.scale;
    return function (p) {
      var v;
      if (parts[0] === 'rho') v = parts[1] === 'total' ? M.rhoPcm(p) : M.rhoParts(p)[parts[1]];
      else { v = parts[0] === 'NI' ? M : p; parts.forEach(function (k) { v = v == null ? v : v[k]; }); }
      if (Array.isArray(v)) v = v.reduce(function (a, b) { return a + b; }, 0); // lists (such as the decay-heat groups) are added up
      if (typeof v === 'boolean') v = v ? 1 : 0;
      return typeof v === 'number' && isFinite(v) ? v * scale : NaN;
    };
  }

  /* ---------- statistics over a recorded history (t = seconds, v = values) ---------- */
  function stat(t, v, name, from, to, at) {
    var i, a = [], b = [];
    for (i = 0; i < t.length; i++) if (t[i] >= (from == null ? -Infinity : from) && t[i] <= (to == null ? Infinity : to)) { a.push(t[i]); b.push(v[i]); }
    if (!b.length) return NaN;
    var mx = Math.max.apply(null, b), mn = Math.min.apply(null, b);
    switch (name) {
      case 'max': return mx; case 'min': return mn; case 'range': return mx - mn;
      case 'mean': return b.reduce(function (s, x) { return s + x; }, 0) / b.length;
      case 'ratio': return b[b.length - 1] / b[0];
      case 'final': return b[b.length - 1]; case 'first': return b[0]; case 'change': return b[b.length - 1] - b[0];
      case 'timeOfMax': return a[b.indexOf(mx)]; case 'timeOfMin': return a[b.indexOf(mn)];
      case 'at': var k = 0; a.forEach(function (x, j) { if (Math.abs(x - at) < Math.abs(a[k] - at)) k = j; }); return b[k];
      case 'period': // growth period in seconds: 1 / (slope of ln value against time). Negative means falling.
        var n = a.length, sx = 0, sy = 0, sxy = 0, sxx = 0; if (n < 2) return NaN;
        a.forEach(function (x, j) { var y = Math.log(b[j]); sx += x; sy += y; sxy += x * y; sxx += x * x; });
        return (n * sxx - sx * sx) / (n * sxy - sx * sy);
    }
    return NaN;
  }
  var evalSpec = function (r, c) { return stat(r.times, r.series[c.signal], c.stat, c.from, c.to, c.at); };
  var passes = function (c, v) { return isNum(v) && (c.min == null || v >= c.min) && (c.max == null || v <= c.max); };

  /* ---------- running a scenario ---------- */
  var PCMAX_OVERLAP = 3 * 128; // the four control banks overlap by 128 steps each; bank position "pc" runs 0 to this plus the bank height

  function applyEvent(M, p, e, jobs) {
    var x = p.x;
    if (e.do === 'trip') M.doTrip(p, e.cause || 'MAN');
    else if (e.do === 'setLoad') x.tb.load = e.mw; // turbine load demand, MW electrical
    else if (e.do === 'moveRods') jobs.push({ left: Math.abs(e.steps), dir: e.steps < 0 ? -1 : 1, spm: e.stepsPerMin || 48, acc: 0 }); // control banks, a few steps a second
    else if (e.do === 'fault') { x.f = x.f || {}; x.f[e.name] = !!e.on; if (e.name === 'grid' && !e.on) x.el.grid = true; }
    else if (e.do === 'instrument') x.inF = e.on ? { id: e.id, t: p.t, sel: false } : null; // sel:false means nobody has bypassed it yet
  }
  function moveJobs(M, p, jobs, dt) { // each job moves its steps one at a time, like the rod-control motor
    jobs.forEach(function (j) {
      j.acc += j.spm / 60 * dt;
      while (j.acc >= 1 && j.left > 0) {
        j.acc -= 1; var np = Math.max(0, Math.min(PCMAX_OVERLAP + M.TOP, p.pc + j.dir));
        if (np === p.pc) { j.left = 0; break; }
        p.pc = np; M.setOverlap(p); j.left--; p.steps++; p.moveT = p.t;
      }
    });
  }

  /* make = the model factory (require('../core/plant-model.js') or window.CRIT_MODEL). opts.skipEvents = true leaves every event out. */
  /* start() sets up a run; its step(n) advances up to n model steps and returns true when finished (then .result is ready).
     A browser can call step() a little at a time and draw as it goes; run() does it all at once. */
  function start(make, sc, signalsDoc, opts) {
    opts = opts || {};
    assertValid(validateSignals(signalsDoc));
    var M = make({ seed: sc.seed }), dt = sc.dt || 0.1, steps = Math.round(sc.duration / dt), every = Math.max(1, Math.round((sc.record && sc.record.every || 10) / dt));
    var p = sc.start.powerMW > 0 ? M.atPowerPlant(sc.start.powerMW) : M.freshPlant();
    if (!(sc.start.powerMW > 0)) { // zero power: a shut-down plant, made ready for start-up (shutdown banks out, trip breakers closed)
      ['SA', 'SB', 'SC', 'SD'].forEach(function (b) { p.rods[b] = M.TOP; }); p.rtb = [true, true]; p.tripped = false;
    }
    if (sc.start.pc != null) { // lower the banks, then trim boron (9.5 pcm per ppm) until the reactor is critical again; quiet steps let the flux shape settle first
      p.pc = sc.start.pc; M.setOverlap(p);
      for (var k = 0; k < 40; k++) { for (var j = 0; j < 20; j++) M.plantStep(p, 0.25, true); p.boron += M.rhoPcm(p) / 9.5 * 0.7; }
    }
    if (!(sc.start.powerMW > 0)) { // critical just above P-6 (1e-6 of full power, far below the point of adding heat), source range blocked as an operator does there;
      // without the block, any rise trips the reactor on source range high flux. Delayed-neutron precursors start in balance with the power.
      p.n = sc.start.n || 1e-6; for (var g = 0; g < 6; g++) p.c[g] = M.BI[g] * p.n / (M.GEN * M.LI[g]);
      p.srBlk = [true, true]; p.lnPrev = Math.log(p.n); p.sur = 0;
      if (sc.start.from != null) { // start subcritical: rods back to "from", power held up only by the start-up source (source multiplication), source range live
        p.pc = sc.start.from; M.setOverlap(p); var rho = M.rhoPcm(p) * 1e-5;
        p.n = rho < 0 ? M.SRC * M.GEN / -rho : 1e-9; for (var g2 = 0; g2 < 6; g2++) p.c[g2] = M.BI[g2] * p.n / (M.GEN * M.LI[g2]);
        p.srBlk = [false, false]; p.lnPrev = Math.log(p.n); }
    }
    p.sel = sc.start.rodMode || 'MAN'; // 'MAN': rods stay where the scenario puts them; 'AUTO': rod control follows temperature
    var byId = {}; signalsDoc.signals.forEach(function (s) { byId[s.id] = s; });
    var wanted = {}; (sc.success || []).concat(sc.measured || []).forEach(function (c) { wanted[c.signal] = 1; }); (sc.record && sc.record.signals || []).forEach(function (s) { wanted[s] = 1; }); (sc.chart || []).forEach(function (pn) { pn.signals.forEach(function (s) { wanted[s] = 1; }); });
    var read = {}, out = { scenarioId: sc.id, schemaVersion: VERSION, seed: sc.seed, dt: dt, times: [], series: {}, events: [] };
    Object.keys(wanted).forEach(function (id) { if (!byId[id]) throw new Error('Scenario ' + sc.id + ' uses an unknown signal "' + id + '"'); read[id] = reader(byId[id], M); out.series[id] = []; });
    var due = opts.skipEvents ? [] : sc.events.slice().sort(function (a, b) { return a.at - b.at; }), jobs = [];
    for (var w0 = 0; w0 < 300; w0++) M.niTick(p, 0.1); // 30 s for the meters to settle before the first record (the plant itself does not move)
    function record(t) { out.times.push(t); Object.keys(read).forEach(function (id) { out.series[id].push(read[id](p)); }); }
    var i = 0, R = { out: out, steps: steps, result: null, plant: p, step: function (n) {
      for (var m = 0; m < n && R.result === null; m++, i++) {
        var t = Math.round(i * dt * 1000) / 1000;
        while (due.length && due[0].at <= t + 1e-9) { var e = due.shift(); applyEvent(M, p, e, jobs); out.events.push({ at: t, do: e.do }); }
        if (i % every === 0 || i === steps) record(t);
        if (i === steps) { R.result = finish(); break; }
        moveJobs(M, p, jobs, dt);
        M.plantStep(p, dt); M.niTick(p, dt); M.rps(p); M.permissives(p); // the same four calls the physics tests make each step
      }
      return R.result !== null; }, done: function () { return i / (steps + 1); } };
    return R;
    function finish() {
    out.checks = (sc.success || []).map(function (c) { var v = evalSpec(out, c); return { id: c.id, label: c.label, category: c.category || 'outcome', value: v, pass: passes(c, v) }; });
    out.passed = out.checks.every(function (c) { return c.pass; });
    out.score = {}; ['outcome', 'control'].forEach(function (k) { var L = out.checks.filter(function (c) { return c.category === k; }); out.score[k] = L.length ? L.filter(function (c) { return c.pass; }).length / L.length : null; });
    out.tripped = !!p.tripped;
    return out; }
  }
  function run(make, sc, signalsDoc, opts) { var R = start(make, sc, signalsDoc, opts); while (!R.step(1e9)) {} return R.result; }
  return { VERSION: VERSION, validateSignals: validateSignals, validateConcepts: validateConcepts, validateScenario: validateScenario, assertValid: assertValid, run: run, start: start, stat: stat, evalSpec: evalSpec, passes: passes };
});
