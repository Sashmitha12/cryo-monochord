# Cryo Monochord

A 20-phase 2D HTML5 Canvas puzzle game set inside cryogenic storage vaults. Move frost-valve bridges along vibrating monochord arrays to divide strings into exact harmonic ratios while navigating **Red → Amber → Cyan** cycling barriers and avoiding **brittle frost fractures**.

## Features

- **20 Handcrafted Cryo Vault Phases** across 4 progressive sectors:
  - **Phase 01 (Level 1 Focus — Controlled Tutorial):** Master basic monochord alignment (`1:1`) before barriers and fractures begin cycling.
  - **Phase 02 (Level 2 Focus — Split Conduit):** Dual-target split lanes with Red, Amber, and Cyan barrier cycles and tighter move budgets.
  - **Phases 03–20:** Multi-lane split arrays, phase-activated frost fractures, patrolling frost shards, and coupled/mirrored cryo conduits.
- **Move-Driven Harmonic Puzzle Engine:** Every move advances the Red → Amber → Cyan barrier cycle and ticks patrolling frost shards.
- **2D HTML5 Canvas Scene:** Animated standing-wave strings proportional to divided segment lengths, sprite collision shatter particles, phase dial HUD, ratio chips, and a 20-phase selector drawer.
- **Procedural Web Audio Harmonics:** Real-time monochord plucks tuned to each divided string ratio (`1:1`, `1:2`, `2:3`, `3:4`, etc.).
- **Keyboard & Mouse Controls:** Full keyboard, click-step, and bridge-drag support with Undo (`Z`) and Instant Restart (`R`).

## Controls

| Action | Keys / Input |
| :--- | :--- |
| Select Lane | `↑` / `↓`, `W` / `S`, `1`–`3`, or click a lane |
| Slide Bridge | `←` / `→`, `A` / `D`, click left/right of bridge, or drag bridge |
| Pulse (Wait 1 Phase) | `Space` or **Pulse** button |
| Undo Move | `Z` or **Undo** button |
| Instant Restart | `R` or **Restart** button |
| Phase Selector (1–20) | **Phases** button |
| Toggle Sound | `M` or Speaker button |

## Running Locally

Open `index.html` directly in any modern browser, or serve the folder over HTTP:

```bash
python -m http.server 8080
```

## Verification

Run the automated engine unit tests and 20-phase BFS solvability verifier (requires Node.js):

```bash
node tests/verify-engine.js
node tests/verify-levels.js
```
