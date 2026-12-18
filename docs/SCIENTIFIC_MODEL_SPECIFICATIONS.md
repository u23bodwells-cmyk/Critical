# Scientific model specifications

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** the equations, constants, limits, sources and status of every model. Unless it says otherwise, it describes `plant.js` on the `model-first` branch.

**Status words:** *conceptual* (shows the right idea), *quantitative educational* (numbers checked against textbook equations), *independently validated* (compared with real data by someone else). **Nothing is independently validated.**

## Register

| ID | Model | Level | Status |
|---|---|---|---|
| M1 | Point kinetics | A-level and above | Quantitative educational |
| M2 | Reactivity feedback | Undergraduate | Conceptual until its constants have sources |
| M3 | Axial power shape | Undergraduate | Conceptual until checked against an exact case |
| M4 | Iodine and xenon | A-level and above | Quantitative educational |
| M5 | Decay heat | GCSE and above | Quantitative educational |
| M6 | Boiling point of water | A-level | Quantitative educational |
| M7 | Coolant and fuel temperature | A-level | Energy balance checked; constants need sources |
| M8 | Thermal margins | Undergraduate | Conceptual |
| M9 | Rest of the plant | GCSE to A-level | Conceptual |
| M10 | Instruments and faults | All | Conceptual |
| M11 | Large-break accident | Undergraduate | **Faulty** |
| M12 | RBMK demonstration | A-level | Conceptual: two RBMK features added to a PWR |

## M1. Point kinetics

**Represents:** how the number of neutrons, and so the power, changes with time. The whole core is treated as one point.

```
dn/dt   = (ρ − β)/Λ · n + Σ λᵢ cᵢ + S
dcᵢ/dt  = βᵢ/Λ · n − λᵢ cᵢ          (i = 1 to 6)
```

| Symbol | Meaning | Value |
|---|---|---|
| n | Power as a fraction of full power | |
| ρ | Reactivity | 1 pcm = 0.00001 |
| β | Total delayed fraction | 0.006502 |
| βᵢ | Fraction in each group | 0.000215, 0.001424, 0.001274, 0.002568, 0.000748, 0.000273 |
| λᵢ | Decay constant, per second | 0.0124, 0.0305, 0.111, 0.301, 1.14, 3.01 |
| Λ | Neutron generation time | 0.00002 s |
| S | Neutron source | 0.0000011 per second |

**Method:** backward Euler, which stays stable at any step. The step drops to 4 ms above 0.3β and 0.5 ms above 0.7β.

**Assumptions:** β and Λ never change. Real values shift as plutonium builds up.

**Checked:** power 1, 10 and 30 seconds after steps of +50, +100, +200, −100 and −500 pcm is within 2% of the exact solution. The slow period is within 0.4% of the inhour equation from +20 to +300 pcm.

## M2. Reactivity feedback

```
ρ = base + rods + boron + fuel + water + xenon + burn-up + dropped rod
```

| Effect | Value |
|---|---|
| Boron | −9.5 pcm per ppm |
| Fuel temperature (Doppler) | −2.3 pcm per °C |
| Water temperature | −38 + 0.022 × boron (ppm), in pcm per °C |
| Burn-up | −0.42 pcm per MWd/tU |
| Rod bank | Worth × an S-shaped curve of position |

**Limits:** straight-line effects only. **Every value here still needs a source.** This is a good first research job.

## M3. Axial power shape

One-group diffusion solved at 12 heights, updated each step. It gives the top-to-bottom tilt and lets xenon swing between them. There is no side-to-side detail. Still to do: compare with the exact cosine shape, and show that 24 heights give nearly the same answer as 12.

## M4. Iodine and xenon

```
dI/dt = 0.2418·φ − λI·I
dX/dt = 0.0127·φ + λI·I − λX·X − 0.00007·φ·X
```

λI = 0.0000287 and λX = 0.0000209 per second. φ is local power and X is in pcm.

**Checked:** after a trip from full power, xenon peaks between 6 and 12 hours, more than 1.3 times above its steady level.

## M5. Decay heat

**Represents:** heat from fission products after the chain reaction stops.

```
dHᵢ/dt = (fᵢ·n − Hᵢ)/τᵢ          heat = full power × [ n·(1 − Σf) + ΣHᵢ ]
```

