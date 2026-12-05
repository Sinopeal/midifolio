export const $ = id => document.getElementById(id);

export const app = {
  state: null,
  view: null,
  staffBars: 2.5,
  staffZoom: 1.0,
  soundMode: "grand-piano",
  speed: 0.75,
  mutedCh: new Set(),
  soloCh: null,
  playing: false,
  t0: 0,
  offset: 0,
  ctx: null,
  src: null,
  analyser: null,
  anL: null,
  anR: null,
  melodyPrev: null,
  contourNotes: [],
  draggedPanel: null,
  seek: () => {},
  updatePanels: () => {}
};

export function showToast(msg) {
  const box = $("toastBox");
  if (!box) return;
  box.textContent = msg;
  box.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => box.classList.remove("show"), 4500);
}

export function getPos() {
  if (!app.state) return 0;
  if (!app.playing) return Math.min(app.offset, app.state.duration);
  return Math.min(app.offset + (app.ctx.currentTime - app.t0) * app.speed, app.state.duration);
}

export function findBar(t) {
  if (!app.state) return 0;
  for (let i = app.state.bars.length - 1; i >= 0; i--) {
    if (t >= app.state.bars[i].t - 1e-6) return i;
  }
  return 0;
}
