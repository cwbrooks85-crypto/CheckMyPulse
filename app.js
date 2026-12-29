let soundEnabled = true;
let audioCtx = null;
let currentBpm = 72;
let spikeQueue = 0;

function playLubDub() {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const now = audioCtx.currentTime;

    const playThump = (time, freq, duration, gainVal) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc.frequency.exponentialRampToValueAtTime(28, time + duration);
      gain.gain.setValueAtTime(gainVal, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(time);
      osc.stop(time + duration);
    };

    playThump(now, 88, 0.14, 0.35);
    playThump(now + 0.16, 68, 0.16, 0.25);
  } catch (e) {}
}

function toggleAudio() {
  soundEnabled = !soundEnabled;
  const btn = document.getElementById('sfxToggleBtn');
  btn.textContent = soundEnabled ? 'SFX: ON' : 'SFX: OFF';
  btn.classList.toggle('sound-on', soundEnabled);
  if (soundEnabled) playLubDub();
}

function togglePorchMode() {
  document.body.classList.toggle('porch-mode');
  triggerPulse(76, true);
}

function triggerPulse(bpm = 84, withAudio = true) {
  currentBpm = bpm;
  spikeQueue = 1;
  if (navigator.vibrate) navigator.vibrate([18, 40, 14]);
  if (withAudio) playLubDub();

  const frame = document.getElementById('deviceFrame');
  const heart = document.getElementById('deviceHeart');
  const bpmText = document.getElementById('bpmReadout');

  frame.classList.add('pulse-flash');
  heart.classList.add('beat');
  bpmText.textContent = 'BPM: ' + currentBpm + ' • ACTIVE';

  setTimeout(() => {
    frame.classList.remove('pulse-flash');
    heart.classList.remove('beat');
  }, 240);
}

function manualBeat() {
  const btn = document.getElementById('tapPulseBtn');
  const nextBpm = Math.floor(76 + Math.random() * 24);
  triggerPulse(nextBpm, true);
  btn.textContent = '♥ PULSE TRANSMITTED (' + nextBpm + ' BPM)';
  setTimeout(() => {
    btn.textContent = 'TAP TO FEEL PULSE';
  }, 1100);
}

const canvas = document.getElementById('heroEkgCanvas');
const ctx = canvas.getContext('2d');
let points = [];
let phase = 0;

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width * (window.devicePixelRatio || 1);
  canvas.height = rect.height * (window.devicePixelRatio || 1);
  ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0);
  points = new Array(Math.max(120, Math.floor(rect.width / 2))).fill(0);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function getEkgSample(t) {
  const cycle = t % 1;
  if (cycle < 0.1) return -0.12 * Math.sin((cycle / 0.1) * Math.PI);
  if (cycle >= 0.18 && cycle < 0.22) return 0.22;
  if (cycle >= 0.22 && cycle < 0.27) return -0.88;
  if (cycle >= 0.27 && cycle < 0.32) return 0.42;
  if (cycle >= 0.44 && cycle < 0.60) return -0.24 * Math.sin(((cycle - 0.44) / 0.16) * Math.PI);
  return (Math.random() - 0.5) * 0.025;
}

function renderEkg() {
  const w = canvas.parentElement.clientWidth;
  const h = canvas.parentElement.clientHeight;
  ctx.clearRect(0, 0, w, h);

  phase += (currentBpm / 60) * 0.016;
  let val = getEkgSample(phase);
  if (spikeQueue > 0) {
    val *= 1.25;
    spikeQueue = Math.max(0, spikeQueue - 0.05);
  }

  points.push(val);
  if (points.length > Math.floor(w / 2)) {
    points.shift();
  }

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, 'rgba(34, 211, 238, 0.15)');
  grad.addColorStop(0.55, '#22d3ee');
  grad.addColorStop(1, '#ff3b5c');

  ctx.beginPath();
  ctx.strokeStyle = grad;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';

  const midY = h * 0.54;
  const amp = h * 0.42;

  for (let i = 0; i < points.length; i++) {
    const x = (i / (points.length - 1)) * w;
    const y = midY + points[i] * amp;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const lastX = w;
  const lastY = midY + points[points.length - 1] * amp;
  ctx.beginPath();
  ctx.fillStyle = '#ff3b5c';
  ctx.arc(lastX - 2, lastY, 3.5, 0, Math.PI * 2);
  ctx.fill();

  requestAnimationFrame(renderEkg);
}

