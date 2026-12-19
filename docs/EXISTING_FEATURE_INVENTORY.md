# Existing feature inventory

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** the list of what exists and where. Decisions about each item are in [FEATURE_PRESERVATION_MATRIX](FEATURE_PRESERVATION_MATRIX.md).

## Study app (`critical.html`, built from `src/`)

| ID | Feature | Where |
|---|---|---|
| S1 | Lessons, cards and player | `src/content`, `0060-player`, `1616-console-player` |
| S2 | Learn page, levels and goals | `0040`, `0200`, `1615` |
| S3 | Review, progress page and weekly chart | `0070`, `0110`, `1617` |
| S4 | Follow-ups, unit tests, level tests, boss tests | `0120`, `0210`, `0220`, `1510` |
| S5 | Exam practice and past paper | `0260`, `0330`, `1340` |
| S6 | Maths gym, practice sessions, problem sheets | `1450`, `1460` |
| S7 | Help: stuck helper, gentler feedback, forgiving marking, spot the wrong step | `0100`, `1070`, `1605`, `1606` |
| S8 | Symbols, equations, glossary, formula sheet | `0050`, `1050`, `1420`, `1440` |
| S9 | Labs inside lessons, quantum lab, lab challenges | `1060`, `1140`, `1260` |
| S10 | Case files (quantum projects) | `1530` to `1596` |
| S11 | Calculator | `0230` |
| S12 | Study timer, weekly plan, revision days, bedtime review | `0240`, `0250`, `0270`, `1390` |
| S13 | XP, badges, rewards, crates, ladders, beat your ghost | `0080`, `0090`, `0290`, `1150`, `1170`, `1400` |
| S14 | Open to a question, just one question, On the go | `0280`, `1490`, `1600` |
| S15 | Saving, sync, storage safety | `0130`, `0320`, `1500` |
| S16 | Looks: Control room, Report card, Legacy, Classic | `1130`, `1610` to `1617` |
| S17 | Memory black hole | `1618`, `orbit.js` |
| S18 | Reactor simulator inside the app | `0140` |
| S19 | Simulator experiments: seven shared scenarios on the reference model (added 19 Dec 2026) | `1205`, `shared/` |

## Critical Point, the 3D plant (`plant.js`)

| ID | Feature |
|---|---|
| P1 | Reactor model: kinetics, feedback, xenon, axial power shape, thermal margins |
| P2 | Plant model: coolant pumps, pressuriser, boron control, steam generators, turbine, grid, electrics, diesels, safety injection, containment |
| P3 | 11 control boards with meters, lamps, switches and controllers |
| P4 | Alarms, alarm guides and alarm response |
| P5 | Checklists: start-up, power ascension, shutdown |
| P6 | Teaching versions of emergency procedures, and the cooldown |
| P7 | Faults, instrument failures and the simulator exam |
| P8 | Teach mode, explain mode, guided tour, "Why did that happen?" |
| P9 | Crisis Shift, graded shifts, Full Shift, Shift Day, weekly challenge, full start-up challenge |
| P10 | Career, XP, ranks, pay, save slots, debrief |
| P11 | Places: control room, corridor, reactor hall, containment, changing lobby, link bridge, turbine hall, yard |
| P12 | Weather, seasons, people, traffic, radio, sound |
| P13 | Multiple monitors |
| P14 | EPR version and a simplified RBMK demonstration |
| P15 | Shutdown film |
| P16 | Admin console |

## Control Room, the 2D simulator (`control-room.html`)

| ID | Feature |
|---|---|
| C1 | Live reactor, plant mimic, readings and trends |
| C2 | Alarms with acknowledge and history |
| C3 | Cold start mission |
| C4 | Alarm-flood drill: feedwater loss, turbine trip, loss of grid, tube leak, small leak |
| C5 | Reactor-trip drill |
| C6 | Speed control, pause and spread across monitors |

## Separate apps and tools

| ID | App | File |
|---|---|---|
| X1 | Main menu | `index.html` |
| X2 | Shift Ready: Python and communication | `shift-ready.html`, `shift-lessons.js` |
| X3 | Aptitude Gym | `aptitude.html` |
| X4 | Career Route | `career.html` |
| X5 | Practicals Lab | `practicals.html` |
| X6 | Homework Timer | `homework.html` |
| X7 | Chain: short cards, stories, skits, runner | `chain.html`, `chain-*.js` |
| X8 | Critical Clash | `arena.js` |
| X9 | Critical Race | `race.html`, `race.js` |
| X10 | Paper Desk | `paper-desk.html` |
| X11 | Prompter | `prompter.html` |
| X12 | Study screens | `screens.html`, `split.html` |
| X13 | Critical Browser for Windows | `browser/` |
| X14 | Critical Focus and Critical Guard | `focus/`, `guard/` |
| X15 | Reminders | `reminders/` |
| X16 | Offline use and installing | `sw.js`, `manifest.webmanifest` |
| X17 | Private lock | `gate.js` |
