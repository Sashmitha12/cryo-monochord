# Cryo Monochord

**Live Play Link:** [https://sashmitha12.github.io/cryo-monochord/](https://sashmitha12.github.io/cryo-monochord/)  
**Repository:** [https://github.com/Sashmitha12/cryo-monochord](https://github.com/Sashmitha12/cryo-monochord)

A 20-phase 2D HTML5 Canvas puzzle game set inside cryogenic storage vaults. Move frost-valve bridges along vibrating monochord arrays to divide strings into exact harmonic ratios while navigating **Red → Amber → Cyan** cycling barriers and avoiding **brittle frost fractures**.

## Features

- **20 Handcrafted Cryo Vault Phases** across 4 progressive sectors (`Sector I`–`Sector IV` filter tabs in the Phase Selector):
  - **Phase 01 (`Controlled Tutorial`):** Master basic monochord alignment (`1:1`) before barriers and fractures begin cycling.
  - **Phase 02 (`Split Conduit`):** Dual-target split lanes with Red, Amber, and Cyan barrier cycles and tighter move budgets.
  - **Phases 03–20:** Multi-lane split arrays, phase-activated frost fractures, patrolling frost shards, and coupled cryo conduits.
- **Par Star Ratings & Best Moves:** Every phase tracks optimal BFS-verified `parMoves`, awarding 1–3 stars and persisting your personal bests locally.
- **Deep Linking (`?phase=N`):** Share or launch directly into any phase, e.g. `?phase=10`.
- **Harmonic Readout & Procedural Web Audio:** Live interval names (`Unison`, `Octave`, `Perfect Fifth`, `Perfect Fourth`) paired with real-time monochord plucks and lane-lock chimes.
- **Keyboard, Mouse & Touch Controls:** Full keyboard shortcuts, bridge drag, canvas swipe gestures, Undo (`Z`), Hint (`H`), and Instant Restart (`R`).

## Controls

| Action | Keys / Input |
| :--- | :--- |
| Select Lane | `↑` / `↓`, `W` / `S`, `1`–`3`, or click/tap a lane |
| Slide Bridge | `←` / `→`, `A` / `D`, click left/right of bridge, drag, or swipe |
| Pulse (Wait 1 Phase) | `Space` or **Pulse** button |
| Undo Move | `Z` or **Undo** button |
| Show Phase Hint | `H` |
| Instant Restart | `R` or **Restart** button |
| Next Cleared Phase | `Enter` or `N` |
| Phase Selector (1–20) | **Phases** button |
| Toggle Sound | `M` or Speaker button |

## Running Locally

Open `index.html` directly in any modern browser, or serve the folder over HTTP:

```bash
python -m http.server 8080
```

## Verification

Run the full automated verification suite (`verify-engine`, 20-phase BFS `verify-levels`, and `verify-assets`):

```bash
npm test
```
