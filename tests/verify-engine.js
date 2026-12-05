'use strict';

const assert = require('assert');
const engine = require('../src/engine.js');
const { LEVELS } = require('../src/levels.js');

// 1. Ratio math tests
assert.deepStrictEqual(engine.getRatio(3, 6), [1, 1]);
assert.deepStrictEqual(engine.getRatio(2, 6), [1, 2]);
assert.deepStrictEqual(engine.getRatio(4, 10), [2, 3]);
assert.deepStrictEqual(engine.getRatio(3, 12), [1, 3]);

// 2. Phase 1 Tutorial: static cycle, win in 2 moves, shatter on notch 5
const p1 = LEVELS[0];
let s = engine.createInitialState(p1);
assert.strictEqual(engine.getPhaseAt(p1, 5), 'cyan', 'Phase 1 should stay static');
let r = engine.applyAction(p1, s, { type: 'move', lane: 0, dir: 1 });
assert.strictEqual(r.valid, true);
assert.strictEqual(r.state.status, 'playing');
r = engine.applyAction(p1, r.state, { type: 'move', lane: 0, dir: 1 });
assert.strictEqual(r.state.status, 'won');

// Test shatter on fracture notch
const shatterTestLevel = {
  id: 99,
  cycleEnabled: false,
  initialPhaseIndex: 0,
  maxMoves: 6,
  lanes: [{ label: 'TEST', length: 6, start: 2, target: [2, 1], barriers: [], fractures: [{ type: 'static', notch: 3 }] }]
};
let sLose = engine.createInitialState(shatterTestLevel);
sLose = engine.applyAction(shatterTestLevel, sLose, { type: 'move', lane: 0, dir: 1 }).state;
assert.strictEqual(sLose.status, 'lost');
assert.strictEqual(sLose.loseReason, 'fracture');
assert.strictEqual(sLose.shatteredLane, 0);

// 3. Phase 2: Sealed RED barrier blocks crossing at step 0, opens after Pulse
const p2 = LEVELS[1];
let s2 = engine.createInitialState(p2);
const blockedRes = engine.applyAction(p2, s2, { type: 'move', lane: 0, dir: 1 });
assert.strictEqual(blockedRes.valid, false);
assert.strictEqual(blockedRes.blocked, true);
assert.strictEqual(blockedRes.blockedGate.color, 'red');

const pulsed = engine.applyAction(p2, s2, { type: 'pulse' });
assert.strictEqual(pulsed.valid, true);
assert.strictEqual(engine.getPhaseAt(p2, pulsed.state.stepCount), 'amber');
const unblocked = engine.applyAction(p2, pulsed.state, { type: 'move', lane: 0, dir: 1 });
assert.strictEqual(unblocked.valid, true);
assert.strictEqual(unblocked.state.positions[0], 2);

// 4. Move budget depletion test
let sMoves = engine.createInitialState(p1);
for (let i = 0; i < p1.maxMoves; i++) {
  const dir = i % 2 === 0 ? 1 : -1;
  // bounce between 1 and 2 (target is 3)
  sMoves = engine.applyAction(p1, sMoves, { type: 'move', lane: 0, dir: dir }).state;
}
assert.strictEqual(sMoves.status, 'lost');
assert.strictEqual(sMoves.loseReason, 'moves');

// 5. Star rating and harmonic interval helper tests
assert.strictEqual(engine.getStarRating(p1, 2), 3);
assert.strictEqual(engine.getStarRating(p1, 4), 2);
assert.strictEqual(engine.getStarRating(p1, 7), 1);
assert.strictEqual(engine.getHarmonicIntervalName([1, 1]), 'Unison');
assert.strictEqual(engine.getHarmonicIntervalName([2, 3]), 'Perfect Fifth');

// 6. Out-of-bounds and disabled pulse tests
const oob = engine.applyAction(p1, engine.createInitialState(p1), { type: 'move', lane: 0, dir: -1 });
assert.strictEqual(oob.valid, false);
const staticPulse = engine.applyAction(p1, engine.createInitialState(p1), { type: 'pulse' });
assert.strictEqual(staticPulse.valid, false);

// 7. Cryo-coupling test
const coupledLevel = {
  id: 98,
  cycleEnabled: false,
  initialPhaseIndex: 2,
  maxMoves: 6,
  couplings: [{ fromLane: 0, toLane: 1, delta: 1 }],
  lanes: [
    { label: 'A', length: 6, start: 2, target: [1, 1], barriers: [], fractures: [] },
    { label: 'B', length: 6, start: 2, target: [1, 1], barriers: [], fractures: [] }
  ]
};
const coupledRes = engine.applyAction(coupledLevel, engine.createInitialState(coupledLevel), { type: 'move', lane: 0, dir: 1 });
assert.strictEqual(coupledRes.valid, true);
assert.deepStrictEqual(coupledRes.movedLanes, [0, 1]);
assert.strictEqual(coupledRes.state.status, 'won');

console.log('Engine unit tests passed!');
