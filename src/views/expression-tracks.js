import { $, app, getPos } from "../state.js";
import { DPR, fit } from "./canvas-utils.js";
import { T } from "../ui/theme-manager.js";
import { L } from "./i18n-bridge.js";

const exprCv = $("exprCv"), exprCtx = exprCv.getContext("2d");

export const CH_COLORS = ["#5ee6c1", "#4aa8ff", "#ffd166", "#ff7eb6", "#a78bfa", "#fb923c", "#34d399", "#f87171"];

export function gmName(prog, dict) {
  if (prog < 0) return dict.gmDrums;
  if (prog <= 5) return dict.gmPiano;
  if (prog <= 7) return dict.gmHarpsi;
  if (prog <= 15) return dict.gmBell;
  if (prog <= 23) return dict.gmOrgan;
  if (prog <= 31) return dict.gmGuitar;
  if (prog <= 39) return dict.gmBass;
  if (prog <= 55) return dict.gmStrings;
  if (prog <= 79) return dict.gmWind;
  return dict.gmSynth;
}

export function buildTrackList(onMixerChange) {
  const box = $("trackList");
  if (!box || !app.state) return;
  const dict = L();
  box.innerHTML = "";
  for (const chInfo of app.state.channels) {
    const ch = chInfo.ch;
    const muted = app.mutedCh.has(ch);
    const solo = app.soloCh === ch;
    const col = CH_COLORS[ch % CH_COLORS.length];

    const row = document.createElement("div");
    row.className = "trk-row" + (muted || (app.soloCh !== null && !solo) ? " trk-dim" : "");
    row.innerHTML = `
      <span class="trk-dot" style="background:${col}"></span>
      <span class="trk-name">Ch${ch + 1} · ${gmName(chInfo.program, dict)} <small>(${chInfo.count})</small></span>
      <span class="trk-btns">
        <button class="panel-btn ${muted ? "is-on" : ""}" data-act="m" title="Mute">M</button>
        <button class="panel-btn ${solo ? "is-on" : ""}" data-act="s" title="Solo">S</button>
      </span>
    `;
    row.querySelector('[data-act="m"]').onclick = () => {
      if (app.mutedCh.has(ch)) app.mutedCh.delete(ch); else app.mutedCh.add(ch);
      buildTrackList(onMixerChange);
      onMixerChange();
    };
    row.querySelector('[data-act="s"]').onclick = () => {
      app.soloCh = app.soloCh === ch ? null : ch;
      buildTrackList(onMixerChange);
      onMixerChange();
    };
    box.appendChild(row);
  }
}

export function drawExpression() {
  if (!exprCv) return;
  const { w, h } = fit(exprCv);
  exprCtx.clearRect(0, 0, w, h);
  const n = app.state;
  if (!n) return;

  const t = getPos();
  const win = 6.0;
  const t0 = Math.max(0, t - win * 0.55);
  const t1 = t0 + win;
  const X = tt => ((tt - t0) / win) * w;

  // Draw CC64 sustain pedal intervals as subtle bottom band
  const pedH = 8 * DPR;
  const sustains = n.sustains || [];
  let pedOn = false;
  let lastX = 0;
  for (const ev of sustains) {
    if (ev.t < t0) { pedOn = ev.on; continue; }
    if (ev.t > t1) break;
    const ex = X(ev.t);
    if (pedOn) {
      exprCtx.fillStyle = T().canvas.noteHalo;
      exprCtx.fillRect(lastX, h - pedH, Math.max(1, ex - lastX), pedH);
    }
    pedOn = ev.on;
    lastX = ex;
  }
  if (pedOn) {
    exprCtx.fillStyle = T().canvas.noteHalo;
    exprCtx.fillRect(lastX, h - pedH, w - lastX, pedH);
  }

  // Draw velocity stems in window
  const maxH = h - pedH - 4 * DPR;
  let velSum = 0, velCnt = 0;
  for (const nt of n.notes) {
    if (nt.start > t1) break;
    if (nt.start < t0) continue;
    const x = X(nt.start);
    const vh = Math.max(2 * DPR, (nt.vel / 127) * maxH);
    const active = nt.start <= t && nt.end >= t;
    exprCtx.fillStyle = active ? T().canvas.noteActive : T().canvas.specBar;
    exprCtx.fillRect(x - 1 * DPR, h - pedH - vh, 2.2 * DPR, vh);
    if (active) { velSum += nt.vel; velCnt++; }
  }

  // Playhead
  const px = X(t);
  exprCtx.fillStyle = T().canvas.playhead;
  exprCtx.fillRect(px - 0.8 * DPR, 0, 1.6 * DPR, h);

  // Update pedal / avg velocity badge
  const meta = $("exprMeta");
  if (meta) {
    let curPed = false;
    for (const ev of sustains) { if (ev.t <= t) curPed = ev.on; else break; }
    const avgV = velCnt ? Math.round(velSum / velCnt) : "—";
    meta.textContent = `Vel ${avgV} · CC64 ${curPed ? "ON" : "OFF"}`;
  }
}
