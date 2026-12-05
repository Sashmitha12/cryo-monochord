(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CryoEngine = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PHASES = ['red', 'amber', 'cyan'];

  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x || 1;
  }

  function getRatio(pos, length) {
    const left = pos;
    const right = length - pos;
    const g = gcd(left, right);
    return [left / g, right / g];
  }

  function ratiosEqual(r1, r2) {
    return r1[0] === r2[0] && r1[1] === r2[1];
  }

  function formatRatio(r) {
    return r[0] + ':' + r[1];
  }

  const INTERVAL_NAMES = {
    '1:1': 'Unison',
    '1:2': 'Octave',
    '2:1': 'Octave',
    '2:3': 'Perfect Fifth',
    '3:2': 'Perfect Fifth',
    '3:4': 'Perfect Fourth',
    '4:3': 'Perfect Fourth',
    '1:3': 'Twelfth',
    '3:1': 'Twelfth',
    '1:4': 'Double Octave',
    '4:1': 'Double Octave',
    '4:5': 'Major Third',
    '5:4': 'Major Third',
    '5:6': 'Minor Third',
    '6:5': 'Minor Third'
  };

  function getHarmonicIntervalName(r) {
    return INTERVAL_NAMES[formatRatio(r)] || 'Harmonic';
  }

  function getStarRating(level, movesUsed) {
    const par = level.parMoves || Math.max(1, Math.ceil((level.maxMoves || 10) * 0.65));
    if (movesUsed <= par) return 3;
    if (movesUsed <= par + 2 && movesUsed < (level.maxMoves || Infinity)) return 2;
    return 1;
  }

  function createInitialState(level) {
    return {
      positions: level.lanes.map(function (lane) { return lane.start; }),
      stepCount: 0,
      phaseIndex: level.initialPhaseIndex || 0,
      status: 'playing', // 'playing' | 'won' | 'lost'
      loseReason: null,  // 'fracture' | 'moves' | null
      shatteredLane: -1,
      blockedGate: null  // { laneIndex, after }
    };
  }

  function getPhaseAt(level, stepCount) {
    if (!level.cycleEnabled) {
      return PHASES[level.initialPhaseIndex || 0];
    }
    const base = level.initialPhaseIndex || 0;
    return PHASES[(base + stepCount) % PHASES.length];
  }

  function getPatrolNotch(fracture, stepCount) {
    const notches = fracture.notches;
    if (!notches || notches.length === 0) return -1;
    if (notches.length === 1) return notches[0];

    const startIdx = fracture.startIdx || 0;
    if (fracture.pingpong) {
      const period = (notches.length - 1) * 2;
      const raw = (startIdx + stepCount) % period;
      const idx = raw < notches.length ? raw : period - raw;
      return notches[idx];
    }
    return notches[(startIdx + stepCount) % notches.length];
  }

  function isFractureActive(fracture, phase, stepCount) {
    if (fracture.type === 'static') {
      return true;
    }
    if (fracture.type === 'phase') {
      return fracture.activeOn.indexOf(phase) !== -1;
    }
    if (fracture.type === 'patrol') {
      return true;
    }
    return false;
  }

  function getFractureNotch(fracture, stepCount) {
    if (fracture.type === 'patrol') {
      return getPatrolNotch(fracture, stepCount);
    }
    return fracture.notch;
  }

  function getActiveFracturesForLane(lane, phase, stepCount) {
    const result = [];
    const list = lane.fractures || [];
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      if (isFractureActive(f, phase, stepCount)) {
        result.push(getFractureNotch(f, stepCount));
      }
    }
    return result;
  }

  function findBlockingBarrier(lane, fromPos, toPos, phase) {
    if (fromPos === toPos) return null;
    const minPos = Math.min(fromPos, toPos);
    const maxPos = Math.max(fromPos, toPos);
    const barriers = lane.barriers || [];
    for (let i = 0; i < barriers.length; i++) {
      const b = barriers[i];
      if (b.after >= minPos && b.after < maxPos && b.color === phase) {
        return b;
      }
    }
    return null;
  }

  function isLaneSolved(lane, pos) {
    return ratiosEqual(getRatio(pos, lane.length), lane.target);
  }

  function checkAllSolved(level, positions) {
    for (let i = 0; i < level.lanes.length; i++) {
      if (!isLaneSolved(level.lanes[i], positions[i])) {
        return false;
      }
    }
    return true;
  }

  /**
   * Apply a player action:
   *  - { type: 'move', lane: number, dir: -1 | 1 }
   *  - { type: 'pulse' }
   * Returns { valid, blocked, state, movedLanes }
   */
  function applyAction(level, state, action) {
    if (state.status !== 'playing') {
      return { valid: false, blocked: false, state: state, movedLanes: [] };
    }

    const currentPhase = getPhaseAt(level, state.stepCount);
    const nextPositions = state.positions.slice();
    const movedLanes = [];

    if (action.type === 'move') {
      const laneIdx = action.lane;
      const dir = action.dir;
      if (laneIdx < 0 || laneIdx >= level.lanes.length || (dir !== -1 && dir !== 1)) {
        return { valid: false, blocked: false, state: state, movedLanes: [] };
      }

      const lane = level.lanes[laneIdx];
      const targetPos = state.positions[laneIdx] + dir;
      if (targetPos < 1 || targetPos >= lane.length) {
        return { valid: false, blocked: false, state: state, movedLanes: [] };
      }

      const blocking = findBlockingBarrier(lane, state.positions[laneIdx], targetPos, currentPhase);
      if (blocking) {
        return {
          valid: false,
          blocked: true,
          blockedGate: { laneIndex: laneIdx, after: blocking.after, color: blocking.color },
          state: state,
          movedLanes: []
        };
      }

      nextPositions[laneIdx] = targetPos;
      movedLanes.push(laneIdx);

      // Apply optional cryo-couplings
      const couplings = level.couplings || [];
      for (let i = 0; i < couplings.length; i++) {
        const c = couplings[i];
        if (c.fromLane === laneIdx) {
          const linkedIdx = c.toLane;
          const linkedLane = level.lanes[linkedIdx];
          const linkedDir = dir * c.delta;
          const linkedTarget = nextPositions[linkedIdx] + linkedDir;
          if (linkedTarget >= 1 && linkedTarget < linkedLane.length) {
            const linkedBlock = findBlockingBarrier(linkedLane, nextPositions[linkedIdx], linkedTarget, currentPhase);
            if (!linkedBlock) {
              nextPositions[linkedIdx] = linkedTarget;
              movedLanes.push(linkedIdx);
            }
          }
        }
      }
    } else if (action.type === 'pulse') {
      if (!level.cycleEnabled) {
        return { valid: false, blocked: false, state: state, movedLanes: [] };
      }
    } else {
      return { valid: false, blocked: false, state: state, movedLanes: [] };
    }

    const nextStep = state.stepCount + 1;
    const nextPhase = getPhaseAt(level, nextStep);
    const nextPhaseIdx = PHASES.indexOf(nextPhase);

    // Check sprite collisions against active frost fractures after step
    let shatteredLane = -1;
    for (let i = 0; i < level.lanes.length; i++) {
      const activeNotches = getActiveFracturesForLane(level.lanes[i], nextPhase, nextStep);
      if (activeNotches.indexOf(nextPositions[i]) !== -1) {
        shatteredLane = i;
        break;
      }
    }

    if (shatteredLane !== -1) {
      return {
        valid: true,
        blocked: false,
        movedLanes: movedLanes,
        state: {
          positions: nextPositions,
          stepCount: nextStep,
          phaseIndex: nextPhaseIdx,
          status: 'lost',
          loseReason: 'fracture',
          shatteredLane: shatteredLane,
          blockedGate: null
        }
      };
    }

    if (checkAllSolved(level, nextPositions)) {
      return {
        valid: true,
        blocked: false,
        movedLanes: movedLanes,
        state: {
          positions: nextPositions,
          stepCount: nextStep,
          phaseIndex: nextPhaseIdx,
          status: 'won',
          loseReason: null,
          shatteredLane: -1,
          blockedGate: null
        }
      };
    }

    if (level.maxMoves && nextStep >= level.maxMoves) {
      return {
        valid: true,
        blocked: false,
        movedLanes: movedLanes,
        state: {
          positions: nextPositions,
          stepCount: nextStep,
          phaseIndex: nextPhaseIdx,
          status: 'lost',
          loseReason: 'moves',
          shatteredLane: -1,
          blockedGate: null
        }
      };
    }

    return {
      valid: true,
      blocked: false,
      movedLanes: movedLanes,
      state: {
        positions: nextPositions,
        stepCount: nextStep,
        phaseIndex: nextPhaseIdx,
        status: 'playing',
        loseReason: null,
        shatteredLane: -1,
        blockedGate: null
      }
    };
  }

  return {
    PHASES: PHASES,
    gcd: gcd,
    getRatio: getRatio,
    ratiosEqual: ratiosEqual,
    formatRatio: formatRatio,
    getHarmonicIntervalName: getHarmonicIntervalName,
    getStarRating: getStarRating,
    createInitialState: createInitialState,
    getPhaseAt: getPhaseAt,
    getPatrolNotch: getPatrolNotch,
    isFractureActive: isFractureActive,
    getFractureNotch: getFractureNotch,
    getActiveFracturesForLane: getActiveFracturesForLane,
    findBlockingBarrier: findBlockingBarrier,
    isLaneSolved: isLaneSolved,
    checkAllSolved: checkAllSolved,
    applyAction: applyAction
  };
}));
