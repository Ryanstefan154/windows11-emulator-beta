// GDI-like canvas effect + Bytebeat audio engine (SPIRAL effect)
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d', { alpha: false });
const formulaInput = document.getElementById('formula');
const presets = document.getElementById('presets');
const playBtn = document.getElementById('play');
const stopBtn = document.getElementById('stop');
const srSelect = document.getElementById('sr');

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resize);
resize();

// GDI-ish draw (kept concise for clarity)
let tVis = 0;
let spiralPhase = 0;

function drawScanlines() {
  const height = canvas.height / (window.devicePixelRatio || 1);
  ctx.save();
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = '#000';
  for (let y = 0; y < height; y += 2) {
    ctx.fillRect(0, y, canvas.width, 1);
  }
  ctx.restore();
}

function px(x) { return Math.round(x) + 0.5; }

function drawSpiral(cx, cy, size, turns) {
  // Parametric spiral: r = k * theta
  // Draw a smooth stroked path approximating a spiral, with GDI-like crisp outline + glow
  const k = size / (turns * Math.PI * 2);
  const maxTheta = turns * Math.PI * 2;
  const steps = Math.max(120, Math.floor(turns * 120));
  ctx.save();
  // glow
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(60,140,255,0.08)';
  ctx.shadowColor = 'rgba(60,140,255,0.18)';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * maxTheta;
    const r = k * t;
    const x = cx + Math.cos(t + spiralPhase) * r;
    const y = cy + Math.sin(t + spiralPhase) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  // sharp center stroke
  ctx.save();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(200,230,255,0.95)';
  ctx.shadowBlur = 0;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * maxTheta;
    const r = k * t;
    const x = px(cx + Math.cos(t + spiralPhase) * r);
    const y = px(cy + Math.sin(t + spiralPhase) * r);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  // optional small dots along the spiral to simulate 'pixel' GDI look
  ctx.save();
  for (let i = 0; i <= steps; i += Math.max(2, Math.floor(steps / 40))) {
    const t = (i / steps) * maxTheta;
    const r = k * t;
    const x = Math.round(cx + Math.cos(t + spiralPhase) * r);
    const y = Math.round(cy + Math.sin(t + spiralPhase) * r);
    ctx.fillStyle = `rgba(${80 + (i % 120)}, ${150 - (i % 100)}, ${255 - (i % 60)}, 0.9)`;
    ctx.fillRect(x - 1, y - 1, 2, 2);
  }
  ctx.restore();
}

