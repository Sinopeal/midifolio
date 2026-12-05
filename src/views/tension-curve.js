import { $, app, getPos } from "../state.js";
import { DPR, fit } from "./canvas-utils.js";
import { T } from "../ui/theme-manager.js";
import { L } from "./i18n-bridge.js";

const tensionCv = $("tensionCv"), tensionCtx = tensionCv ? tensionCv.getContext("2d") : null;

export function drawTension() {
  if (!tensionCv || !tensionCtx) return;
  const { w, h } = fit(tensionCv);
  tensionCtx.clearRect(0, 0, w, h);
  const n = app.state;
  if (!n || !n.tension) return;

  const { hop, vals } = n.tension;
  const t = getPos();
  const win = 14.0;
  const t0 = Math.max(0, Math.min(Math.max(0, n.duration - win), t - win * 0.5));
  const t1 = t0 + win;
  const padL = 26 * DPR, padR = 8 * DPR, padT = 8 * DPR, padB = 10 * DPR;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const X = tt => padL + ((tt - t0) / win) * plotW;
  const Y = v => padT + plotH * (1 - Math.max(0, Math.min(1, v)));

  tensionCtx.font = `${Math.round(7.5 * DPR)}px ui-monospace, Consolas, monospace`;
  tensionCtx.textBaseline = "middle";
  tensionCtx.textAlign = "right";
  for (const [lv, lbl] of [[0.25, "25%"], [0.5, "50%"], [0.85, "85%"]]) {
    const y = Y(lv);
    tensionCtx.strokeStyle = T().canvas.gridMinor;
    tensionCtx.lineWidth = 1;
    tensionCtx.beginPath(); tensionCtx.moveTo(padL, y); tensionCtx.lineTo(w - padR, y); tensionCtx.stroke();
    tensionCtx.fillStyle = T().canvas.dim;
    tensionCtx.fillText(lbl, padL - 3 * DPR, y);
  }

  const f0 = Math.max(0, Math.floor(t0 / hop));
  const f1 = Math.min(vals.length - 1, Math.ceil(t1 / hop));
  const pts = [];
  for (let f = f0; f <= f1; f++) {
    pts.push({ x: X(f * hop), y: Y(vals[f]) });
  }

  // Exact Catmull-Rom value at continuous t so the dot always sits dead-center on the curve
  const fExact = Math.max(0, Math.min(vals.length - 1, t / hop));
  const i1 = Math.floor(fExact);
  const u = fExact - i1;
  const v0 = vals[Math.max(0, i1 - 1)];
  const v1 = vals[i1];
  const v2 = vals[Math.min(vals.length - 1, i1 + 1)];
  const v3 = vals[Math.min(vals.length - 1, i1 + 2)];
  const curV = Math.max(0, Math.min(1,
    0.5 * ((2 * v1) + (-v0 + v2) * u + (2 * v0 - 5 * v1 + 4 * v2 - v3) * u * u + (-v0 + 3 * v1 - 3 * v2 + v3) * u * u * u)
  ));

  if (pts.length >= 2) {
    // Catmull-Rom to Cubic Bezier: passes strictly through every data point
    const traceCatmull = () => {
      tensionCtx.moveTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        tensionCtx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
      }
    };

    const grad = tensionCtx.createLinearGradient(0, padT, 0, h - padB);
    grad.addColorStop(0, T().canvas.polyFill);
    grad.addColorStop(1, "transparent");
    tensionCtx.fillStyle = grad;
    tensionCtx.beginPath();
    traceCatmull();
    tensionCtx.lineTo(pts[pts.length - 1].x, h - padB);
    tensionCtx.lineTo(pts[0].x, h - padB);
    tensionCtx.closePath();
    tensionCtx.fill();

    tensionCtx.strokeStyle = T().canvas.polyStroke;
    tensionCtx.lineWidth = 1.6 * DPR;
    tensionCtx.beginPath();
    traceCatmull();
    tensionCtx.stroke();
  }

  const px = X(t), py = Y(curV);
  tensionCtx.strokeStyle = T().canvas.playhead;
  tensionCtx.lineWidth = 1.1 * DPR;
  tensionCtx.beginPath(); tensionCtx.moveTo(px, padT); tensionCtx.lineTo(px, h - padB); tensionCtx.stroke();

  tensionCtx.save();
  tensionCtx.shadowColor = T().canvas.polyStroke; tensionCtx.shadowBlur = 7 * DPR;
  tensionCtx.fillStyle = T().canvas.ink;
  tensionCtx.beginPath(); tensionCtx.arc(px, py, 3.4 * DPR, 0, Math.PI * 2); tensionCtx.fill();
  tensionCtx.restore();

  const meta = $("tensionMeta");
  if (meta) {
    const pct = Math.round(curV * 100);
    const d = L();
    const lvl = curV < 0.25 ? d.tenLow : curV < 0.55 ? d.tenMid : d.tenHigh;
    meta.textContent = `${pct}% · ${lvl}`;
  }
}
