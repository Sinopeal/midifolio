import { $, app, showToast } from "../state.js";
import { L } from "./i18n.js";

export const BUILTIN_THEMES = {
  "cyber-slate": {
    id: "cyber-slate",
    name: "Default · Cyber Slate",
    author: "Built-in",
    css: {
      "--paper": "#080d14", "--surface": "rgba(13, 20, 30, 0.88)", "--surface-solid": "#111a26",
      "--ink": "#e6f2fa", "--ink-soft": "#9cb4ca", "--dim": "#6e859e", "--faint": "#2f4054",
      "--line": "rgba(94, 230, 193, 0.16)", "--line-strong": "rgba(94, 230, 193, 0.36)",
      "--accent": "#5ee6c1", "--accent-light": "rgba(94, 230, 193, 0.12)", "--accent-mid": "#4aa8ff",
      "--grid-line": "rgba(94, 230, 193, 0.045)",
      "--key-white": "#dce8f4", "--key-white-border": "#4a5f78",
      "--key-black": "#0a0f16", "--key-on-w": "#5ee6c1", "--key-on-b": "#34b897"
    },
    canvas: {
      ink: "#e6f2fa", soft: "#9cb4ca", dim: "#6e859e", faint: "rgba(94,230,193,0.16)",
      gridMajor: "rgba(94,230,193,0.18)", gridMinor: "rgba(122,160,200,0.07)",
      noteFill: "#2a4a6b", noteStroke: "#4aa8ff", noteActive: "#5ee6c1", noteHalo: "rgba(94,230,193,0.28)",
      playhead: "#5ee6c1", wavePlayed: "#5ee6c1", waveUnplayed: "#2d4054", waveScrub: "rgba(94,230,193,0.16)",
      staffLine: "rgba(180,220,240,0.28)", chordActiveBg: "rgba(94,230,193,0.24)", chordBg: "rgba(255,255,255,0.03)",
      contourLine: "#5ee6c1", specBar: "rgba(94,230,193,0.35)", specBarActive: "#5ee6c1",
      polyFill: "rgba(94,230,193,0.22)", polyStroke: "#5ee6c1", fifthsPillBg: "#5ee6c1", fifthsPillText: "#080d14"
    }
  },
  "paper-blueprint": {
    id: "paper-blueprint",
    name: "Paper Blueprint",
    author: "Built-in",
    css: {
      "--paper": "#f3f2ee", "--surface": "rgba(250, 249, 245, 0.84)", "--surface-solid": "#faf9f5",
      "--ink": "#1a1d21", "--ink-soft": "#4e555e", "--dim": "#7b828c", "--faint": "#b4b9c0",
      "--line": "rgba(26, 29, 33, 0.13)", "--line-strong": "rgba(26, 29, 33, 0.28)",
      "--accent": "#3b4d63", "--accent-light": "rgba(59, 77, 99, 0.14)", "--accent-mid": "#5c718a",
      "--grid-line": "rgba(26, 29, 33, 0.032)",
      "--key-white": "#fcfbf7", "--key-white-border": "rgba(26, 29, 33, 0.22)",
      "--key-black": "#1a1d21", "--key-on-w": "#8da2b8", "--key-on-b": "#3b4d63"
    },
    canvas: {
      ink: "#1a1d21", soft: "#4e555e", dim: "#6e747c", faint: "rgba(26,29,33,0.14)",
      gridMajor: "rgba(26,29,33,0.16)", gridMinor: "rgba(26,29,33,0.07)",
      noteFill: "#b5bcc5", noteStroke: "#5c6773", noteActive: "#3b4d63", noteHalo: "rgba(59,77,99,0.22)",
      playhead: "#1a1d21", wavePlayed: "#1a1d21", waveUnplayed: "#9ca3ad", waveScrub: "rgba(59,77,99,0.18)",
      staffLine: "rgba(26,29,33,0.34)", chordActiveBg: "#d6dde6", chordBg: "rgba(26,29,33,0.035)",
      contourLine: "#3b4d63", specBar: "rgba(26,29,33,0.28)", specBarActive: "#1a1d21",
      polyFill: "rgba(59,77,99,0.20)", polyStroke: "#3b4d63", fifthsPillBg: "#1a1d21", fifthsPillText: "#faf9f5"
    }
  },
  "warm-manuscript": {
    id: "warm-manuscript",
    name: "Warm Manuscript",
    author: "Built-in",
    css: {
      "--paper": "#f4ead5", "--surface": "rgba(248, 240, 222, 0.88)", "--surface-solid": "#faf3e3",
      "--ink": "#2c1e16", "--ink-soft": "#5c4233", "--dim": "#876d5c", "--faint": "#cbb9a4",
      "--line": "rgba(70, 44, 28, 0.16)", "--line-strong": "rgba(70, 44, 28, 0.34)",
      "--accent": "#8c3b2b", "--accent-light": "rgba(140, 59, 43, 0.14)", "--accent-mid": "#a65442",
      "--grid-line": "rgba(92, 66, 51, 0.04)",
      "--key-white": "#fdf8ec", "--key-white-border": "rgba(70, 44, 28, 0.25)",
      "--key-black": "#2c1e16", "--key-on-w": "#c97b63", "--key-on-b": "#8c3b2b"
    },
    canvas: {
      ink: "#2c1e16", soft: "#5c4233", dim: "#876d5c", faint: "rgba(70,44,28,0.15)",
      gridMajor: "rgba(70,44,28,0.2)", gridMinor: "rgba(70,44,28,0.08)",
      noteFill: "#c2ab96", noteStroke: "#704d38", noteActive: "#8c3b2b", noteHalo: "rgba(140,59,43,0.22)",
      playhead: "#8c3b2b", wavePlayed: "#2c1e16", waveUnplayed: "#bfa992", waveScrub: "rgba(140,59,43,0.16)",
      staffLine: "rgba(70,44,28,0.36)", chordActiveBg: "#e5cbb9", chordBg: "rgba(70,44,28,0.04)",
      contourLine: "#8c3b2b", specBar: "rgba(70,44,28,0.28)", specBarActive: "#8c3b2b",
      polyFill: "rgba(140,59,43,0.20)", polyStroke: "#8c3b2b", fifthsPillBg: "#8c3b2b", fifthsPillText: "#faf3e3"
    }
  }
};

