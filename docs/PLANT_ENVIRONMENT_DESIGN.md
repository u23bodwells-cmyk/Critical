# Plant environment design

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** which places exist, what each one teaches, and the order to build them in Unreal.

## Rule for adding a place

A place is built only if it has something to learn **and** something live from the model. Scenery alone waits.

## Places

| Order | Place | Teaches | Live from the model | In the browser? |
|---|---|---|---|---|
| 1 | Control room | Reading and controlling the plant | Everything | Yes |
| 2 | Turbine hall | Heat to electricity | Shaft speed, power, steam | Yes |
| 3 | Reactor hall | What is in the core, shielding | Pool, crane, dose rate | Yes |
| 4 | Steam generator area | Two loops that never mix | Levels, temperatures | Partly |
| 5 | Cooling water intake | Why stations sit by water | Pumps, temperatures | Partly |
| 6 | Diesel building | Back-up power | Start-up, load | No |
| 7 | Electrical rooms | Where the power goes | Breakers, voltage | No |
| 8 | Workshops, yard | Station life | Little | Yes, outside |

## A fictional station

It is a made-up station in a made-up valley. **Don't copy a real site's layout, security arrangements or equipment positions,** even from public photos.

## Size and feel

- Use real-world scale. Check it against a 1.75 m person.
- Sound does a lot: the turbine hall should be loud, the control room quiet.
- Signs, railings and lighting make a place believable more cheaply than detail does.

## Finding your way

Colour-coded routes, signs that can be read at 10 m, and a map. Fast travel after the first visit.

## Dose and protective kit

Show time, distance and shielding with the dosimeter, using the model's values. Numbers are for teaching and labelled so.