renderEkg();

const modalData = {
  music: {
    title: 'MusicPulse — Live FFT Audio Engine',
    desc: 'Real-time Fast Fourier Transform spectrum analysis and beat-reactive visualizer built natively for Android audio streams.',
    sim: `
      <div class="fft-bars">
        <div class="fft-bar" style="animation-delay:0.0s"></div>
        <div class="fft-bar" style="animation-delay:0.12s"></div>
        <div class="fft-bar" style="animation-delay:0.24s"></div>
        <div class="fft-bar" style="animation-delay:0.08s"></div>
        <div class="fft-bar" style="animation-delay:0.32s"></div>
        <div class="fft-bar" style="animation-delay:0.18s"></div>
        <div class="fft-bar" style="animation-delay:0.4s"></div>
      </div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:0.74rem;color:#22d3ee;">44.1 kHz • 60 FPS FFT LOCK</div>
    `
  },
  picture: {
    title: 'PicturePulse — Camera & Optical Telemetry',
    desc: 'Tactile camera framing, live exposure telemetry, and instant gallery curation designed for fast mobile capture.',
    sim: `
      <div style="width:74px;height:74px;border-radius:50%;border:2px solid #e8be70;display:flex;align-items:center;justify-content:center;box-shadow:0 0 22px rgba(232,190,112,0.35);">
        <div style="width:36px;height:36px;border-radius:50%;background:radial-gradient(circle,#ffe1a3,#9c6f22);"></div>
      </div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:0.74rem;color:#e8be70;">ISO 100 • 1/250s • RAW READY</div>
    `
  },
  chill: {
    title: 'ChillPulse — Ambient Focus & Rest',
    desc: 'Slow-wave breathing cadences, warm dusk shaders, and layered ambient soundscapes to unwind.',
    sim: `
      <div style="font-size:2.4rem;">🪷</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:0.74rem;color:#f472b6;">CADENCE: 6 BREATHS / MIN</div>
    `
  },
  deal: {
    title: 'DealPulse — Dynamic Price Telemetry',
    desc: 'Automated price-drop alerts and historical value tracking so you catch real discounts without endless refreshing.',
    sim: `
      <div style="font-family:'JetBrains Mono',monospace;font-size:1.35rem;font-weight:800;color:#34d399;">-34% DROP DETECTED</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:0.72rem;color:#939eb2;">ALERT LATENCY: &lt; 2.0s</div>
    `
  },
  hub: {
    title: 'The Pulse Hub — Telemetry Command',
    desc: 'Unified diagnostics, release channels, and live vitals across every app in the SecondPulse Android ecosystem.',
    sim: `
      <div style="font-family:'JetBrains Mono',monospace;font-size:0.85rem;color:#22d3ee;">ALL 4 NODES ONLINE • 99.98% UPTIME</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:0.72rem;color:#e8be70;">BUILD CHANNEL: PRODUCTION</div>
    `
  },
  story: {
    title: 'Our Story — SecondPulse',
    desc: 'Crafted with heirloom attention to detail and modern Android performance, SecondPulse turns everyday utilities into tactile, living tools.',
    sim: `
      <div style="font-size:2rem;color:#ff3b5c;">♥</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:0.74rem;color:#e8be70;">BUILT FOR EVERYDAY LIFE</div>
    `
  },
  privacy: {
    title: 'Privacy First — Local Telemetry',
    desc: 'Your audio, photos, and personal preferences stay on your device. Zero invasive ad trackers and transparent permissions across every SecondPulse app.',
    sim: `
      <div style="font-size:2rem;">🛡️</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:0.74rem;color:#34d399;">ON-DEVICE PROCESSING • ZERO AD TRACKING</div>
    `
  }
};

function openAppModal(key) {
  const data = modalData[key] || modalData.hub;
  document.getElementById('modalTitle').textContent = data.title;
  document.getElementById('modalSim').innerHTML = data.sim;
  document.getElementById('modalDesc').textContent = data.desc;
  document.getElementById('appModal').classList.add('active');
  triggerPulse(82, true);
}

function closeModal() {
  document.getElementById('appModal').classList.remove('active');
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});