let customThemes = {};
try { customThemes = JSON.parse(localStorage.getItem("mtp.v2.customThemes") || "{}"); } catch {}
let bgOverrides = {};
try { bgOverrides = JSON.parse(localStorage.getItem("mtp.v4.bgOverrides") || "{}"); } catch {}
export let activeThemeId = "paper-blueprint";
try {
  const saved = localStorage.getItem("mtp.v4.theme");
  if (saved && (BUILTIN_THEMES[saved] || customThemes[saved])) activeThemeId = saved;
} catch {}

function getThemes() { return { ...BUILTIN_THEMES, ...customThemes }; }
export function T() {
  const all = getThemes();
  const base = all[activeThemeId] || BUILTIN_THEMES["paper-blueprint"];
  if (bgOverrides[base.id]) base.background = bgOverrides[base.id];
  return base;
}

export function refreshThemeSelect() {
  const sel = $("themeSelect");
  if (!sel) return;
  const all = getThemes(), names = L().themeNames || {};
  sel.innerHTML = Object.values(all).map(t => `<option value="${t.id}">${names[t.id] || t.name}</option>`).join("");
  sel.value = all[activeThemeId] ? activeThemeId : "paper-blueprint";
}

export function applyTheme(id) {
  const all = getThemes();
  const theme = all[id] || BUILTIN_THEMES["paper-blueprint"];
  activeThemeId = theme.id;
  const root = document.documentElement;
  for (const [k, v] of Object.entries(theme.css || {})) root.style.setProperty(k, v);
  const bg = bgOverrides[theme.id] || theme.background || {};
  const bgLayer = $("bgImageLayer");
  const surfAlpha = bg.surfaceOpacity != null ? bg.surfaceOpacity : 0.86;
  const solidHex = (theme.css && theme.css["--surface-solid"]) || "#faf9f5";
  if (/^#[0-9a-fA-F]{6}$/.test(solidHex)) {
    const r = parseInt(solidHex.slice(1, 3), 16), g = parseInt(solidHex.slice(3, 5), 16), b = parseInt(solidHex.slice(5, 7), 16);
    root.style.setProperty("--surface", `rgba(${r}, ${g}, ${b}, ${surfAlpha})`);
  }
  if (bgLayer) {
    bgLayer.style.backgroundImage = bg.image ? `url("${bg.image.replace(/"/g, '%22')}")` : "none";
    bgLayer.style.backgroundSize = bg.size || "cover";
    bgLayer.style.backgroundRepeat = bg.size === "auto" ? "repeat" : "no-repeat";
    bgLayer.style.opacity = bg.opacity != null ? String(bg.opacity) : "0.35";
  }
  try { localStorage.setItem("mtp.v4.theme", activeThemeId); } catch {}
  if (app.state) {
    app.state._fifthsSig = "";
    app.state._polySig = "";
    app.updatePanels();
  }
  refreshThemeSelect();
}

