# UI and control room design

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** how readings, controls and alarms look and behave in every version. Colours and type for the app's Control room look stay in [DESIGN-control-room](DESIGN-control-room.md).

## Rules for a display

1. It shows a value from the model, with a unit.
2. It shows its normal range.
3. It shows the trend where the trend matters more than the number.
4. A failed instrument can read wrongly, and the learner can find out.
5. The same reading has the same name everywhere.

## Alarms

| State | Looks like | Sound |
|---|---|---|
| New | Fast flash, with an icon | Yes |
| Acknowledged | Steady | No |
| Cleared but not reset | Slow flash | Short tone |
| Normal | Dark | No |

- The first alarm of a group is marked "first", because it is the best clue.
- Priority is shown by position and words as well as colour.
- A flood can be filtered to the few that matter. That is a lesson in itself.

## Controls

- Show what a control will affect before it is used.
- Serious actions need a second press.
- Every control works by mouse, touch and keyboard.

## Boards

The 11 boards in `plant.js` are the master layout: safety injection and containment; cooling water and air; chemical and volume control; pressuriser; reactor coolant; **reactor (centre)**; steam generators and feedwater; main steam and condenser; turbine; generator and grid; electrics and diesels.

Any Unreal control room uses the same order and names, so skills carry over.

## Helping learners

- **Teach mode:** names and one-line explanations on request.
- **Why?** On any alarm: what it means, what usually causes it, and which lesson covers it.
- **Model label:** one tap shows how good the model is and what it leaves out.

## Accessibility checks

Keyboard only, no colour-only meaning, text at 200%, reduced motion, sound off.

**Fixed:** the study reminder used to cover the bottom keys of the calculator on a phone (4:45 to 5:45 pm, 6 pm, 8 pm). It now moves to the top while the calculator is open; `reminder-clear.js` checks this in every look.
