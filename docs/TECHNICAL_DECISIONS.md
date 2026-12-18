# Technical decisions

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** every significant decision, its reason and whether it has been accepted. Add new ones at the end and never delete old ones.

To accept a decision, the owner changes **Proposed** to **Accepted** with a date.

| # | Decision | Status |
|---|---|---|
| 1 | Do the model work before any Unreal work | Accepted 18 Dec 2026 (owner) |
| 2 | Move to private hosting before making the repository private | Accepted 18 Dec 2026 (owner) |
| 3 | `plant.js` stays the source of the model; `core/plant-model.js` is generated from it | Accepted 18 Dec 2026 (owner) |
| 4 | Use Untermyer-Weills as the decay-heat reference, within 25% | Accepted 18 Dec 2026 (owner) |
| 5 | Resize shutdown cooling with the decay-heat fix | Accepted 18 Dec 2026 (owner) |
| 6 | Do not release the decay-heat fix until the large-break fault is settled | Accepted 18 Dec 2026 (owner) |
| 7 | JavaScript is the reference; a C++ version must match its golden runs | Accepted 18 Dec 2026 (owner) |
| 8 | One Claude Pro subscription, usage credits off, no API account | Accepted 18 Dec 2026 (owner) |
| 9 | Keep the existing Python agent app | Accepted (owner's brief) |
| 10 | Keep the website and both browser simulators | Accepted (owner's brief) |
| 11 | Git with LFS for Unreal files, with no payment method added | Accepted 18 Dec 2026 (owner) |

## 1. Model before Unreal

The browser already has a 3D control room driven by a real model. Copying a model with faults into Unreal would mean fixing every fault twice. **Cost:** Unreal starts later.

## 2. Private hosting first

The research report says to make the repository private straight away. **Don't do that yet.** The site is served by GitHub Pages, which on GitHub's free plan only works from a public repository ([GitHub's documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/unpublishing-a-github-pages-site)). Switching would take Critical offline on every device, and could stop Critical Browser's updates, which come from the repository's releases.

Order: choose a private host with sign-in, move the site, check every device and the sync, find a new home for the browser's updates, then make the repository private.

## 3. Generate the testable model

The report suggested moving the model into its own file that `plant.js` loads. That changes how the live game starts, in two places (the study app and the homework timer). Generating a copy gives the same tests with no risk to the game, and `--check` fails if the two differ. Moving it properly can come later, once the game has an opening test.

## 4. Decay-heat reference

Published simple formulas disagree: at one day, Way-Wigner gives 0.44% and Untermyer-Weills 0.66% for a year at power. The full ANS-5.1 standard costs money. The chosen formula is open and easy to check. The 25% band is there because the references themselves differ by that much or more.

## 5. Shutdown cooling

The old value of 0.12 MW per °C for each train only worked because decay heat had vanished. The new value is 0.45, limited so that cooldown stays near 50 °C an hour. **0.45 is an estimate chosen to reach 60 °C in about a day (the test takes 21 hours). It needs a source.**

## 6. Hold the release

In the large-break accident the loops never fall to containment pressure, so the break keeps pace with the safety pumps and the core is never refilled ([findings and options](notes/A3-large-break.md)). That was already so, but realistic decay heat makes it worse: damage comes at about 19 minutes instead of 28 and the core no longer recovers. Either fix the refill first, or release with the accident marked "under repair".

**18 December 2026:** the owner chose to fix the refill first (option 1). The phase model on branch `lbloca-phase` does that, so the two fixes can be released together.

## 7. How Unreal gets the model

| Option | Verdict |
|---|---|
| Rewrite in C++ with no shared tests | No: the two would drift apart |
| Run the JavaScript inside Unreal | No: depends on an add-on and is hard to debug |
| One C++ model for both browser and Unreal | Maybe later: a big change to a working simulator |
| **JavaScript as reference, C++ checked against golden runs** | **Recommended** |

## 8. One subscription

Design for one Claude Pro subscription, as the brief asks. Any other subscription is a bonus and no task may depend on it.

## 11. Large files

Unreal files are large. GitHub's free Git LFS allowance is limited, so keep early Unreal files small and check the allowance before M3.
