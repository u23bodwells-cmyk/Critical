# Sources for the CRITICAL model constants

This file records what open sources actually say about the generic constants in `plant.js` (lines 21 to 60 and 327 to 345) and `docs/SCIENTIFIC_MODEL_SPECIFICATIONS.md`. Each value below was read in a fetched source on 18 December 2026. Anything read in only one place is marked "seen once", and any number that is my own arithmetic is marked as such.

How to read the verdicts: **agrees** means the source states the same value (to the precision it gives), **within range** means the model value sits inside a range or typical figure the source gives, **differs** means it does not, and **no source found** means I found nothing that states the value. Most sources are NRC and DOE training material read through a summarising fetch tool, which can misread tables and figure labels, so confidence is stated for each row. Figure axis labels were not treated as values.

## M1. Point kinetics

| Constant | Value in CRITICAL | What the source says | Source | Verdict | Confidence |
|---|---|---|---|---|---|
| Six-group delayed fractions, U-235 thermal | 0.000215, 0.001424, 0.001274, 0.002568, 0.000748, 0.000273 | Table 3 gives 0.00021, 0.00142, 0.00127, 0.00257, 0.00075, 0.00027, to five decimal places only. The model's sixth decimal place is not confirmed here. | [DOE Fundamentals Handbook, Nuclear Physics and Reactor Theory, Vol. 1, delayed neutron table, via nuclearpowertraining.tpub.com](https://nuclearpowertraining.tpub.com/h1019v1/css/Neutron-Generation-Time-134.htm) | Agrees (to 5 decimals) | Medium |
| Half-lives behind the six decay constants | Decay constants 0.0124, 0.0305, 0.111, 0.301, 1.14, 3.01 per s | Half-lives 55.7, 22.7, 6.2, 2.3, 0.61, 0.23 s. The page lists no decay constants. My own ln2/half-life gives 0.0124, 0.0305, 0.112, 0.301, 1.14, 3.01; only group 3 differs (0.111 against 0.112), which is rounding in a 2-figure half-life. | Same page | Agrees | Medium |
| Total beta | 0.006502 (the sum of the six) | The same page set gives 0.0065 for U-235, and a second page gives 0.00650 as the sum of the six groups. The NRC generic fundamentals exam bank also uses 0.0065 for U-235. Exam bank questions use core values of beta-effective from about 0.0052 to 0.0065 over a cycle, so the model's fixed value is a beginning-of-life figure. | [tpub, delayed neutron fractions table](https://nuclearpowertraining.tpub.com/h1019v2/css/Table-1-Delayed-Neutron-Fractions-For-Various-Fuels-104.htm); [NRC exam bank 192003](https://www.nrc.gov/reactors/operator-licensing/history-rulemaking-activities/generic-fundamentals-examinations/pwr/pwr-files/192003.pdf) | Agrees | High |
| Newer data for comparison | 0.006502 | IAEA lists eight-group JEFF-3.1 data for U-235 thermal with a total delayed yield of 0.665 +/- 0.021 percent. That is 2% above the model's total, inside the quoted uncertainty. The groups are different (eight, not six), so the two sets cannot be swapped term by term. | [IAEA NDS, delayed-neutron parameters](https://www-nds.iaea.org/sgnucdat/a7.htm) | Within range | Medium (seen once) |
| Prompt generation time | 2.0e-5 s | No source gave a PWR figure. The DOE-derived page says thermal reactors have a generation time of roughly 1e-4 to 1e-5 s. MIT notes give a prompt lifetime of 1e-3 to 1e-4 s for thermal reactors. nuclear-power.com says about 1e-4 s and that it rises with burn-up in LWRs. BYU notes give 2.1e-4 s for U-235 (not a PWR value). | [tpub](https://nuclearpowertraining.tpub.com/h1019v1/css/Neutron-Generation-Time-134.htm); [MIT 22.39 lecture 5](https://ocw.mit.edu/courses/22-39-integration-of-reactor-design-operations-and-safety-fall-2006/0095dcff485ce7a59791efa5955d4458_lec5_ga.pdf); [nuclear-power.com](https://www.nuclear-power.com/?p=12924) | Within range (at the low end; no PWR-specific source found) | Low |

## M2. Reactivity feedback

| Constant | Value in CRITICAL | What the source says | Source | Verdict | Confidence |
|---|---|---|---|---|---|
| Differential boron worth | -9.5 pcm per ppm (constant) | No source states a typical value. The NRC exam bank uses -0.008 and -0.010 percent delta-k/k per ppm (that is -8 and -10 pcm/ppm) only as invented inputs to practice questions, and says the worth becomes more negative as boron falls, so a constant is a simplification. | [NRC exam bank 192004](https://www.nrc.gov/reactors/operator-licensing/history-rulemaking-activities/generic-fundamentals-examinations/pwr/pwr-files/192004.pdf) | No source found (exam inputs of 8 to 10 pcm/ppm are consistent but are not data) | Low |
| Doppler coefficient | -2.3 pcm per C | Westinghouse manual: about -1.2 pcm per F for the Doppler temperature coefficient, read from a figure. My conversion is about -2.2 pcm/C. MIT notes give -4 to -1 pcm per K as a general range. | [NRC Westinghouse Technology Systems Manual 2.1, section 2.1.6.1](https://www.nrc.gov/docs/ml1122/ml11223a207.pdf); [MIT 22.39 lecture 5](https://ocw.mit.edu/courses/22-39-integration-of-reactor-design-operations-and-safety-fall-2006/0095dcff485ce7a59791efa5955d4458_lec5_ga.pdf) | Agrees (within range) | Medium (Westinghouse value seen once, read from a figure) |
| Moderator temperature coefficient (MTC) with boron | -38 + 0.022 x ppm pcm/C: -38 at 0 ppm, -27 at 500, -11.6 at 1200; crosses zero at about 1730 ppm (my arithmetic) | Westinghouse manual at 500 F: about -17 pcm/F at 0 ppm and -8 pcm/F at 500 ppm (my conversion: -31 and -14 pcm/C), and positive above roughly 1400 ppm. MIT gives -50 to -8 pcm/K overall. A 1967 Westinghouse design report gives a design range of -0.5e-4 to -3e-4 per F, with garbled OCR. | [NRC Westinghouse manual 2.1, section 2.1.6.2](https://www.nrc.gov/docs/ml1122/ml11223a207.pdf); [MIT](https://ocw.mit.edu/courses/22-39-integration-of-reactor-design-operations-and-safety-fall-2006/0095dcff485ce7a59791efa5955d4458_lec5_ga.pdf); [NRC 1967 burnable poison report](https://www.nrc.gov/docs/ML2019/ML20199L544.pdf) | Within range at 0 ppm; differs at 500 ppm and in where it turns positive (see below) | Medium-low (values read from a figure; one source) |
| Burn-up | -0.42 pcm per MWd/tU | Not looked up. | None | No source found | n/a |
| Control bank and shutdown bank worths | SA 1150, SB 1050, SC 850, SD 850, CA 650, CB 900, CC 1150, CD 1250 pcm; total 7850 (my sum) | No bank-by-bank values found. The Westinghouse bank-exchange report has the right tables but its numbers are blank in the public copy. A 1967 design report says 53 rods were worth 8.0 to 8.5 percent delta-k/k (8000 to 8500 pcm) for a different, older core. The Westinghouse manual shows a single-rod worth curve with no stated total. | [NRC bank worth report ML20058E515](https://www.nrc.gov/docs/ML2005/ML20058E515.pdf); [NRC 1967 report](https://www.nrc.gov/docs/ML2019/ML20199L544.pdf) | No source found for banks; the total is only loosely comparable (same order as 8% delta-k/k) | Low |

## M4. Iodine and xenon

| Constant | Value in CRITICAL | What the source says | Source | Verdict | Confidence |
|---|---|---|---|---|---|
| I-135 decay constant | 2.87e-5 per s (half-life 6.71 h, my arithmetic) | Half-life 6.6 h (Westinghouse, nuclear-power.com), 6.6 to 6.7 h (GE manual), 6.7 h (BYU). | [NRC Westinghouse 2.1, 2.1.7.1](https://www.nrc.gov/docs/ml1122/ml11223a207.pdf); [NRC GE manual 1.7](https://www.nrc.gov/docs/ML1125/ML11258A296.pdf); [nuclear-power.com](https://www.nuclear-power.com/?p=18650) | Agrees | High |
| Xe-135 decay constant | 2.09e-5 per s (half-life 9.21 h, my arithmetic) | Half-life 9.1 h (Westinghouse), 9.2 h (GE, nuclear-power.com, BYU). | Same sources | Agrees | High |
| Xe-135 direct yield and iodine route | 0.0127 (direct) and 0.2418 (iodine) in the model's own flux-scaled units, so a direct share of 5.0% of the total (my arithmetic) | Westinghouse: 0.3% direct and 5.9% via Te-135/I-135, a direct share of about 4.8%. GE manual: 0.2% direct and 5.6% indirect (a share of about 3.4%). Exam bank: about 0.3% direct. nuclear-power.com: about 95% of xenon comes from iodine decay. | [Westinghouse 2.1, 2.1.7.1](https://www.nrc.gov/docs/ml1122/ml11223a207.pdf); [GE manual](https://www.nrc.gov/docs/ML1125/ML11258A296.pdf); [exam bank 192006](https://www.nrc.gov/reactors/operator-licensing/history-rulemaking-activities/generic-fundamentals-examinations/pwr/pwr-files/192006.pdf) | Agrees for the split. The absolute size is a tuning, not a yield: the model's yields are not percentages. | Medium |
| Xenon burnout term | 7e-5 x flux per s | Cross-section quoted as 2.6e6 barns (GE) and 2.65e6 barns (BYU). No flux was sourced, so the 7e-5 could not be checked. | [GE manual](https://www.nrc.gov/docs/ML1125/ML11258A296.pdf) | No source found | n/a |
| Equilibrium xenon worth, full power | About 2800 pcm (my arithmetic from the constants at unit relative flux) | GE manual (a BWR manual) gives about -0.03 delta-k/k, about 3000 pcm after my conversion. No PWR-specific figure was in the text of any source. | [GE manual 1.7](https://www.nrc.gov/docs/ML1125/ML11258A296.pdf) | Within range | Low (seen once, BWR) |
| Time to xenon peak after a trip | 6 to 12 h (specification's check) | 7 to 11 h (GE); 8 to 9 h (Westinghouse); 10 to 11 h (DOE handbook page); 6 to 10 h (exam keyed answer); about 11.3 h (nuclear-power.com); about 11.6 h (NRC lecture slides). | [GE manual](https://www.nrc.gov/docs/ML1125/ML11258A296.pdf); [Westinghouse 2.1](https://www.nrc.gov/docs/ml1122/ml11223a207.pdf); [tpub xenon](https://nuclearpowertraining.tpub.com/h1019v2/css/Xenon-135-Response-To-Reactor-Shutdown-62.htm); [NRC Bickel slides](https://www.nrc.gov/docs/ml1214/ml12142a130.pdf) | Within range (sources cluster at about 7 to 11.6 h, so 6 to 12 h is a safe wording) | High |
| Size of the post-trip peak | More than 1.3 times the steady level (specification's check) | nuclear-power.com says the extra negative reactivity at the peak can reach about 2500 pcm for an LWR from 100%, and that it depends strongly on prior flux. It is unclear whether that is on top of or including equilibrium xenon. | [nuclear-power.com](https://www.nuclear-power.com/?p=18650) | No clear verdict | Low (seen once, ambiguous) |

## M5. Decay heat

| Constant | Value in CRITICAL | What the source says | Source | Verdict | Confidence |
|---|---|---|---|---|---|
| Untermyer-Weills constants (0.1, 0.087, exponent -0.2, 10 s, 2e7 s) | As in the specification | The original report could not be opened: OSTI refused automated access for both the landing page and the PDF link, and I did not try to get round that. The Argonne TM-26 pages that cite it show the formula only as an image, so no constants can be read there. | [OSTI 4376281](https://www.osti.gov/biblio/4376281) (not read); [Argonne TM-26, decay heat](https://www.rertr.anl.gov/FRRSNF/TM26REV1/TDHEAT.html); [Argonne TM-26 appendix D](https://www.rertr.anl.gov/FRRSNF/TM26REV1/APPD.html) | No source found (original not read) | n/a |
| Stated accuracy of the formula | The specification says "check the original" | Argonne says only that the expression was used to fit experimental decay heat data and agrees "in good agreement" with a more detailed method for a 600-day irradiation. No number is given. Appendix D states no accuracy either. | Same two Argonne pages | No source found | Medium (that no figure is stated on those pages) |
| Seven-group fit | Fits the formula within 3% | This is a fit to the formula, not to measurements. Untouched by this research. | n/a | n/a | n/a |

## M7 and M9. Shutdown cooling

| Constant | Value in CRITICAL | What the source says | Source | Verdict | Confidence |
|---|---|---|---|---|---|
| Residual heat removal, 0.45 MW per C per train, flow throttled to about 50 C/h | Two trains remove 0.9 x (Tavg - 35) MW. That is 128 MW at 177 C and 22.5 MW at 60 C (my arithmetic). | Westinghouse manual: two pumps and two heat exchangers should cool the RCS from 350 F to 140 F (177 C to 60 C) within 16 h. RHR is put in service about 4 h after shutdown at about 350 F, so that is about 20 h after the trip. The heat exchangers are sized for decay heat 20 h after shutdown. No MW figure is public in it. A second manual gives 350 F to 125 F within 96 h. Neither source gives a rate per degree. | [NRC Westinghouse manual 5.1, section 5.1.4.1](https://www.nrc.gov/docs/ml1122/ML11223A219.pdf); [NRC manual ML11221A129, section 6.1.1](https://www.nrc.gov/docs/ML1122/ML11221A129.pdf) | Within range. The model's own decay heat at 20 h is about 0.7% (24 MW, from its table), close to the 22.5 MW it removes at 60 C, which fits a "sized for 20 h" design. No real capacity figure was found. | Medium-low |

## M8. Thermal margins

| Constant | Value in CRITICAL | What the source says | Source | Verdict | Confidence |
|---|---|---|---|---|---|
| W-3 valid range | The code clamps quality to +/-0.3 and gives no out-of-range warning | MIT 22.313 notes: pressure 5.5 to 16 MPa, mass flux 1356 to 6800 kg/m2s, equilibrium quality -0.15 to +0.15, tube length 0.254 to 3.70 m, heated diameter 0.015 to 0.018 m, inlet enthalpy above 930 kJ/kg, derived for uniform heating. | [MIT 22.313 CHF notes](https://ocw.iti.hr/courses/nuclear-engineering/22-313j-thermal-hydraulics-in-power-technology-spring-2007/readings/chf_shape.pdf) | Differs: the model allows quality out to 0.3, twice the stated range | Medium (seen once, equation text in the source was garbled) |
| RHR (low-pressure) pump flow | 300 m3/h each | No design flow found; NRC training material gives only a minimum-flow band (valves open below 500 gpm, about 114 m3/h) | [NRC ML11223A219](https://www.nrc.gov/docs/ml1122/ML11223A219.pdf) | **Not checked** | Low |
| W-3 coefficients | As coded in `w3()` | The source's equation text was unreadable, so the coefficients were not checked. | Same | No source found | n/a |
| Cladding limit | 1204 C (2200 F) | 10 CFR 50.46(b)(1): calculated peak cladding temperature must not exceed 2200 F (my conversion: 1204 C). (b)(2) limits total oxidation to 0.17 of the cladding thickness. | [eCFR 10 CFR 50.46](https://www.ecfr.gov/current/title-10/chapter-I/part-50/subject-group-ECFRdf2af20f8a72d91/section-50.46) | Agrees | High |

## M10. Large-break accident (`lbCore` in plant.js)

Details and results: [notes/A3-large-break.md](notes/A3-large-break.md).

| Constant | Value in CRITICAL | What the source says | Source | Verdict | Confidence |
|---|---|---|---|---|---|
| Blowdown cooling, refill volume, quench cap, reflood cooling | 1,500 W/m2 K, 12 m3, 3 cm/s, 40 W/m2 K | Tuned so a full-power break gives a blowdown peak near 950 K, lower plenum refilled at 36 s and the core quenched at 175 s | [OSTI 5338200](https://www.osti.gov/servlets/purl/5338200) (TRAC, four-loop PWR) | Tuned to one analysis | Medium |
| Peak cladding, size check | 943 K | LOFT L2-5 measured 1,078 +/- 13 K (a small test reactor) | [NUREG/IA-0045](https://www.nrc.gov/reading-rm/doc-collections/nuregs/agreement/ia0045) | Same size | Medium |
| Hot rod size | Pellet 8.19 mm, clad 9.50 by 8.36 mm, 0.0298 m2 of surface per metre | Rod 9.5 mm, pellet 8.191 mm, cladding 0.572 mm (so 8.356 mm inside) | [Westinghouse-based 17x17 table, EPJ-N 2026](https://www.epj-n.org/articles/epjn/full_html/2026/01/epjn20260006/T17.html); [arXiv 1709.06937](https://arxiv.org/pdf/1709.06937) | Matches | High |
| Hot rod heat capacity | 199 J/m K (UO2 10.4 g/cm3 at 300 J/kg K, Zircaloy 6.55 g/cm3 at 330 J/kg K) | Fink's UO2 tables cover this, but the copy found is a scan that could not be read | [Fink, ORNL tables](https://rsicc.ornl.gov/fmdp/tm2000-351.pdf) | **Not checked** | Low |
| Pellet conductivity | 3 W/m K | The current database is IAEA-TECDOC-1496; its value was not read | [IAEA-TECDOC-1496](https://www-pub.iaea.org/MTCD/Publications/PDF/te_1496_web.pdf) | **Not checked** | Low |
| Ceiling | 2,800 C | UO2 melting point measured at 3118 +/- 28 K (about 2,845 C) | [Imperial College, Spiral 10044/1/57629](https://spiral.imperial.ac.uk/handle/10044/1/57629) | Matches (rounded down) | High |



1. **MTC slope with boron.** The model's -38 + 0.022 x ppm pcm/C is steeper in boron than the Westinghouse manual figures (about -31 at 0 ppm falling to -14 pcm/C at 500 ppm, positive near 1400 ppm). In the model the MTC stays negative until about 1730 ppm and is -27 at 500 ppm. One source, read from a figure, so re-check the figure by eye before changing.
2. **Boron worth has no source.** The -9.5 pcm/ppm is plausible next to exam inputs of 8 to 10, but it needs a real source (a plant startup report or a Westinghouse core design report). The sources also say the worth grows more negative at low boron, which the constant ignores.
3. **Bank worths have no source.** The eight values total 7850 pcm. They should be described as illustrative until a published table is found.
4. **W-3 beyond its range.** The model lets quality reach 0.3 against a stated limit of 0.15, and gives no warning. The specification already lists this as still to do. The stated pressure range is 5.5 to 16 MPa, which covers 155 bar normal operation but not a depressurised core.
5. **Prompt generation time.** 2e-5 s sits at the bottom of the range the sources give (1e-5 to 1e-4 s) and has no PWR-specific source. It only matters for prompt-jump timing.
6. **Xenon yields are scaled, not real.** The direct-to-iodine split matches the sources, but the model's 0.2418 and 0.0127 are tuned numbers that give about 2800 pcm. Label them so in the specification rather than as yields. The 6 to 12 h peak wording could be tightened to about 7 to 11 h.
7. **Delayed neutron data.** The six Keepin groups match the DOE tables. Newer JEFF-3.1 data give a total about 2% higher. This is a teaching-level difference, not an error.
8. **Specification text.** The specification's xenon, W-3 and RHR "estimate" lines can now cite the sources above.

## Not found

- Differential boron worth of -9.5 pcm/ppm: no source states a typical value.
- Bank-by-bank control and shutdown bank worths: not in any readable public source I reached.
- A PWR-specific prompt generation time of 2e-5 s.
- Equilibrium xenon worth in pcm for a PWR (only a BWR manual figure of about 3000 pcm).
- The Untermyer-Weills original report (blocked by OSTI's robots rules), its constants and its stated accuracy. Argonne pages only show the formula as an image.
- Any MW capacity for a real RHR train.
- Burn-up coefficient of -0.42 pcm per MWd/tU, and the xenon burnout flux.
- Readable W-3 coefficients.
