/**
 * MudhraVision — Frontend AI Telemetry Engine
 *
 * Captures webcam frames → sends to Flask /analyze →
 * draws MediaPipe skeleton overlay → updates telemetry dashboard.
 */

'use strict';

// ── MediaPipe pose connection pairs (landmark index pairs) ─────────────────
const POSE_CONNECTIONS = [
  // Face
  [0,1],[1,2],[2,3],[3,7],[0,4],[4,5],[5,6],[6,8],[9,10],
  // Left arm
  [11,13],[13,15],[15,17],[17,19],[19,15],[15,21],
  // Right arm
  [12,14],[14,16],[16,18],[18,20],[20,16],[16,22],
  // Torso
  [11,12],[11,23],[12,24],[23,24],
  // Left leg
  [23,25],[25,27],[27,29],[29,31],[27,31],
  // Right leg
  [24,26],[26,28],[28,30],[30,32],[28,32],
];

// Landmark indices considered "key" joints — drawn larger with glow
const KEY_JOINTS = new Set([11,12,13,14,15,16,23,24,25,26,27,28]);

// Named joints → landmark indices (for score lookup)
const JOINT_IDX = {
  left_shoulder: 11, right_shoulder: 12,
  left_elbow:    13, right_elbow:    14,
  left_wrist:    15, right_wrist:    16,
  left_hip:      23, right_hip:      24,
  left_knee:     25, right_knee:     26,
  left_ankle:    27, right_ankle:    28,
};

// Angle labels drawn directly on key joints in the canvas
const ANGLE_OVERLAYS = [
  { idx: 25, key: 'left_knee',    abbr: 'LK' },
  { idx: 26, key: 'right_knee',   abbr: 'RK' },
  { idx: 13, key: 'left_elbow',   abbr: 'LE' },
  { idx: 14, key: 'right_elbow',  abbr: 'RE' },
  { idx: 23, key: 'left_hip',     abbr: 'LH' },
  { idx: 24, key: 'right_hip',    abbr: 'RH' },
];

// ── Reactive state ─────────────────────────────────────────────────────────
const state = {
  camRunning:   false,
  processing:   false,
  landmarks:    null,   // last received array of {x,y,z,v}
  analysis:     null,   // last full server response
  frameCount:   0,
  lastFpsStamp: performance.now(),
  fps:          0,
  PROC_MS:      110,    // ms between frames sent to backend (~9 fps processing)
};

// ── DOM handles ────────────────────────────────────────────────────────────
const video    = document.getElementById('webcam');
const canvas   = document.getElementById('overlay-canvas');
const ctx      = canvas.getContext('2d');
const $id      = id => document.getElementById(id);

// ═══════════════════════════════════════════════════════════════════════════
// CAMERA
// ═══════════════════════════════════════════════════════════════════════════

async function initCamera() {
  setStatus('', 'Requesting camera…');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
      audio: false,
    });
    video.srcObject = stream;
    await video.play();
    state.camRunning = true;
    setStatus('active', 'Camera Active');
    $id('toggle-camera').textContent = 'Stop Camera';
    requestAnimationFrame(renderLoop);
    scheduleProcLoop();
  } catch (err) {
    setStatus('error', 'Camera Denied');
    console.error('[MudhraVision] Camera init failed:', err);
  }
}

function stopCamera() {
  const stream = video.srcObject;
  if (stream) stream.getTracks().forEach(t => t.stop());
  video.srcObject = null;
  state.camRunning = false;
  state.landmarks  = null;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  setStatus('', 'Camera Stopped');
  $id('toggle-camera').textContent = 'Start Camera';
  resetTelemetry();
  showNoPoseOverlay(true);
}

// ═══════════════════════════════════════════════════════════════════════════
// RENDER LOOP — runs at display frame rate, only draws skeleton
// ═══════════════════════════════════════════════════════════════════════════

