# Complete repository audit

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** what was found in the repository at commit `7657ff0` (17 December 2026). It is a snapshot, so it is not updated when things change.

## How it was done

The repository was cloned, the app was loaded in a browser and its units counted, the tests were run, and the reactor models were run on their own. `plant.js` was read in full for its model section (lines 21 to 463) and by section headings for the rest. The lesson text was sampled, not read in full. Each page other than the study app was identified from its title, headings and code, not used from start to finish.

## Size

407 tracked files, about 41 MB, 554 commits since 29 October 2026. By author name: 403 Claude, 117 the owner's account, 34 "Your Name" (git was not set up on one computer).

## How it is built

- A static site: no server and no framework, installable as an app.
- `src/app` (features) and `src/content` (lessons) are joined in the order given by `src/manifest.json` into one script by `tools/build.py`, then split into `app/part-N.txt` for loading.
- Everything shares one scope. New features often wrap an older function and replace it, so order matters.
- Progress is saved in `localStorage` under keys starting `critical_`, with a backup copy in IndexedDB. It can sync through a private GitHub gist or a Google Apps Script.

## Three reactor models

| | Study app | Control Room | Critical Point |
|---|---|---|---|
| File | `src/app/0140-reactor-simulator-core.js` | `control-room.html` | `plant.js` |
| Delayed neutron groups | 6 | 1 | 6, plus a source |
| Method | Prompt jump | Prompt jump | Backward Euler, smaller steps when fast |
| Xenon | Yes | No | Yes, at 12 heights in the core |
| Decay heat | 4 groups | None | 3 groups, faulty |
| Rest of plant | Simple | Simple | Detailed |

They share no code, so a fix to one doesn't reach the others.

## Faults found

| # | Fault | Evidence | State on the `model-first` branch |
|---|---|---|---|
| A1 | Decay heat in `plant.js` dies away far too fast | 0.45% of full power at 1 hour, 0.04% at 3 hours; about 1.6% and 1.2% expected | Fixed |
| A2 | Shutdown cooling was sized around A1 | With A1 fixed alone, the plant stuck near 100 °C | Fixed with A1 |
| A3 | Large-break accident: core refills too slowly | From full power, cladding passed 1204 °C at about 28 minutes even with the old decay heat and all safety injection running | **Fixed** with a small phase model (blowdown, refill, reflood) tuned to a published four-loop analysis: peak 943 K with every system working. See [notes/A3-large-break.md](notes/A3-large-break.md) |
| A4 | `open-to-question.js` test failed | The private lock blocked the test's browser | Test fixed |
| A5 | `calculator.js` test failed | It ran between 4:45 and 5:45 pm, when the study reminder covers the calculator's bottom keys | Test fixed. The overlap also happened to a real user on a phone: fixed, reminder moves to the top while the calculator is open (`reminder-clear.js`) |
| A6 | No tests for either simulator or any physics | No file in `tests/` loaded them | Physics tests added; interface tests still missing |
| A7 | No automatic testing when code is pushed | The only workflow builds the Windows browser | Workflow written, not yet run on GitHub |

## Other findings

- **Privacy.** The repository is public and `gate.js` runs in the visitor's browser, so anyone can read the source. Real privacy needs private hosting. See decision 2 in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).
- **Saved keys.** An AI key or sync token can be stored in `localStorage`, which any script on the page can read.
- **Files with unclear rights.** `models/people/guard.glb` is the Soldier model from the three.js examples (a Mixamo character). `media/shutdown-theme.mp4` and the photo `models/aurora.jpg` have no source recorded.
- **Stray files.** `critical.src.html.bak` (3 MB) and `snow_edit.txt`.
- **Outside dependency.** `race.js` loads PeerJS from unpkg.com when a race starts.
- **No README**, and no description of any model before this set of documents.
- A pattern search found no passwords or keys in the files. The commit history was not searched.

## Tests

37 browser test files. On first run 34 passed and 2 failed (A4, A5). Both now pass. `lesson-sweep.js` was not run.