function draw() {
  const w = canvas.width / (window.devicePixelRatio || 1);
  const h = canvas.height / (window.devicePixelRatio || 1);
  tVis += 0.016;
  spiralPhase += 0.004; // slow rotation

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#0b0b0f');
  g.addColorStop(1, '#11121a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const grad = ctx.createRadialGradient(w * 0.5 + Math.sin(tVis) * w * 0.25, h * 0.45 + Math.cos(tVis * 0.8) * h * 0.12, 10,
                                        w * 0.5, h * 0.5, Math.max(w, h));
  grad.addColorStop(0, 'rgba(80,160,255,0.06)');
  grad.addColorStop(0.4, 'rgba(80,160,255,0.02)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#cfe8ff';
  ctx.strokeRect(px(w * 0.08), px(h * 0.08), Math.round(w * 0.84), Math.round(h * 0.72));
  ctx.restore();

  // small UI box
  ctx.save();
  ctx.fillStyle = 'rgba(18,22,30,0.9)';
  ctx.strokeStyle = 'rgba(200,230,255,0.9)';
  ctx.lineWidth = 1;
  const boxW = Math.min(520, w * 0.4);
  const boxH = Math.min(220, h * 0.28);
  const boxX = w * 0.06;
  const boxY = h * 0.1;
  ctx.fillRect(px(boxX), px(boxY), Math.round(boxW), Math.round(boxH));
  ctx.strokeRect(px(boxX), px(boxY), Math.round(boxW), Math.round(boxH));
  ctx.restore();

  // text
  ctx.save();
  ctx.fillStyle = '#eaf6ff';
  ctx.font = '28px "Segoe UI", system-ui, Arial';
  ctx.textBaseline = 'top';
  ctx.shadowColor = 'rgba(30,60,100,0.35)';
  ctx.shadowBlur = 8;
  ctx.fillText('GDI-like Spiral + Bytebeat', px(boxX + 18), px(boxY + 18));
  ctx.restore();

  // draw a spiral on the right-hand side
  const spiralSize = Math.min(w, h) * 0.38;
  const spiralCx = w * 0.78;
  const spiralCy = h * 0.45;
  drawSpiral(spiralCx, spiralCy, spiralSize, 5);

  // subtle scanlines
  drawScanlines();

  // status
  ctx.save();
  ctx.font = '14px system-ui, "Segoe UI", Arial';
  ctx.fillStyle = 'rgba(220,240,255,0.9)';
  ctx.fillText('Edge (Xbox) compatible demo', px(12), px(h - 26));
  ctx.restore();

  requestAnimationFrame(draw);
}

requestAnimationFrame(draw);

// --- Bytebeat engine (simple ScriptProcessor fallback) ---
let audioCtx = null;
let scriptNode = null;
let bytebeatFn = null;
let t = 0;
let playing = false;

function compileFormula(str) {
  try {
    const allowed = /^[0-9t\s+\-*/%&|^()<>~?:\.]+$/i;
    if (!allowed.test(str)) {
      console.warn('Formula contains unexpected characters — still compiling (be careful).');
    }
    const fn = new Function('t', 'return (' + str + ')|0;');
    const test = fn(0);
    if (typeof test !== 'number') throw new Error('Not a number');
    return fn;
  } catch (err) {
    console.error('Invalid bytebeat formula:', err);
    return null;
  }
}

function startBytebeat() {
  if (playing) return;
  const sampleRate = parseInt(srSelect.value, 10) || 44100;
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  const bufferSize = 4096;
  scriptNode = audioCtx.createScriptProcessor(bufferSize, 0, 1);
  const formulaStr = formulaInput.value.trim() || '(t*(t>>5|t>>8))';
  const fn = compileFormula(formulaStr);
  if (!fn) return;
  bytebeatFn = fn;
  t = 0;
  const baseRate = sampleRate;
  const ratio = baseRate / audioCtx.sampleRate;

  scriptNode.onaudioprocess = function(e) {
    const out = e.outputBuffer.getChannelData(0);
    for (let i = 0; i < out.length; i++) {
      const t_src = Math.floor(t);
      let v = 0;
      try {
        v = bytebeatFn(t_src) & 255;
      } catch (err) {
        v = 0;
      }
      out[i] = (v / 128.0) - 1.0;
      t += ratio;
    }
  };
  scriptNode.connect(audioCtx.destination);
  playing = true;
  playBtn.disabled = true;
  stopBtn.disabled = false;
  if (audioCtx.state === 'suspended' && audioCtx.resume) audioCtx.resume();
}

function stopBytebeat() {
  if (!playing) return;
  if (scriptNode) {
    scriptNode.disconnect();
    scriptNode.onaudioprocess = null;
    scriptNode = null;
  }
  playing = false;
  playBtn.disabled = false;
  stopBtn.disabled = true;
}

// UI events
playBtn.addEventListener('click', () => {
  startBytebeat();
});
stopBtn.addEventListener('click', () => {
  stopBytebeat();
});
presets.addEventListener('change', () => {
  if (presets.value) formulaInput.value = presets.value;
});

stopBtn.disabled = true;

window.addEventListener('keydown', (e) => { if (e.key === 'r' || e.key === 'R') location.reload(); });
window.addEventListener('gamepadconnected', () => {
  (function poll() {
    const gp = navigator.getGamepads()[0];
    if (gp) {
      if (gp.buttons[3] && gp.buttons[3].pressed) location.reload();
    }
    requestAnimationFrame(poll);
  })();
});
