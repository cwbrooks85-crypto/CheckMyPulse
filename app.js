/**
 * SecondPulse Biometric Engine
 * 1. Web Audio API Synthesized Heartbeat ("Lub-Dub" double thump)
 * 2. Real-time Tap-Tempo BPM Accelerator (72 BPM -> up to 220 BPM)
 * 3. Synchronized 60fps EKG Oscilloscopes across Hero, App Suite & Hub
 * 4. Interactive App Module Preview Modals
 */

const state = {
  phase: 0,
  sweepDistance: 0,
  restingBpm: 72,
  targetBpm: 72,
  currentBpm: 72,
  pulseIntensity: 0,
  tapHistory: [],
  lastTapTime: 0,
  audioEnabled: true,
  audioCtx: null,
  activeModalApp: null
};

const APP_DATA = {
  music: {
    badge: 'AUDIO TELEMETRY MODULE',
    title: 'MusicPulse',
    tagline: 'Real-time FFT audio visualizer & tactile beat-synced haptic engine.',
    accent: '#22d3ee',
    secondary: '#ec4899',
    metricLeft: 'FFT SPECTRUM: 64-BAND LIVE',
    metricRight: 'BASS HAPTICS: SYNCED',
    features: [
      'Reactive cyan-and-magenta oscilloscope rings synced to system audio',
      'Sub-bass haptic pulse translation for tactile listening',
      'Low-latency background beat detection with OLED battery saver'
    ]
  },
  picture: {
    badge: 'OPTICAL GALLERY MODULE',
    title: 'PicturePulse',
    tagline: 'Living photo memories, shutter telemetry, and smart highlight reels.',
    accent: '#ff4d6d',
    secondary: '#e8be70',
    metricLeft: 'OPTICAL ENGINE: HDR PULSE',
    metricRight: 'MEMORY REELS: ACTIVE',
    features: [
      'Heartbeat-paced photo story playback with smooth Ken Burns motion',
      'Shutter-flash edge illumination and tactile gallery scrubbing',
      'Smart event clustering that brings your favorite moments back to life'
    ]
  },
  chill: {
    badge: 'MINDFUL AMBIENT MODULE',
    title: 'ChillPulse',
    tagline: 'Guided coherent breathing waves and restorative soundscapes.',
    accent: '#f4a4b8',
    secondary: '#c084fc',
    metricLeft: 'BREATH CADENCE: 5.5s IN / 5.5s OUT',
    metricRight: 'HRV COHERENCE: OPTIMAL',
    features: [
      'Visual sakura-and-violet breathing halos for stress decompression',
      'Gentle haptic inhale/exhale cues so you can relax with eyes closed',
      'Adaptive evening wind-down mode with warm OLED-friendly tones'
    ]
  },
  deal: {
    badge: 'COMMERCE RADAR MODULE',
    title: 'DealPulse',
    tagline: 'Live price-drop telemetry and instant deal-spike alerts.',
    accent: '#34d399',
    secondary: '#e8be70',
    metricLeft: 'PRICE RADAR: SCANNING LIVE',
    metricRight: 'DROP ALERTS: ARMED',
    features: [
      'Real-time price-drop waveform tracking across your saved wishlists',
      'Instant emerald-and-gold pulse notifications when targets hit',
      'Historical low verification so you never fall for fake discounts'
    ]
  }
};

function initAudio() {
  if (!state.audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      state.audioCtx = new AudioContextClass();
    }
  }
  if (state.audioCtx && state.audioCtx.state === 'suspended') {
    state.audioCtx.resume();
  }
}

function playLubDub(speedRatio = 1) {
  if (!state.audioEnabled) return;
  initAudio();
  if (!state.audioCtx) return;

  const now = state.audioCtx.currentTime;
  const dubDelay = Math.max(0.11, 0.16 / Math.sqrt(speedRatio));

  triggerHeartThump(now, 68, 0.14, 0.55);
  triggerHeartThump(now + dubDelay, 54, 0.16, 0.42);
}

function triggerHeartThump(startTime, startFreq, duration, peakGain) {
  const ctx = state.audioCtx;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(startFreq, startTime);
  osc.frequency.exponentialRampToValueAtTime(28, startTime + duration);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

function toggleAudio() {
  state.audioEnabled = !state.audioEnabled;
  const btn = document.getElementById('audioToggleBtn');
  if (state.audioEnabled) {
    btn.textContent = '🔊 Audio ON';
    btn.classList.remove('muted');
    playLubDub(1);
  } else {
    btn.textContent = '🔇 Audio OFF';
    btn.classList.add('muted');
  }
}

function getCardiacSample(t, intensity = 0) {
  const cycle = ((t % 1) + 1) % 1;
  const spikeBoost = 1 + intensity * 0.55;
  let v = 0;

  if (cycle > 0.10 && cycle < 0.22) {
    const p = (cycle - 0.16) / 0.06;
    v += 0.16 * Math.exp(-p * p * 3.5);
  }
  if (cycle > 0.26 && cycle < 0.30) {
    const q = (cycle - 0.28) / 0.02;
    v -= 0.18 * Math.exp(-q * q * 4);
  }
  if (cycle >= 0.30 && cycle <= 0.36) {
    const r = (cycle - 0.33) / 0.018;
    v += 1.0 * spikeBoost * Math.exp(-r * r * 4.5);
  }
  if (cycle > 0.36 && cycle < 0.41) {
    const s = (cycle - 0.385) / 0.022;
    v -= 0.34 * spikeBoost * Math.exp(-s * s * 4);
  }
  if (cycle > 0.48 && cycle < 0.66) {
    const tw = (cycle - 0.57) / 0.09;
    v += 0.28 * Math.exp(-tw * tw * 3.2);
  }

  return v;
}

function setupCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: rect.width, h: rect.height };
}

