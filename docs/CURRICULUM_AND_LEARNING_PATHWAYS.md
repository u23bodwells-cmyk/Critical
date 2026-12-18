# Curriculum and learning pathways

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** what is taught, in what order, and the concept list. The unit list below was read from the app itself on 18 December 2026.

## Three pathways

| Pathway | Starts with | Goes through | Ends with |
|---|---|---|---|
| **1. Foundations** | GCSE physics, chemistry and maths | Nuclear theory level 1 | "I can explain how a nuclear power station works" |
| **2. Reactor physics** | A-level maths and physics, calculus | Nuclear maths levels 1 to 5, nuclear theory levels 2 and 3 | "I can calculate a reactor period and explain xenon" |
| **3. Advanced** | Pathway 2 | Levels 6 and 7, quantum | "I can describe how real reactor codes work and what they leave out" |

School exams come first. If a GCSE topic and a nuclear topic compete for an evening, the GCSE topic wins.

## First ten concepts (for M2)

| Concept | Lesson units | Simulator moment | Can you…? |
|---|---|---|---|
| `kin.period` | `kinetics`, `m3-3` | Pull rods a little and time the rise | Find the period from a graph |
| `kin.delayed` | `kinetics`, `m5-1` | Compare a small and a large rod pull | Say why 0.65% of neutrons matter so much |
| `kin.critical` | `statics`, `m3-4` | Plot 1/M during start-up | Predict when it goes critical |
| `fb.doppler` | `t3-1`, `m5-2` | Power levels off by itself at low power | Explain why it is self-limiting |
| `fb.moderator` | `t3-1` | Raise turbine load and watch reactor power follow | Trace cause to effect |
| `xe.peak` | `t3-2` | Trip, then speed up time for 9 hours | Explain why xenon rises after shutdown |
| `heat.decay` | `thermo`, `m5-5` | Trip, then lose the pumps | Estimate the heat after 1 hour |
| `heat.balance` | `heat`, `m3-5` | Compare reactor heat with electricity | Work out the efficiency |
| `safe.depth` | `th8` | Any fault, counting the layers | Name the barriers |
| `inst.noise` | `th12` | One faulty channel | Decide which instrument to believe |

## Links to school

GCSE and A-level units should be checked against the exam board's own specification, not from memory. Physics is planned with Edexcel.

## Careers

