'use strict';

const assert = require('assert');
const engine = require('../src/engine.js');
const { LEVELS } = require('../src/levels.js');

function stateKey(state) {
  // Include patrol period cycle so visited states accurately capture phase & patrol positions
  // Patrols have lengths 2 or 3 => period 2 or 4; phases have period 3 => lcm(2,4,3) = 12.
  const modStep = state.stepCount % 12;
  return state.positions.join(',') + '|' + modStep;
}

function solveLevel(level) {
  const init = engine.createInitialState(level);
  assert.strictEqual(engine.checkAllSolved(level, init.positions), false, `Level ${level.id} starts already solved`);

  // Check initial position isn't on an active fracture
  const initPhase = engine.getPhaseAt(level, 0);
  for (let i = 0; i < level.lanes.length; i++) {
    const active = engine.getActiveFracturesForLane(level.lanes[i], initPhase, 0);
    assert.strictEqual(
      active.indexOf(init.positions[i]),
      -1,
      `Level ${level.id} lane ${i} starts on active fracture`
    );
  }

  const queue = [{ state: init, path: [] }];
  const visited = new Set([stateKey(init)]);

  while (queue.length > 0) {
    const { state, path } = queue.shift();

    const actions = [];
    for (let l = 0; l < level.lanes.length; l++) {
      actions.push({ type: 'move', lane: l, dir: -1 });
      actions.push({ type: 'move', lane: l, dir: 1 });
    }
    if (level.cycleEnabled) {
      actions.push({ type: 'pulse' });
    }

    for (const action of actions) {
      const res = engine.applyAction(level, state, action);
      if (!res.valid) continue;

      const label = action.type === 'pulse'
        ? 'PULSE'
        : `L${action.lane + 1}${action.dir > 0 ? '+' : '-'}`;

      if (res.state.status === 'won') {
        return {
          solvable: true,
          par: res.state.stepCount,
          path: path.concat(label)
        };
      }

      if (res.state.status === 'playing') {
        const key = stateKey(res.state);
        if (!visited.has(key)) {
          visited.add(key);
          queue.push({ state: res.state, path: path.concat(label) });
        }
      }
    }
  }

  return { solvable: false, par: -1, path: [] };
}

assert.strictEqual(LEVELS.length, 20, `Expected 20 phases, got ${LEVELS.length}`);

let allPass = true;
for (let i = 0; i < LEVELS.length; i++) {
  const lvl = LEVELS[i];
  assert.strictEqual(lvl.id, i + 1, `Level index mismatch at ${i}`);

  // Verify each lane has at least one reachable notch matching target ratio
  for (let l = 0; l < lvl.lanes.length; l++) {
    const lane = lvl.lanes[l];
    let hasTarget = false;
    for (let p = 1; p < lane.length; p++) {
      if (engine.ratiosEqual(engine.getRatio(p, lane.length), lane.target)) {
        hasTarget = true;
      }
    }
    assert.ok(hasTarget, `Level ${lvl.id} lane ${l} has impossible target ${lane.target.join(':')}`);
    for (const b of lane.barriers || []) {
      assert.ok(b.after >= 1 && b.after < lane.length - 1, `Level ${lvl.id} lane ${l} barrier out of range: ${b.after}`);
    }
  }

  const sol = solveLevel(lvl);
  if (!sol.solvable) {
    console.error(`FAIL Phase ${lvl.id} (${lvl.name}): UNSOLVABLE within maxMoves=${lvl.maxMoves}`);
    allPass = false;
  } else {
    assert.strictEqual(lvl.parMoves, sol.par, `Level ${lvl.id} parMoves (${lvl.parMoves}) != BFS par (${sol.par})`);
    assert.ok(lvl.parMoves <= lvl.maxMoves, `Level ${lvl.id} parMoves exceeds maxMoves`);
    console.log(
      `PASS Phase ${String(lvl.id).padStart(2, '0')} | par=${String(sol.par).padStart(2, ' ')} / max=${String(lvl.maxMoves).padStart(2, ' ')} | ${sol.path.join(' ')}`
    );
  }
}

if (!allPass) {
  process.exit(1);
}
console.log('\nAll 20 Cryo Monochord phases verified solvable!');
