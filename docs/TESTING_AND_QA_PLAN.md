# Testing and QA plan

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** which tests exist, how to run them and when they must pass. What the physics tests prove is in [SCIENTIFIC_VALIDATION_PLAN](SCIENTIFIC_VALIDATION_PLAN.md).

## Commands

```bash
python3 tools/build.py --check                # the built app matches src/
node tools/extract_model.js --check           # the tested model matches plant.js
node --test tests/physics/physics.test.js     # physics, under a minute
node tests/physics/golden.js                  # has the model changed?
node tests/run.js                             # the study app, about 25 minutes
```

The first four need only Node and Python. The last needs Playwright.

## When each must pass

| Change to | Must pass |
|---|---|
| `plant.js` | Model copy, physics, golden, and open the simulator by hand |
| `src/` | Build check and the matching browser tests; all of them before merging |
| `control-room.html` or another page | Open it and use it by hand, until it has a test |
| `docs/` | Links work; numbers match the code |

`.github/workflows/tests.yml` runs all five on each push. It has been written but not yet run on GitHub.

## Gaps, most important first

1. An opening test for `plant.js`: loads, steps, no errors. It was done once by hand for this branch.
2. The same for `control-room.html`, plus one drill played through.
3. One opening test for each separate app.
4. Working offline.
5. `lesson-sweep.js` run in full, weekly.

## Rules for tests

- **Fix the time.** The calculator test failed only between 4:45 and 5:45 pm. Any test that meets the clock must set it.
- **Fix the randomness.** Use a seed.
- **Never loosen a pass mark to get a pass.** Change it only with a written reason.
- **A known fault stays visible.** Mark it `todo` with a description. Don't delete it.

## Performance

The plant model takes about 0.016 ms a step, so it will never be what slows the game. Graphics will. Measure frame rate on the real PC before and after any graphics change.
