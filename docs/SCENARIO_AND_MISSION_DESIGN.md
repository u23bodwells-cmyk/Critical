# Scenario and mission design

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** the list of scenarios and how each is built. The file format is in [SIMULATION_ARCHITECTURE](SIMULATION_ARCHITECTURE.md).

## The shape of a good scenario

1. **Predict.** "What will the power do?" The learner commits to an answer.
2. **Do.** The plant runs. Hints are there if asked for.
3. **Notice.** A graph marks the moment that matters.
4. **Explain.** "Why did that happen?"
5. **Link.** Back to the lesson.

One idea for each scenario, and 5 to 15 minutes of real time.

## Build these first

| ID | Title | Concept | Works with |
|---|---|---|---|
| `step-100` | A small push | `kin.period` | Critical Point, study app |
| `trip-watch` | The heat that won't stop | `heat.decay` | Critical Point |
| `xenon-peak` | Nine hours later | `xe.peak` | Critical Point, study app |
| `self-limit` | It levels off by itself | `fb.doppler` | Critical Point, study app |
| `load-follow` | The turbine leads | `fb.moderator` | All three |
| `odd-one-out` | Which meter is lying? | `inst.noise` | Critical Point |
| `big-break` | The biggest pipe breaks | `safe.depth` | Critical Point |
| `first-critical` | Creeping up on critical | `kin.critical` | Critical Point, study app |

**Built (19 December 2026):** all eight are in `shared/scenarios/`, tested by `tests/physics/scenarios.test.js`, and playable in the study app under Learn → Simulator experiments (`src/app/1205-scenarios.js`). They run on the reference model, not the study app's smaller one.

## Example: The heat that won't stop

- **Start:** full power, steady.
- **Predict:** "The rods drop. One hour later, how much heat is the fuel still making? 0%, 0.15%, 1.5% or 15%?"
- **Do:** trip the reactor and speed up time.
- **Notice:** the model gives about 1.6% at 1 hour, which is about 53 MW from a 3,411 MW core.
- **Explain:** "The chain reaction stopped. Where is the heat coming from?"
- **Full marks:** fission products are still decaying, each at its own rate, so the plant must be cooled for days.

## Existing missions

All stay as they are: the checklists, 12 faults, 5 instrument failures, alarm-flood drills, Crisis Shift, graded shifts, Full Shift and Shift Day. Add an Explain step to each fault first. **Done:** clearing a fault that was in for a minute asks “Why did that happen?” (`EXPLAIN` in `plant.js`).

**Large break:** fault A3 in the [audit](COMPLETE_REPOSITORY_AUDIT.md) is fixed, so `big-break` is no longer held back.

## Rules

- Teaching versions only. No real plant's procedures, set points or site details.
- Real accidents are told with care for the people involved, and with sources.
- Losing must teach something: every bad ending explains why.
