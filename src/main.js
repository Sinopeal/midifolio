import { $, app, showToast, getPos, findBar } from "./state.js";
import { parseMidi } from "./core/midi-parser.js";
import { analyze, romanOf, TEMPLATES, pcName, noteFull, intervalText } from "./core/theory-analyzer.js";
import { renderPiece } from "./core/synth-engine.js";
import { initThemeStudio, refreshThemeSelect } from "./ui/theme-manager.js";
import { initWorkspaceLayout } from "./ui/workspace-layout.js";
import { L, currentLang, applyLanguage } from "./ui/i18n.js";
import { drawRoll, initRollView, resetView } from "./views/piano-roll.js";
import { drawWave, initWaveSeek } from "./views/waveform.js";
import { drawStaff, initStaffZoom, updateStaffMeta } from "./views/grand-staff.js";
import { buildKeyboard, markScaleKeys, drawChords, initChordClick } from "./views/keyboard.js";
import { buildTrackList, drawExpression } from "./views/expression-tracks.js";
import { buildFifths, markFifths } from "./views/circle-of-fifths.js";
import { drawContour } from "./views/melody-contour.js";
import { drawTension } from "./views/tension-curve.js";
import { drawMeters, drawBpmAndBeat } from "./views/meters.js";

const PASSACAGLIA_B64 = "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SAAAklJrYoJSAACSRmtegkYAAJJSa2SCUgAAkkVrXIJFAACSUWteglEAAJJPa2SCTwAAklFrXIJRAACSTWtggk0AAJJRa2KCUQAAkktrYoJLAACSUWtiglEAAJJKa1yCSgAAklFrXoJRAACSSGtkgkgAAJJRa2CCUQAAkkZrYIJGAACSUWteglEAAJJFa2KCRQAAklFrYIJRAACSQ2tegkMAAJJPa16CTwAAkk1rZIJNAACST2tggk8AAJJLa2CCSwAAkk9rYIJPAACSSmtggkoAAJJPa2KCTwAAkkhrXoJIAACST2tegk8AAJJGa2KCRgAAkk9rXoJPAACSRWtegkUAAJJPa2KCTwAAkkNrYIJDAACST2tmgk8AAJJFa1iCRQAAkk9rYoJPAACSTmtggk4AAJJMa2KCTAAAkk5rXoJOAACST2tggk8AAJJMa2KCTAAAkk5rYoJOAACST2tagk8AAJJKa2KCSgAAkkhrYoJIAACSSmtcgkoAAJJGa2KCRgAAkkhrYIJIAACSRWtggkUAAJJGa2iCRgAAkkNTVoJDAACSSlNigkoAAJJGU2CCRgAAkkpTXoJKAACSQ1NggkMAAJJKU2KCSgAAkkZTYoJGAACSSlNggkoAAJJDU1yCQwAAkklTYoJJAACSRlNggkYAAJJJU2CCSQAAkkNTYIJDAACSSVNegkkAAJJGU2KCRgAAkklTYIJJAACSQVNggkEAAJJIU2KCSAAAkkVTXoJFAACSSFNggkgAAJJBU2CCQQAAkkhTYoJIAACSRVNcgkUAAJJIU2qCSAAAkkFTVoJBAACSR1NggkcAAJJEU2CCRAAAkkdTYIJHAACSQVNggkEAAJJHU2CCRwAAkkRTYoJEAACSR1NkgkcAAJJAU1qCQAAAkkZTYIJGAACSQ1NkgkMAAJJGU2CCRgAAkkBXXoJAAACSRldegkYAAJJDV2KCQwAAkkZXZIJGAACSPldcgj4AAJJFV2KCRQAAkkJXYIJCAACSRVdigkUAAJI+W1yCPgAAkkZbYoJGAACSQ1tegkMAAJJGW2CCRgAAkj9bXoI/AACSRVtggkUAAJJDW2KCQwAAkkVbZoJFAACSPl9agj4AAJJFX2KCRQAAkkJfXoJCAACSRV9igkUAAJJGX1yCRgAAkkNfYoJDAACSQV9egkEAAJI/X2KCPwAAkj5fYoI+AIIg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";
const kbEl = $("keyboard"), playBtn = $("playBtn"), dropMask = $("dropMask");
const uiCache = new Map();
const setTxt = (el, v) => { if (el && uiCache.get(el) !== v) { uiCache.set(el, v); el.textContent = v; } };

