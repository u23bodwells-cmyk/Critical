# Feature preservation matrix

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** the decision for each feature. IDs and locations are in [EXISTING_FEATURE_INVENTORY](EXISTING_FEATURE_INVENTORY.md).

**Rule:** nothing is removed or replaced without an accepted entry in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md). Unreal Engine work replaces none of these.

"Condition" separates what was tested from what was only seen to exist.

| ID | Purpose | Condition | Decision | Next improvement | How it is tested |
|---|---|---|---|---|---|
| S1 to S3 | Teach and track | Browser tests pass | Keep, improve | Sources and review status for each lesson | `tests/run.js`, lesson sweep |
| S4 to S6 | Check understanding | Browser tests pass | Keep, improve | Mixed-topic review | Existing tests |
| S7 to S9 | Help and explore | Browser tests pass | Keep | None planned | Existing tests |
| S10 | Longer projects | Browser tests pass | Keep | Build one nuclear case file | `case-files*.js` |
| S11 | Calculate | Tests pass | Keep, fix | Done: the reminder moves to the top while the calculator is open | `calculator.js`, `reminder-clear.js` |
| S12 | Plan time | Partly tested | Keep | None planned | `study-smart.js`, `theory-pacing.js` |
| S13 | Motivate | Partly tested | Keep | Owner to review whether crates help learning | `rewards-habits.js` |
| S14 | Make starting easy | Tests pass | Keep | None planned | `open-to-question.js`, `on-the-go.js` |
| S15 | Protect progress | Tests pass | Keep, improve | Export and import a progress file | `storage-safety.js`, `others-days.js` |
| S16, S17 | Look and memory view | Not tested | Keep | Keyboard and contrast check | Screenshots |
| S18 | Lesson reactor | Physics tests pass on decay heat | Keep, improve | Compare with the reference model | `physics.test.js` |
| P1, P2 | Reactor and plant | Physics tests pass, one known fault | Keep, fix | Large-break refill | `physics.test.js`, `golden.js` |
| P3 to P6 | Operate and learn | Opens without errors; not tested further | Keep | Link boards to lessons | Opening test to write |
| P7 | Practise faults | 12 faults run on the model | Keep | One scenario file per fault | Golden runs |
| P8 | Explain | Not tested | Keep, improve | Concept links | To write |
| P9, P10 | Game modes | Not tested | Keep | None planned | To write |
| P11, P12 | Place | Opens without errors | Keep | None: no more scenery until M2 is done | Screenshots |
| P13 to P16 | Extras | Not tested, except EPR at full power | Keep | Record the film's source | Golden run `epr-full-power-1h` |
| C1 to C6 | Simple simulator for any device | Not tested | Keep | Label it "simplified model"; add tests | To write |
| X1 to X7 | Separate apps | Menu links tested only | Keep | One opening test each | `menu-deep-link.js`, to write |
| X8, X9 | Quiz games | Not tested | Keep | Store PeerJS in `vendor/` | To write |
| X10, X11 | Side apps | Not tested | Keep | Leave out of the portfolio story | To write |
| X12 to X15 | Study setup | Browser has its own self-test | Keep | None planned | `browser.yml`, by hand |
| X16 | Work offline | Not tested | Keep | Offline test | To write |
| X17 | Keep others out | Works as a screen, not as security | Keep until private hosting exists | Replace with real sign-in | By hand |
