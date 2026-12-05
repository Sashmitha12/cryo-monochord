(function () {
  'use strict';

  const Engine = window.CryoEngine;
  const Levels = window.CryoLevels.LEVELS;
  const Audio = window.CryoAudio;

  const STORAGE_KEY = 'cryo_monochord_completed_v1';
  const RECORDS_KEY = 'cryo_monochord_records_v1';

  const PHASE_COLORS = {
    red: { stroke: '#ff4d6d', fill: 'rgba(255, 77, 109, 0.25)', glow: 'rgba(255, 77, 109, 0.85)', label: 'RED' },
    amber: { stroke: '#ffb703', fill: 'rgba(255, 183, 3, 0.24)', glow: 'rgba(255, 183, 3, 0.85)', label: 'AMB' },
    cyan: { stroke: '#38e8ff', fill: 'rgba(56, 232, 255, 0.22)', glow: 'rgba(56, 232, 255, 0.85)', label: 'CYN' }
  };

  // DOM refs
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const canvasFrame = document.getElementById('canvasFrame');

  const sectorLabel = document.getElementById('sectorLabel');
  const levelTitle = document.getElementById('levelTitle');
  const levelSubtitle = document.getElementById('levelSubtitle');
  const levelHint = document.getElementById('levelHint');
  const laneRatioSummary = document.getElementById('laneRatioSummary');
  const phaseDial = document.getElementById('phaseDial');
  const nextPhaseLabel = document.getElementById('nextPhaseLabel');
  const movesCard = document.getElementById('movesCard');
  const movesValue = document.getElementById('movesValue');
  const phaseCountBadge = document.getElementById('phaseCountBadge');

  const btnMenu = document.getElementById('btnMenu');
  const brandHomeLink = document.getElementById('brandHomeLink');
  const btnPhases = document.getElementById('btnPhases');
  const btnPulse = document.getElementById('btnPulse');
  const btnUndo = document.getElementById('btnUndo');
  const btnRestart = document.getElementById('btnRestart');
  const btnMute = document.getElementById('btnMute');

  const homeOverlay = document.getElementById('homeOverlay');
  const homeProgress = document.getElementById('homeProgress');
  const btnHomePlay = document.getElementById('btnHomePlay');
  const btnHomePhases = document.getElementById('btnHomePhases');
  const btnHomeHow = document.getElementById('btnHomeHow');
  const btnHomeSound = document.getElementById('btnHomeSound');

  const howOverlay = document.getElementById('howOverlay');
  const btnHowBack = document.getElementById('btnHowBack');

  const pauseOverlay = document.getElementById('pauseOverlay');
  const pausePhaseLabel = document.getElementById('pausePhaseLabel');
  const btnPauseResume = document.getElementById('btnPauseResume');
  const btnPauseRestart = document.getElementById('btnPauseRestart');
  const btnPausePhases = document.getElementById('btnPausePhases');
  const btnPauseSound = document.getElementById('btnPauseSound');
  const btnPauseMenu = document.getElementById('btnPauseMenu');

  const endOverlay = document.getElementById('endOverlay');
  const endCard = document.getElementById('endCard');
  const endBadge = document.getElementById('endBadge');
  const endTitle = document.getElementById('endTitle');
  const endDesc = document.getElementById('endDesc');
  const endStats = document.getElementById('endStats');
  const btnOverlayUndo = document.getElementById('btnOverlayUndo');
  const btnOverlayRestart = document.getElementById('btnOverlayRestart');
  const btnOverlayNext = document.getElementById('btnOverlayNext');

  const phaseDrawer = document.getElementById('phaseDrawer');
  const phaseGrid = document.getElementById('phaseGrid');
  const sectorFilterBar = document.getElementById('sectorFilterBar');
  const progressSummary = document.getElementById('progressSummary');
  const btnResetProgress = document.getElementById('btnResetProgress');
  const btnCloseDrawer = document.getElementById('btnCloseDrawer');

  // State
  let screenMode = 'menu'; // 'menu' | 'how' | 'play' | 'pause'
  let currentLevelIdx = 0;
  let gameState = null;
  let history = [];
  let selectedLane = 0;
  let activeSectorFilter = 'all';
  let completedSet = loadCompleted();
  let phaseRecords = loadRecords();

  // Visual / animation state
  let width = 960;
  let height = 540;
  let visualPositions = [];
  let visualPatrols = [];
  let stringExcitations = [];
  let particles = [];
  let blockedFlash = null; // { laneIndex, after, color, timer }
  let toastText = '';
  let toastTimer = 0;
  let animTime = 0;
  let lastFrame = performance.now();
  let dragState = null; // { laneIndex, active, startX }

  // Ambient cryo dust
  const motes = [];
  for (let i = 0; i < 42; i++) {
    motes.push({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 1.8,
      vy: 0.008 + Math.random() * 0.016,
      vx: (Math.random() - 0.5) * 0.006,
      a: 0.15 + Math.random() * 0.35
    });
  }

  function loadCompleted() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return new Set();
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? new Set(arr) : new Set();
    } catch (e) {
      return new Set();
    }
  }

  function saveCompleted() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(completedSet)));
    } catch (e) {
      // ignore storage errors
    }
  }

  function loadRecords() {
    try {
      const raw = localStorage.getItem(RECORDS_KEY);
      if (!raw) return {};
      const obj = JSON.parse(raw);
      return obj && typeof obj === 'object' ? obj : {};
    } catch (e) {
      return {};
    }
  }

  function saveRecords() {
    try {
      localStorage.setItem(RECORDS_KEY, JSON.stringify(phaseRecords));
    } catch (e) {
      // ignore storage errors
    }
  }

  function currentLevel() {
    return Levels[currentLevelIdx];
  }

  function syncSoundLabels() {
    const muted = Audio.isMuted();
    btnMute.textContent = muted ? '🔇' : '🔊';
    btnHomeSound.textContent = 'Sound: ' + (muted ? 'OFF' : 'ON');
    btnPauseSound.textContent = 'Sound: ' + (muted ? 'OFF' : 'ON');
  }

  function updateScreenOverlays() {
    homeOverlay.classList.toggle('hidden', screenMode !== 'menu');
    howOverlay.classList.toggle('hidden', screenMode !== 'how');
    pauseOverlay.classList.toggle('hidden', screenMode !== 'pause');

    const cleared = completedSet.size;
    homeProgress.textContent = cleared + ' / ' + Levels.length + ' Phases Cleared';
    let nextIdx = 0;
    while (nextIdx < Levels.length - 1 && completedSet.has(Levels[nextIdx].id)) {
      nextIdx++;
    }
    btnHomePlay.textContent = cleared > 0 && cleared < Levels.length
      ? 'Continue (Phase ' + String(Levels[nextIdx].id).padStart(2, '0') + ')'
      : 'Play';

    if (currentLevel()) {
      pausePhaseLabel.textContent = currentLevel().name;
    }

    const inPlay = screenMode === 'play';
    btnPulse.disabled = !inPlay || !currentLevel().cycleEnabled || gameState.status !== 'playing';
    btnUndo.disabled = !inPlay || history.length === 0;
    btnRestart.disabled = !inPlay;
    syncSoundLabels();
  }

  function showMainMenu() {
    screenMode = 'menu';
    endOverlay.classList.add('hidden');
    phaseDrawer.classList.add('hidden');
    updateScreenOverlays();
  }

  function showHowToPlay() {
    screenMode = 'how';
    updateScreenOverlays();
  }

  function pauseGame() {
    if (screenMode !== 'play' || gameState.status !== 'playing') return;
    screenMode = 'pause';
    updateScreenOverlays();
  }

  function resumeGame() {
    if (screenMode !== 'pause') return;
    screenMode = 'play';
    updateScreenOverlays();
  }

  function loadLevel(idx, stayInMenu) {
    currentLevelIdx = Math.max(0, Math.min(Levels.length - 1, idx));
    const lvl = currentLevel();
    gameState = Engine.createInitialState(lvl);
    history = [];
    selectedLane = 0;
    visualPositions = gameState.positions.slice();
    visualPatrols = lvl.lanes.map(function (lane) {
      return (lane.fractures || []).map(function (f) {
        return f.type === 'patrol' ? Engine.getPatrolNotch(f, 0) : 0;
      });
    });
    stringExcitations = lvl.lanes.map(function () { return 0.35; });
    blockedFlash = null;
    toastText = '';
    toastTimer = 0;
    endOverlay.classList.add('hidden');
    phaseDrawer.classList.add('hidden');
    if (!stayInMenu) {
      screenMode = 'play';
      try {
        const nextUrl = new URL(window.location.href);
        nextUrl.searchParams.set('phase', String(lvl.id));
        window.history.replaceState(null, '', nextUrl.toString());
      } catch (e) {
        // Ignore history errors on restricted origins
      }
    }
    syncHud();
    updateScreenOverlays();
  }

  function syncHud() {
    const lvl = currentLevel();
    const curPhase = Engine.getPhaseAt(lvl, gameState.stepCount);
    const nextPhase = Engine.getPhaseAt(lvl, gameState.stepCount + 1);
    const movesLeft = Math.max(0, lvl.maxMoves - gameState.stepCount);

    sectorLabel.textContent = lvl.sector;
    levelTitle.textContent = lvl.name;
    levelSubtitle.textContent = lvl.subtitle;
    levelHint.textContent = lvl.hint;
    phaseCountBadge.textContent = lvl.id + '/' + Levels.length;

    // Phase dial
    const pills = phaseDial.querySelectorAll('.phase-pill');
    for (let i = 0; i < pills.length; i++) {
      const p = pills[i];
      p.classList.toggle('active', p.dataset.phase === curPhase);
    }
    if (lvl.cycleEnabled) {
      nextPhaseLabel.textContent = 'NEXT: ' + PHASE_COLORS[nextPhase].label;
      btnPulse.disabled = screenMode !== 'play' || gameState.status !== 'playing';
    } else {
      nextPhaseLabel.textContent = 'STATIC';
      btnPulse.disabled = true;
    }

    // Moves left
    movesValue.textContent = String(movesLeft);
    movesCard.classList.toggle('low', movesLeft <= 3 && movesLeft > 1);
    movesCard.classList.toggle('critical', movesLeft <= 1);

    btnUndo.disabled = screenMode !== 'play' || history.length === 0;
    btnRestart.disabled = screenMode !== 'play';

    // Ratio chips
    laneRatioSummary.innerHTML = '';
    for (let i = 0; i < lvl.lanes.length; i++) {
      const lane = lvl.lanes[i];
      const pos = gameState.positions[i];
      const cur = Engine.getRatio(pos, lane.length);
      const ok = Engine.ratiosEqual(cur, lane.target);
      const chip = document.createElement('span');
      chip.className = 'ratio-chip' + (ok ? ' matched' : '');
      const interval = Engine.getHarmonicIntervalName(cur);
      chip.title = 'Current interval: ' + interval + ' (Target ' + Engine.formatRatio(lane.target) + ')';
      chip.textContent =
        'L' + (i + 1) + ': ' + Engine.formatRatio(cur) + ' (' + interval + ') / ' + Engine.formatRatio(lane.target) + (ok ? ' ✓' : '');
      laneRatioSummary.appendChild(chip);
    }
  }

  function spawnParticles(x, y, color, count, speedScale) {
    const scale = speedScale || 1;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (55 + Math.random() * 190) * scale;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0.45 + Math.random() * 0.5,
        maxLife: 0.95,
        size: 2.2 + Math.random() * 3.8,
        color: color
      });
    }
  }

  function showToast(msg) {
    toastText = msg;
    toastTimer = 1.6;
  }

  function performAction(action) {
    const lvl = currentLevel();
    if (gameState.status !== 'playing') return;

    const prevState = gameState;
    const res = Engine.applyAction(lvl, prevState, action);

    if (res.blocked) {
      blockedFlash = {
        laneIndex: res.blockedGate.laneIndex,
        after: res.blockedGate.after,
        color: res.blockedGate.color,
        timer: 0.55
      };
      const geom = getLaneGeometry(res.blockedGate.laneIndex);
      const gx = geom.x0 + (res.blockedGate.after + 0.5) * geom.stepX;
      spawnParticles(gx, geom.y, PHASE_COLORS[res.blockedGate.color].stroke, 14, 0.7);
      Audio.playBlocked();
      showToast(res.blockedGate.color.toUpperCase() + ' barrier sealed! Switch lane or press Space (Pulse).');
      return;
    }

    if (!res.valid) return;

    history.push(prevState);
    gameState = res.state;

    // Trigger visual excitations & sound
    if (action.type === 'pulse') {
      Audio.playPulse();
      for (let i = 0; i < stringExcitations.length; i++) {
        stringExcitations[i] = Math.max(stringExcitations[i], 0.45);
      }
    } else {
      for (let i = 0; i < res.movedLanes.length; i++) {
        const li = res.movedLanes[i];
        stringExcitations[li] = 1.0;
        const lane = lvl.lanes[li];
        const solved = Engine.isLaneSolved(lane, gameState.positions[li]);
        if (i === 0) {
          Audio.playMonochordPluck(gameState.positions[li], lane.length, solved);
        }
        if (solved && gameState.status === 'playing') {
          const g = getLaneGeometry(li);
          const bx = g.x0 + gameState.positions[li] * g.stepX;
          spawnParticles(bx, g.y, '#34f5a8', 16, 0.85);
          Audio.playLaneLocked();
        }
      }
    }

    // Handle win / lose
    if (gameState.status === 'lost') {
      if (gameState.loseReason === 'fracture') {
        const li = gameState.shatteredLane;
        const g = getLaneGeometry(li);
        const bx = g.x0 + gameState.positions[li] * g.stepX;
        spawnParticles(bx, g.y, '#9be8ff', 38, 1.35);
        spawnParticles(bx, g.y, '#ff4d6d', 18, 1.0);
        Audio.playShatter();
      } else {
        Audio.playBlocked();
      }
      showEndOverlay();
    } else if (gameState.status === 'won') {
      completedSet.add(lvl.id);
      saveCompleted();
      const stars = Engine.getStarRating(lvl, gameState.stepCount);
      const prevRec = phaseRecords[lvl.id];
      phaseRecords[lvl.id] = {
        bestMoves: prevRec ? Math.min(prevRec.bestMoves, gameState.stepCount) : gameState.stepCount,
        stars: prevRec ? Math.max(prevRec.stars, stars) : stars
      };
      saveRecords();
      for (let i = 0; i < lvl.lanes.length; i++) {
        const g = getLaneGeometry(i);
        const bx = g.x0 + gameState.positions[i] * g.stepX;
        spawnParticles(bx, g.y, '#34f5a8', 26, 1.15);
      }
      Audio.playWin();
      showEndOverlay();
    }

    syncHud();
  }

  function showEndOverlay() {
    const lvl = currentLevel();
    const won = gameState.status === 'won';

    endCard.classList.toggle('lost', !won);
    endOverlay.classList.remove('hidden');

    if (won) {
      endBadge.textContent = 'VAULT UNLOCKED';
      const isFinal = currentLevelIdx === Levels.length - 1;
      endTitle.textContent = isFinal ? 'All 20 Cryo Phases Harmonized!' : lvl.name + ' Cleared';
      endDesc.textContent = isFinal
        ? 'Every cryogenic storage vault string is aligned in exact harmonic resonance.'
        : 'All vibrating monochord arrays stabilized into exact target ratios.';
      const earnedStars = Engine.getStarRating(lvl, gameState.stepCount);
      const starIcons = '\u2605'.repeat(earnedStars) + '\u2606'.repeat(3 - earnedStars);
      endStats.textContent =
        starIcons + ' · Moves: ' + gameState.stepCount + ' (Par ' + (lvl.parMoves || lvl.maxMoves) + ')' +
        ' · Cleared: ' + completedSet.size + ' / ' + Levels.length;
      btnOverlayUndo.classList.add('hidden');
      btnOverlayNext.classList.toggle('hidden', isFinal);
    } else {
      endBadge.textContent = gameState.loseReason === 'fracture' ? 'BRIDGE SHATTERED' : 'PRESSURE DEPLETED';
      endTitle.textContent = gameState.loseReason === 'fracture'
        ? 'Cryo Frost Fracture Impact'
        : 'Out of Cryo Valve Moves';
      endDesc.textContent = gameState.loseReason === 'fracture'
        ? 'A movable bridge collided with a brittle frost fracture on Lane ' + (gameState.shatteredLane + 1) + '.'
        : 'The phase pressure budget (' + lvl.maxMoves + ' moves) expired before all ratios locked.';
      endStats.textContent = 'Press Z to Undo last step or R for Instant Restart';
      btnOverlayUndo.classList.toggle('hidden', history.length === 0);
      btnOverlayNext.classList.add('hidden');
    }
  }

  function undoMove() {
    if (history.length === 0) return;
    gameState = history.pop();
    endOverlay.classList.add('hidden');
    blockedFlash = null;
    toastText = '';
    Audio.playPulse();
    syncHud();
  }

  function restartLevel() {
    loadLevel(currentLevelIdx);
    Audio.playPulse();
  }

  function openPhaseDrawer() {
    phaseGrid.innerHTML = '';
    progressSummary.textContent = completedSet.size + ' / ' + Levels.length + ' Phases Completed';

    for (let i = 0; i < Levels.length; i++) {
      const lvl = Levels[i];
      const sectorNum = Math.floor(i / 5) + 1;
      if (activeSectorFilter !== 'all' && String(sectorNum) !== String(activeSectorFilter)) {
        continue;
      }
      const done = completedSet.has(lvl.id);
      const isCur = i === currentLevelIdx;

      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'phase-tile' + (done ? ' completed' : '') + (isCur ? ' current' : '');

      const ratios = lvl.lanes.map(function (ln) {
        return Engine.formatRatio(ln.target);
      }).join(' · ');
      const rec = phaseRecords[lvl.id];
      const starsStr = rec ? ('\u2605'.repeat(rec.stars) + '\u2606'.repeat(3 - rec.stars)) : '';

      tile.innerHTML =
        '<div class="tile-top">' +
          '<span>PHASE ' + String(lvl.id).padStart(2, '0') + '</span>' +
          '<span class="tile-check">' + (done ? '✓ ' + starsStr : (isCur ? 'ACTIVE' : '')) + '</span>' +
        '</div>' +
        '<div class="tile-name">' + lvl.name.replace(/^Phase \d+\s*·\s*/, '') + '</div>' +
        '<div class="tile-meta">' + lvl.lanes.length + 'L · ' + ratios + (rec ? ' · Best ' + rec.bestMoves : ' · Par ' + (lvl.parMoves || lvl.maxMoves)) + '</div>';

      tile.addEventListener('click', function () {
        loadLevel(i);
      });
      phaseGrid.appendChild(tile);
    }

    phaseDrawer.classList.remove('hidden');
  }

  // Geometry helper
  function getLaneGeometry(laneIdx) {
    const lvl = currentLevel();
    const count = lvl.lanes.length;
    const lane = lvl.lanes[laneIdx];

    const padX = Math.max(66, Math.min(115, width * 0.1));
    const usableW = Math.max(260, width - padX * 2);

    const topPad = count === 1 ? height * 0.25 : count === 2 ? height * 0.16 : height * 0.11;
    const bottomPad = count === 1 ? height * 0.2 : count === 2 ? height * 0.14 : height * 0.1;
    const usableH = Math.max(180, height - topPad - bottomPad);
    const bandH = usableH / count;
    const centerY = topPad + bandH * (laneIdx + 0.52);

    return {
      x0: padX,
      x1: padX + usableW,
      w: usableW,
      y: centerY,
      bandH: bandH,
      stepX: usableW / lane.length
    };
  }

  // Canvas resize
  function resizeCanvas() {
    const rect = canvasFrame.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(320, rect.width);
    height = Math.max(240, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resizeCanvas).observe(canvasFrame);
  } else {
    window.addEventListener('resize', resizeCanvas);
  }

  // Drawing helpers
  function drawRoundedRect(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawVaultBackdrop(dt) {
    // Subtle blueprint grid
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.045)';
    ctx.lineWidth = 1;
    const grid = 44;
    for (let x = (width % grid) / 2; x < width; x += grid) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = (height % grid) / 2; y < height; y += grid) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Drifting cryo motes
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.y += m.vy * dt;
      m.x += m.vx * dt;
      if (m.y > 1.02) { m.y = -0.02; m.x = Math.random(); }
      if (m.x < -0.02) m.x = 1.02;
      if (m.x > 1.02) m.x = -0.02;

      ctx.fillStyle = 'rgba(170, 240, 255, ' + m.a + ')';
      ctx.beginPath();
      ctx.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCouplings(lvl) {
    const couplings = lvl.couplings || [];
    if (couplings.length === 0) return;

    for (let i = 0; i < couplings.length; i++) {
      const c = couplings[i];
      const gFrom = getLaneGeometry(c.fromLane);
      const gTo = getLaneGeometry(c.toLane);
      const xStart = gFrom.x0 - 28;
      const xEnd = gTo.x0 - 28;
      const ctrlX = Math.max(14, xStart - 34);

      ctx.save();
      ctx.strokeStyle = c.delta > 0 ? 'rgba(56, 232, 255, 0.7)' : 'rgba(255, 183, 3, 0.75)';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -animTime * 22;
      ctx.beginPath();
      ctx.moveTo(xStart, gFrom.y);
      ctx.bezierCurveTo(ctrlX, gFrom.y, ctrlX, gTo.y, xEnd, gTo.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Label badge
      const midY = (gFrom.y + gTo.y) / 2;
      const tag = c.delta > 0 ? 'LINK +1' : 'MIRROR';
      ctx.fillStyle = 'rgba(8, 22, 36, 0.94)';
      ctx.strokeStyle = c.delta > 0 ? '#38e8ff' : '#ffb703';
      ctx.lineWidth = 1.4;
      drawRoundedRect(ctrlX - 18, midY - 11, 56, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c.delta > 0 ? '#9ff4ff' : '#ffe08a';
      ctx.font = '700 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, ctrlX + 10, midY);
      ctx.restore();
    }
  }

  function drawVibratingSegment(xA, xB, y, segUnits, excitation, solved, time) {
    const span = xB - xA;
    if (span <= 2) return;
    const samples = Math.max(24, Math.floor(span / 5));
    const ampBase = solved ? 4.8 : 2.2;
    const amp = ampBase + excitation * 11.5;
    // Higher pitch (faster oscillation) for shorter string segment
    const freq = 10 + (22 / Math.max(1, segUnits));

    ctx.save();
    ctx.strokeStyle = solved ? '#34f5a8' : '#7ae8ff';
    ctx.lineWidth = solved ? 3.2 : 2.4;
    ctx.shadowColor = solved ? 'rgba(52, 245, 168, 0.75)' : 'rgba(56, 232, 255, 0.65)';
    ctx.shadowBlur = solved ? 14 : 8;

    ctx.beginPath();
    for (let s = 0; s <= samples; s++) {
      const t = s / samples;
      const x = xA + t * span;
      const envelope = Math.sin(t * Math.PI);
      const yOff = Math.sin(time * freq) * envelope * amp;
      if (s === 0) ctx.moveTo(x, y + yOff);
      else ctx.lineTo(x, y + yOff);
    }
    ctx.stroke();

    // Subtle harmonic overtone ghost line
    ctx.strokeStyle = solved ? 'rgba(52, 245, 168, 0.35)' : 'rgba(122, 232, 255, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.shadowBlur = 0;
    ctx.beginPath();
    for (let s = 0; s <= samples; s++) {
      const t = s / samples;
      const x = xA + t * span;
      const envelope = Math.sin(t * Math.PI * 2);
      const yOff = -Math.sin(time * freq * 1.5) * envelope * (amp * 0.45);
      if (s === 0) ctx.moveTo(x, y + yOff);
      else ctx.lineTo(x, y + yOff);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawFractureCrystal(x, y, mode, labelText) {
    ctx.save();
    if (mode === 'active') {
      const pulse = 0.85 + 0.15 * Math.sin(animTime * 6);
      ctx.fillStyle = 'rgba(180, 245, 255, 0.22)';
      ctx.strokeStyle = '#c4f5ff';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(130, 235, 255, 0.85)';
      ctx.shadowBlur = 12 * pulse;

      // Jagged crystal cluster
      ctx.beginPath();
      ctx.moveTo(x, y - 22);
      ctx.lineTo(x + 9, y - 6);
      ctx.lineTo(x + 15, y + 2);
      ctx.lineTo(x + 7, y + 18);
      ctx.lineTo(x - 2, y + 23);
      ctx.lineTo(x - 13, y + 10);
      ctx.lineTo(x - 15, y - 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner crack lines
      ctx.beginPath();
      ctx.moveTo(x - 6, y - 10);
      ctx.lineTo(x + 2, y);
      ctx.lineTo(x - 4, y + 13);
      ctx.moveTo(x + 2, y);
      ctx.lineTo(x + 10, y - 2);
      ctx.stroke();

      if (labelText) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#e7f9ff';
        ctx.font = '700 9px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(labelText, x, y + 34);
      }
    } else if (mode === 'warning') {
      ctx.strokeStyle = 'rgba(255, 183, 3, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(x, y - 18);
      ctx.lineTo(x + 13, y);
      ctx.lineTo(x, y + 18);
      ctx.lineTo(x - 13, y);
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#ffd166';
      ctx.font = '700 9px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(labelText || 'NEXT', x, y + 31);
    } else {
      // Dormant
      ctx.strokeStyle = 'rgba(140, 178, 204, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawBarrierGate(x, y, colorKey, isActive, isFlashing) {
    const pal = PHASE_COLORS[colorKey];
    ctx.save();
    const h = 44;
    if (isActive) {
      ctx.strokeStyle = pal.stroke;
      ctx.fillStyle = pal.fill;
      ctx.lineWidth = isFlashing ? 4 : 3;
      ctx.shadowColor = pal.glow;
      ctx.shadowBlur = isFlashing ? 20 : 12;

      drawRoundedRect(x - 6, y - h, 12, h * 2, 5);
      ctx.fill();
      ctx.stroke();

      // Core beam
      ctx.beginPath();
      ctx.moveTo(x, y - h + 4);
      ctx.lineTo(x, y + h - 4);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else {
      ctx.strokeStyle = pal.stroke;
      ctx.globalAlpha = 0.38;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(x, y - h);
      ctx.lineTo(x, y + h);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Gate color pill at top
    ctx.globalAlpha = isActive ? 1 : 0.6;
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(6, 15, 26, 0.95)';
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = 1.4;
    drawRoundedRect(x - 13, y - h - 18, 26, 15, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pal.stroke;
    ctx.font = '700 9px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pal.label, x, y - h - 10);
    ctx.restore();
  }

  function drawBridgeSprite(x, y, isSelected, isSolved, isShattered, ratioText) {
    ctx.save();
    if (isShattered) {
      ctx.globalAlpha = 0.35;
    }

    // Active lane highlight ring
    if (isSelected && !isShattered) {
      const pulse = 1 + 0.08 * Math.sin(animTime * 5);
      ctx.strokeStyle = 'rgba(56, 232, 255, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 25 * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Diamond cryo-brass bridge body
    ctx.fillStyle = isSolved ? '#1b4f45' : (isSelected ? '#17496d' : '#122f4a');
    ctx.strokeStyle = isSolved ? '#34f5a8' : (isSelected ? '#6beeff' : '#7ea9c9');
    ctx.lineWidth = 2.6;
    ctx.shadowColor = isSolved ? 'rgba(52, 245, 168, 0.7)' : 'rgba(56, 232, 255, 0.55)';
    ctx.shadowBlur = isSelected || isSolved ? 14 : 6;

    ctx.beginPath();
    ctx.moveTo(x, y - 20);
    ctx.lineTo(x + 14, y);
    ctx.lineTo(x, y + 20);
    ctx.lineTo(x - 14, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner core
    ctx.shadowBlur = 0;
    ctx.fillStyle = isSolved ? '#34f5a8' : '#aeeeff';
    ctx.beginPath();
    ctx.arc(x, y, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Current ratio tag below bridge
    ctx.fillStyle = 'rgba(6, 15, 25, 0.92)';
    ctx.strokeStyle = isSolved ? '#34f5a8' : 'rgba(122, 224, 255, 0.55)';
    ctx.lineWidth = 1.2;
    drawRoundedRect(x - 21, y + 25, 42, 18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isSolved ? '#34f5a8' : '#e6f7ff';
    ctx.font = '700 10.5px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ratioText, x, y + 34);

    // On-canvas step arrows for selected active lane
    if (isSelected && gameState.status === 'playing') {
      const btnOff = 29;
      ctx.fillStyle = 'rgba(17, 45, 70, 0.9)';
      ctx.strokeStyle = 'rgba(107, 238, 255, 0.6)';
      ctx.lineWidth = 1.2;
      // Left arrow button
      ctx.beginPath();
      ctx.arc(x - btnOff, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Right arrow button
      ctx.beginPath();
      ctx.arc(x + btnOff, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#dff9ff';
      ctx.font = '700 10px sans-serif';
      ctx.fillText('◀', x - btnOff - 0.5, y + 0.5);
      ctx.fillText('▶', x + btnOff + 0.5, y + 0.5);
    }

    ctx.restore();
  }

  function render(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    animTime += dt;

    const lvl = currentLevel();
    const curPhase = Engine.getPhaseAt(lvl, gameState.stepCount);
    const nextPhase = Engine.getPhaseAt(lvl, gameState.stepCount + 1);

    // Lerp visual positions
    for (let i = 0; i < lvl.lanes.length; i++) {
      visualPositions[i] += (gameState.positions[i] - visualPositions[i]) * Math.min(1, dt * 16);
      stringExcitations[i] = Math.max(0, stringExcitations[i] - dt * 1.4);

      const fractures = lvl.lanes[i].fractures || [];
      for (let fIdx = 0; fIdx < fractures.length; fIdx++) {
        const f = fractures[fIdx];
        if (f.type === 'patrol') {
          const targetNotch = Engine.getPatrolNotch(f, gameState.stepCount);
          visualPatrols[i][fIdx] += (targetNotch - visualPatrols[i][fIdx]) * Math.min(1, dt * 14);
        }
      }
    }

    if (blockedFlash) {
      blockedFlash.timer -= dt;
      if (blockedFlash.timer <= 0) blockedFlash = null;
    }
    if (toastTimer > 0) {
      toastTimer = Math.max(0, toastTimer - dt);
    }

    ctx.clearRect(0, 0, width, height);
    drawVaultBackdrop(dt);

    if (screenMode === 'menu' || screenMode === 'how') {
      const padX = Math.max(66, Math.min(115, width * 0.1));
      const x0 = padX;
      const x1 = width - padX;
      const y = height * 0.5;
      const tNorm = 0.5 + 0.25 * Math.sin(animTime * 0.7);
      const bx = x0 + (x1 - x0) * tNorm;
      drawVibratingSegment(x0, bx, y, 6 * tNorm, 0.5, false, animTime);
      drawVibratingSegment(bx, x1, y, 6 * (1 - tNorm), 0.5, true, animTime);
      requestAnimationFrame(render);
      return;
    }

    drawCouplings(lvl);

    // Draw each monochord lane
    for (let i = 0; i < lvl.lanes.length; i++) {
      const lane = lvl.lanes[i];
      const g = getLaneGeometry(i);
      const isSelected = i === selectedLane;
      const pos = gameState.positions[i];
      const vPos = visualPositions[i];
      const solved = Engine.isLaneSolved(lane, pos);
      const isShattered = gameState.status === 'lost' && gameState.shatteredLane === i;
      const curRatio = Engine.getRatio(pos, lane.length);

      // Lane enclosure card
      const cardTop = g.y - Math.min(70, g.bandH * 0.44);
      const cardH = Math.min(140, g.bandH * 0.88);
      ctx.save();
      ctx.fillStyle = isSelected ? 'rgba(13, 34, 56, 0.72)' : 'rgba(9, 22, 37, 0.56)';
      ctx.strokeStyle = solved
        ? 'rgba(52, 245, 168, 0.52)'
        : (isSelected ? 'rgba(56, 232, 255, 0.45)' : 'rgba(120, 175, 210, 0.16)');
      ctx.lineWidth = isSelected ? 1.8 : 1.1;
      drawRoundedRect(g.x0 - 34, cardTop, g.w + 68, cardH, 14);
      ctx.fill();
      ctx.stroke();

      // Lane header & target ratio badge
      ctx.fillStyle = isSelected ? '#9eeeff' : '#89b0cb';
      ctx.font = '700 11px Consolas, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('L' + (i + 1) + ' · ' + lane.label + ' (LEN ' + lane.length + ')', g.x0 - 18, cardTop + 17);

      const targetText = 'TARGET ' + Engine.formatRatio(lane.target) + (solved ? ' ✓' : '');
      const badgeW = 108;
      ctx.fillStyle = solved ? 'rgba(52, 245, 168, 0.18)' : 'rgba(8, 20, 34, 0.9)';
      ctx.strokeStyle = solved ? '#34f5a8' : 'rgba(56, 232, 255, 0.45)';
      ctx.lineWidth = 1.2;
      drawRoundedRect(g.x1 + 18 - badgeW, cardTop + 7, badgeW, 20, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = solved ? '#34f5a8' : '#7de8ff';
      ctx.font = '700 11px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(targetText, g.x1 + 18 - badgeW / 2, cardTop + 17);
      ctx.restore();

      // Guide rail & notches
      ctx.save();
      ctx.strokeStyle = 'rgba(125, 175, 210, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(g.x0, g.y);
      ctx.lineTo(g.x1, g.y);
      ctx.stroke();

      for (let n = 0; n <= lane.length; n++) {
        const nx = g.x0 + n * g.stepX;
        const isEnd = n === 0 || n === lane.length;
        ctx.strokeStyle = isEnd ? '#72c4e8' : 'rgba(140, 195, 230, 0.42)';
        ctx.lineWidth = isEnd ? 3 : 1.4;
        ctx.beginPath();
        ctx.moveTo(nx, g.y - (isEnd ? 18 : 10));
        ctx.lineTo(nx, g.y + (isEnd ? 18 : 10));
        ctx.stroke();

        ctx.fillStyle = 'rgba(155, 200, 228, 0.65)';
        ctx.font = '600 10px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(String(n), nx, g.y + (isEnd ? 30 : 22));
      }
      ctx.restore();

      // Vibrating left & right string segments
      const bridgeX = g.x0 + vPos * g.stepX;
      drawVibratingSegment(g.x0, bridgeX, g.y, Math.max(1, vPos), stringExcitations[i], solved, animTime);
      drawVibratingSegment(bridgeX, g.x1, g.y, Math.max(1, lane.length - vPos), stringExcitations[i], solved, animTime);

      // Barriers
      const barriers = lane.barriers || [];
      for (let bIdx = 0; bIdx < barriers.length; bIdx++) {
        const b = barriers[bIdx];
        const bx = g.x0 + (b.after + 0.5) * g.stepX;
        const isActive = lvl.cycleEnabled && b.color === curPhase;
        const isFlashing = blockedFlash && blockedFlash.laneIndex === i && blockedFlash.after === b.after;
        drawBarrierGate(bx, g.y, b.color, isActive, isFlashing);
      }

      // Brittle Frost Fractures
      const fractures = lane.fractures || [];
      for (let fIdx = 0; fIdx < fractures.length; fIdx++) {
        const f = fractures[fIdx];
        if (f.type === 'static') {
          drawFractureCrystal(g.x0 + f.notch * g.stepX, g.y, 'active', 'FROST');
        } else if (f.type === 'phase') {
          const activeNow = Engine.isFractureActive(f, curPhase, gameState.stepCount);
          const activeNext = lvl.cycleEnabled && Engine.isFractureActive(f, nextPhase, gameState.stepCount + 1);
          const fx = g.x0 + f.notch * g.stepX;
          if (activeNow) {
            drawFractureCrystal(fx, g.y, 'active', f.activeOn.map(function (c) { return c[0].toUpperCase(); }).join('/'));
          } else if (activeNext) {
            drawFractureCrystal(fx, g.y, 'warning', 'NEXT!');
          } else {
            drawFractureCrystal(fx, g.y, 'dormant', '');
          }
        } else if (f.type === 'patrol') {
          const fx = g.x0 + visualPatrols[i][fIdx] * g.stepX;
          const curNotch = Engine.getPatrolNotch(f, gameState.stepCount);
          const nextNotch = Engine.getPatrolNotch(f, gameState.stepCount + 1);
          const arrow = nextNotch > curNotch ? 'SHARD →' : (nextNotch < curNotch ? '← SHARD' : 'SHARD');
          drawFractureCrystal(fx, g.y, 'active', arrow);
        }
      }

      // Bridge sprite
      drawBridgeSprite(
        bridgeX,
        g.y,
        isSelected,
        solved,
        isShattered,
        Engine.formatRatio(curRatio)
      );
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }

    // Toast banner inside canvas
    if (toastTimer > 0 && toastText) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, toastTimer * 1.4);
      const tw = Math.min(width - 40, ctx.measureText(toastText).width + 52);
      const tx = (width - tw) / 2;
      const ty = 14;
      ctx.fillStyle = 'rgba(14, 28, 46, 0.94)';
      ctx.strokeStyle = 'rgba(255, 183, 3, 0.65)';
      ctx.lineWidth = 1.4;
      drawRoundedRect(tx, ty, tw, 30, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe599';
      ctx.font = '600 12px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(toastText, width / 2, ty + 15);
      ctx.restore();
    }

    requestAnimationFrame(render);
  }

  // Input handlers
  function getCanvasCoords(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ev.clientX - rect.left,
      y: ev.clientY - rect.top
    };
  }

  function findLaneAtY(y) {
    const lvl = currentLevel();
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < lvl.lanes.length; i++) {
      const d = Math.abs(y - getLaneGeometry(i).y);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }

  canvas.addEventListener('pointerdown', function (ev) {
    if (screenMode !== 'play' || gameState.status !== 'playing' || !phaseDrawer.classList.contains('hidden')) return;
    const pt = getCanvasCoords(ev);
    const laneIdx = findLaneAtY(pt.y);
    selectedLane = laneIdx;
    syncHud();

    const g = getLaneGeometry(laneIdx);
    const bridgeX = g.x0 + gameState.positions[laneIdx] * g.stepX;
    const dx = pt.x - bridgeX;

    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
    }

    // Drag bridge directly or swipe smoothly along the selected lane
    if (Math.abs(dx) <= 18 && Math.abs(pt.y - g.y) <= 26) {
      dragState = { laneIndex: laneIdx, active: true, startX: pt.x };
      return;
    }

    dragState = { laneIndex: laneIdx, active: true, startX: pt.x };
    if (dx < -14) {
      performAction({ type: 'move', lane: laneIdx, dir: -1 });
    } else if (dx > 14) {
      performAction({ type: 'move', lane: laneIdx, dir: 1 });
    }
  });

  window.addEventListener('pointermove', function (ev) {
    if (screenMode !== 'play' || !dragState || !dragState.active || gameState.status !== 'playing') return;
    const pt = getCanvasCoords(ev);
    const g = getLaneGeometry(dragState.laneIndex);
    const diff = pt.x - dragState.startX;
    if (Math.abs(diff) >= g.stepX * 0.55) {
      const dir = diff > 0 ? 1 : -1;
      dragState.startX = pt.x;
      performAction({ type: 'move', lane: dragState.laneIndex, dir: dir });
    }
  });

  window.addEventListener('pointerup', function () {
    dragState = null;
  });

  window.addEventListener('pointercancel', function () {
    dragState = null;
  });

  window.addEventListener('keydown', function (ev) {
    const key = ev.key;

    if (!phaseDrawer.classList.contains('hidden')) {
      if (key === 'Escape') {
        phaseDrawer.classList.add('hidden');
      }
      return;
    }

    if (key === 'm' || key === 'M') {
      ev.preventDefault();
      Audio.toggleMute();
      syncSoundLabels();
      return;
    }

    if (key === 'Escape') {
      ev.preventDefault();
      if (screenMode === 'how') showMainMenu();
      else if (screenMode === 'play') pauseGame();
      else if (screenMode === 'pause') resumeGame();
      return;
    }

    if (screenMode !== 'play') return;

    if (key === 'r' || key === 'R') {
      ev.preventDefault();
      restartLevel();
      return;
    }
    if (key === 'z' || key === 'Z') {
      ev.preventDefault();
      undoMove();
      return;
    }
    if (key === 'h' || key === 'H') {
      ev.preventDefault();
      showToast('TIP: ' + currentLevel().hint);
      return;
    }
    if ((key === 'Enter' || key === 'n' || key === 'N') && gameState.status === 'won' && currentLevelIdx < Levels.length - 1) {
      ev.preventDefault();
      loadLevel(currentLevelIdx + 1);
      return;
    }

    if (gameState.status !== 'playing') return;

    const lvl = currentLevel();
    if (key === 'ArrowUp' || key === 'w' || key === 'W') {
      ev.preventDefault();
      selectedLane = (selectedLane - 1 + lvl.lanes.length) % lvl.lanes.length;
    } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
      ev.preventDefault();
      selectedLane = (selectedLane + 1) % lvl.lanes.length;
    } else if (key === '1' || key === '2' || key === '3') {
      const idx = parseInt(key, 10) - 1;
      if (idx < lvl.lanes.length) selectedLane = idx;
    } else if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
      ev.preventDefault();
      performAction({ type: 'move', lane: selectedLane, dir: -1 });
    } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
      ev.preventDefault();
      performAction({ type: 'move', lane: selectedLane, dir: 1 });
    } else if (key === ' ') {
      ev.preventDefault();
      performAction({ type: 'pulse' });
    }
  });

  // Button listeners
  btnMenu.addEventListener('click', showMainMenu);
  brandHomeLink.addEventListener('click', showMainMenu);

  btnHomePlay.addEventListener('click', function () {
    let nextIdx = 0;
    while (nextIdx < Levels.length - 1 && completedSet.has(Levels[nextIdx].id)) {
      nextIdx++;
    }
    loadLevel(nextIdx);
  });
  btnHomePhases.addEventListener('click', openPhaseDrawer);
  btnHomeHow.addEventListener('click', showHowToPlay);
  btnHomeSound.addEventListener('click', function () {
    Audio.toggleMute();
    syncSoundLabels();
  });

  btnHowBack.addEventListener('click', showMainMenu);

  btnPauseResume.addEventListener('click', resumeGame);
  btnPauseRestart.addEventListener('click', function () {
    loadLevel(currentLevelIdx);
    Audio.playPulse();
  });
  btnPausePhases.addEventListener('click', openPhaseDrawer);
  btnPauseSound.addEventListener('click', function () {
    Audio.toggleMute();
    syncSoundLabels();
  });
  btnPauseMenu.addEventListener('click', showMainMenu);

  btnPhases.addEventListener('click', openPhaseDrawer);
  if (sectorFilterBar) {
    sectorFilterBar.addEventListener('click', function (ev) {
      const btn = ev.target.closest('.sector-pill');
      if (!btn) return;
      activeSectorFilter = btn.dataset.sector || 'all';
      const pills = sectorFilterBar.querySelectorAll('.sector-pill');
      for (let i = 0; i < pills.length; i++) {
        pills[i].classList.toggle('active', pills[i] === btn);
      }
      openPhaseDrawer();
    });
  }
  btnResetProgress.addEventListener('click', function () {
    if (completedSet.size === 0 && Object.keys(phaseRecords).length === 0) return;
    if (!window.confirm('Clear all saved Cryo Monochord phase completions and star records?')) return;
    completedSet.clear();
    phaseRecords = {};
    saveCompleted();
    saveRecords();
    openPhaseDrawer();
    updateScreenOverlays();
  });
  btnCloseDrawer.addEventListener('click', function () { phaseDrawer.classList.add('hidden'); });
  btnPulse.addEventListener('click', function () { performAction({ type: 'pulse' }); });
  btnUndo.addEventListener('click', undoMove);
  btnRestart.addEventListener('click', restartLevel);
  btnMute.addEventListener('click', function () {
    Audio.toggleMute();
    syncSoundLabels();
  });

  btnOverlayUndo.addEventListener('click', undoMove);
  btnOverlayRestart.addEventListener('click', restartLevel);
  btnOverlayNext.addEventListener('click', function () {
    if (currentLevelIdx < Levels.length - 1) {
      loadLevel(currentLevelIdx + 1);
    }
  });

  // Boot into Main Menu Dashboard or deep-linked ?phase=N
  resizeCanvas();
  const initialParams = new URLSearchParams(window.location.search);
  const requestedPhase = parseInt(initialParams.get('phase'), 10);
  if (requestedPhase >= 1 && requestedPhase <= Levels.length) {
    loadLevel(requestedPhase - 1, false);
  } else {
    loadLevel(0, true);
    showMainMenu();
  }
  requestAnimationFrame(render);
}());
