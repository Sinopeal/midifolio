import { $, app } from "../state.js";
import { DPR, fit } from "./canvas-utils.js";
import { T } from "../ui/theme-manager.js";
import { noteFull, shortInt } from "../core/theory-analyzer.js";

const contourCv = $("contour"), contourCtx = contourCv.getContext("2d");

export function drawContour() {
  const { w, h } = fit(contourCv);
  contourCtx.clearRect(0, 0, w, h);
  const list = app.contourNotes;
  if (list.length < 2) return;
  const lo = Math.min(...list.map(n => n.midi)) - 2, hi = Math.max(...list.map(n => n.midi)) + 2;
  const padX = 16 * DPR, padTop = 16 * DPR, padBot = 16 * DPR, stepX = (w - padX * 2) / (list.length - 1);
  const yOf = m => h - padBot - ((m - lo) / (hi - lo || 1)) * (h - padTop - padBot);

  const pts = list.map((n, i) => ({ x: padX + i * stepX, y: yOf(n.midi), n }));

  // Soft gradient fill under curve (fades from old left -> rich right)
  const areaGrad = contourCtx.createLinearGradient(padX, 0, w - padX, 0);
  areaGrad.addColorStop(0, "transparent");
  areaGrad.addColorStop(1, T().canvas.polyFill);
  contourCtx.fillStyle = areaGrad;
  contourCtx.beginPath();
  pts.forEach((p, i) => i ? contourCtx.lineTo(p.x, p.y) : contourCtx.moveTo(p.x, p.y));
  contourCtx.lineTo(pts[pts.length - 1].x, h - padBot);
  contourCtx.lineTo(pts[0].x, h - padBot);
  contourCtx.closePath();
  contourCtx.fill();

  // Segment-by-segment opacity & stroke-width progression: older = fainter/thinner, recent = deeper/bolder
  for (let i = 1; i < pts.length; i++) {
    const ratio = i / (pts.length - 1); // 0..1
    contourCtx.save();
    contourCtx.globalAlpha = 0.22 + ratio * 0.78;
    contourCtx.strokeStyle = T().canvas.contourLine;
    contourCtx.lineWidth = (1.0 + ratio * 1.4) * DPR;
    contourCtx.beginPath();
    contourCtx.moveTo(pts[i - 1].x, pts[i - 1].y);
    contourCtx.lineTo(pts[i].x, pts[i].y);
    contourCtx.stroke();
    contourCtx.restore();
  }

  contourCtx.font = `${Math.round(8 * DPR)}px ui-monospace, Consolas, monospace`;
  contourCtx.textAlign = "center";
  pts.forEach((p, i) => {
    const ratio = i / (pts.length - 1);
    const isLast = i === pts.length - 1;
    contourCtx.save();
    contourCtx.globalAlpha = 0.3 + ratio * 0.7;
    if (isLast) { contourCtx.shadowColor = T().canvas.contourLine; contourCtx.shadowBlur = 8 * DPR; }
    contourCtx.fillStyle = isLast ? T().canvas.ink : T().canvas.contourLine;
    contourCtx.beginPath(); contourCtx.arc(p.x, p.y, (isLast ? 3.8 : 1.8 + ratio * 1.2) * DPR, 0, 7); contourCtx.fill();
    contourCtx.restore();

    contourCtx.save();
    contourCtx.globalAlpha = 0.45 + ratio * 0.55;
    contourCtx.fillStyle = T().canvas.dim;
    contourCtx.fillText(noteFull(p.n.midi), p.x, h - 3 * DPR);
    if (i > 0) {
      contourCtx.fillStyle = T().canvas.soft;
      contourCtx.fillText(shortInt(p.n.midi - pts[i - 1].n.midi), (p.x + pts[i - 1].x) / 2, Math.min(p.y, pts[i - 1].y) - 5 * DPR);
    }
    contourCtx.restore();
  });
}
