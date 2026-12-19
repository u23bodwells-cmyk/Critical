# Master project vision

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** what CRITICAL is for, who it is for, and what it will not do.

## Purpose

CRITICAL teaches nuclear science well enough that a learner can explain it, calculate with it and see it happen in a simulator. It starts at GCSE and runs to undergraduate reactor physics.

It is one project with three parts:

| Part | Job | State today |
|---|---|---|
| Learning platform | Teaches and checks understanding | Working: 280 units, 835 lessons |
| Browser simulators | Let the learner try the physics on any computer | Working: one 2D control room, one 3D plant |
| Unreal Engine plant | A more detailed place to explore, driven by the same model | Not started |

The learning platform matters as much as the simulators. Every simulator feature should link to something the learner can study.

## Who it is for

First, its owner, who is aiming for a career in reactor operations or nuclear engineering. Later, perhaps, other GCSE and A-level students.

## Principles

1. **The physics comes first.** A display shows what the model calculates, or it isn't there.
2. **Say how good the model is.** Every model is labelled conceptual, quantitative educational or independently validated. Nothing is independently validated today.
3. **Nothing disappears by accident.** See [FEATURE_PRESERVATION_MATRIX](FEATURE_PRESERVATION_MATRIX.md).
4. **The owner understands it.** A milestone is finished when the owner can explain it, not when the code runs.
5. **School, sleep and breaks come before the project.**
6. **No surprise costs.** Nothing that costs money is switched on without the owner's approval.

## What it is not

CRITICAL is an educational simulator. It is not operator training, safety-critical software or a qualification. Its checklists are simplified teaching versions and must never be used on a real plant.

## What success looks like

- A learner can go from a lesson on xenon to a simulator run that shows it, and back to a question that checks it.
- Anyone can run one command and see which physics checks pass.
- The owner can talk through any part of the model without notes.
