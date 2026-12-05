import { $, app, getPos } from "../state.js";
import { DPR, fit } from "./canvas-utils.js";
import { T } from "../ui/theme-manager.js";
import { pcName } from "../core/theory-analyzer.js";

const keyboardEl = $("keyboard"), chordCv = $("chords"), chordCtx = chordCv.getContext("2d");

export function buildKeyboard() {
  const first = 21, last = 108, whites = [];
  for (let m = first; m <= last; m++) if (![1,3,6,8,10].includes(m % 12)) whites.push(m);
  const wPct = 100 / whites.length;
  keyboardEl.innerHTML = "";
  let wIdx = 0;
  for (let m = first; m <= last; m++) {
    const isBlack = [1,3,6,8,10].includes(m % 12), div = document.createElement("div");
    div.className = "key " + (isBlack ? "b" : "w");
    div.dataset.midi = m;
    if (!isBlack) { div.style.left = (wIdx * wPct) + "%"; div.style.width = wPct + "%"; wIdx++; }
    else { div.style.left = ((wIdx - 0.34) * wPct) + "%"; div.style.width = (wPct * 0.68) + "%"; }
    keyboardEl.appendChild(div);
  }
}

export function markScaleKeys() {
  if (!app.state) return;
  const steps = app.state.keyMinor ? [0,2,3,5,7,8,10] : [0,2,4,5,7,9,11];
  const scaleSet = new Set(steps.map(s => (app.state.keyIdx + s) % 12));
  for (const el of keyboardEl.children) el.classList.toggle("in-scale", scaleSet.has(+el.dataset.midi % 12));
}

function getChordWindow() {
  const n = app.state, t = getPos();
  const win = Math.min(n.duration, 24.0);
  const t0 = Math.max(0, Math.min(Math.max(0, n.duration - win), t - win * 0.35));
  return { t0, t1: t0 + win, win };
}

export function drawChords() {
  const { w, h } = fit(chordCv);
  chordCtx.clearRect(0, 0, w, h);
  const n = app.state;
  if (!n) return;
  const t = getPos();
  const { t0, t1, win } = getChordWindow();

  // Full-song subtle progress line at very bottom
  const barY = h - 3 * DPR;
  chordCtx.fillStyle = T().canvas.faint; chordCtx.fillRect(0, barY, w, 2 * DPR);
  chordCtx.fillStyle = T().canvas.playhead; chordCtx.fillRect(0, barY, (t / n.duration) * w, 2 * DPR);

  chordCtx.font = `600 ${Math.round(9.5 * DPR)}px ui-monospace, Consolas, monospace`;
  chordCtx.textBaseline = "middle"; chordCtx.textAlign = "center";

  for (const seg of n.segments) {
    if (seg.end < t0 || seg.start > t1) continue;
    const x0 = Math.max(0, ((seg.start - t0) / win) * w);
    const x1 = Math.min(w, ((seg.end - t0) / win) * w);
    const cw = x1 - x0;
    if (cw < 4 * DPR) continue;
    const active = t >= seg.start && t < seg.end;
    chordCtx.fillStyle = active ? T().canvas.chordActiveBg : T().canvas.chordBg;
    chordCtx.fillRect(x0 + 1, 2 * DPR, cw - 2, h - 7 * DPR);
    if (active) { chordCtx.strokeStyle = T().canvas.noteActive; chordCtx.lineWidth = 1.2 * DPR; chordCtx.strokeRect(x0 + 1, 2 * DPR, cw - 2, h - 7 * DPR); }
    if (cw > 22 * DPR) {
      chordCtx.fillStyle = active ? T().canvas.ink : T().canvas.dim;
      chordCtx.fillText(pcName(seg.st.root) + (seg.st.suf || ""), (x0 + x1) / 2, (h - 5 * DPR) / 2);
    }
  }

  // Playhead tick inside chord window
  const px = ((t - t0) / win) * w;
  chordCtx.fillStyle = T().canvas.playhead;
  chordCtx.fillRect(px - 1 * DPR, 1 * DPR, 2 * DPR, h - 5 * DPR);
}

export function initChordClick() {
  chordCv.addEventListener("click", e => {
    if (!app.state) return;
    const rect = chordCv.getBoundingClientRect();
    const { t0, win } = getChordWindow();
    app.seek(t0 + ((e.clientX - rect.left) / rect.width) * win);
  });
}
