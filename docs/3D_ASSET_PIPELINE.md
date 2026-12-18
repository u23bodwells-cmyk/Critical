# 3D asset pipeline

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** how a 3D model gets from an idea into a simulator. These rules are working practice, not from a cited source, so test them with one simple object first.

## Steps

1. **Ask.** Which place is it for, what does it teach, does it move? If nothing, don't make it.
2. **Find references.** General photos and drawings; no real site's layout.
3. **Block out** with boxes at real size. Check it in the scene.
4. **Model** in Blender.
5. **Unwrap and texture.**
6. **Export** and import.
7. **Check** against the list below.
8. **Log** where it came from.

## Standards

| Topic | Rule |
|---|---|
| Units | Metres in Blender. A 1 m test cube must arrive as 100 Unreal units |
| Pivot | At the base, or on the axis for anything that turns |
| Before export | Apply scale and rotation; face outward normals; no stray parts |
| Names | `SM_Pump_Feed_01`, `M_PaintedSteel`, `MI_PaintedSteel_Blue`, `T_PaintedSteel_BC`, `_N`, `_ORM` |
| Collision | Simple shapes, named `UCX_SM_Pump_Feed_01_01` |
| Detail | Start at 512 pixels a metre for boards, less for things far away |
| Levels of detail | 3 for anything big or repeated |
| Export | FBX for Unreal, glTF (`.glb`) for the browser, from one Blender file |
| Browser size | Under 3 MB each, as `models/people/README.md` already says |

## Check before accepting

- [ ] Right size next to a person
- [ ] Moving parts turn about the right point
- [ ] No holes, flipped faces or stretched textures
- [ ] Collision works: you can't walk through it or get stuck
- [ ] Frame rate measured before and after
- [ ] Logged

## Where AI helps

| Useful | Needs a person |
|---|---|
| Blender scripts for repeated jobs: renaming, exporting, checking scale | Deciding what is right |
| Rough shapes and mood pictures | Clean shapes, good edges, correct parts |
| Simple tiling textures | Anything that must be technically accurate |

Treat AI-made models as sketches. Check the tool's terms before using its output.

## Asset log

One row for each file: name, where it came from, who made it, licence, link, date, changes.

**Already in the repository:**

| File | Source | Licence | To do |
|---|---|---|---|
| `models/vehicles/*` | Kenney Car Kit | CC0 | None |
| `models/tex/*` | ambientCG | CC0 | None |
| `models/env/sky.hdr` | Poly Haven, Greg Zaal | CC0 | None |
| `models/arm-right.glb` | OpenGameArt "FPS arms rigged" | CC0, according to the code | Add a link |
| `models/hand-right.glb` | WebXR generic hand | W3C licence, according to commit `a94d21e` | Add a link |
| `models/aurora.jpg` | A photo; source not recorded | Unknown | Find or replace |
| `models/people/guard.glb` | three.js example, Mixamo character | Check | Check or replace |
| `media/shutdown-theme.mp4` | Not recorded | Unknown | Find or replace |

## First practice object

A hand-wheel valve. It is small, it turns, and it has an obvious right size.
