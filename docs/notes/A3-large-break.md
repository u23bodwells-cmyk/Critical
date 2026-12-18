# A3: the large-break accident

> 18 December 2026. The owner chose option 1 (a small phase model). Built on branch `lbloca-phase`. Fault A3 in the [audit](../COMPLETE_REPOSITORY_AUDIT.md).

## What was wrong

A double-ended break of a cold leg, from full power, with every safety pump working:

| Time | Coolant pressure | Void in the loops | Safety injection | Cladding |
|---|---|---|---|---|
| 10 s | 22 bar | 47 m³ | 170 m³/h | 311 °C |
| 10 min | 7 bar | 74 m³ | 570 m³/h | 561 °C |
| 20 min | 8 bar | 90 m³ | 520 m³/h | 1,252 °C (core damage) |
| 60 min | 10 bar | still rising | falling | 7,121 °C |

1. **The loops never fell to containment pressure.** After blowdown the model held coolant pressure at the boiling pressure of the hot core water, as if the system were sealed. Right for a small leak, wrong for a hole of about 0.4 m².
2. **So the break kept pace with the pumps** and the core never refilled.
3. **The cladding had no ceiling**, and it only heated when the water level fell. What really heats the fuel in a large break was missing: the fuel dries out during blowdown, and is quenched again as water refloods from the bottom.

## What was built

| Part | What it does | Where its numbers come from |
|---|---|---|
| Pressure | Below accumulator pressure (44 bar) a large break vents, so the loops settle about 1 bar above containment | Physics: the hole is far bigger than the steam being made |
| Hot rod | One rod at the hottest spot: pellet stored heat, decay heat, cladding that lags the pellet by 4.4 s | 17×17 fuel dimensions, UO₂ and Zircaloy densities and heat capacities, pellet conductivity 3 W/m K |
| Blowdown | Water and steam still rush past, so some cooling, until the loops are near containment pressure | Cooling **tuned** (1,500 W/m² K) |
| Refill | Accumulators and pumps fill the space below the core; one loop's share spills out of the break; almost no cooling | Volume **tuned** (12 m³) |
| Reflood | A quench front climbs the core at a speed set by injection less boil-off, capped because the excess spills out; some cooling above the front | Cap **tuned** (3 cm/s), cooling **tuned** (40 W/m² K); boil-off from decay heat ÷ latent heat |
| Ceiling | Nothing goes above 2,800 °C, where the fuel melts; core damage is still flagged at 1,204 °C | Melting point of UO₂ |

### How the four tuned numbers were set

Against one published analysis of a typical four-loop plant: a Los Alamos TRAC calculation of a double-ended cold-leg break ([OSTI 5338200](https://www.osti.gov/servlets/purl/5338200)). It gives a blowdown peak of about 950 K, the lower plenum refilled at 36 s and the whole core quenched at 175 s.

| | Published | Model |
|---|---|---|
| Blowdown peak | about 950 K | 943 K |
| Lower plenum refilled | 36 s | 36 s |
| Whole core quenched | 175 s | 172 s |
| Peak cladding | — | 943 K (670 °C) |

For comparison, the LOFT experiment L2-5 measured 1,078 ± 13 K ([NUREG/IA-0045](https://www.nrc.gov/reading-rm/doc-collections/nuregs/agreement/ia0045)). LOFT was a much smaller test reactor, so it is a check on the size of the number, not a target. The NRC's description of the three phases is in [ML103120151](https://www.nrc.gov/docs/ML1031/ML103120151.pdf).

Tuning to a published result is how simple models are normally calibrated. It is different from option 3 (tuning until it *looks* right), because the targets were fixed before tuning and come from outside.

### What the model predicts, untuned

These were **not** used for tuning. They show whether the model teaches the right lesson.

| Case | Peak cladding | Result |
|---|---|---|
| Every safety system | 943 K | Safe; whole core quenched at 172 s |
| One pump train lost | 947 K | Safe; quench takes 288 s |
| No accumulators | 1,232 K (959 °C) | Refill takes 97 s instead of 36 s; much hotter, near the limit |
| No pumped injection | Fuel melts | The accumulators quench the core, then it boils dry |

So: the accumulators get water in fast, and the pumps keep it there. Each case is a test in `tests/physics/physics.test.js`.

## Limits (say these in the game)

- One rod and one quench front. No zirconium-steam reaction (which adds heat above about 1,000 °C), no top-down quench, no steam binding.
- The tuned numbers stand in for physics the model does not have. They match one analysis of one plant type.
- The low-pressure pumps (RHR) give 300 m³/h each. A typical four-loop plant's are roughly two to three times that. Needs a source before changing; changing it would mean re-tuning.

## Earlier tries (branch `lbloca-try`)

Venting straight away cut blowdown short; venting below 44 bar with the loops above the break kept empty never uncovered the core. Neither had the missing physics above.