export function initThemeStudio(onRedrawContour) {
  window.MTPTheme = {
    register(themeObj) {
      if (!themeObj || !themeObj.id || !themeObj.css || !themeObj.canvas) throw new Error("Theme requires { id, name, css, canvas }");
      customThemes[themeObj.id] = themeObj;
      try { localStorage.setItem("mtp.v2.customThemes", JSON.stringify(customThemes)); } catch {}
      applyTheme(themeObj.id);
      return themeObj.id;
    },
    apply: applyTheme,
    list: () => Object.values(getThemes()).map(t => ({ id: t.id, name: t.name, author: t.author || "Custom" })),
    current: () => JSON.parse(JSON.stringify(T())),
    exportJson: () => JSON.stringify(T(), null, 2),
    importJson(jsonStr) {
      const obj = typeof jsonStr === "string" ? JSON.parse(jsonStr) : jsonStr;
      if (!obj.id) obj.id = "custom-" + Date.now().toString(36);
      if (!obj.name) obj.name = obj.id;
      return this.register(obj);
    }
  };

  applyTheme(activeThemeId);
  $("themeSelect").addEventListener("change", e => applyTheme(e.target.value));

  const modal = $("themeModal"), grid = $("tokenGrid"), jsonBox = $("themeJsonBox");
  function renderStudio() {
    const cur = T(), d = L();
    const EDITABLE_TOKENS = [
      ["css", "--paper", d.tokPaper], ["css", "--ink", d.tokInk],
      ["css", "--accent", d.tokAccent], ["css", "--dim", d.tokDim],
      ["canvas", "noteFill", d.tokNoteFill], ["canvas", "noteActive", d.tokNoteActive],
      ["canvas", "playhead", d.tokPlayhead], ["canvas", "polyStroke", d.tokPoly]
    ];
    jsonBox.value = safeJsonForBox(cur);
    grid.innerHTML = "";
    EDITABLE_TOKENS.forEach(([group, key, label]) => {
      const val = cur[group][key];
      const hex = /^#[0-9a-fA-F]{6}$/.test(val) ? val : "#5ee6c1";
      const row = document.createElement("label");
      row.className = "token-item";
      row.innerHTML = `<span>${label}</span><input type="color" value="${hex}">`;
      const inp = row.querySelector("input");
      inp.addEventListener("input", () => {
        cur[group][key] = inp.value;
        if (group === "css") document.documentElement.style.setProperty(key, inp.value);
        else T()[group][key] = inp.value;
        jsonBox.value = safeJsonForBox(cur);
        if (app.state) { app.state._fifthsSig = ""; app.state._polySig = ""; app.updatePanels(); onRedrawContour(); }
      });
      grid.appendChild(row);
    });
  }

  const syncBgInputs = () => {
    const bg = T().background || {};
    $("bgImgUrl").value = bg.image && !bg.image.startsWith("data:") ? bg.image : (bg.image ? "(local image)" : "");
    $("bgImgSize").value = bg.size || "cover";
    $("bgImgOpacity").value = Math.round((bg.opacity != null ? bg.opacity : 0.35) * 100);
    if ($("surfaceOpacity")) $("surfaceOpacity").value = Math.round((bg.surfaceOpacity != null ? bg.surfaceOpacity : 0.86) * 100);
  };
  const safeJsonForBox = cur => {
    const copy = JSON.parse(JSON.stringify(cur));
    if (copy.background && copy.background.image && copy.background.image.length > 300) {
      copy.background.image = copy.background.image.slice(0, 64) + "...(truncated-data-uri)";
    }
    return JSON.stringify(copy, null, 2);
  };
  const updateBg = patch => {
    const cur = T();
    const nextBg = { ...(cur.background || { size: "cover", opacity: 0.35 }), ...patch };
    cur.background = nextBg;
    bgOverrides[cur.id] = nextBg;
    try { localStorage.setItem("mtp.v4.bgOverrides", JSON.stringify(bgOverrides)); } catch {}
    applyTheme(cur.id);
    jsonBox.value = safeJsonForBox(cur);
  };

  $("uploadBgImgBtn").addEventListener("click", () => $("bgImgFile").click());
  $("bgImgFile").addEventListener("change", e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const curOp = T().background?.opacity;
      updateBg({ image: reader.result, opacity: curOp != null ? curOp : 0.35 });
      syncBgInputs();
      showToast(L().toastBgSet + f.name);
    };
    reader.readAsDataURL(f);
    e.target.value = "";
  });
  $("bgImgUrl").addEventListener("change", e => { const v = e.target.value.trim(); if (v && v !== "(local image)") updateBg({ image: v }); });
  $("bgImgSize").addEventListener("change", e => updateBg({ size: e.target.value }));
  // Fast zero-lag opacity preview on input, persist only on change!
  $("bgImgOpacity").addEventListener("input", e => {
    const bgLayer = $("bgImageLayer");
    if (bgLayer) bgLayer.style.opacity = String(+e.target.value / 100);
  });
  $("bgImgOpacity").addEventListener("change", e => updateBg({ opacity: +e.target.value / 100 }));
  if ($("surfaceOpacity")) {
    $("surfaceOpacity").addEventListener("input", e => {
      const solidHex = T().css["--surface-solid"] || "#faf9f5";
      if (/^#[0-9a-fA-F]{6}$/.test(solidHex)) {
        const r = parseInt(solidHex.slice(1, 3), 16), g = parseInt(solidHex.slice(3, 5), 16), b = parseInt(solidHex.slice(5, 7), 16);
        document.documentElement.style.setProperty("--surface", `rgba(${r}, ${g}, ${b}, ${+e.target.value / 100})`);
      }
    });
    $("surfaceOpacity").addEventListener("change", e => updateBg({ surfaceOpacity: +e.target.value / 100 }));
  }
  $("bgClearBtn").addEventListener("click", () => { updateBg({ image: "" }); syncBgInputs(); });

  $("themeStudioBtn").addEventListener("click", () => { renderStudio(); syncBgInputs(); modal.classList.add("show"); });
  $("closeThemeModal").addEventListener("click", () => modal.classList.remove("show"));
  modal.addEventListener("click", e => { if (e.target === modal) modal.classList.remove("show"); });

  $("importThemeJsonBtn").addEventListener("click", () => {
    try { window.MTPTheme.importJson(jsonBox.value); renderStudio(); showToast(L().toastThemeApplied); }
    catch (e) { showToast(L().toastJsonErr + e.message); }
  });
  $("saveCustomThemeBtn").addEventListener("click", () => {
    try {
      const obj = JSON.parse(jsonBox.value);
      if (BUILTIN_THEMES[obj.id]) { obj.id = "custom-" + Date.now().toString(36).slice(-4); obj.name = (obj.name || "Custom") + " (Custom)"; }
      window.MTPTheme.register(obj); renderStudio(); showToast(L().toastThemeSaved + obj.name);
    } catch (e) { showToast(L().toastJsonErr + e.message); }
  });
  $("downloadThemeBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(T(), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (T().id || "custom") + ".theme.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $("importThemeFileBtn").addEventListener("click", () => $("importThemeFile").click());
  $("importThemeFile").addEventListener("change", e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    f.text().then(txt => { window.MTPTheme.importJson(txt); renderStudio(); showToast(L().toastThemeApplied); })
      .catch(err => showToast(L().toastLoadFail + err.message));
  });
}
