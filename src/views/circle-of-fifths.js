import { $, app } from "../state.js";
import { T } from "../ui/theme-manager.js";
import { pcName } from "../core/theory-analyzer.js";

const CIRCLE_MAJ = ["C","G","D","A","E","B","F♯","D♭","A♭","E♭","B♭","F"];
const CIRCLE_MIN = ["Am","Em","Bm","F♯m","C♯m","G♯m","E♭m","B♭m","Fm","Cm","Gm","Dm"];
const CIRCLE_PCS = [0,7,2,9,4,11,6,1,8,3,10,5];
const CIRCLE_MIN_PCS = [9,4,11,6,1,8,3,10,5,0,7,2];

export function buildFifths() {
  const svg = $("fifths"), cx = 130, cy = 110, rOut = 92, rMaj = 76, rMin = 51, rIn = 35;
  let s = `<circle cx="${cx}" cy="${cy}" r="${rOut}" fill="none" stroke="rgba(26,29,33,0.22)" stroke-width="1"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${rIn}" fill="none" stroke="rgba(26,29,33,0.22)" stroke-width="1"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="64" fill="none" stroke="rgba(26,29,33,0.08)" stroke-width="1"/>`;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const mx = cx + Math.cos(a) * rMaj, my = cy + Math.sin(a) * rMaj;
    const nx = cx + Math.cos(a) * rMin, ny = cy + Math.sin(a) * rMin;
    const dx = cx + Math.cos(a) * (rOut + 8), dy = cy + Math.sin(a) * (rOut + 8);
    s += `<circle class="f-dot" data-pc="${CIRCLE_PCS[i]}" cx="${dx}" cy="${dy}" r="2.2" fill="rgba(26,29,33,0.15)"/>`;
    s += `<g class="f-maj" data-pc="${CIRCLE_PCS[i]}"><rect x="${mx - 14}" y="${my - 9}" width="28" height="18" rx="4" fill="transparent"/><text x="${mx}" y="${my + 3.5}" text-anchor="middle" font-size="10.5" fill="#4e555e" font-weight="500">${CIRCLE_MAJ[i]}</text></g>`;
    s += `<g class="f-min" data-pc="${CIRCLE_MIN_PCS[i]}"><rect x="${nx - 14}" y="${ny - 8}" width="28" height="16" rx="4" fill="transparent"/><text x="${nx}" y="${ny + 3}" text-anchor="middle" font-size="8.5" fill="#7b828c">${CIRCLE_MIN[i]}</text></g>`;
  }
  s += `<text id="fifthsCenter" x="${cx}" y="${cy + 5}" text-anchor="middle" font-family="Georgia,serif" font-size="18" font-weight="700" fill="currentColor">♮0</text>`;
  svg.innerHTML = s;
}

export function markFifths(disp, activePcs) {
  if (!app.state) return;
  const sig = app.state.keyIdx + ":" + app.state.keyMinor + "|" + (disp ? disp.root : "-") + "|" + activePcs.join(",");
  if (app.state._fifthsSig === sig) return;
  app.state._fifthsSig = sig;
  const svg = $("fifths");

  svg.querySelectorAll(".f-maj").forEach(g => {
    const isKey = !app.state.keyMinor && +g.dataset.pc === app.state.keyIdx;
    g.querySelector("rect").setAttribute("fill", isKey ? T().canvas.fifthsPillBg : "transparent");
    g.querySelector("text").setAttribute("fill", isKey ? T().canvas.fifthsPillText : T().canvas.soft);
    g.querySelector("text").setAttribute("font-weight", isKey ? "700" : "500");
  });
  svg.querySelectorAll(".f-min").forEach(g => {
    const isKey = app.state.keyMinor && +g.dataset.pc === app.state.keyIdx;
    g.querySelector("rect").setAttribute("fill", isKey ? T().canvas.fifthsPillBg : "transparent");
    g.querySelector("text").setAttribute("fill", isKey ? T().canvas.fifthsPillText : T().canvas.dim);
    g.querySelector("text").setAttribute("font-weight", isKey ? "700" : "400");
  });
  svg.querySelectorAll(".f-dot").forEach(d => {
    const on = activePcs.includes(+d.dataset.pc);
    d.setAttribute("fill", on ? T().canvas.ink : T().canvas.faint);
    d.setAttribute("r", on ? "3.0" : "2.0");
  });
  const sf = app.state.sfCount || 0, sfTxt = sf === 0 ? "♮0" : sf > 0 ? `♯${sf}` : `♭${Math.abs(sf)}`;
  $("fifthsCenter").textContent = sfTxt;
  $("keySigBadge").textContent = sfTxt;
  $("fifthsMeta").textContent = disp ? pcName(disp.root) + (disp.suf || "") : app.state.keyName;
}