| τ (s) | 10 | 100 | 1,000 | 10,000 | 100,000 | 1,000,000 | 10,000,000 |
|---|---|---|---|---|---|---|---|
| f | 0.0111 | 0.0184 | 0.0124 | 0.00791 | 0.00508 | 0.00309 | 0.00176 |

**Reference (Untermyer-Weills),** t seconds after shutdown from T seconds at power:

```
P/P₀ = 0.1(t+10)^−0.2 − 0.087(t+2×10⁷)^−0.2 − 0.1(t+T+10)^−0.2 + 0.087(t+T+2×10⁷)^−0.2
```

| Time after shutdown | Before | Now | Reference (T = 1 year) |
|---|---|---|---|
| 10 seconds | 4.47% | 5.08% | 5.12% |
| 10 minutes | 1.26% | 2.42% | 2.40% |
| 1 hour | 0.45% | 1.56% | 1.57% |
| 3 hours | 0.04% | 1.21% | 1.19% |
| 12 hours | 0.00% | 0.81% | 0.81% |
| 1 day | 0.00% | 0.67% | 0.66% |
| 7 days | 0.00% | 0.34% | 0.33% |

The fit is within 3% from 0 seconds to 30 days. The pass mark is 25%.

**Limits:** a plant set "at power" starts as if it had run for a very long time. A plant started from cold builds its decay heat up slowly, which is right. The formula's constants match [a published calculator](https://www.calculatorcollection.org/en/calculators/nuclear/nuclear-waste-heat/), and the model's test gives the same 1.57% at 1 hour. The original is a 1952 Argonne report, so **check the constants in it**. The formula is an old fit to measurements and its own uncertainty is large, which is another reason for a wide pass mark.

## M6. Boiling point of water

IAPWS-IF97 region 4. Checked against the published values at 0.1, 1 and 10 MPa to within 0.0001 K.

## M7. Temperatures

The core heats the coolant, and the steam generators take heat out according to the temperature difference. One average coolant temperature and one average fuel temperature. **Checked:** at steady full power, heat made and heat removed agree within 1%.

## M8. Thermal margins

The W-3 correlation estimates how close the hottest channel is to film boiling. Peaking factors are simple formulas. Still to do: reproduce one published W-3 example, and warn when conditions are outside the correlation's range.

## M9 to M10. Plant, instruments and faults

Pressuriser, boron control, steam generators, turbine, grid, electrics and containment are simple balances with generic set points. The golden runs show they behave the same each time. That does not show they are right.

**Shutdown cooling:** 0.45 MW per °C for each train, an estimate.

## M11. Large-break accident (faulty)

In the model, the safety injection refills the core so slowly that the cladding overheats from full power. Real plants are designed so that it stays below 1204 °C. The test `after a large break…` is marked as a known fault until this is fixed.

## The other two simulators

- **Study app:** 6 groups with the prompt-jump shortcut, so it can't show the first fraction of a second. Decay heat within 45% of the reference up to a day.
- **Control Room:** 1 group, no xenon, no decay heat. Label it "simplified model".

## Sources

| Used for | Source |
|---|---|
| Kinetics, period, decay heat | [DOE Fundamentals Handbook, Nuclear Physics and Reactor Theory](https://www.navsea.navy.mil/Portals/103/Documents/NNPTC/Radiation/doe_reactor_theory_v1.pdf) |
| Kinetics benchmarks | [arXiv 2406.11822](https://arxiv.org/pdf/2406.11822) |
| Steam tables | [IAPWS R7-97(2012)](https://iapws.org/technical-guidance/release/IF97-Rev.download) |
| Decay-heat formulas | [Untermyer and Weills, 1952](https://www.osti.gov/biblio/4376281) (original); [Argonne TM-26](https://www.rertr.anl.gov/FRRSNF/TM26REV1/TDHEAT.html) (compares formulas) |
| The ANS method | [Argonne SAS documentation, decay heat](https://sas-doc.nse.anl.gov/5.8/Part02/Ch04/decay-heat.html) |
| What teaching simulators are for | [IAEA simulators for education](https://www.iaea.org/topics/nuclear-power-reactors/nuclear-reactor-simulators-for-education-and-training) |

These were found by the research report. Read each one before quoting it in a lesson.
