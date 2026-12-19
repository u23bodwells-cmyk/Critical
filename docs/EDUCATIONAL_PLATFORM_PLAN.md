# Educational platform plan

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** how the learning platform improves. What is taught is in [CURRICULUM_AND_LEARNING_PATHWAYS](CURRICULUM_AND_LEARNING_PATHWAYS.md); how it is checked is in [EDUCATIONAL_ASSESSMENT_PLAN](EDUCATIONAL_ASSESSMENT_PLAN.md).

## Where it stands

There are already 835 lessons, with spaced review, boss tests, case files and labs. **More lessons is not the priority.** The gaps are sources, review, and links to the simulators.

## Improvements, in order

### 1. Sources and a review status for every nuclear lesson

Each lesson gets:

```js
sources: [{ t: 'DOE Fundamentals Handbook, vol. 2', u: 'https://…', part: 'Reactor kinetics' }],
review: { state: 'checked', by: 'owner', on: '2027-02-01' }
```

States: `draft`, `AI-checked`, `checked` (the owner read the source and compared it), `teacher-checked`. The lesson shows its state. Nobody marks a lesson `checked` without opening the source.

Start with nuclear theory and maths levels 1 to 3. At three lessons a week, theory level 1 alone (42 lessons) takes about 14 weeks, so do the ones linked to simulator scenarios first.

### 2. Lessons and simulators that point at each other

A lesson on decay heat ends with "See it happen", which opens a scenario. A scenario's debrief ends with "Why?", which opens the lesson. The links use the concept list in [SIMULATION_ARCHITECTURE](SIMULATION_ARCHITECTURE.md).

### 3. "Explain it" prompts

After a worked example, ask the learner to say why a step works, then show a model answer with two or three points to compare. Research rates self-explanation and mixing topics as moderately useful, and practice testing and spacing as highly useful ([Dunlosky and others, 2013](https://www.whz.de/fileadmin/lehre/hochschuldidaktik/docs/dunloskiimprovingstudentlearning.pdf)). CRITICAL already does the last two.

### 4. Mixed review

Once a week, mix questions from three topics so the learner has to choose the method, not just use it.

### 5. Simpler navigation

Three named routes on the Learn page, with one clear next step. Everything else stays reachable from the menu.

### 6. Accessibility

Aim for WCAG 2.2 level AA. First checks: use every screen with only a keyboard; never show an alarm by colour alone; respect "reduce motion"; enough contrast in the dark look.

## Order

Do 1 and 2 together on five concepts first, as part of M2. Look at whether it helps. Then widen it.

## Who and what

| Improvement | Files | Role | Risk |
|---|---|---|---|
| 1 | `src/content`, player | Curriculum writer, QA | Fake or weak sources: the owner opens each one |
| 2 | `src/content`, both simulators | Web engineer | Links break: test them |
| 3, 4 | Player, review | Web engineer | Lessons get longer: keep it to one prompt |
| 5, 6 | Learn page, looks | Web engineer | Existing users get lost: keep the old paths |
