/* ═══════════════════════════════════════════════════════════════
   《한계선 — 해를 가린 왕》 사운드
   - Web Audio API 합성: 타격 · 베기 · 패링 · 문 · 은총 · 인장
   - 성우 음성: ../hangyeseon/assets/voice/*.mp3 (파일 재생)
   - iOS: 첫 제스처에서 unlock, navigator.audioSession='ambient' 시도
   ═══════════════════════════════════════════════════════════════ */
const Sound = (function () {
  let ctx = null, master = null, noiseBuf = null;
  let ambientNodes = null;
  let voiceEl = null;
  let unlocked = false;

  function unlock() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.62;
        master.connect(ctx.destination);
        noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.2), ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume();
      unlocked = true;
      try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { /* noop */ }
    } catch (e) { /* 오디오 없이도 게임은 돈다 */ }
  }

  function tone(o) {
    if (!ctx || !master) return;
    try {
      const t0 = ctx.currentTime + (o.delay || 0);
      const dur = o.dur || 0.15;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(Math.max(20, o.f0 || 440), t0);
      if (o.f1) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.gain || 0.2), t0 + (o.a || 0.008));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g); g.connect(master);
      osc.start(t0); osc.stop(t0 + dur + 0.04);
    } catch (e) { /* noop */ }
  }

  function noise(o) {
    if (!ctx || !master || !noiseBuf) return;
    try {
      const t0 = ctx.currentTime + (o.delay || 0);
      const dur = o.dur || 0.2;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf; src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = o.type || 'bandpass';
      f.Q.value = o.q || 0.9;
      f.frequency.setValueAtTime(Math.max(30, o.f0 || 900), t0);
      if (o.f1) f.frequency.exponentialRampToValueAtTime(Math.max(30, o.f1), t0 + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.gain || 0.2), t0 + (o.a || 0.006));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t0); src.stop(t0 + dur + 0.04);
    } catch (e) { /* noop */ }
  }

  function sfx(name) {
    if (!ctx) return;
    switch (name) {
      case 'click':
        tone({ type: 'triangle', f0: 540, f1: 400, dur: 0.06, gain: 0.1 }); break;
      case 'swing':
        noise({ f0: 2300, f1: 850, dur: 0.09, gain: 0.15, q: 1.4 }); break;
      case 'swingHeavy':
        noise({ f0: 1300, f1: 260, dur: 0.19, gain: 0.22, q: 1.1 });
        tone({ type: 'sawtooth', f0: 200, f1: 70, dur: 0.14, gain: 0.06 }); break;
      case 'hit':
        noise({ type: 'highpass', f0: 1900, dur: 0.045, gain: 0.16, q: 0.7 });
        tone({ type: 'square', f0: 190, f1: 90, dur: 0.05, gain: 0.07 }); break;
      case 'heavy':
        noise({ f0: 1300, f1: 200, dur: 0.22, gain: 0.3, q: 0.8 });
        tone({ type: 'sine', f0: 150, f1: 42, dur: 0.28, gain: 0.34 });
        noise({ type: 'lowpass', f0: 500, f1: 150, dur: 0.16, gain: 0.24, delay: 0.02 }); break;
      case 'slam':
        tone({ type: 'sine', f0: 110, f1: 36, dur: 0.32, gain: 0.34 });
        noise({ type: 'lowpass', f0: 420, f1: 110, dur: 0.26, gain: 0.26 }); break;
      case 'clang':
        tone({ type: 'triangle', f0: 1900, f1: 950, dur: 0.13, gain: 0.1 });
        noise({ type: 'highpass', f0: 3200, dur: 0.05, gain: 0.1 }); break;
      case 'dash':
        noise({ f0: 600, f1: 1900, dur: 0.13, gain: 0.14, q: 1.5 }); break;
      case 'perfect':
        noise({ f0: 2400, f1: 380, dur: 0.36, gain: 0.22, q: 0.8 });
        tone({ type: 'sine', f0: 880, f1: 1320, dur: 0.26, gain: 0.13, delay: 0.03 });
        tone({ type: 'sine', f0: 1320, dur: 0.5, gain: 0.07, delay: 0.09 }); break;
      case 'hurt':
        tone({ type: 'sawtooth', f0: 220, f1: 85, dur: 0.18, gain: 0.2 });
        noise({ type: 'lowpass', f0: 700, f1: 250, dur: 0.12, gain: 0.18 }); break;
      case 'die':
        noise({ f0: 900, f1: 190, dur: 0.17, gain: 0.2 });
        tone({ type: 'sine', f0: 250, f1: 70, dur: 0.16, gain: 0.14 }); break;
      case 'sigil':
        tone({ type: 'sawtooth', f0: 90, f1: 300, dur: 0.32, gain: 0.14 });
        noise({ f0: 400, f1: 3200, dur: 0.3, gain: 0.18 });
        tone({ type: 'sine', f0: 196, dur: 0.8, gain: 0.1, delay: 0.16 });
        tone({ type: 'sine', f0: 294, dur: 0.7, gain: 0.08, delay: 0.2 });
        tone({ type: 'sine', f0: 392, dur: 0.6, gain: 0.06, delay: 0.24 }); break;
      case 'sealBreak':
        noise({ type: 'lowpass', f0: 320, f1: 90, dur: 0.5, gain: 0.38 });
        tone({ type: 'sine', f0: 110, f1: 40, dur: 0.52, gain: 0.32 });
        tone({ type: 'triangle', f0: 700, f1: 200, dur: 0.2, gain: 0.09 }); break;
      case 'door':
        noise({ type: 'lowpass', f0: 240, f1: 120, dur: 0.5, gain: 0.24, q: 0.6 });
        tone({ type: 'sine', f0: 72, f1: 50, dur: 0.5, gain: 0.18 });
        tone({ type: 'sine', f0: 420, f1: 540, dur: 0.26, gain: 0.05, delay: 0.16 }); break;
      case 'boon':
        tone({ type: 'sine', f0: 660, dur: 0.18, gain: 0.11 });
        tone({ type: 'sine', f0: 990, dur: 0.25, gain: 0.08, delay: 0.09 });
        tone({ type: 'sine', f0: 1320, dur: 0.36, gain: 0.055, delay: 0.18 }); break;
      case 'shot':
        tone({ type: 'triangle', f0: 700, f1: 300, dur: 0.1, gain: 0.07 }); break;
      case 'arrow':
        noise({ type: 'highpass', f0: 2600, f1: 1200, dur: 0.07, gain: 0.1 }); break;
      case 'lunge':
        noise({ f0: 480, f1: 1300, dur: 0.13, gain: 0.14, q: 1.2 }); break;
      case 'blink':
        tone({ type: 'sine', f0: 900, f1: 200, dur: 0.14, gain: 0.09 });
        noise({ f0: 1200, f1: 400, dur: 0.1, gain: 0.08 }); break;
      case 'enemySlash':
        noise({ f0: 1500, f1: 500, dur: 0.1, gain: 0.14, q: 1.2 }); break;
      case 'boom':
        noise({ type: 'lowpass', f0: 700, f1: 120, dur: 0.3, gain: 0.3 });
        tone({ type: 'sine', f0: 130, f1: 40, dur: 0.3, gain: 0.28 }); break;
      case 'zap':
        tone({ type: 'sawtooth', f0: 1600, f1: 320, dur: 0.12, gain: 0.08 });
        noise({ type: 'highpass', f0: 2400, dur: 0.07, gain: 0.1 }); break;
      case 'freeze':
        tone({ type: 'triangle', f0: 1400, f1: 700, dur: 0.22, gain: 0.09 });
        noise({ type: 'highpass', f0: 4200, dur: 0.14, gain: 0.07 }); break;
      case 'heal':
        tone({ type: 'sine', f0: 520, f1: 780, dur: 0.3, gain: 0.1 });
        tone({ type: 'sine', f0: 780, dur: 0.32, gain: 0.07, delay: 0.12 }); break;
      case 'ready':
        tone({ type: 'sine', f0: 1040, dur: 0.12, gain: 0.055 }); break;
      case 'bossRoar':
        tone({ type: 'sawtooth', f0: 74, f1: 42, dur: 0.9, gain: 0.26 });
        tone({ type: 'sawtooth', f0: 78, f1: 45, dur: 0.9, gain: 0.2, delay: 0.03 });
        noise({ type: 'lowpass', f0: 340, f1: 130, dur: 0.9, gain: 0.26 }); break;
      case 'victory':
        [392, 523, 659, 784].forEach((f, i) => {
          tone({ type: 'sine', f0: f, dur: 0.32, gain: 0.14, delay: i * 0.16 });
          tone({ type: 'triangle', f0: f * 2, dur: 0.2, gain: 0.04, delay: i * 0.16 });
        }); break;
      case 'defeat':
        [330, 262, 196, 131].forEach((f, i) => tone({ type: 'sine', f0: f, dur: 0.38, gain: 0.14, delay: i * 0.2 })); break;
      default: break;
    }
  }

  function startAmbient() {
    if (!ctx || !master || ambientNodes) return;
    try {
      const g = ctx.createGain();
      g.gain.value = 0.0001;
      g.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 1.2);
      g.connect(master);
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 190; f.Q.value = 0.5;
      src.connect(f); f.connect(g); src.start();
      const osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = 55;
      const og = ctx.createGain(); og.gain.value = 0.016;
      osc.connect(og); og.connect(g); osc.start();
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
      const lg = ctx.createGain(); lg.gain.value = 0.018;
      lfo.connect(lg); lg.connect(g.gain); lfo.start();
      ambientNodes = { g, src, osc, lfo, og };
    } catch (e) { /* noop */ }
  }

  function stopAmbient() {
    if (!ambientNodes) return;
    try {
      const n = ambientNodes; ambientNodes = null;
      n.g.gain.cancelScheduledValues(ctx.currentTime);
      n.g.gain.setValueAtTime(Math.max(0.0001, n.g.gain.value), ctx.currentTime);
      n.g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
      setTimeout(() => { try { n.src.stop(); n.osc.stop(); n.lfo.stop(); } catch (e) { /* noop */ } }, 600);
    } catch (e) { /* noop */ }
  }

  /* 성우 음성 (HTMLAudioElement) */
  function voice(file, vol) {
    try {
      if (!file) return;
      stopVoice();
      const a = new Audio(ASSET + 'voice/' + file);
      a.preload = 'auto';
      a.volume = vol === undefined ? 0.85 : vol;
      voiceEl = a;
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(() => { /* 자동재생 차단 무시 */ });
    } catch (e) { /* noop */ }
  }
  function stopVoice() {
    if (voiceEl) {
      try { voiceEl.pause(); voiceEl.currentTime = 0; } catch (e) { /* noop */ }
      voiceEl = null;
    }
  }

  return { unlock, sfx, startAmbient, stopAmbient, voice, stopVoice, get unlocked() { return unlocked; } };
})();