The routes in `career.html` need checking against current pages. Starting points: the [Nuclear reactor desk engineer](https://skillsengland.education.gov.uk/apprenticeships/st0784-v1-0) standard, and the [Nuclear scientist and nuclear engineer](https://findapprenticeshiptraining.apprenticeships.education.gov.uk/Apprenticeship/Standard/47/nuclear-scientist-and-nuclear-engineer) degree apprenticeship.

## Every unit in the app today

### Nuclear maths, level 1 (10 units, 55 lessons)

- **Level 1:** Maths for operators (`maths`); Energy and matter (`energy`); Atomic and nuclear physics (`nuclear`); Reactor theory (`statics`); Reactor kinetics (`kinetics`); Thermodynamics (`thermo`); Heat transfer and fluid flow (`heat`); Radiation protection (`radiation`); Plant systems (`plant`); The operator (`operator`)

### Nuclear theory (41 units, 123 lessons)

- **Level 1:** The big picture (`th1`); Atoms and radiation (`th2`); Fission and the chain reaction (`th3`); Fuel and the core (`th4`); Controlling the reactor (`th5`); The primary circuit (`th6`); Steam, turbine and the sea (`th7`); Safety: defence in depth (`th8`); Radiation and people (`th9`); In the control room (`th10`); Reading plant diagrams (`th11`); Instruments and control loops (`th12`); Electrical systems (`th13`); Preventing human error (`th14`)
- **Level 2:** Inside the nucleus (`t2-1`); How neutrons interact (`t2-2`); The neutron life cycle (`t2-3`); Heat, steam and energy (`t2-4`); Materials and water chemistry (`t2-5`)
- **Level 3:** Reactivity coefficients (`t3-1`); Xenon and samarium (`t3-2`); Core limits and technical specifications (`t3-3`); Plant transients (`t3-4`); Emergency procedures (`t3-5`)
- **Level 4:** Deeper nuclear physics (`t4-1`); Neutron spectra and breeding (`t4-2`); Two-phase flow and boiling (`t4-3`); Structural materials (`t4-4`); Radiation protection science (`t4-5`)
- **Level 5:** Core design and fuel management (`t5-1`); Deterministic safety analysis (`t5-2`); Probabilistic safety assessment (`t5-3`); Severe accidents (`t5-4`); Fuel cycle and the future (`t5-5`)
- **Level 6:** Fast reactors and breeding (`t6-1`); Fusion energy (`t6-2`); Waste and decommissioning (`t6-3`); Quantum in the reactor (`t6-4`)
- **Level 7:** Advanced reactors (`t7-1`); Licensing and safeguards (`t7-2`); Nuclear beyond electricity (`t7-3`)

### Nuclear maths, levels 2 to 7 (26 units, 78 lessons)

- **Level 2:** Rearranging and graphs (`m2-1`); e and natural logarithms (`m2-2`); Differentiation (`m2-3`); Integration (`m2-4`); Nuclear numbers (`m2-5`)
- **Level 3:** k and reactivity (`m3-1`); Rod and boron worth (`m3-2`); Period and startup rate (`m3-3`); Approach to criticality (`m3-4`); Plant heat balance (`m3-5`)
- **Level 4:** Differential equations (`m4-1`); Flux and reaction rates (`m4-2`); Neutron diffusion (`m4-3`); Heat conduction in fuel (`m4-4`); Fluid flow (`m4-5`)
- **Level 5:** Point kinetics (`m5-1`); Feedback and excursions (`m5-2`); Two-group diffusion and reflectors (`m5-3`); Reliability and risk (`m5-4`); Decay heat and heat-up (`m5-5`)
- **Level 6:** Neutron transport (`m6-1`); Depletion and the Bateman equations (`m6-2`); Monte Carlo methods (`m6-3`)
- **Level 7:** Numerical reactor models (`m7-1`); Sensitivity and uncertainty (`m7-2`); Coupled dynamics and stability (`m7-3`)

### Calculus (65 units, 195 lessons)

- **Level 1:** Functions and graphs (`c1-1`); Powers and indices (`c1-2`); Gradient of a straight line (`c1-3`); Rates of change on curves (`c1-4`)
- **Level 2:** From chords to tangents (`c2-1`); First principles and notation (`c2-2`); The power rule (`c2-3`); Using the derivative (`c2-4`)
- **Level 3:** Stationary points (`c3-1`); Calculus for real problems (`c3-2`); eˣ, ln x, sin and cos (`c3-3`); Chain, product and quotient rules (`c3-4`)
- **Level 4:** Undoing differentiation (`c4-1`); Definite integrals and area (`c4-2`); Standard integrals (`c4-3`); Substitution and by parts (`c4-4`)
- **Level 5:** Differential equations (`c5-1`); Radioactive decay (`c5-2`); Reactor period (`c5-3`); Numerical methods and energy (`c5-4`)
- **Level 6:** What a limit really is (`c6-1`); Continuity and infinity (`c6-2`); L'Hôpital and the big theorems (`c6-3`)
- **Level 7:** Implicit differentiation (`c7-1`); Related rates (`c7-2`); Inverses and approximation (`c7-3`)
- **Level 8:** Trig integrals (`c8-1`); Partial fractions (`c8-2`); Improper integrals (`c8-3`)
- **Level 9:** Areas between curves (`c9-1`); Volumes of revolution (`c9-2`); More applications (`c9-3`)
- **Level 10:** Sequences and geometric series (`c10-1`); Convergence tests (`c10-2`); Power and Taylor series (`c10-3`)
- **Level 11:** Parametric curves (`c11-1`); Polar coordinates (`c11-2`); Vectors in 3D (`c11-3`)
- **Level 12:** Functions of several variables (`c12-1`); Partial derivatives (`c12-2`); Gradient and optimisation (`c12-3`)
- **Level 13:** Double integrals (`c13-1`); Triple integrals (`c13-2`); Centres of mass and the Jacobian (`c13-3`)
- **Level 14:** Vector fields, div and curl (`c14-1`); Line integrals (`c14-2`); Green, Stokes and Gauss (`c14-3`)
- **Level 15:** Working with complex numbers (`mq15-1`); Powers, roots and complex functions (`mq15-2`)
- **Level 16:** Matrices and systems (`mq16-1`); Eigenvalues and vector spaces (`mq16-2`)
- **Level 17:** Ordinary differential equations (`mq17-1`); Boundary values and special functions (`mq17-2`)
- **Level 18:** Fourier series and transforms (`mq18-1`); Partial differential equations (`mq18-2`)
- **Level 19:** Analytic functions (`mq19-1`); The residue theorem (`mq19-2`)
- **Level 20:** Calculus of variations (`mq20-1`); Groups and symmetry (`mq20-2`)
- **Level 21:** Special relativity (`mq21-1`); Tensors and index notation (`mq21-2`)
- **Level 22:** Calculus by computer (`mq22-1`); Differential equations by computer (`mq22-2`)
- **Level 23:** Probability (`mq23-1`); Statistics and Monte Carlo (`mq23-2`)

### GCSE physics (20 units, 51 lessons)

- **Level 1:** Units and standard form (`gp1-1`); Using equations (`gp1-2`); Graphs and practical skills (`gp1-3`); Forces and motion basics (`gp1-4`)
- **Level 2:** Energy (`gp2-1`); Electricity (`gp2-2`); Particle model of matter (`gp2-3`); Atomic structure (`gp2-4`)
- **Level 3:** Forces (`gp3-1`); Waves (`gp3-2`); Magnetism and electromagnetism (`gp3-3`); Space physics (Physics only) (`gp3-4`)
- **Level 4:** Required practicals (`gp4-1`); Tricky calculations (`gp4-2`); Six-mark answers (`gp4-3`); Mixed exam questions (`gp4-4`)
- **Level 5:** Unfamiliar contexts (`gp5-1`); Multi-step problems (`gp5-2`); Data and graphs (`gp5-3`); Full-marks technique (`gp5-4`)

### GCSE chemistry (20 units, 50 lessons)

- **Level 1:** Particles and states (`gc1-1`); Atoms and elements (`gc1-2`); Word and symbol equations (`gc1-3`); Acids and reactions (`gc1-4`)
- **Level 2:** Atoms and the periodic table (`gc2-1`); Bonding and structure (`gc2-2`); Quantitative chemistry (`gc2-3`); Chemical changes (`gc2-4`)
- **Level 3:** Energy changes (`gc3-1`); Rates and equilibrium (`gc3-2`); Organic chemistry (`gc3-3`); Analysis, atmosphere and resources (`gc3-4`)
- **Level 4:** Required practicals (`gc4-1`); Mole calculations (`gc4-2`); Six-mark answers (`gc4-3`); Mixed exam questions (`gc4-4`)
- **Level 5:** Hardest calculations (`gc5-1`); Equilibrium and electrolysis (`gc5-2`); Unfamiliar contexts (`gc5-3`); Full-marks technique (`gc5-4`)

### GCSE maths (21 units, 55 lessons)

- **Level 1:** Number skills (`gm1-1`); Algebra basics (`gm1-2`); Fractions, decimals and percentages (`gm1-3`); Shapes and angles (`gm1-4`)
- **Level 2:** Number (`gm2-1`); Algebra (`gm2-2`); Ratio, proportion and rates (`gm2-3`); Geometry and trigonometry (`gm2-4`); Constructions and loci (`gm2-5`)
- **Level 3:** Graphs and harder algebra (`gm3-1`); Circles, vectors and similarity (`gm3-2`); Probability (`gm3-3`); Statistics (`gm3-4`)
- **Level 4:** Number and algebra problems (`gm4-1`); Geometry problems (`gm4-2`); Statistics and probability problems (`gm4-3`); Mixed exam questions (`gm4-4`)
- **Level 5:** Proof (`gm5-1`); Functions and graphs (`gm5-2`); Hardest geometry (`gm5-3`); Hardest problems (`gm5-4`)

### GCSE computer science (13 units, 36 lessons)

- **Level 1:** Computers and data (`gcs1-1`); Thinking like a programmer (`gcs1-2`)
- **Level 2:** Algorithms (`gcs2-1`); Programming (`gcs2-2`); Data representation (`gcs2-3`); Computer systems (`gcs2-4`)
- **Level 3:** Images, sound and compression (`gcs3-1`); Networks (`gcs3-2`); Cyber security (`gcs3-3`); Databases and SQL (`gcs3-4`); Robust programs and the law (`gcs3-5`)
- **Level 4:** Exam problem solving (`gcs4-1`)
- **Level 5:** Grade 9 challenges (`gcs5-1`)

### A-level chemistry (12 units, 36 lessons)

- **Level 1:** Moles and equations (`ac1-1`); Atoms and bonding (`ac1-2`)
- **Level 2:** Atomic structure and amount of substance (`ac2-1`); Bonding and energetics (`ac2-2`); Kinetics, equilibria and inorganic chemistry (`ac2-3`); Organic chemistry 1 (`ac2-4`)
- **Level 3:** Physical chemistry 2 (`ac3-1`); Electrochemistry and acids (`ac3-2`); Inorganic chemistry 2 (`ac3-3`); Organic chemistry 2 (`ac3-4`)
- **Level 4:** Hard calculations (`ac4-1`); Mechanisms and exam technique (`ac4-2`)

### A-level maths (12 units, 36 lessons)

- **Level 1:** Algebra fluency (`am1-1`); Graphs and equations (`am1-2`)
- **Level 2:** Proof and algebra (`am2-1`); Circles, trigonometry and the binomial (`am2-2`); Calculus and exponentials (`am2-3`); Statistics and mechanics (`am2-4`)
- **Level 3:** Functions and sequences (`am3-1`); Trigonometry in Year 13 (`am3-2`); Further calculus (`am3-3`); Vectors, statistics and mechanics (`am3-4`)
- **Level 4:** Hard problem solving (`am4-1`); Exam technique (`am4-2`)

### A-level physics (12 units, 36 lessons)

- **Level 1:** Measurements and uncertainties (`ap1-1`); GCSE physics at A-level speed (`ap1-2`)
- **Level 2:** Particles and quantum phenomena (`ap2-1`); Waves (`ap2-2`); Mechanics and materials (`ap2-3`); Electricity (`ap2-4`)
- **Level 3:** Further mechanics and thermal physics (`ap3-1`); Fields and capacitors (`ap3-2`); Magnetic fields (`ap3-3`); Nuclear physics (`ap3-4`)
- **Level 4:** Practical skills (`ap4-1`); Exam technique (`ap4-2`)

### Quantum (28 units, 84 lessons)

- **Level 1:** Light comes in packets (`qm1-1`); Matter behaves like waves (`qm1-2`); Atoms and energy levels (`qm1-3`); Uncertainty and probability (`qm1-4`)
- **Level 2:** Wavefunctions and the Schrödinger equation (`qm2-1`); The particle in a box (`qm2-2`); Tunnelling (`qm2-3`); Spin and measurement (`qm2-4`)
- **Level 3:** Complex amplitudes (`qm3-1`); Operators and observables (`qm3-2`); The harmonic oscillator (`qm3-3`); Dirac notation and linear algebra (`qm3-4`)
- **Level 4:** Angular momentum (`qm4-1`); The hydrogen atom (`qm4-2`); Identical particles (`qm4-3`); Approximation methods (`qm4-4`)
- **Level 5:** Open systems and the measurement problem (`qm5-1`); Quantum computing (`qm5-2`); Relativistic quantum mechanics (`qm5-3`); Quantum field theory and beyond (`qm5-4`)
- **Level 6:** Solving the Schrödinger equation (`qm6-1`); Scattering in one dimension (`qm6-2`); Momentum space and Fourier transforms (`qm6-3`); The oscillator and hydrogen, derived (`qm6-4`)
- **Level 7:** Time-dependent quantum mechanics (`qm7-1`); Path integrals (`qm7-2`); Entanglement theory (`qm7-3`); Relativistic quantum fields (`qm7-4`)
