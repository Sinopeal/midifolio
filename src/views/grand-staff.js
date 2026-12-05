import { $, app, getPos, findBar } from "../state.js";
import { DPR, fit } from "./canvas-utils.js";
import { T } from "../ui/theme-manager.js";
import { useFlats } from "../core/theory-analyzer.js";
import { L } from "./i18n-bridge.js";

const staffCv = $("staff"), staffCtx = staffCv.getContext("2d");
const DIATONIC_MAP = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const IS_ACC = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
const midiToDiatonic = midi => (Math.floor(midi / 12) - 5) * 7 + DIATONIC_MAP[midi % 12];

export function updateStaffMeta() {
  const el = $("staffMeta");
  if (el) el.textContent = `${app.staffBars.toFixed(1)} ${L().staffUnit}`;
}

export function initStaffZoom() {
  updateStaffMeta();
  staffCv.addEventListener("wheel", e => {
    e.preventDefault();
    if (e.shiftKey) {
      app.staffZoom = Math.max(0.72, Math.min(1.45, app.staffZoom * (e.deltaY > 0 ? 0.92 : 1.08)));
    } else {
      app.staffBars = Math.max(1.0, Math.min(6.0, app.staffBars * (e.deltaY > 0 ? 1.12 : 0.89)));
      updateStaffMeta();
    }
  }, { passive: false });
}