let evIdx = 0, lastPos = -1, lastActSig = "", rafRunning = false;
const fmtTimeShort = s => { s = Math.max(0, s); return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0"); };

function chordAt(t) {
  if (!app.state) return null;
  const segs = app.state.segments; let lo = 0, hi = segs.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (t < segs[mid].start) hi = mid - 1;
    else if (t >= segs[mid].end) lo = mid + 1;
    else return segs[mid];
  }
  return null;
}
function bassAt(t) {
  let low = null;
  for (const x of app.state.notes) if (x.start <= t + 0.02 && x.end > t && (!low || x.midi < low.midi)) low = x;
  return low ? low.midi % 12 : null;
}
function pushEvents(t) {
  const n = app.state;
  if (!n || !n.events) return;
  if (t < lastPos - 0.25) { evIdx = 0; evlogEl.innerHTML = ""; }
  let added = 0;
  while (evIdx < n.events.length && n.events[evIdx].t <= t + 0.02) {
    const e = n.events[evIdx++], nn = e.n, ch = nn.ch || 0, status = e.on ? (0x90 | ch) : (0x80 | ch);
    const hex = [status, nn.midi, e.on ? nn.vel : 0].map(b => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");
    const row = document.createElement("div");
    row.className = "ev" + (e.on ? "" : " off");
    row.innerHTML = `<span>${hex}</span><span>${noteFull(nn.midi)}</span>`;
    evlogEl.appendChild(row);
    if (evlogEl.children.length > 5) evlogEl.firstChild.remove();
    if (++added > 24) break;
  }
  lastPos = t;
}

function refreshStaticMeta() {
  const n = app.state, d = L();
  if (!n) return;
  setTxt($("metaSub"), d.notesBars(n.notes.length, n.bars.length));
  setTxt($("keyVal"), n.keyName);
  setTxt($("keyAlt"), n.keyMinor ? d.minorKeys[n.keyIdx] : d.majorKeys[n.keyIdx]);
  updateStaffMeta();
}

function updatePanels(forceMelody = false) {
  const n = app.state, d = L();
  if (!n) return;
  const t = getPos();
  setTxt($("timeCur"), fmtTimeShort(t));
  setTxt($("timeTot"), "/ " + fmtTimeShort(n.duration));


  const bi = findBar(t), bar = n.bars[bi] || { t: 0, dur: 2, num: 4, den: 4, bpm: 120 };
  setTxt($("heroBar"), String(bi + 1).padStart(2, "0"));
  setTxt($("heroTotal"), "/ " + String(n.bars.length));
  setTxt($("bpmVal"), String(Math.round(bar.bpm)));
  setTxt($("bpmMeta"), "♩ = " + Math.round(bar.bpm));
  setTxt($("tsNum"), String(bar.num));
  setTxt($("tsDen"), String(bar.den));
  drawBpmAndBeat(bar, t, setTxt);

  const seg = chordAt(t);
  let disp = null;
  if (seg) {
    const bassPc = bassAt(t);
    disp = { root: seg.st.root, suf: seg.st.suf };
    if (disp.suf === "6" && bassPc != null && (bassPc - disp.root + 12) % 12 === 9) disp = { root: bassPc, suf: "m7" };
    const slash = bassPc != null && bassPc !== disp.root ? "/" + pcName(bassPc) : "";
    setTxt($("chordVal"), pcName(disp.root) + (disp.suf || "") + slash);
    setTxt($("romanVal"), romanOf(disp, n.keyIdx, n.keyMinor));
  }

  const act = n.notes.filter(x => x.start <= t + 0.02 && x.end > t);
  const uniq = [...new Set(act.map(x => x.midi))].sort((a, b) => a - b);
  const dotSig = uniq.join(",");
  if (dotSig !== lastActSig) {
    lastActSig = dotSig;
    $("chordDots").innerHTML = uniq.length
      ? uniq.slice(0, 7).map(m => `<span class="tone-item"><i class="tone-dot"></i><span>${noteFull(m)}</span></span>`).join("")
      : `<span class="tone-item"><i class="tone-dot dim"></i><span>—</span></span>`;
    const steps = n.keyMinor ? [0,2,3,5,7,8,10] : [0,2,4,5,7,9,11];
    const scaleSet = new Set(steps.map(s => (n.keyIdx + s) % 12));
    for (const el of kbEl.children) {
      const m = +el.dataset.midi;
      const on = uniq.includes(m);
      el.classList.toggle("on", on);
      el.classList.toggle("out-scale", on && !scaleSet.has(m % 12));
    }
  }

  if (act.length) {
    const top = act.reduce((a, b) => (a.midi > b.midi ? a : b));
    const changed = !app.melodyPrev || app.melodyPrev.start !== top.start || app.melodyPrev.midi !== top.midi;
    if (changed || forceMelody) {
      if (changed) {
        if (app.melodyPrev) app.contourNotes.push(top);
        else app.contourNotes.push(top);
        if (app.contourNotes.length > 10) app.contourNotes.shift();
      }
      if (app.contourNotes.length >= 2) {
        const prev = app.contourNotes[app.contourNotes.length - 2], cur = app.contourNotes[app.contourNotes.length - 1];
        const diff = Math.abs(cur.midi - prev.midi);
        setTxt($("intervalVal"), intervalText(prev.midi, cur.midi));
        setTxt($("melMotion"), diff <= 2 ? d.stepwise : diff <= 4 ? d.skip : d.leap);
        setTxt($("melPair"), `${noteFull(prev.midi)} → ${noteFull(cur.midi)}`);
      } else {
        setTxt($("intervalVal"), noteFull(top.midi));
        setTxt($("melMotion"), d.onset);
        setTxt($("melPair"), noteFull(top.midi));
      }
      const deg = ((top.midi % 12) - n.keyIdx + 12) % 12;
      const sIdx = (n.keyMinor ? [0,2,3,5,7,8,10] : [0,2,4,5,7,9,11]).indexOf(deg);
      setTxt($("melDeg"), sIdx >= 0 ? d.scaleDeg(sIdx + 1, d.degNames[sIdx]) : d.passingTone);
      setTxt($("melFunc"), disp && (top.midi % 12 === disp.root) ? d.chordRoot : d.chordTone);
      app.melodyPrev = top;
      drawContour();
    }
  }

  const activePcs = disp ? (TEMPLATES.find(x => x[0] === disp.suf)?.[1] || [0,4,7]).map(i => (disp.root + i) % 12) : [];
  const uniqPcs = [...new Set(activePcs)];
  markFifths(disp, uniqPcs);


}
app.updatePanels = updatePanels;

function play() {
  if (!app.state || !app.state.buffer) return;
  if (app.ctx) { try { app.ctx.close(); } catch {} }
  app.ctx = new AudioContext();
  if (app.ctx.state === "suspended") app.ctx.resume();
  app.src = app.ctx.createBufferSource();
  app.src.buffer = app.state.buffer;
  app.analyser = app.ctx.createAnalyser(); app.analyser.fftSize = 512; app.analyser.smoothingTimeConstant = 0.75;
  app.anL = app.ctx.createAnalyser(); app.anL.fftSize = 512;
  app.anR = app.ctx.createAnalyser(); app.anR.fftSize = 512;
  const splitter = app.ctx.createChannelSplitter(2);
  app.src.connect(app.analyser); app.analyser.connect(app.ctx.destination);
  app.src.connect(splitter); splitter.connect(app.anL, 0); splitter.connect(app.anR, 1);
  app.src.playbackRate.value = app.speed;
  app.src.start(0, app.offset);
  app.t0 = app.ctx.currentTime; app.playing = true;
  playBtn.textContent = L().pause;
}
function pause() {
  if (!app.state) return;
  if (app.playing) { app.offset = getPos(); app.playing = false; }
  if (app.ctx) { try { app.ctx.close(); } catch {} app.ctx = null; app.src = null; }
  playBtn.textContent = L().play;
}
app.seek = t => {
  if (!app.state) return;
  app.offset = Math.max(0, Math.min(app.state.duration, t));
  if (app.playing) { const p = app.offset; app.playing = false; if (app.ctx) { try { app.ctx.close(); } catch {} app.ctx = null; } app.offset = p; play(); }
  else updatePanels();
};

function startLoop() {
  if (rafRunning) return;
  rafRunning = true;
  const loop = () => {
    requestAnimationFrame(loop);
    if (!app.state) return;
    if (app.playing && app.ctx && getPos() >= app.state.duration - 0.02) { pause(); app.offset = 0; }
    updatePanels();
    if (app.playing && app.view && app.state && app.view.t1 < app.state.duration - 0.05) {
      const t = getPos(), span = app.view.t1 - app.view.t0;
      if (t > app.view.t0 + span * 0.85) {
        app.view.t0 = Math.max(0, Math.min(app.state.duration - span, t - span * 0.2));
        app.view.t1 = app.view.t0 + span;
      }
    }
    drawRoll(); drawWave(); drawStaff(); drawChords(); drawMeters(); drawContour(); drawTension(); drawExpression();
  };
  requestAnimationFrame(loop);
}

async function loadArrayBuffer(buf, name) {
  pause(); app.offset = 0;
  try {
    const an = analyze(parseMidi(buf));
    app.state = an; app.state.name = name;
    app.view = null; resetView(app.state);
    app.melodyPrev = null; app.contourNotes = [];
    evIdx = 0; lastPos = -1; lastActSig = ""; app.mutedCh.clear(); app.soloCh = null;
    const evs = [];
    for (const nn of an.notes) { evs.push({ t: nn.start, on: true, n: nn }); evs.push({ t: nn.end, on: false, n: nn }); }
    evs.sort((a, b) => a.t - b.t); an.events = evs;

    setTxt($("topFileBadge"), name); setTxt($("metaFile"), name);
    refreshStaticMeta();

    const seed = [];
    for (const nt of an.notes) if (!seed.length || nt.start - seed[seed.length - 1].start >= 0.08) { seed.push(nt); if (seed.length >= 8) break; }
    app.contourNotes = seed;

    await renderPiece(app.soundMode);
    setTxt($("metaSR"), `${app.state.buffer.sampleRate.toLocaleString("en-US")} Hz  32-bit`);
    markScaleKeys(); buildTrackList(reRenderAudio); updatePanels(true); drawContour(); startLoop();
  } catch (e) { showToast(L().toastLoadFail + (e && e.message ? e.message : e)); }
}

async function reRenderAudio() {
  if (!app.state) return;
  const wasPlaying = app.playing, cur = getPos();
  if (wasPlaying) pause();
  await renderPiece(app.soundMode);
  app.offset = cur;
  if (wasPlaying) play();
}

function loadEmbeddedExample() {
  const bin = atob(PASSACAGLIA_B64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  loadArrayBuffer(bytes.buffer, "Passacaglia (G minor)");
}

playBtn.addEventListener("click", () => app.state ? (app.playing ? pause() : play()) : showToast(L().toastNoMidi));
window.addEventListener("keydown", e => {
  if (e.code !== "Space" || /^(INPUT|TEXTAREA|BUTTON)$/.test(e.target.tagName)) return;
  e.preventDefault(); app.playing ? pause() : play();
});
$("openBtn").addEventListener("click", () => $("fileInput").click());
$("fileInput").addEventListener("change", e => { const f = e.target.files && e.target.files[0]; if (f) f.arrayBuffer().then(b => loadArrayBuffer(b, f.name)); });
$("exampleBtn").addEventListener("click", loadEmbeddedExample);
$("soundSelect").addEventListener("change", async e => {
  app.soundMode = e.target.value;
  try { localStorage.setItem("mtp.v3.sound", app.soundMode); } catch {}
  if (!app.state) return;
  const wasPlaying = app.playing, cur = getPos();
  if (wasPlaying) pause();
  await renderPiece(app.soundMode);
  app.offset = cur;
  if (wasPlaying) play();
  showToast(L().toastSoundChanged + (L().soundNames[app.soundMode] || app.soundMode));
});
try {
  const savedSound = localStorage.getItem("mtp.v3.sound");
  if (savedSound && ["grand-piano","harpsichord","electric-piano"].includes(savedSound) && $("soundSelect")) { app.soundMode = savedSound; $("soundSelect").value = savedSound; }
} catch {}
$("speedSelect").addEventListener("change", e => {
  const spd = parseFloat(e.target.value) || 1.0;
  if (app.playing && app.ctx && app.src) {
    app.offset = getPos();
    app.t0 = app.ctx.currentTime;
    app.speed = spd;
    app.src.playbackRate.value = spd;
  } else {
    app.speed = spd;
  }
});
$("langBtn").addEventListener("click", () => {
  applyLanguage(currentLang === "zh" ? "en" : "zh", {
    onLanguageChange: () => { refreshThemeSelect(); refreshStaticMeta(); buildTrackList(reRenderAudio); updatePanels(true); drawContour(); }
  });
});

const isFileDrag = e => !app.draggedPanel && e.dataTransfer && e.dataTransfer.types && [...e.dataTransfer.types].includes("Files");
document.addEventListener("dragenter", e => { if (isFileDrag(e)) { e.preventDefault(); dropMask.classList.add("show"); } });
document.addEventListener("dragover", e => { if (isFileDrag(e)) { e.preventDefault(); dropMask.classList.add("show"); } });
dropMask.addEventListener("dragleave", e => { e.preventDefault(); dropMask.classList.remove("show"); });
dropMask.addEventListener("drop", e => {
  e.preventDefault(); dropMask.classList.remove("show");
  if (app.draggedPanel) return;
  const f = e.dataTransfer.files && e.dataTransfer.files[0];
  if (f) f.arrayBuffer().then(b => loadArrayBuffer(b, f.name));
});

initThemeStudio(drawContour);
initWorkspaceLayout();
initRollView();
initStaffZoom();
initWaveSeek();
initChordClick();
buildKeyboard();
buildFifths();
applyLanguage(currentLang, {
  onLanguageChange: () => { refreshThemeSelect(); refreshStaticMeta(); }
});
loadEmbeddedExample();
