(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CryoLevels = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const LEVELS = [
    // ================= SECTOR I: CALIBRATION VAULTS (Phases 1-5) =================
    {
      id: 1,
      sector: 'Sector I · Calibration Vault',
      name: 'Phase 01 · Controlled Tutorial',
      subtitle: 'Level 1 Focus: Align the frost-valve bridge to divide the string into an exact 1:1 ratio before barriers begin cycling.',
      hint: 'Move the bridge right (D / → or click notch 3) to split the 6-unit string into 3:3 (1:1). Avoid the brittle frost fracture at notch 5.',
      cycleEnabled: false,
      initialPhaseIndex: 2, // cyan (calm tutorial state)
      maxMoves: 8,
      lanes: [
        {
          label: 'ALPHA MONOCHORD',
          length: 6,
          start: 1,
          target: [1, 1],
          barriers: [],
          fractures: [{ type: 'static', notch: 5 }]
        }
      ]
    },
    {
      id: 2,
      sector: 'Sector I · Calibration Vault',
      name: 'Phase 02 · Split Conduit',
      subtitle: 'Level 2 Focus: Dual-target split lanes with Red, Amber, and Cyan cycling barriers and tighter timing.',
      hint: 'Switch lanes with W/S or ↑/↓ (or click a lane). When a RED gate blocks you, move the other lane or press Space (Pulse) to cycle to AMBER.',
      cycleEnabled: true,
      initialPhaseIndex: 0, // starts RED
      maxMoves: 9,
      lanes: [
        {
          label: 'UPPER SPLIT',
          length: 6,
          start: 1,
          target: [1, 2], // notch 2
          barriers: [{ after: 1, color: 'red' }],
          fractures: [{ type: 'static', notch: 4 }]
        },
        {
          label: 'LOWER SPLIT',
          length: 8,
          start: 6,
          target: [1, 3], // notch 2
          barriers: [
            { after: 4, color: 'amber' },
            { after: 2, color: 'cyan' }
          ],
          fractures: [{ type: 'static', notch: 1 }]
        }
      ]
    },
    {
      id: 3,
      sector: 'Sector I · Calibration Vault',
      name: 'Phase 03 · Harmonic Fifth',
      subtitle: 'Tune both cryo strings into a 2:3 Fifth and 2:1 Octave across staggered barrier gates.',
      hint: 'Notch 4 on a 10-unit string yields 4:6 = 2:3. Time your crossing around the Amber and Cyan gates.',
      cycleEnabled: true,
      initialPhaseIndex: 1, // AMBER
      maxMoves: 10,
      lanes: [
        {
          label: 'ALPHA STRING',
          length: 10,
          start: 2,
          target: [2, 3], // notch 4
          barriers: [{ after: 2, color: 'amber' }],
          fractures: [{ type: 'static', notch: 7 }]
        },
        {
          label: 'BETA STRING',
          length: 6,
          start: 1,
          target: [2, 1], // notch 4
          barriers: [
            { after: 1, color: 'cyan' },
            { after: 3, color: 'red' }
          ],
          fractures: [{ type: 'static', notch: 5 }]
        }
      ]
    },
    {
      id: 4,
      sector: 'Sector I · Calibration Vault',
      name: 'Phase 04 · Amber Cadence',
      subtitle: 'Phase-cycling frost fractures crystallize only during specific barrier phases.',
      hint: 'Watch the pulsing reticle! Notch 3 freezes during RED phase—cross or rest there on AMBER or CYAN.',
      cycleEnabled: true,
      initialPhaseIndex: 0, // RED
      maxMoves: 10,
      lanes: [
        {
          label: 'RESONATOR A',
          length: 8,
          start: 2,
          target: [3, 1], // notch 6
          barriers: [{ after: 4, color: 'cyan' }],
          fractures: [{ type: 'phase', notch: 3, activeOn: ['red'] }]
        },
        {
          label: 'RESONATOR B',
          length: 9,
          start: 7,
          target: [1, 2], // notch 3
          barriers: [{ after: 5, color: 'amber' }],
          fractures: [{ type: 'phase', notch: 5, activeOn: ['amber'] }]
        }
      ]
    },
    {
      id: 5,
      sector: 'Sector I · Calibration Vault',
      name: 'Phase 05 · Cryo Triplet',
      subtitle: 'Three split lanes lock Sector I. Align all three harmonics simultaneously.',
      hint: 'Use 1 / 2 / 3 or ↑ / ↓ to jump cleanly between the three strings.',
      cycleEnabled: true,
      initialPhaseIndex: 0,
      maxMoves: 11,
      lanes: [
        {
          label: 'LANE 1',
          length: 6,
          start: 4,
          target: [1, 2], // notch 2
          barriers: [{ after: 2, color: 'red' }],
          fractures: [{ type: 'static', notch: 1 }]
        },
        {
          label: 'LANE 2',
          length: 8,
          start: 2,
          target: [1, 1], // notch 4
          barriers: [{ after: 3, color: 'amber' }],
          fractures: [{ type: 'static', notch: 6 }]
        },
        {
          label: 'LANE 3',
          length: 9,
          start: 3,
          target: [2, 1], // notch 6
          barriers: [{ after: 4, color: 'cyan' }],
          fractures: [{ type: 'phase', notch: 5, activeOn: ['cyan'] }]
        }
      ]
    },

    // ================= SECTOR II: VALVE ARRAYS (Phases 6-10) =================
    {
      id: 6,
      sector: 'Sector II · Valve Array',
      name: 'Phase 06 · Phase Lock',
      subtitle: 'Alternating barriers guard narrow conduits. Use Pulse (Space) only when needed.',
      hint: 'Instead of pulsing idly, move the free lane while the other waits for its gate to open.',
      cycleEnabled: true,
      initialPhaseIndex: 0,
      maxMoves: 11,
      lanes: [
        {
          label: 'CONDUIT NORTH',
          length: 8,
          start: 1,
          target: [5, 3], // notch 5
          barriers: [
            { after: 1, color: 'red' },
            { after: 3, color: 'cyan' }
          ],
          fractures: [{ type: 'static', notch: 6 }]
        },
        {
          label: 'CONDUIT SOUTH',
          length: 10,
          start: 8,
          target: [2, 3], // notch 4
          barriers: [
            { after: 6, color: 'amber' },
            { after: 4, color: 'red' }
          ],
          fractures: [{ type: 'static', notch: 2 }]
        }
      ]
    },
    {
      id: 7,
      sector: 'Sector II · Valve Array',
      name: 'Phase 07 · Gliding Shard',
      subtitle: 'A patrolling brittle frost shard sweeps back and forth along the string notches.',
      hint: 'Check the shard arrow showing its next notch. Step past it rather than onto its landing notch!',
      cycleEnabled: true,
      initialPhaseIndex: 1,
      maxMoves: 12,
      lanes: [
        {
          label: 'FROST RAIL A',
          length: 8,
          start: 2,
          target: [3, 1], // notch 6
          barriers: [{ after: 4, color: 'amber' }],
          fractures: [{ type: 'patrol', notches: [3, 4, 5], startIdx: 1, pingpong: true }]
        },
        {
          label: 'FROST RAIL B',
          length: 6,
          start: 5,
          target: [1, 2], // notch 2
          barriers: [{ after: 3, color: 'cyan' }],
          fractures: [{ type: 'phase', notch: 4, activeOn: ['red', 'cyan'] }]
        }
      ]
    },
    {
      id: 8,
      sector: 'Sector II · Valve Array',
      name: 'Phase 08 · Fourth Resonance',
      subtitle: 'Master the 3:4 Fourth and 1:3 Twelfth while dodging dual hazards.',
      hint: 'On length 7, notch 3 gives 3:4. On length 12, notch 3 gives 3:9 = 1:3.',
      cycleEnabled: true,
      initialPhaseIndex: 2, // CYAN
      maxMoves: 11,
      lanes: [
        {
          label: 'VALVE ALPHA',
          length: 7,
          start: 5,
          target: [3, 4], // notch 3
          barriers: [{ after: 3, color: 'cyan' }],
          fractures: [{ type: 'static', notch: 1 }]
        },
        {
          label: 'VALVE BETA',
          length: 12,
          start: 7,
          target: [1, 3], // notch 3
          barriers: [
            { after: 5, color: 'red' },
            { after: 3, color: 'amber' }
          ],
          fractures: [{ type: 'patrol', notches: [4, 5, 6], startIdx: 0, pingpong: true }]
        }
      ]
    },
    {
      id: 9,
      sector: 'Sector II · Valve Array',
      name: 'Phase 09 · Triple Split',
      subtitle: 'Three staggered valve gates cycle together under a tight cryo pressure budget.',
      hint: 'Plan your 3-lane sequence to ride the Red → Amber → Cyan wave with zero wasted pulses.',
      cycleEnabled: true,
      initialPhaseIndex: 0,
      maxMoves: 10,
      lanes: [
        {
          label: 'CHAMBER 1',
          length: 6,
          start: 1,
          target: [1, 1], // notch 3
          barriers: [{ after: 1, color: 'red' }],
          fractures: [{ type: 'static', notch: 5 }]
        },
        {
          label: 'CHAMBER 2',
          length: 8,
          start: 6,
          target: [1, 1], // notch 4
          barriers: [{ after: 4, color: 'amber' }],
          fractures: [{ type: 'phase', notch: 5, activeOn: ['red'] }]
        },
        {
          label: 'CHAMBER 3',
          length: 10,
          start: 2,
          target: [1, 1], // notch 5
          barriers: [{ after: 3, color: 'cyan' }],
          fractures: [{ type: 'static', notch: 7 }]
        }
      ]
    },
    {
      id: 10,
      sector: 'Sector II · Valve Array',
      name: 'Phase 10 · Sector II Core',
      subtitle: 'Three exact ratios—2:3, 3:5, and 1:2—guarded by patrolling shards and triple gates.',
      hint: 'Lane 2 needs notch 3 on length 8 (3:5). Watch the patrolling shard on Lane 3.',
      cycleEnabled: true,
      initialPhaseIndex: 1,
      maxMoves: 12,
      lanes: [
        {
          label: 'CORE ALPHA',
          length: 10,
          start: 7,
          target: [2, 3], // notch 4
          barriers: [
            { after: 5, color: 'amber' },
            { after: 4, color: 'red' }
          ],
          fractures: [{ type: 'static', notch: 2 }]
        },
        {
          label: 'CORE BETA',
          length: 8,
          start: 6,
          target: [3, 5], // notch 3
          barriers: [{ after: 4, color: 'cyan' }],
          fractures: [{ type: 'phase', notch: 5, activeOn: ['cyan'] }]
        },
        {
          label: 'CORE GAMMA',
          length: 9,
          start: 1,
          target: [1, 2], // notch 3
          barriers: [{ after: 1, color: 'amber' }],
          fractures: [{ type: 'patrol', notches: [2, 3, 4], startIdx: 2, pingpong: true }]
        }
      ]
    },

    // ================= SECTOR III: COUPLED CHAMBERS (Phases 11-15) =================
    {
      id: 11,
      sector: 'Sector III · Coupled Chamber',
      name: 'Phase 11 · Dual Patrollers',
      subtitle: 'Synchronized frost shards glide across both split lanes.',
      hint: 'Each move advances both shards by 1 notch. Slip past them cleanly to lock notches 5 and 3.',
      cycleEnabled: true,
      initialPhaseIndex: 0,
      maxMoves: 11,
      lanes: [
        {
          label: 'HARMONIC A',
          length: 8,
          start: 1,
          target: [5, 3], // notch 5
          barriers: [{ after: 2, color: 'red' }],
          fractures: [{ type: 'patrol', notches: [2, 3, 4], startIdx: 0, pingpong: true }]
        },
        {
          label: 'HARMONIC B',
          length: 8,
          start: 7,
          target: [3, 5], // notch 3
          barriers: [{ after: 5, color: 'amber' }],
          fractures: [{ type: 'patrol', notches: [4, 5, 6], startIdx: 2, pingpong: true }]
        }
      ]
    },
    {
      id: 12,
      sector: 'Sector III · Coupled Chamber',
      name: 'Phase 12 · Cryo Coupling',
      subtitle: 'Moving Lane 1 also shifts Lane 2 in the same direction via the cryo conduit!',
      hint: 'Lane 1 drives Lane 2 (+1). Move Lane 1 first for double progress, then fine-tune Lane 2 independently!',
      cycleEnabled: true,
      initialPhaseIndex: 0,
      maxMoves: 8,
      couplings: [{ fromLane: 0, toLane: 1, delta: 1 }],
      lanes: [
        {
          label: 'MASTER LANE',
          length: 8,
          start: 1,
          target: [1, 1], // notch 4 (+3)
          barriers: [{ after: 2, color: 'amber' }],
          fractures: [{ type: 'static', notch: 6 }]
        },
        {
          label: 'LINKED LANE',
          length: 10,
          start: 2,
          target: [3, 2], // notch 6 (+4)
          barriers: [{ after: 4, color: 'cyan' }],
          fractures: [{ type: 'static', notch: 8 }]
        }
      ]
    },
    {
      id: 13,
      sector: 'Sector III · Coupled Chamber',
      name: 'Phase 13 · Inverse Prism',
      subtitle: 'Navigate Red, Amber, and Cyan barrier waves across three asymmetric strings.',
      hint: 'Lengths 7, 9, and 12 require 2:5, 4:5, and 1:2 (notches 2, 4, and 4).',
      cycleEnabled: true,
      initialPhaseIndex: 2,
      maxMoves: 14,
      lanes: [
        {
          label: 'PRISM I',
          length: 7,
          start: 5,
          target: [2, 5], // notch 2
          barriers: [
            { after: 3, color: 'cyan' },
            { after: 2, color: 'red' }
          ],
          fractures: [{ type: 'static', notch: 1 }]
        },
        {
          label: 'PRISM II',
          length: 9,
          start: 7,
          target: [4, 5], // notch 4
          barriers: [{ after: 4, color: 'amber' }],
          fractures: [{ type: 'phase', notch: 6, activeOn: ['red', 'cyan'] }]
        },
        {
          label: 'PRISM III',
          length: 12,
          start: 1,
          target: [1, 2], // notch 4
          barriers: [{ after: 2, color: 'red' }],
          fractures: [{ type: 'patrol', notches: [5, 6, 7], startIdx: 0, pingpong: true }]
        }
      ]
    },
    {
      id: 14,
      sector: 'Sector III · Coupled Chamber',
      name: 'Phase 14 · Mirror Valve',
      subtitle: 'Inverse cryo coupling: sliding Lane 1 right slides Lane 2 left!',
      hint: 'Use the Mirror Link (L1 → L2 inverted) to cross opposing barrier phases efficiently.',
      cycleEnabled: true,
      initialPhaseIndex: 1,
      maxMoves: 9,
      couplings: [{ fromLane: 0, toLane: 1, delta: -1 }],
      lanes: [
        {
          label: 'DRIVER A',
          length: 8,
          start: 2,
          target: [3, 1], // notch 6
          barriers: [{ after: 3, color: 'amber' }],
          fractures: [{ type: 'static', notch: 7 }]
        },
        {
          label: 'MIRROR B',
          length: 8,
          start: 6,
          target: [1, 3], // notch 2
          barriers: [{ after: 4, color: 'cyan' }],
          fractures: [{ type: 'phase', notch: 3, activeOn: ['red'] }]
        }
      ]
    },
    {
      id: 15,
      sector: 'Sector III · Coupled Chamber',
      name: 'Phase 15 · Frost Gauntlet',
      subtitle: 'Dense barrier lattices across three lanes test your move efficiency.',
      hint: 'Watch the patrolling shard on Lane 3 and ride the Red/Amber/Cyan cycle cleanly.',
      cycleEnabled: true,
      initialPhaseIndex: 0,
      maxMoves: 15,
      lanes: [
        {
          label: 'GAUNTLET 1',
          length: 6,
          start: 5,
          target: [1, 5], // notch 1
          barriers: [
            { after: 3, color: 'red' },
            { after: 1, color: 'amber' }
          ],
          fractures: [{ type: 'phase', notch: 2, activeOn: ['cyan'] }]
        },
        {
          label: 'GAUNTLET 2',
          length: 10,
          start: 1,
          target: [1, 1], // notch 5
          barriers: [
            { after: 2, color: 'amber' },
            { after: 4, color: 'cyan' }
          ],
          fractures: [{ type: 'static', notch: 7 }]
        },
        {
          label: 'GAUNTLET 3',
          length: 8,
          start: 2,
          target: [3, 1], // notch 6
          barriers: [{ after: 4, color: 'red' }],
          fractures: [{ type: 'patrol', notches: [4, 5], startIdx: 0, pingpong: true }]
        }
      ]
    },

    // ================= SECTOR IV: DEEP CRYO CORE (Phases 16-20) =================
    {
      id: 16,
      sector: 'Sector IV · Deep Cryo Core',
      name: 'Phase 16 · Cryo Labyrinth',
      subtitle: 'Back-to-back color gates force alternating rhythm between the twin lanes.',
      hint: 'Watch both Red and Cyan barriers so neither lane stalls on the final move.',
      cycleEnabled: true,
      initialPhaseIndex: 0,
      maxMoves: 13,
      lanes: [
        {
          label: 'LABYRINTH A',
          length: 10,
          start: 8,
          target: [3, 7], // notch 3
          barriers: [
            { after: 6, color: 'red' },
            { after: 4, color: 'cyan' },
            { after: 3, color: 'amber' }
          ],
          fractures: [{ type: 'static', notch: 1 }]
        },
        {
          label: 'LABYRINTH B',
          length: 12,
          start: 2,
          target: [7, 5], // notch 7
          barriers: [
            { after: 3, color: 'amber' },
            { after: 5, color: 'red' }
          ],
          fractures: [{ type: 'phase', notch: 4, activeOn: ['cyan'] }]
        }
      ]
    },
    {
      id: 17,
      sector: 'Sector IV · Deep Cryo Core',
      name: 'Phase 17 · Coupled Cascade',
      subtitle: 'Lane 1 drives Lane 2 (+1) while Lane 3 runs free amidst patrolling frost.',
      hint: 'Use the coupled link to jump past Lane 2 hazards, then align Lane 3.',
      cycleEnabled: true,
      initialPhaseIndex: 2,
      maxMoves: 11,
      couplings: [{ fromLane: 0, toLane: 1, delta: 1 }],
      lanes: [
        {
          label: 'CASCADE 1',
          length: 8,
          start: 1,
          target: [5, 3], // notch 5
          barriers: [{ after: 2, color: 'cyan' }],
          fractures: [{ type: 'phase', notch: 3, activeOn: ['amber'] }]
        },
        {
          label: 'CASCADE 2',
          length: 9,
          start: 2,
          target: [2, 1], // notch 6
          barriers: [{ after: 4, color: 'red' }],
          fractures: [{ type: 'static', notch: 8 }]
        },
        {
          label: 'CASCADE 3',
          length: 6,
          start: 5,
          target: [1, 2], // notch 2
          barriers: [{ after: 3, color: 'amber' }],
          fractures: [{ type: 'patrol', notches: [2, 3, 4], startIdx: 1, pingpong: true }]
        }
      ]
    },
    {
      id: 18,
      sector: 'Sector IV · Deep Cryo Core',
      name: 'Phase 18 · Shatterbeat',
      subtitle: 'Every lane holds a live frost hazard; precision timing keeps all bridges intact.',
      hint: 'Move past patrolling shards onto safe target notches 4, 2, and 5.',
      cycleEnabled: true,
      initialPhaseIndex: 1,
      maxMoves: 16,
      lanes: [
        {
          label: 'BEAT ALPHA',
          length: 8,
          start: 1,
          target: [1, 1], // notch 4
          barriers: [{ after: 2, color: 'amber' }],
          fractures: [{ type: 'patrol', notches: [2, 3], startIdx: 0, pingpong: true }]
        },
        {
          label: 'BEAT BETA',
          length: 10,
          start: 9,
          target: [1, 4], // notch 2
          barriers: [
            { after: 6, color: 'cyan' },
            { after: 3, color: 'red' }
          ],
          fractures: [{ type: 'phase', notch: 5, activeOn: ['red', 'amber'] }]
        },
        {
          label: 'BEAT GAMMA',
          length: 7,
          start: 2,
          target: [5, 2], // notch 5
          barriers: [{ after: 3, color: 'red' }],
          fractures: [{ type: 'static', notch: 6 }]
        }
      ]
    },
    {
      id: 19,
      sector: 'Sector IV · Deep Cryo Core',
      name: 'Phase 19 · Twin Mirror Core',
      subtitle: 'Mirror-coupled bridges weave through three-color barriers and dual frost shards.',
      hint: 'Slide Lane 1 carefully—its mirror link pulls Lane 2 in reverse across the Amber gate.',
      cycleEnabled: true,
      initialPhaseIndex: 0,
      maxMoves: 11,
      couplings: [{ fromLane: 0, toLane: 1, delta: -1 }],
      lanes: [
        {
          label: 'CORE DRIVE',
          length: 10,
          start: 2,
          target: [7, 3], // notch 7
          barriers: [
            { after: 3, color: 'red' },
            { after: 5, color: 'cyan' }
          ],
          fractures: [{ type: 'patrol', notches: [4, 5, 6], startIdx: 2, pingpong: true }]
        },
        {
          label: 'CORE MIRROR',
          length: 10,
          start: 8,
          target: [3, 7], // notch 3
          barriers: [
            { after: 5, color: 'amber' },
            { after: 3, color: 'red' }
          ],
          fractures: [{ type: 'phase', notch: 6, activeOn: ['cyan'] }]
        },
        {
          label: 'CORE ANCHOR',
          length: 6,
          start: 1,
          target: [2, 1], // notch 4
          barriers: [{ after: 2, color: 'amber' }],
          fractures: [{ type: 'static', notch: 5 }]
        }
      ]
    },
    {
      id: 20,
      sector: 'Sector IV · Deep Cryo Core',
      name: 'Phase 20 · Absolute Zero Finale',
      subtitle: 'Final cryogenic vault lock: harmonize all three monochord arrays under peak phase pressure.',
      hint: 'Targets: 2:3 (notch 4), 1:3 (notch 3), and 3:2 (notch 6). Ride the phase cycle cleanly to unlock the vault!',
      cycleEnabled: true,
      initialPhaseIndex: 0,
      maxMoves: 19,
      lanes: [
        {
          label: 'OMEGA ALPHA',
          length: 10,
          start: 8,
          target: [2, 3], // notch 4
          barriers: [
            { after: 6, color: 'red' },
            { after: 4, color: 'amber' }
          ],
          fractures: [{ type: 'patrol', notches: [5, 6, 7], startIdx: 1, pingpong: true }]
        },
        {
          label: 'OMEGA BETA',
          length: 12,
          start: 9,
          target: [1, 3], // notch 3
          barriers: [
            { after: 6, color: 'amber' },
            { after: 3, color: 'cyan' }
          ],
          fractures: [{ type: 'phase', notch: 5, activeOn: ['red', 'cyan'] }]
        },
        {
          label: 'OMEGA GAMMA',
          length: 10,
          start: 2,
          target: [3, 2], // notch 6
          barriers: [
            { after: 3, color: 'cyan' },
            { after: 5, color: 'red' }
          ],
          fractures: [{ type: 'patrol', notches: [3, 4, 5], startIdx: 0, pingpong: true }]
        }
      ]
    }
  ];

  // Optimal BFS-verified par move counts for Phases 01-20
  const PAR_MOVES = [2, 5, 5, 8, 7, 8, 9, 7, 7, 10, 8, 5, 9, 5, 13, 10, 8, 13, 8, 16];
  for (let i = 0; i < LEVELS.length; i++) {
    LEVELS[i].parMoves = PAR_MOVES[i];
  }

  return {
    LEVELS: LEVELS
  };
}));