export function drawStaff() {
  const { w, h } = fit(staffCv);
  staffCtx.clearRect(0, 0, w, h);
  const n = app.state;
  if (!n) return;

  const padL = 16 * DPR, padR = 12 * DPR;
  const sp = Math.max(3.4 * DPR, Math.min(8.0 * DPR, (h / 24) * app.staffZoom));
  const trebleTop = Math.max(18 * DPR, h * 0.22);
  const bassTop = trebleTop + sp * 4 + sp * 3.6;

  staffCtx.strokeStyle = T().canvas.ink; staffCtx.lineWidth = 1.6 * DPR;
  staffCtx.beginPath(); staffCtx.moveTo(padL, trebleTop); staffCtx.lineTo(padL, bassTop + sp * 4); staffCtx.stroke();

  staffCtx.strokeStyle = T().canvas.staffLine; staffCtx.lineWidth = 0.9 * DPR;
  for (let i = 0; i < 5; i++) {
    const yt = trebleTop + i * sp, yb = bassTop + i * sp;
    staffCtx.beginPath(); staffCtx.moveTo(padL, yt); staffCtx.lineTo(w - padR, yt); staffCtx.stroke();
    staffCtx.beginPath(); staffCtx.moveTo(padL, yb); staffCtx.lineTo(w - padR, yb); staffCtx.stroke();
  }

  staffCtx.fillStyle = T().canvas.ink;
  staffCtx.font = `${Math.round(sp * 5.2)}px Georgia, "Apple Symbols", "Segoe UI Symbol", serif`;
  staffCtx.textBaseline = "alphabetic";
  staffCtx.fillText("𝄞", padL + 4 * DPR, trebleTop + sp * 4.2);
  staffCtx.font = `${Math.round(sp * 3.8)}px Georgia, "Apple Symbols", "Segoe UI Symbol", serif`;
  staffCtx.fillText("𝄢", padL + 5 * DPR, bassTop + sp * 3.1);

  let cursorX = padL + sp * 4.6;
  const sf = n.sfCount || 0;
  staffCtx.font = `${Math.round(sp * 2.1)}px Georgia, serif`;
  if (sf !== 0) {
    const count = Math.min(6, Math.abs(sf)), sym = sf > 0 ? "♯" : "♭";
    const tSteps = sf > 0 ? [10, 7, 11, 8, 5, 9] : [6, 9, 5, 8, 4, 7];
    const bSteps = sf > 0 ? [-2, -5, -1, -4, -7, -3] : [-6, -3, -7, -4, -8, -5];
    for (let i = 0; i < count; i++) {
      staffCtx.fillText(sym, cursorX, trebleTop + sp * 4 - (tSteps[i] - 2) * (sp / 2) + sp * 0.5);
      staffCtx.fillText(sym, cursorX, bassTop + sp * 4 - (bSteps[i] + 10) * (sp / 2) + sp * 0.5);
      cursorX += sp * 1.1;
    }
  }

  const t = getPos(), bi = findBar(t) || 0, curBar = n.bars[bi] || { num: 4, den: 4, dur: 2, t: 0 };
  cursorX += sp * 0.8;
  staffCtx.font = `700 ${Math.round(sp * 2.2)}px Georgia, serif`;
  staffCtx.textAlign = "center";
  staffCtx.fillText(String(curBar.num), cursorX, trebleTop + sp * 1.9);
  staffCtx.fillText(String(curBar.den), cursorX, trebleTop + sp * 3.9);
  staffCtx.fillText(String(curBar.num), cursorX, bassTop + sp * 1.9);
  staffCtx.fillText(String(curBar.den), cursorX, bassTop + sp * 3.9);
  staffCtx.textAlign = "left";

  const winStart = Math.max(0, curBar.t - curBar.dur * 0.12);
  const winDur = Math.max(1.5, curBar.dur * app.staffBars);
  const noteStartX = cursorX + sp * 2.4, noteAreaW = w - padR - noteStartX;
  if (noteAreaW <= 20) return;
  const X = tt => noteStartX + ((tt - winStart) / winDur) * noteAreaW;

  staffCtx.strokeStyle = T().canvas.staffLine; staffCtx.lineWidth = 1 * DPR;
  for (const b of n.bars) {
    if (b.t < winStart || b.t > winStart + winDur) continue;
    const bx = X(b.t);
    staffCtx.beginPath(); staffCtx.moveTo(bx, trebleTop); staffCtx.lineTo(bx, bassTop + sp * 4); staffCtx.stroke();
  }

  const visNotes = n.notes.filter(nt => nt.end >= winStart && nt.start <= winStart + winDur);
  const groups = [];
  for (const nt of visNotes) {
    const last = groups[groups.length - 1];
    if (last && Math.abs(last.t - nt.start) < 0.035) last.notes.push(nt);
    else groups.push({ t: nt.start, end: nt.end, notes: [nt] });
  }

  const rX = sp * 0.56, rY = sp * 0.42;
  for (const grp of groups) {
    const gx = X(grp.t);
    if (gx < noteStartX - 4 || gx > w - padR) continue;
    const isAct = grp.notes.some(nt => nt.start <= t && nt.end >= t);
    const col = isAct ? T().canvas.noteActive : T().canvas.ink;
    const trebleYs = [], bassYs = [];
    for (const nt of grp.notes) {
      const step = midiToDiatonic(nt.midi), isTreble = nt.midi >= 60;
      const y = isTreble ? trebleTop + sp * 4 - (step - 2) * (sp / 2) : bassTop + sp * 4 - (step + 10) * (sp / 2);
      if (isTreble) trebleYs.push(y); else bassYs.push(y);
      staffCtx.strokeStyle = T().canvas.staffLine; staffCtx.lineWidth = 0.9 * DPR;
      if (isTreble) {
        if (y < trebleTop - sp * 0.4) {
          for (let ly = trebleTop - sp; ly >= y - 1; ly -= sp) { staffCtx.beginPath(); staffCtx.moveTo(gx - sp, ly); staffCtx.lineTo(gx + sp, ly); staffCtx.stroke(); }
        } else if (y > trebleTop + sp * 4.4) {
          for (let ly = trebleTop + sp * 5; ly <= y + 1; ly += sp) { staffCtx.beginPath(); staffCtx.moveTo(gx - sp, ly); staffCtx.lineTo(gx + sp, ly); staffCtx.stroke(); }
        }
      } else {
        if (y < bassTop - sp * 0.4) {
          for (let ly = bassTop - sp; ly >= y - 1; ly -= sp) { staffCtx.beginPath(); staffCtx.moveTo(gx - sp, ly); staffCtx.lineTo(gx + sp, ly); staffCtx.stroke(); }
        } else if (y > bassTop + sp * 4.4) {
          for (let ly = bassTop + sp * 5; ly <= y + 1; ly += sp) { staffCtx.beginPath(); staffCtx.moveTo(gx - sp, ly); staffCtx.lineTo(gx + sp, ly); staffCtx.stroke(); }
        }
      }
      if (IS_ACC[nt.midi % 12]) {
        staffCtx.fillStyle = col; staffCtx.font = `${Math.round(sp * 1.8)}px Georgia, serif`;
        staffCtx.fillText(useFlats() ? "♭" : "♯", gx - sp * 1.45, y + sp * 0.45);
      }
      staffCtx.save();
      if (isAct) { staffCtx.shadowColor = T().canvas.noteActive; staffCtx.shadowBlur = 7 * DPR; }
      staffCtx.fillStyle = col; staffCtx.beginPath(); staffCtx.ellipse(gx, y, rX, rY, -0.25, 0, Math.PI * 2); staffCtx.fill();
      staffCtx.restore();
    }
    staffCtx.strokeStyle = col; staffCtx.lineWidth = 1.1 * DPR;
    if (trebleYs.length) { staffCtx.beginPath(); staffCtx.moveTo(gx + rX * 0.9, Math.max(...trebleYs)); staffCtx.lineTo(gx + rX * 0.9, Math.min(...trebleYs) - sp * 3.0); staffCtx.stroke(); }
    if (bassYs.length) { staffCtx.beginPath(); staffCtx.moveTo(gx - rX * 0.9, Math.min(...bassYs)); staffCtx.lineTo(gx - rX * 0.9, Math.max(...bassYs) + sp * 3.0); staffCtx.stroke(); }
  }

  const px = X(t);
  if (px >= noteStartX && px <= w - padR) {
    staffCtx.save();
    staffCtx.shadowColor = T().canvas.playhead; staffCtx.shadowBlur = 8 * DPR;
    staffCtx.strokeStyle = T().canvas.playhead; staffCtx.lineWidth = 1.5 * DPR;
    staffCtx.beginPath(); staffCtx.moveTo(px, trebleTop - sp * 1.2); staffCtx.lineTo(px, bassTop + sp * 5.2); staffCtx.stroke();
    staffCtx.restore();
  }
}
