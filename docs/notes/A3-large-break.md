# A3: the large-break accident

> 18 December 2026. Findings and options. **Nothing here is approved or merged.** Fault A3 in the [audit](../COMPLETE_REPOSITORY_AUDIT.md).

## What happens now

A double-ended break of a cold leg, from full power, with every safety pump working:

| Time | Coolant pressure | Void in the loops | Safety injection | Cladding |
|---|---|---|---|---|
| 10 s | 22 bar | 47 m³ | 170 m³/h | 311 °C |
| 2 min | 17 bar | 55 m³ | 170 m³/h | 273 °C |
| 10 min | 7 bar | 74 m³ | 570 m³/h | 561 °C |
| 20 min | 8 bar | 90 m³ | 520 m³/h | 1,252 °C (core damage) |
| 60 min | 10 bar | still rising | falling | 7,121 °C |

## Why

1. **The loops never get down to containment pressure.** After blowdown the model holds coolant pressure at the boiling pressure of the hot core water, as if the system were sealed. That is right for a small leak, but a large break is a hole of about 0.4 m²: steam leaves as fast as it is made, and pressure falls to a bar or two within about a minute.
2. **So the break keeps pushing water out** (about 480 m³/h) at the same rate the pumps put it in, and the low-pressure pumps never reach full flow (they need the pressure below about 4 bar).
3. **The cladding has no ceiling.** Once the core is uncovered it heats at 2 to 3 °C a second for ever. Real fuel melts at about 2,800 °C.

Correct decay heat (fault A1) makes it worse because there is more heat to remove, but it is not the cause.

## What was tried (branch `lbloca-try`, not merged)

| Try | Result |
|---|---|
| Large break vents to 1 bar above containment straight away | Blowdown is cut short, the core never uncovers, then the loops refill completely: wrong both ways |
| Vent only below accumulator pressure (44 bar), and keep the loops above the break empty (40 m³ of void) | Pressure 1.4 bar by 35 s, accumulators and pumps refill the vessel. But the core never uncovers, so the cladding peaks at about 340 °C. A real plant reaches roughly 800 to 1,100 °C. The 40 m³ is my choice and decides the answer |

The model's cladding only heats when the water level falls below the core. What really heats the fuel in a large break is missing: the fuel dries out during blowdown even before the level drops, and is quenched again as water refloods from the bottom.

## Options for you to choose from

1. **A small phase model for the large break only** (recommended). Blowdown, refill and reflood as three stages with times and heat-up rates taken from published teaching sources for a four-loop plant, so the cladding peaks below 1,204 °C with every pump working and above it when pumps are lost. About a day's work plus tests. Honest, because each number has a source.
2. **Keep the current model and label it.** Hold back the large-break scenario (already the plan) and say in the game that this fault is not modelled well yet.
3. **Tune constants until it looks right.** Not recommended: the answer would be chosen, not calculated.

Whichever you choose, the 2,800 °C ceiling on the cladding should go in, because 7,000 °C teaches something false.

## Also found

- The low-pressure pumps (RHR) give 300 m³/h each. A typical four-loop plant's are roughly two to three times that. Needs a source before changing.
