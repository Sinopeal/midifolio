import { $, app, getPos } from "../state.js";
import { DPR, fit } from "./canvas-utils.js";
import { T } from "../ui/theme-manager.js";

const waveCv = $("wave"), waveCtx = waveCv.getContext("2d");

export function drawWave() {
  const { w, h } = fit(waveCv);
  waveCtx.clearRect(0, 0, w, h);
  const n = app.state;
  if (!n || !n.peaks) return;

  const peaks = n.peaks, baseLine = h - 16 * DPR, maxAmp = h - 22 * DPR, t = getPos(), playedX = (t / n.duration) * w;
  waveCtx.strokeStyle = T().canvas.gridMajor; waveCtx.lineWidth = 1;
  waveCtx.beginPath(); waveCtx.moveTo(0, baseLine); waveCtx.lineTo(w, baseLine); waveCtx.stroke();

  const barCount = Math.min(160, Math.floor(w / (3 * DPR))), step = w / barCount;
  for (let i = 0; i < barCount; i++) {
    const x = i * step, p = peaks[Math.min(peaks.length - 1, Math.floor((i / barCount) * peaks.length))];
    const barH = Math.max(2 * DPR, p * maxAmp);
    waveCtx.fillStyle = x <= playedX ? T().canvas.wavePlayed : T().canvas.waveUnplayed;
    waveCtx.fillRect(x, baseLine - barH, Math.max(1.2 * DPR, step * 0.45), barH);
  }

  waveCtx.font = `${Math.round(8.5 * DPR)}px ui-monospace, Consolas, monospace`;
  waveCtx.fillStyle = T().canvas.dim; waveCtx.textBaseline = "top";
  const barStep = Math.max(1, Math.ceil(n.bars.length / 8));
  for (let i = 0; i < n.bars.length; i += barStep) {
    const x = (n.bars[i].t / n.duration) * w;
    waveCtx.fillRect(x, baseLine, 1, 4 * DPR);
    waveCtx.fillText(String(i + 1), x + 2 * DPR, baseLine + 3 * DPR);
  }

  const boxW = Math.max(14 * DPR, (4 / Math.max(1, n.bars.length)) * w);
  waveCtx.fillStyle = T().canvas.waveScrub; waveCtx.fillRect(playedX - boxW * 0.2, 2 * DPR, boxW, baseLine - 2 * DPR);
  waveCtx.fillStyle = T().canvas.playhead; waveCtx.fillRect(playedX - 1 * DPR, 0, 2 * DPR, baseLine);
}

export function initWaveSeek() {
  let scrubbing = false;
  const waveSeek = e => {
    if (!app.state) return;
    const rect = waveCv.getBoundingClientRect();
    app.seek((Math.max(0, Math.min(rect.width, e.clientX - rect.left)) / rect.width) * app.state.duration);
  };
  waveCv.addEventListener("pointerdown", e => { scrubbing = true; waveCv.setPointerCapture(e.pointerId); waveSeek(e); });
  waveCv.addEventListener("pointermove", e => { if (scrubbing) waveSeek(e); });
  waveCv.addEventListener("pointerup", e => { scrubbing = false; waveSeek(e); });
}
