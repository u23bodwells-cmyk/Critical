# CRITICAL

A nuclear science learning platform with browser-based reactor simulators.

- **Study app:** nuclear theory and maths, calculus, GCSE and A-level sciences, quantum
- **Critical Point:** a 3D pressurised water reactor you can run in a browser
- **Control Room:** a simpler 2D simulator for any device

**Educational only.** The models are simplified. Some are checked against textbook equations; none has been validated against a real plant. This is not operator training.

## Check the physics

```bash
node --test tests/physics/physics.test.js   # against textbook equations
node tests/physics/golden.js                # has anything changed?
```

How the code fits together: [CLAUDE.md](CLAUDE.md). Plans and model descriptions: [docs/](docs/README.md).

Much of the code was written with AI assistants under the owner's direction. All rights reserved: see [LICENSE](LICENSE).
