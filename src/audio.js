(function (root) {
  'use strict';

  let ctx = null;
  let muted = false;
  let masterVolume = 1.0;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = root.AudioContext || root.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, gainPeak, delay) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime((gainPeak || 0.08) * masterVolume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // Play both halves of the divided monochord string inversely proportional to segment length
  function playMonochordPluck(pos, length, isSolved) {
    const baseFreq = 220; // A3
    const leftRatio = length / Math.max(1, pos);
    const rightRatio = length / Math.max(1, length - pos);
    const f1 = Math.min(1320, baseFreq * (leftRatio / 2));
    const f2 = Math.min(1320, baseFreq * (rightRatio / 2));

    playTone(f1, 0.34, 'triangle', 0.075, 0);
    playTone(f2, 0.38, 'sine', 0.065, 0.03);
    if (isSolved) {
      playTone(f1 * 2, 0.45, 'sine', 0.04, 0.07);
    }
  }

  function playPulse() {
    playTone(330, 0.12, 'sine', 0.04, 0);
    playTone(440, 0.14, 'sine', 0.035, 0.05);
  }

  function playBlocked() {
    playTone(135, 0.12, 'sawtooth', 0.05, 0);
    playTone(110, 0.14, 'square', 0.03, 0.03);
  }

  function playShatter() {
    playTone(260, 0.22, 'sawtooth', 0.08, 0);
    playTone(155, 0.3, 'sawtooth', 0.08, 0.04);
    playTone(92, 0.42, 'triangle', 0.09, 0.08);
  }

  function playLaneLocked() {
    playTone(587.33, 0.18, 'sine', 0.055, 0);
    playTone(880, 0.24, 'triangle', 0.05, 0.045);
  }

  function playWin() {
    const notes = [440, 554.37, 659.25, 880];
    for (let i = 0; i < notes.length; i++) {
      playTone(notes[i], 0.45, 'triangle', 0.065, i * 0.07);
    }
  }

  root.CryoAudio = {
    isMuted: function () { return muted; },
    setMuted: function (v) { muted = Boolean(v); },
    toggleMute: function () { muted = !muted; return muted; },
    getVolume: function () { return masterVolume; },
    setVolume: function (v) { masterVolume = Math.max(0.1, Math.min(1.5, Number(v) || 1)); },
    playMonochordPluck: playMonochordPluck,
    playPulse: playPulse,
    playBlocked: playBlocked,
    playShatter: playShatter,
    playLaneLocked: playLaneLocked,
    playWin: playWin
  };
}(window));
