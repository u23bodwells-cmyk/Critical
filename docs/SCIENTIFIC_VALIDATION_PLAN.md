# Scientific validation plan

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** how the physics is checked and what each label means. Equations are in [SCIENTIFIC_MODEL_SPECIFICATIONS](SCIENTIFIC_MODEL_SPECIFICATIONS.md).

## Two different questions

- **Verification:** are the equations solved correctly? Compare the code with an exact answer.
- **Validation:** are they the right equations for a real plant? Compare the model with measured data.

CRITICAL does verification. It has done no validation, and probably can't without plant data. Saying so is part of being credible.

## Three kinds of check

| Check | Question | File |
|---|---|---|
| Physics tests | Is it right against a textbook? | `tests/physics/physics.test.js` |
| Golden runs | Has it changed? | `tests/physics/golden.js`, `tests/golden/plant.json` |
| Comparison by hand | Does it behave like other teaching simulators? | Written notes |

A golden run only says "same as before". The old decay-heat fault would have passed every golden run.

## Physics checks

| Check | Pass mark | Result |
|---|---|---|
| Power after a step in reactivity (5 sizes) | Within 2% of exact | Pass |
| Boiling point at 3 pressures | Within 0.0001 K | Pass |
| Boiling point and pressure undo each other | Within 0.001 bar | Pass |
| Hotter fuel or water lowers reactivity | Sign | Pass |
| Heat in equals heat out at full power | Within 1% | Pass |
| Xenon peak after a trip | 6 to 12 hours | Pass |
| Decay heat, 10 s to 7 days | Within 25% | Pass, after the fix |
| Decay heat in the study app, to 1 day | Within 45% | Pass |
| Cooldown from 175 to 60 °C | Within 24 h, under 55 °C an hour | Pass: 21 h, 53 °C an hour |
| Old saved games load | Full decay heat restored | Pass |
| Large break | Cladding below 1204 °C | **Fails: known fault** |
| Same seed, same run | Exact | Pass |

## Next checks to write

1. Axial shape against the exact cosine, then 12 heights against 24.
2. One published W-3 example.
3. The ramp and zigzag cases in [arXiv 2406.11822](https://arxiv.org/pdf/2406.11822).
4. Water in the primary circuit: what goes in, minus what comes out, equals the change.
5. The study app's model and `plant.js` on the same trip, with the differences explained.

## Changing a golden run

1. Write down what you expect to move, and which way.
2. Run `node tests/physics/golden.js` and compare.
3. Explain every surprise.
4. The owner approves. Then run it with `--update` and commit the new numbers with the change that caused them.

## Moving up a label

- **To quantitative educational:** every constant has a source, at least one test against an exact or published answer passes, and the limits are written down.
- **To independently validated:** someone outside the project has compared it with real data and their report is linked. Not a goal for now.
