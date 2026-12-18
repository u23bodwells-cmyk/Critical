# Unreal Engine architecture

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** how the Unreal project is built. It starts at M3 and not before. How a model is stepped and read is in [SIMULATION_ARCHITECTURE](SIMULATION_ARCHITECTURE.md).

Version numbers will have moved by then, so choose the engine version when M3 starts and keep it for the whole milestone.

## Three layers

| Layer | What it is | Knows about Unreal? |
|---|---|---|
| `CriticalCore` | The model in plain C++ | No |
| `CriticalSim` | Runs the model and publishes snapshots | Yes |
| `CriticalPlant` | Rooms, boards, screens, sound | Yes; only reads snapshots |

`CriticalCore` is built and tested on its own, without opening Unreal, so its tests are fast.

## The model layer

```cpp
class FPlant {
public:
  explicit FPlant(const FPlantParams& Params, uint32_t Seed);
  void Step(double Dt);            // always the same Dt
  void Apply(const FCommand& Cmd); // move rods, trip, open a valve
  FSnapshot Snapshot() const;      // a copy, safe to keep
};
```

Use `double`. Port in this order, matching the golden runs at each step: kinetics, feedback, decay heat, xenon, temperatures, then the rest of the plant.

## The running layer

A game-instance subsystem owns one `FPlant`, so the plant survives a change of level. Each frame:

```cpp
Accumulator += DeltaSeconds * TimeScale;
int32 Steps = 0;
while (Accumulator >= StepSize && Steps++ < MaxSteps) { Plant.Step(StepSize); Accumulator -= StepSize; }
Latest = Plant.Snapshot();
OnSnapshot.Broadcast(Latest);
```

If it hits `MaxSteps`, drop the extra time and show that the simulation is running slow.

## The plant layer

| Thing | Made with | Gets its value from |
|---|---|---|
| Meter, lamp, digital display | One Blueprint of each kind | A signal ID set in the editor |
| Trend screen | UMG widget | A short history of snapshots |
| Alarm panel | UMG widget | Alarm rules in a data asset |
| Pump, valve | Blueprint with animation | Speed and position signals |
| Switch, rod control | Blueprint | Sends a command |

**C++ or Blueprints?** C++ for anything that calculates. Blueprints for anything you place, wire up or animate.

A display given an unknown signal ID shows "NO SIGNAL". It never invents a number.

## Data

Signals, plant values and scenarios come from the same JSON files as the browser versions. An import step turns them into data assets.

## Tests

1. `CriticalCore` against the golden runs, outside Unreal.
2. The same run at 30 and 120 frames a second ends in the same state.
3. Every display in the level has a real signal ID.
4. Save, reload, carry on: same result.

## First scene

One grey room, one board, five meters, one alarm, one trend and one trip button. No textures until it all works.

## Source control

A separate private repository. Large files in Git LFS. Never commit `Binaries`, `Intermediate`, `Saved` or `DerivedDataCache`.

## Biggest risks

The PC's graphics card, the time it takes to learn C++, and the two models drifting apart. The golden runs deal with the last one.
