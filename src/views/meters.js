import { $, app, getPos } from "../state.js";
import { DPR, fit } from "./canvas-utils.js";
import { T } from "../ui/theme-manager.js";
import { L } from "./i18n-bridge.js";

const specCv = $("spec"), specCtx = specCv.getContext("2d");
const bpmCv = $("bpmMeter"), bpmCtx = bpmCv.getContext("2d");
const beatCv = $("beatRing"), beatCtx = beatCv.getContext("2d");
const lvlL = $("lvlL"), lvlR = $("lvlR");

export function drawMeters() {
  const { w, h } = fit(specCv);
  specCtx.clearRect(0, 0, w, h);
  const midY = h * 0.34;
  specCtx.strokeStyle = T().canvas.ink; specCtx.lineWidth = 1.1 * DPR;
  specCtx.beginPath();

  if (app.analyser && app.playing) {
    const nb = app.analyser.frequencyBinCount, freq = new Uint8Array(nb), td = new Float32Array(app.analyser.fftSize);
    app.analyser.getByteFrequencyData(freq); app.analyser.getFloatTimeDomainData(td);
    for (let i = 0; i < w; i += 2 * DPR) {
      const y = midY + td[Math.floor((i / w) * td.length)] * (h * 0.28);
      i === 0 ? specCtx.moveTo(i, y) : specCtx.lineTo(i, y);
    }
    specCtx.stroke();
    const bars = 42, bw = w / bars;
    for (let i = 0; i < bars; i++) {
      const v = freq[Math.floor((i / bars) * nb * 0.7)] / 255, bh = Math.max(2 * DPR, v * (h * 0.48));
      specCtx.fillStyle = v > 0.55 ? T().canvas.specBarActive : T().canvas.specBar;
      specCtx.fillRect(i * bw, h - bh, Math.max(1.2 * DPR, bw * 0.55), bh);
    }
    const tdL = new Float32Array(app.anL.fftSize);
    const lvl = an => { an.getFloatTimeDomainData(tdL); let s = 0; for (let i = 0; i < tdL.length; i++) s += tdL[i] * tdL[i]; return Math.min(100, Math.sqrt(s / tdL.length) * 650); };
    if (lvlL && lvlR) { lvlL.style.width = lvl(app.anL) + "%"; lvlR.style.width = lvl(app.anR) + "%"; }
  } else {
    const peaks = app.state && app.state.peaks ? app.state.peaks : null;
    for (let i = 0; i < w; i += 3 * DPR) {
      const p = peaks ? peaks[Math.min(peaks.length - 1, Math.floor((i / w) * peaks.length))] : 0;
      const y = midY + Math.sin(i * 0.08) * p * (h * 0.22);
      i === 0 ? specCtx.moveTo(i, y) : specCtx.lineTo(i, y);
    }
    specCtx.stroke();
    const bars = 42, bw = w / bars;
    for (let i = 0; i < bars; i++) {
      const p = peaks ? peaks[Math.min(peaks.length - 1, Math.floor((i / bars) * peaks.length))] : 0.1;
      const bh = Math.max(2 * DPR, p * (h * 0.42));
      specCtx.fillStyle = T().canvas.specBar;
      specCtx.fillRect(i * bw, h - bh, Math.max(1.2 * DPR, bw * 0.55), bh);
    }
    if (lvlL && lvlR) { lvlL.style.width = "0%"; lvlR.style.width = "0%"; }
  }
}

export function drawBpmAndBeat(bar, t, setTxt) {
  const beatDur = bar.dur ? (bar.dur / Math.max(1, bar.num)) : (60 / Math.max(20, bar.bpm) * (4 / (bar.den || 4))), beatFloat = Math.min(bar.num - 0.0001, Math.max(0, (t - bar.t) / beatDur)), curBeat = Math.max(0, Math.floor(beatFloat));
  const { w: bw, h: bh } = fit(bpmCv);
  bpmCtx.clearRect(0, 0, bw, bh);
  const cols = 10, cw = bw / cols;
  for (let i = 0; i < cols; i++) {
    const active = i === Math.floor((beatFloat / bar.num) * cols), barH = (0.35 + ((i % 3) * 0.25)) * bh;
    bpmCtx.fillStyle = active ? T().canvas.ink : T().canvas.faint;
    bpmCtx.fillRect(i * cw + 2 * DPR, bh - barH, Math.max(2 * DPR, cw * 0.45), barH);
    if (active) { bpmCtx.beginPath(); bpmCtx.arc(i * cw + 2 * DPR + cw * 0.22, bh - barH - 4 * DPR, 2.5 * DPR, 0, Math.PI * 2); bpmCtx.fill(); }
  }

  const { w: rw, h: rh } = fit(beatCv);
  beatCtx.clearRect(0, 0, rw, rh);
  const cx = rw / 2, cy = rh / 2, r = Math.min(rw, rh) * 0.38;
  beatCtx.strokeStyle = T().canvas.faint; beatCtx.lineWidth = 1.2 * DPR;
  beatCtx.beginPath(); beatCtx.arc(cx, cy, r, 0, Math.PI * 2); beatCtx.stroke();
  for (let i = 0; i < bar.num; i++) {
    const a = (i / bar.num) * Math.PI * 2 - Math.PI / 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, on = i === curBeat;
    beatCtx.fillStyle = on ? T().canvas.ink : T().canvas.dim;
    beatCtx.beginPath(); beatCtx.arc(x, y, (on ? 3.8 : 2.0) * DPR, 0, Math.PI * 2); beatCtx.fill();
  }
  beatCtx.fillStyle = T().canvas.ink; beatCtx.font = `700 ${Math.round(11 * DPR)}px Georgia, serif`;
  beatCtx.textAlign = "center"; beatCtx.textBaseline = "middle"; beatCtx.fillText(String(bar.num), cx, cy);
  setTxt($("tsMeta"), L().beatOf(curBeat + 1, bar.num));
}
