# Feature acceptance criteria

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** how we know something is finished. Dates are in [DEVELOPMENT_ROADMAP](DEVELOPMENT_ROADMAP.md).

## Anything at all

- It does what its one-sentence description says.
- Its tests pass, and so do all the others.
- Nothing in the [preservation matrix](FEATURE_PRESERVATION_MATRIX.md) has stopped working.
- The document that owns the topic is up to date.
- The owner has reviewed it and can say how it works.

## M0: safe and tidy

- [ ] An adult who knows PCs has checked the P40's power cable and the power supply.
- [ ] Git has the right name on every computer.
- [ ] `critical.src.html.bak` and `snow_edit.txt` are gone, and the build still passes.
- [ ] The sources of `guard.glb`, `shutdown-theme.mp4` and `aurora.jpg` are written down, or they are replaced.
- [ ] A private host is chosen. (Moving can come later.)

## M1: model first

- [x] The model runs without the game, and a check keeps the copy in step.
- [x] At least 10 golden runs (there are 19).
- [x] Kinetics, steam, energy, xenon, decay-heat and cooldown checks pass.
- [x] Decay heat is within 25% of the reference.
- [ ] The large-break fault is fixed, or the accident is marked "under repair".
- [ ] The tests run on GitHub and pass.
- [ ] The simulator has been played for 30 minutes on the owner's PC with the changes.
- [ ] Every constant in M1, M4 and M5 has a source the owner has read.
- [ ] `UNDERSTANDING.md` is written: period and decay heat in the owner's own words, one example worked by hand, and one test the owner wrote.
- [ ] A week later, the owner can still explain it without notes.

Ticks mean done on the `model-first` branch, which has not been merged.

## M2: connected learning

- [ ] Ten concepts each link a lesson, a simulator scenario and a question, in both directions.
- [ ] Progress can be exported to a file and imported on another device with nothing lost.
- [ ] Three scenarios load from scenario files in both browser simulators.
- [ ] Every nuclear lesson at levels 1 to 3 shows a source and a review status.

## M3: Unreal slice

- [ ] The C++ model matches the golden runs.
- [ ] The same run at 30 and 120 frames a second ends in the same state.
- [ ] One room, one board, five live instruments, one alarm and one trend, all from the model.
- [ ] It runs at 30 frames a second or better on the owner's PC.
- [ ] Changing the model's state by hand changes every display that depends on it.