function renderLoop(stamp) {
  if (!state.camRunning) return;

  // FPS counter
  state.frameCount++;
  if (stamp - state.lastFpsStamp >= 1000) {
    state.fps        = state.frameCount;
    state.frameCount = 0;
    state.lastFpsStamp = stamp;
    $id('fps-badge').textContent = `${state.fps} fps`;
  }

  // Sync canvas size to actual video dimensions
  const vw = video.videoWidth  || 1280;
  const vh = video.videoHeight || 720;
  if (canvas.width !== vw || canvas.height !== vh) {
    canvas.width  = vw;
    canvas.height = vh;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (state.landmarks) {
    drawSkeleton(state.landmarks, state.analysis);
  }

  requestAnimationFrame(renderLoop);
}

// ═══════════════════════════════════════════════════════════════════════════
// SKELETON DRAWING
// ═══════════════════════════════════════════════════════════════════════════

function drawSkeleton(lms, analysis) {
  const W = canvas.width;
  const H = canvas.height;
  const scores = analysis?.joint_scores ?? {};

  // 1. Connections
  ctx.lineWidth = 2.5;
  for (const [a, b] of POSE_CONNECTIONS) {
    const lA = lms[a], lB = lms[b];
    if (!lA || !lB || lA.v < 0.4 || lB.v < 0.4) continue;

    const color = scoreToColor(connectionScore(a, b, scores));
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur  = 7;

    ctx.beginPath();
    ctx.moveTo(lA.x * W, lA.y * H);
    ctx.lineTo(lB.x * W, lB.y * H);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;

  // 2. Joints
  for (let i = 0; i < lms.length; i++) {
    const lm = lms[i];
    if (!lm || lm.v < 0.4) continue;

    const isKey  = KEY_JOINTS.has(i);
    const score  = jointScore(i, scores);
    const color  = isKey ? scoreToColor(score) : 'rgba(255,255,255,0.38)';
    const radius = isKey ? 5 : 2.5;

    ctx.beginPath();
    ctx.arc(lm.x * W, lm.y * H, radius, 0, Math.PI * 2);
    ctx.fillStyle   = color;
    ctx.shadowColor = isKey ? color : 'transparent';
    ctx.shadowBlur  = isKey ? 14 : 0;
    ctx.fill();
  }
  ctx.shadowBlur = 0;

  // 3. Angle labels on key joints
  if (analysis?.angles) {
    drawAngleLabels(lms, analysis.angles, W, H);
  }
}

function drawAngleLabels(lms, angles, W, H) {
  ctx.font = 'bold 11px "Space Grotesk", sans-serif';
  ctx.textBaseline = 'middle';

  for (const { idx, key, abbr } of ANGLE_OVERLAYS) {
    const lm  = lms[idx];
    const val = angles[key];
    if (!lm || lm.v < 0.5 || val === undefined) continue;

    const text = `${abbr}: ${val}°`;
    const tw   = ctx.measureText(text).width;
    const px   = lm.x * W + 11;
    const py   = lm.y * H - 9;

    // Background pill
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    roundRect(ctx, px - 4, py - 9, tw + 10, 18, 4);
    ctx.fill();

    // Text
    ctx.fillStyle = '#00f5d4';
    ctx.fillText(text, px, py);
  }
}

// Canvas roundRect polyfill for Safari
function roundRect(ctx2d, x, y, w, h, r) {
  ctx2d.beginPath();
  ctx2d.moveTo(x + r, y);
  ctx2d.lineTo(x + w - r, y);
  ctx2d.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx2d.lineTo(x + w, y + h - r);
  ctx2d.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx2d.lineTo(x + r, y + h);
  ctx2d.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx2d.lineTo(x, y + r);
  ctx2d.quadraticCurveTo(x, y, x + r, y);
  ctx2d.closePath();
}

// ── Score helpers ──────────────────────────────────────────────────────────

function scoreToColor(score) {
  if (score === null) return 'rgba(255,255,255,0.35)';
  if (score >= 80)    return '#00f5d4';   // teal  — perfect
  if (score >= 55)    return '#ffd166';   // amber — close
  return '#ff3366';                        // red   — needs correction
}

function jointScore(idx, scores) {
  for (const [name, jIdx] of Object.entries(JOINT_IDX)) {
    if (jIdx === idx && scores[name] !== undefined) return scores[name];
  }
  return null;
}

function connectionScore(a, b, scores) {
  const sA = jointScore(a, scores);
  const sB = jointScore(b, scores);
  if (sA !== null && sB !== null) return (sA + sB) / 2;
  return sA ?? sB ?? null;
}

// ═══════════════════════════════════════════════════════════════════════════
// FRAME PROCESSING — throttled loop sending frames to Flask
// ═══════════════════════════════════════════════════════════════════════════

function scheduleProcLoop() {
  setTimeout(async () => {
    if (!state.camRunning) return;
    if (!state.processing) await processFrame();
    scheduleProcLoop();
  }, state.PROC_MS);
}

async function processFrame() {
  if (state.processing || !state.camRunning) return;
  if (!video.videoWidth) return;

  state.processing = true;
  try {
    // Capture current video frame to an off-screen canvas
    const tmp    = Object.assign(document.createElement('canvas'), {
      width:  video.videoWidth,
      height: video.videoHeight,
    });
    tmp.getContext('2d').drawImage(video, 0, 0);
    const b64 = tmp.toDataURL('image/jpeg', 0.75);

    const res  = await fetch('/analyze', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ frame: b64 }),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    onAnalysis(data);
  } catch (err) {
    console.warn('[MudhraVision] Frame analysis error:', err);
  } finally {
    state.processing = false;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// ANALYSIS RESPONSE HANDLER
// ═══════════════════════════════════════════════════════════════════════════

function onAnalysis(data) {
  if (!data.detected) {
    showNoPoseOverlay(true);
    setStatus('active', data.message ?? 'No pose detected');
    state.landmarks = null;
    resetTelemetry();
    return;
  }

  showNoPoseOverlay(false);
  state.landmarks = data.landmarks;
  state.analysis  = data;
  updateTelemetry(data);
}

// ═══════════════════════════════════════════════════════════════════════════
// TELEMETRY UI UPDATES
// ═══════════════════════════════════════════════════════════════════════════

function updateTelemetry(data) {
  const acc = data.overall_accuracy ?? 0;

  // ── Accuracy gauge ──────────────────────────────────────────────────────
  const circumference = 2 * Math.PI * 50; // r=50 from SVG
  const offset = circumference * (1 - acc / 100);
  const gaugeFill = $id('gauge-fill');
  gaugeFill.style.strokeDashoffset = offset.toFixed(2);
  gaugeFill.style.stroke           = scoreToColor(acc);

  const gaugeVal = $id('gauge-value');
  gaugeVal.textContent = Math.round(acc);
  gaugeVal.style.color = scoreToColor(acc);

  // ── Accuracy status text ────────────────────────────────────────────────
  const accStatus = $id('acc-status');
  if (acc >= 85) {
    accStatus.textContent = '✦ Perfect Alignment';
    accStatus.style.color = '#00f5d4';
  } else if (acc >= 55) {
    accStatus.textContent = '◎ Good Form';
    accStatus.style.color = '#ffd166';
  } else {
    accStatus.textContent = '⚠ Correction Needed';
    accStatus.style.color = '#ff3366';
  }

  // ── Band indicator ──────────────────────────────────────────────────────
  document.querySelectorAll('.band-item').forEach(el => el.classList.remove('active'));
  if      (acc >= 85) document.querySelector('.band-good').classList.add('active');
  else if (acc >= 55) document.querySelector('.band-mid').classList.add('active');
  else                document.querySelector('.band-bad').classList.add('active');

  // ── Pose badge ──────────────────────────────────────────────────────────
  $id('pose-name').textContent = data.posture_label ?? '—';
  $id('pose-desc').textContent = data.posture_desc  ?? '—';

  const pill = $id('pose-accuracy-pill');
  pill.textContent = `${Math.round(acc)}%`;
  pill.className   = 'pose-accuracy-pill';
  if (acc < 55) pill.classList.add('bad');
  else if (acc < 85) pill.classList.add('warn');

  // ── Camera panel glow ───────────────────────────────────────────────────
  const camPanel = $id('camera-panel');
  camPanel.classList.remove('state-perfect', 'state-bad');
  if (data.is_perfect)   camPanel.classList.add('state-perfect');
  else if (acc < 55)     camPanel.classList.add('state-bad');

  // ── Joint rows ──────────────────────────────────────────────────────────
  updateJointRows(data.joint_scores ?? {}, data.angles ?? {});

  // ── Correction list ─────────────────────────────────────────────────────
  updateCorrections(data.corrections ?? []);
}

function updateJointRows(scores, angles) {
  const grid = $id('joints-grid');
  grid.innerHTML = '';

  const entries = Object.entries(scores);
  if (!entries.length) {
    grid.innerHTML = '<p class="placeholder-text">No joint data</p>';
    return;
  }

  for (const [name, score] of entries) {
    const angle = angles[name];
    const color = scoreToColor(score);
    const label = name.replace(/_/g, ' ');

    const row = document.createElement('div');
    row.className = 'joint-row';
    row.innerHTML = `
      <span class="joint-label">${label}</span>
      <div class="joint-track">
        <div class="joint-fill" style="width:${score}%; background:${color}"></div>
      </div>
      <span class="joint-angle-val" style="color:${color}">${angle != null ? angle + '°' : '—'}</span>
    `;
    grid.appendChild(row);
  }
}

function updateCorrections(corrections) {
  const list = $id('corrections-list');
  list.innerHTML = '';

  if (!corrections.length) {
    list.innerHTML = `
      <li class="correction-item ok">
        <span class="ci-icon">✓</span>
        <span class="ci-text">No corrections — perfect form!</span>
      </li>`;
    return;
  }

  for (const c of corrections) {
    const severity = c.dev > 20 ? 'critical' : 'warn';
    const arrow    = c.is_over ? '↓' : '↑';
    const li = document.createElement('li');
    li.className = `correction-item ${severity}`;
    li.innerHTML = `
      <span class="ci-icon">${arrow}</span>
      <span class="ci-text">
        <span class="ci-joint">${c.joint}</span> — ${c.message}
        <span class="ci-sub">Now ${c.current}° · Target ${c.target}° · Δ${c.dev}°</span>
      </span>`;
    list.appendChild(li);
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────

function resetTelemetry() {
  const CIRC = (2 * Math.PI * 50).toFixed(2);
  const gf = $id('gauge-fill');
  gf.style.strokeDashoffset = CIRC;
  gf.style.stroke = 'var(--teal)';

  $id('gauge-value').textContent = '0';
  $id('gauge-value').style.color = 'var(--teal)';
  $id('acc-status').textContent  = 'Awaiting detection';
  $id('acc-status').style.color  = 'var(--t2)';
  $id('pose-name').textContent   = 'Detecting pose…';
  $id('pose-desc').textContent   = '—';
  $id('pose-accuracy-pill').textContent = '—%';
  $id('joints-grid').innerHTML   = '<p class="placeholder-text">Waiting for pose data…</p>';
  $id('corrections-list').innerHTML = `
    <li class="correction-item ok">
      <span class="ci-icon">⬡</span>
      <span class="ci-text">Waiting for pose…</span>
    </li>`;
  document.querySelectorAll('.band-item').forEach(el => el.classList.remove('active'));
}

function setStatus(type, text) {
  const pill = document.querySelector('.status-pill');
  pill.className = `status-pill${type ? ' ' + type : ''}`;
  $id('status-text').textContent = text;
}

function showNoPoseOverlay(show) {
  const overlay = $id('no-pose-overlay');
  if (show) overlay.classList.remove('hidden');
  else      overlay.classList.add('hidden');
}

// ═══════════════════════════════════════════════════════════════════════════
// CONTROLS
// ═══════════════════════════════════════════════════════════════════════════

$id('toggle-camera').addEventListener('click', () => {
  if (state.camRunning) stopCamera();
  else initCamera();
});

$id('upload-input').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;

  // Stop live camera first
  if (state.camRunning) stopCamera();

  const url = URL.createObjectURL(file);
  video.srcObject = null;
  video.src  = url;
  video.loop = true;
  video.play().catch(() => {});

  state.camRunning = true;
  setStatus('active', `▶ ${file.name}`);
  $id('toggle-camera').textContent = 'Stop Video';
  showNoPoseOverlay(false);
  requestAnimationFrame(renderLoop);
  scheduleProcLoop();
});

// ═══════════════════════════════════════════════════════════════════════════
// BOOT
// ═══════════════════════════════════════════════════════════════════════════

initCamera();