function renderSweepingEkg(canvas, { baseCycles, lineWidth, showScanner = true, c1 = '#ff3b5c', c2 = '#22d3ee' }) {
  const setup = setupCanvas(canvas);
  if (!setup) return;
  const { ctx, w, h } = setup;
  ctx.clearRect(0, 0, w, h);

  const midY = h * 0.54;
  const maxAmp = h * 0.36;
  const speedRatio = state.currentBpm / state.restingBpm;
  const cycles = baseCycles * (0.85 + speedRatio * 0.25);
  const headX = (state.sweepDistance * 135) % w;

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, c1);
  grad.addColorStop(0.35, c2);
  grad.addColorStop(0.7, c1);
  grad.addColorStop(1, '#e8be70');

  ctx.save();
  ctx.lineWidth = lineWidth + state.pulseIntensity * 1.1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = grad;
  ctx.shadowColor = state.pulseIntensity > 0.25 ? c1 : c2;
  ctx.shadowBlur = 12 + state.pulseIntensity * 16;

  ctx.beginPath();
  const passIndex = Math.floor((state.sweepDistance * 135) / w);
  for (let x = 0; x <= w; x += 2) {
    const spatialT = (x / w) * cycles + passIndex * cycles;
    const y = midY - getCardiacSample(spatialT, state.pulseIntensity) * maxAmp;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  if (showScanner) {
    const wipeWidth = 38;
    const fadeGrad = ctx.createLinearGradient(headX, 0, headX + wipeWidth, 0);
    fadeGrad.addColorStop(0, 'rgba(6, 10, 16, 0.96)');
    fadeGrad.addColorStop(1, 'rgba(6, 10, 16, 0)');
    ctx.fillStyle = fadeGrad;
    ctx.fillRect(headX, 0, wipeWidth, h);

    const headT = (headX / w) * cycles + passIndex * cycles;
    const headY = midY - getCardiacSample(headT, state.pulseIntensity) * maxAmp;
    ctx.beginPath();
    ctx.arc(headX, headY, 3.8 + state.pulseIntensity * 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = c2;
    ctx.shadowBlur = 18;
    ctx.fill();
  }
  ctx.restore();
}

function renderFlowingSpanEkg(canvas, { baseCycles, lineWidth, baseAlpha = 0.85 }) {
  const setup = setupCanvas(canvas);
  if (!setup) return;
  const { ctx, w, h } = setup;
  ctx.clearRect(0, 0, w, h);

  const midY = h * 0.52;
  const maxAmp = h * 0.38;
  const speedRatio = state.currentBpm / state.restingBpm;
  const cycles = baseCycles * (0.85 + speedRatio * 0.22);

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, 'rgba(34, 211, 238, 0.05)');
  grad.addColorStop(0.15, '#22d3ee');
  grad.addColorStop(0.42, '#ff3b5c');
  grad.addColorStop(0.68, '#c084fc');
  grad.addColorStop(0.88, '#e8be70');
  grad.addColorStop(1, 'rgba(232, 190, 112, 0.05)');

  ctx.save();
  ctx.globalAlpha = Math.min(1, baseAlpha + state.pulseIntensity * 0.28);
  ctx.lineWidth = lineWidth + state.pulseIntensity * 1.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = grad;
  ctx.shadowColor = state.pulseIntensity > 0.3 ? '#ff3b5c' : '#22d3ee';
  ctx.shadowBlur = 14 + state.pulseIntensity * 18;

  ctx.beginPath();
  for (let x = 0; x <= w; x += 3) {
    const t = (x / w) * cycles - state.phase * 0.72;
    const y = midY - getCardiacSample(t, state.pulseIntensity) * maxAmp;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

function registerUserTap() {
  if (navigator.vibrate) navigator.vibrate([18, 45, 22]);

  const now = performance.now();
  state.lastTapTime = now;
  state.tapHistory.push(now);
  if (state.tapHistory.length > 6) state.tapHistory.shift();

  if (state.tapHistory.length >= 2) {
    let totalInterval = 0;
    let count = 0;
    for (let i = 1; i < state.tapHistory.length; i++) {
      const dtMs = state.tapHistory[i] - state.tapHistory[i - 1];
      if (dtMs < 2200) {
        totalInterval += dtMs;
        count++;
      }
    }
    if (count > 0) {
      const avgMs = totalInterval / count;
      state.targetBpm = Math.round(Math.min(220, Math.max(68, 60000 / avgMs)));
    }
  } else {
    state.targetBpm = Math.min(220, state.currentBpm + 18);
  }

  state.pulseIntensity = 1.0;
  playLubDub(state.targetBpm / state.restingBpm);

  const shockwave = document.getElementById('pageShockwave');
  shockwave.classList.remove('boom');
  void shockwave.offsetWidth;
  shockwave.classList.add('boom');

  const shell = document.getElementById('pageShell');
  const btn = document.getElementById('tapPulseBtn');
  shell.classList.add('thump');
  btn.classList.add('is-tapped');
  setTimeout(() => {
    shell.classList.remove('thump');
    btn.classList.remove('is-tapped');
  }, 110);
}

function openAppModal(appKey) {
  const data = APP_DATA[appKey];
  if (!data) return;

  state.activeModalApp = data;
  registerUserTap();

  const card = document.getElementById('appModalCard');
  card.style.borderColor = data.accent;
  card.style.boxShadow = `0 24px 60px rgba(0,0,0,0.85), 0 0 42px ${data.accent}44`;

  const badge = document.getElementById('modalBadge');
  badge.textContent = data.badge;
  badge.style.color = data.accent;

  document.getElementById('modalTitle').textContent = data.title;
  document.getElementById('modalTagline').textContent = data.tagline;
  document.getElementById('modalMetricLeft').textContent = data.metricLeft;
  document.getElementById('modalMetricRight').textContent = data.metricRight;

  const list = document.getElementById('modalFeatures');
  list.innerHTML = data.features.map(item => `<li>${item}</li>`).join('');

  document.getElementById('appModalBackdrop').classList.add('open');
}

function closeAppModal(event) {
  if (event && event.target !== event.currentTarget) return;
  document.getElementById('appModalBackdrop').classList.remove('open');
  state.activeModalApp = null;
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAppModal();
});

let prevTime = performance.now();
function tick(now) {
  const dt = Math.min((now - prevTime) / 1000, 0.05);
  prevTime = now;

  const idleSec = (now - state.lastTapTime) / 1000;
  if (idleSec > 1.8) {
    state.targetBpm += (state.restingBpm - state.targetBpm) * dt * 0.85;
    if (idleSec > 3.0) state.tapHistory = [];
  }

  state.currentBpm += (state.targetBpm - state.currentBpm) * Math.min(1, dt * 8);
  state.pulseIntensity = Math.max(0, state.pulseIntensity - dt * 2.4);
  document.documentElement.style.setProperty('--pulse-intensity', state.pulseIntensity.toFixed(3));

  const beatsPerSecond = state.currentBpm / 60;
  state.phase += dt * beatsPerSecond;
  state.sweepDistance += dt * beatsPerSecond;

  const roundedBpm = Math.round(state.currentBpm);
  const speedMult = (state.currentBpm / state.restingBpm).toFixed(1);
  document.getElementById('bpmDisplay').textContent = `${roundedBpm} BPM`;
  document.getElementById('navBpmBadge').textContent = `${roundedBpm} BPM`;
  document.getElementById('rateModePill').textContent =
    roundedBpm > 135
      ? `OVERDRIVE PULSE • ${speedMult}x SPEED`
      : roundedBpm > 88
      ? `ELEVATED TEMPO • ${speedMult}x SPEED`
      : `RESTING SINUS • 1.0x SPEED`;

  document.getElementById('syncDisplay').textContent =
    state.pulseIntensity > 0.25 ? 'PAGE PULSE LOCKED' : 'TAP FASTER TO ACCELERATE';

  const cardCanvas = document.getElementById('cardEkgCanvas');
  const heroCanvas = document.getElementById('heroEkgCanvas');
  const suiteCanvas = document.getElementById('suiteLinkEkgCanvas');
  const hubCanvas = document.getElementById('hubMiniCanvas');
  const modalCanvas = document.getElementById('modalWaveCanvas');

  if (cardCanvas) renderSweepingEkg(cardCanvas, { baseCycles: 2.5, lineWidth: 2.6, showScanner: true });
  if (heroCanvas) renderFlowingSpanEkg(heroCanvas, { baseCycles: 5.5, lineWidth: 2.2, baseAlpha: 0.55 });
  if (suiteCanvas) renderFlowingSpanEkg(suiteCanvas, { baseCycles: 4.5, lineWidth: 2.8, baseAlpha: 0.9 });
  if (hubCanvas) renderSweepingEkg(hubCanvas, { baseCycles: 2.2, lineWidth: 2.0, showScanner: false });

  if (state.activeModalApp && modalCanvas) {
    renderSweepingEkg(modalCanvas, {
      baseCycles: 3.0,
      lineWidth: 2.6,
      showScanner: true,
      c1: state.activeModalApp.accent,
      c2: state.activeModalApp.secondary
    });
  }

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
