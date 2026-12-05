import { $, app, getPos } from "../state.js";
import { DPR, fit } from "./canvas-utils.js";
import { T } from "../ui/theme-manager.js";

const rollCv = $("roll"), rollCtx = rollCv.getContext("2d");
const BLACK_PCS = new Set([1, 3, 6, 8, 10]);

export function updateZoomLabel() {
  const el = $("zoomLabel");
  if (!app.view || !app.state) { el.textContent = "—"; return; }
  const z = app.state.duration / Math.max(0.01, app.view.t1 - app.view.t0);
  el.textContent = (z < 1.05 ? 1 : z).toFixed(1) + "×";
}

export function resetView(n) {
  if (!n || !n.notes.length) { app.view = null; return; }
  let lo = Math.min(...n.notes.map(x => x.midi)), hi = Math.max(...n.notes.map(x => x.midi));
  lo = Math.max(21, Math.min(lo, hi - 14)); hi = Math.min(108, Math.max(hi, lo + 14));
  app.view = { t0: 0, t1: Math.min(n.duration, Math.max(16, n.duration)), p0: lo - 2, p1: hi + 2 };
  updateZoomLabel();
}

export function drawRoll() {
  const { w, h } = fit(rollCv);
  rollCtx.clearRect(0, 0, w, h);
  const n = app.state;
  if (!n || !n.notes.length) return;
  if (!app.view) resetView(n);

  const leftGutter = 52 * DPR, topPad = 16 * DPR, plotW = w - leftGutter, plotH = h - topPad;
  const span = Math.max(0.02, app.view.t1 - app.view.t0), rows = Math.max(1, app.view.p1 - app.view.p0), rowH = plotH / rows;
  const t = getPos();
  const X = tt => leftGutter + ((tt - app.view.t0) / span) * plotW;
  const Y = m => topPad + plotH - ((m - app.view.p0 + 1) * rowH);

  // Subtle black-key row zebra striping
  for (let m = Math.floor(app.view.p0); m <= Math.ceil(app.view.p1); m++) {
    if (BLACK_PCS.has(((m % 12) + 12) % 12)) {
      const y = Y(m);
      if (y >= topPad && y <= h) {
        rollCtx.fillStyle = T().canvas.gridMinor;
        rollCtx.fillRect(leftGutter, y, plotW, rowH);
      }
    }
  }

  rollCtx.font = `${Math.round(9 * DPR)}px ui-monospace, Consolas, monospace`;
  rollCtx.textBaseline = "middle";
  for (let m = Math.ceil(app.view.p0 / 12) * 12; m <= app.view.p1; m += 12) {
    const y = Y(m);
    if (y < topPad || y > h) continue;
    rollCtx.strokeStyle = T().canvas.gridMajor; rollCtx.lineWidth = 1;
    rollCtx.beginPath(); rollCtx.moveTo(leftGutter, y); rollCtx.lineTo(w, y); rollCtx.stroke();
    rollCtx.fillStyle = T().canvas.dim;
    rollCtx.fillText("C" + (Math.floor(m / 12) - 1), 24 * DPR, y);
  }

  rollCtx.font = `${Math.round(9 * DPR)}px ui-monospace, Consolas, monospace`;
  rollCtx.textBaseline = "top";
  for (let i = 0; i < n.bars.length; i++) {
    const bar = n.bars[i];
    if (bar.t < app.view.t0 || bar.t > app.view.t1) continue;
    const x = X(bar.t), isMajor = i % 4 === 0;
    rollCtx.strokeStyle = isMajor ? T().canvas.gridMajor : T().canvas.gridMinor;
    rollCtx.lineWidth = isMajor ? 1 : 0.75;
    rollCtx.beginPath(); rollCtx.moveTo(x, topPad); rollCtx.lineTo(x, h); rollCtx.stroke();
    if (isMajor || span < 40) { rollCtx.fillStyle = T().canvas.dim; rollCtx.fillText(String(i + 1), x + 3 * DPR, 2 * DPR); }
  }

  for (const nt of n.notes) {
    if (nt.end < app.view.t0 || nt.start > app.view.t1 || nt.midi < app.view.p0 || nt.midi > app.view.p1) continue;
    const y = Y(nt.midi), x = Math.max(leftGutter, X(nt.start)), ww = Math.max(2 * DPR, X(nt.end) - x), hh = Math.max(2.5 * DPR, rowH - 1.5 * DPR);
    const isMuted = app.soloCh !== null ? nt.ch !== app.soloCh : app.mutedCh.has(nt.ch);
    if (isMuted) {
      rollCtx.save(); rollCtx.globalAlpha = 0.22;
      rollCtx.fillStyle = T().canvas.noteFill;
      rollCtx.beginPath(); rollCtx.roundRect(x, y, ww, hh, Math.min(2 * DPR, hh / 2)); rollCtx.fill();
      rollCtx.restore();
    } else if (nt.start <= t && nt.end >= t) {
      rollCtx.fillStyle = T().canvas.playhead; rollCtx.fillRect(6 * DPR, y + hh * 0.15, 12 * DPR, Math.max(2 * DPR, hh * 0.7));
      rollCtx.save();
      rollCtx.shadowColor = T().canvas.noteActive; rollCtx.shadowBlur = 10 * DPR;
      rollCtx.fillStyle = T().canvas.noteHalo; rollCtx.fillRect(x - 2 * DPR, y - 2 * DPR, ww + 4 * DPR, hh + 4 * DPR);
      rollCtx.fillStyle = T().canvas.noteActive;
      rollCtx.beginPath(); rollCtx.roundRect(x, y, ww, hh, Math.min(2.5 * DPR, hh / 2)); rollCtx.fill();
      rollCtx.restore();
    } else {
      rollCtx.fillStyle = T().canvas.noteFill;
      rollCtx.beginPath(); rollCtx.roundRect(x, y, ww, hh, Math.min(2 * DPR, hh / 2)); rollCtx.fill();
      rollCtx.strokeStyle = T().canvas.noteStroke; rollCtx.lineWidth = 0.7 * DPR; rollCtx.stroke();
    }
  }

  const px = X(t);
  if (px >= leftGutter && px <= w) {
    rollCtx.save();
    rollCtx.shadowColor = T().canvas.playhead; rollCtx.shadowBlur = 8 * DPR;
    rollCtx.strokeStyle = T().canvas.playhead; rollCtx.lineWidth = 1.6 * DPR;
    rollCtx.beginPath(); rollCtx.moveTo(px, topPad - 4 * DPR); rollCtx.lineTo(px, h); rollCtx.stroke();
    rollCtx.fillStyle = T().canvas.playhead; rollCtx.fillRect(px - 2.5 * DPR, topPad - 5 * DPR, 5 * DPR, 5 * DPR);
    rollCtx.restore();
  }
}

