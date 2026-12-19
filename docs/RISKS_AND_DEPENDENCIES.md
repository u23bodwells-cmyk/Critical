# Risks and dependencies

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** what could go wrong, what we depend on, and what might cost money.

## Do this first: the P40's power

NVIDIA's [product brief](https://www.nvidia.com/content/dam/en-zz/Solutions/design-visualization/solutions/resources/documents1/Tesla-P40-Product-Brief.pdf) says the Tesla P40 has a **CPU-style (EPS) 8-pin socket**, uses up to **250 W**, and has no fan of its own. A graphics-card (PCIe) 8-pin plug can look similar but is wired differently. The wrong cable can short the power supply, damage the PC or start a fire.

A 450 W supply is also too small for a 250 W card, an i9 and a second graphics card together. That it boots does not show that it is safe, because the risk is highest under heavy load.

**Turn the PC off at the wall, don't run AI models or games on it, and have an adult who knows PCs check:**

- that the cable is an EPS cable from this power supply, or a proper P40 adapter;
- that the power supply is big enough. TechPowerUp [suggests 600 W](https://www.techpowerup.com/gpu-specs/tesla-p40.c2878) for a PC with a P40, and this one has a second card, so ask about more;
- that air is forced through the P40 by a fan and duct;
- that the cut in the case has left no sharp edges near cables.

## Risks

| # | Risk | Likely | Harm | What we do |
|---|---|---|---|---|
| 1 | P40 wiring or power supply | High | Severe | Above |
| 2 | Wrong physics taught as fact | Medium | High | Tests, sources, honest labels |
| 3 | Too much work, school or sleep suffers | Medium | High | 8 to 10 h a week; days off |
| 4 | The owner can't explain AI-written code | High | High | `UNDERSTANDING.md` before a milestone closes |
| 5 | Making the repository private takes the site down | High if rushed | High | Decision 2 |
| 6 | The code is public now | Certain | Medium | Private host; no personal details in files |
| 7 | Files used without permission | Medium | Medium | Asset log; replace if unsure |
| 8 | Sync token or AI key stolen | Low | High | Never in the code; limited permissions; delete if unsure |
| 9 | Unreal too heavy for this PC | High | Medium | Browser first; small Unreal scene |
| 10 | Agents overwrite each other | Medium | Medium | One owner for each file; branches |
| 11 | Claude limits reached | High | Low | Queue; local work carries on |
| 12 | Accidental spending | Low | Medium | No payment method added |
| 13 | Progress lost | Low | High | Backup exists; add export |

## Can this PC run Unreal?

- The **P40** has no screen output and is for AI work.
- The **GTX 1650 Super** has 4 GB. Epic recommends 8 GB or more, and an RTX 2000 card or newer for Lumen lighting.

Expect small, simple scenes at best. That is untested. Cheapest options first: stay in the browser; ask whether school or a local college has suitable PCs; later, a second-hand card with 8 GB or more once the power supply is sorted.

## Costs

| Item | Cost |
|---|---|
| Everything in M0 to M2, apart from PC safety | £0 |
| Correct P40 cable or adapter, fan and duct | Not priced: get a UK quote |
| Larger power supply | Not priced: get a UK quote |
| Private hosting | Check free plans first |
| Unreal Engine for a free educational project | £0: royalties start only after $1 million in sales |

## Depends on

Node, Python, Playwright, three.js (stored in `vendor/`), GitHub Pages and Actions, and the owner's Google or GitHub account for sync.
