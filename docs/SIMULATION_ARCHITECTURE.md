# Simulation architecture

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** how a model is stepped, read and controlled, and the file formats the simulators share. The equations are in [SCIENTIFIC_MODEL_SPECIFICATIONS](SCIENTIFIC_MODEL_SPECIFICATIONS.md).

## One state, many readers

```
controls ──commands──▶ MODEL ──snapshot──▶ gauges, screens, trends
faults   ──commands──▶ (fixed step)      ▶ alarms
                                         ▶ animation
                                         ▶ explanations
                                         ▶ scoring
```

- Only the model changes the state.
- Everything else reads a snapshot and never writes to it.
- A gauge may add noise to what it reads, but the true value stays in the model.

`plant.js` mostly works this way already, except that some parts of the game change the state directly. Don't rewrite that now. Use the rule for new work.

## Time

1. Each frame, add the real time passed (times the speed setting) to a counter.
2. While the counter holds a full step, run one step and subtract it.
3. Cap the steps per frame. If the computer can't keep up, slow the simulation and say so.

The speed setting changes how many steps run, never how big a step is. The tests use 0.1 s steps.

## Where the model lives

| File | Role |
|---|---|
| `plant.js` | The only source. Edit the model here |
| `core/plant-model.js` | Generated copy for tests and tools. Never edit |
| `tools/extract_model.js` | Makes the copy; `--check` finds differences |

```js
const M = require('./core/plant-model.js')({ seed: 1 });
const p = M.atPowerPlant(1150);      // a plant at 1,150 MW
for (let i = 0; i < 600; i++) M.plantStep(p, 0.1);   // one minute
console.log(p.n, p.Tavg, p.x.pz.P);
```

## Bringing the three models together

1. `plant.js` is the reference.
2. The study app's model runs the same trips, and differences are explained or fixed.
3. Control Room stays simple on purpose, with a label saying what it leaves out.
4. Later, the study app could use the reference model directly.

## Shared files (for M2)

Plain JSON, each with a `schemaVersion`. A reader refuses a version it doesn't know.

**Signals:** one name for each reading.

```json
{ "schemaVersion": 1, "signals": [
  { "id": "rcs.tavg", "name": "Average coolant temperature", "unit": "°C", "min": 0, "max": 360, "concepts": ["heat.balance"] }
] }
```

**Concepts:** the links between lessons and simulators.

```json
{ "schemaVersion": 1, "concepts": [
  { "id": "kin.period", "name": "Reactor period", "lessons": ["kinetics", "m3-3"], "scenarios": ["step-100"] }
] }
```

**Scenarios:** a start, some events and what counts as success.

```json
{ "schemaVersion": 1, "id": "xenon-peak", "title": "Watch the xenon peak",
  "start": { "powerMW": 1150 }, "seed": 1,
  "events": [{ "at": 60, "do": "trip" }],
  "success": [{ "signal": "core.xenon", "passes": "peak", "before": 43200 }],
  "concepts": ["xe.peak"] }
```

**Attempts:** scenario ID, model version, seed, times, score and the learner's answer to "why did that happen?".

## Moving progress without a server

Export writes one file holding progress and attempts, with a checksum. Import checks the version and checksum, shows what will change, then merges using the rules sync already uses. Tokens and keys are never exported.

## How the three parts work together

| | Teaches | Best for |
|---|---|---|
| Study app | Ideas and calculation | Every day, on any device |
| Control Room | Reading instruments, dealing with alarms | Chromebooks and quick drills |
| Critical Point | How the whole plant behaves | A PC with some time |
| Unreal (later) | The same plant in more detail | A stronger PC |
