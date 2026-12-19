# Development roadmap

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** the order of work and how long it might take. What "finished" means is in [FEATURE_ACCEPTANCE_CRITERIA](FEATURE_ACCEPTANCE_CRITERIA.md).

## Time

Plan for 8 to 10 hours a week in term time and up to about 20 in holidays. Schoolwork, sleep and days off come first. Before exams, stop: the plan waits.

There is no good published data on how long projects like this take one person. These are judgements, not promises.

| Milestone | At 8 to 10 h a week | Confidence |
|---|---|---|
| M0 Safe and tidy | 1 to 2 weeks | High |
| M1 Model first | 3 to 7 weeks from here | Medium |
| M2 Connected learning | 6 to 10 weeks | Medium |
| M3 Unreal slice | 3 to 6 months | Low |
| M4 More of the plant | Decide after M3 | None yet |

M1 was estimated at 6 to 10 weeks. Much of its code is now written, but the parts only the owner can do are not.

## Against the first estimates

| Goal | First estimate | Now |
|---|---|---|
| Impressive demonstration | 4 to 8 months | **The browser simulator already is one.** An Unreal one: about 7 to 12 months |
| Substantial platform and simulator | 12 to 24 months | 18 to 30 months |
| Fuller release | 18 to 36 months or more | 36 months or more |

## First days back at the PC

| Step | Time | What |
|---|---|---|
| 1 | Before switching on | Adult check of the P40 power cable and power supply |
| 2 | 15 min | Set your git name and email |
| 3 | 20 min | Apply the branch and run the four quick tests |
| 4 | 30 min | Play the simulator: trip from full power and watch decay heat |
| 5 | 30 min | Read decisions 1 to 6; accept, change or reject each |
| 6 | Another day | Start `UNDERSTANDING.md` |

## M1, what is left

1. ~~Understand and settle the large-break fault.~~ Done: phase model, [notes](notes/A3-large-break.md).
2. Find sources for the constants. Partly done: see the “Not checked” rows in [MODEL_SOURCES](MODEL_SOURCES.md).
3. ~~Add an opening test for `plant.js`.~~ Done: `tests/e2e/simulators-open.js`.
4. ~~Get the tests running on GitHub.~~ Done: the Tests workflow runs on every push.
5. Write `UNDERSTANDING.md` (the owner's own explanations).

## M2

Ten concepts end to end, rather than a hundred half-done. Suggested first five: period, delayed neutrons, xenon peak, decay heat, temperature feedback.

**Started (19 December 2026):** every one of the ten concepts has a scenario, playable in the study app with predict, watch, notice, explain and a link back to the lessons. All ten concepts now have one (`first-critical` covers `kin.critical` with a 1/M plot), and a finished lesson in a linked unit offers its experiment on the done screen.

## M3

Don't start until M1 is finished and the hardware question in [RISKS_AND_DEPENDENCIES](RISKS_AND_DEPENDENCIES.md) has an answer. Learn Unreal with a small practice project first.

## If time runs short

Drop from the bottom: M3, then extra concepts, then polish. Never drop the tests or the understanding.
