# Educational assessment plan

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** how CRITICAL decides that someone has learnt something.

## What exists

Quick checks, follow-ups, unit tests, end-of-level tests, boss tests, exam questions with mark schemes, spaced review, and grading in the simulator's shifts.

## What "secure" means

A concept is **secure** when all three are true:

1. At least 80% on questions about it, on two different days a week or more apart.
2. One "explain it" answer that covers the key points.
3. If it has a scenario, that scenario passed without hints.

It drops back to **review** after two wrong answers in a row. Earned XP is never taken away.

## Marking an explanation

| Points | Means |
|---|---|
| 0 | Names the thing only: "It's xenon" |
| 1 | Says what happens: "Xenon goes up after a trip" |
| 2 | Says why: "Iodine is still decaying into it, and no neutrons are left to remove it" |
| 3 | Says what follows: "So the reactor is harder to restart for a day or so" |

The learner marks their own against a model answer. An AI can suggest a mark but must say why, and the learner can overrule it.

## Marking a scenario

- **Outcome** (40%): did the plant end up safe and steady?
- **Understanding** (40%): the debrief question, marked as above
- **Control** (20%): were the limits kept?

Speed earns nothing, because rushing is a bad habit to teach.

## Practicals

Each practical asks for a prediction first, then a method, results, a graph with uncertainty, and a conclusion. Check the list against the exam board's required practicals.

## The owner's own assessment

For each milestone, `UNDERSTANDING.md` gets one page in the owner's own words, one example worked by hand with a photo, one test the owner wrote, and a five-minute recorded explanation. AI can ask questions about it but not write it.

## Checking the assessment itself

If nearly everyone gets a question right first time, or nearly nobody does, look at the question. Keep the old wording so that progress stays comparable.