export function initRollView() {
  let drag = null;
  rollCv.addEventListener("wheel", e => {
    if (!app.state || !app.view) return;
    e.preventDefault();
    const r = rollCv.getBoundingClientRect();
    const fx = Math.min(1, Math.max(0, (e.clientX - r.left - 52) / Math.max(1, r.width - 52)));
    const fy = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    if (e.shiftKey) {
      const span = app.view.p1 - app.view.p0, ns = Math.max(6, Math.min(88, span * (e.deltaY > 0 ? 1.18 : 0.85)));
      const anchor = app.view.p1 - span * fy;
      app.view.p0 = Math.max(20, Math.min(109 - ns, anchor - ns * (1 - fy)));
      app.view.p1 = app.view.p0 + ns;
    } else {
      const span = app.view.t1 - app.view.t0, ns = Math.max(0.5, Math.min(app.state.duration, span * (e.deltaY > 0 ? 1.2 : 0.83)));
      const anchor = app.view.t0 + span * fx;
      app.view.t0 = Math.max(0, Math.min(app.state.duration - ns, anchor - ns * fx));
      app.view.t1 = app.view.t0 + ns;
    }
    updateZoomLabel();
  }, { passive: false });

  rollCv.addEventListener("pointerdown", e => {
    if (!app.state || !app.view) return;
    if (e.altKey || e.button === 1 || e.button === 2) {
      drag = { x: e.clientX, t0: app.view.t0, span: app.view.t1 - app.view.t0 };
      rollCv.setPointerCapture(e.pointerId); e.preventDefault();
    }
  });
  rollCv.addEventListener("pointermove", e => {
    if (!drag) return;
    const r = rollCv.getBoundingClientRect();
    const dt = (e.clientX - drag.x) / Math.max(1, r.width - 52) * drag.span;
    app.view.t0 = Math.max(0, Math.min(app.state.duration - drag.span, drag.t0 - dt));
    app.view.t1 = app.view.t0 + drag.span;
  });
  const endDrag = () => { drag = null; };
  rollCv.addEventListener("pointerup", endDrag);
  rollCv.addEventListener("pointercancel", endDrag);
  rollCv.addEventListener("contextmenu", e => e.preventDefault());
  rollCv.addEventListener("click", e => {
    if (!app.state || !app.view || e.altKey) return;
    const r = rollCv.getBoundingClientRect();
    const fx = Math.min(1, Math.max(0, (e.clientX - r.left - 52) / Math.max(1, r.width - 52)));
    app.seek(app.view.t0 + (app.view.t1 - app.view.t0) * fx);
  });

  const zoomBy = k => {
    if (!app.state || !app.view) return;
    const span = app.view.t1 - app.view.t0, ns = Math.max(0.5, Math.min(app.state.duration, span * k));
    const c = (app.view.t0 + app.view.t1) / 2;
    app.view.t0 = Math.max(0, Math.min(app.state.duration - ns, c - ns / 2));
    app.view.t1 = app.view.t0 + ns;
    updateZoomLabel();
  };
  if ($("zoomFit")) $("zoomFit").onclick = () => { if (app.state) resetView(app.state); };
  window.addEventListener("keydown", e => {
    if (!app.state || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === "+" || e.key === "=") zoomBy(0.7);
    else if (e.key === "-") zoomBy(1.42);
    else if (e.key === "0") resetView(app.state);
  });
}
