import { $, app } from "../state.js";

const DICT = {
  zh: {
    brandSub: "Passacaglia · G minor",
    play: "▶ 播放",
    pause: "⏸ 暂停",
    loadSample: "示例 · Passacaglia",
    openMidi: "打开 .mid…",
    fitAll: "全曲",
    themeStudio: "主题",
    resetLayout: "↺ 重置布局",
    langBtn: "中 / EN",
    dropPrompt: "松开以载入 .mid / .midi 文件",
    dropInsert: "▸ 插入到此处 ◂",
    dragTip: "全局拖动调整位置",
    resizeTip: "上下拖动调整高度",
    rollTitle: "钢琴卷帘",
    rollTip: "滚轮缩放时间轴 · Shift+滚轮缩放音高 · 右键/Alt拖动平移 · 点击定位",
    waveTip: "点击或拖动定位播放位置",
    staffTitle: "实时大谱表",
    staffTip: "滚轮缩放小节范围 · Shift+滚轮缩放谱表大小",
    staffUnit: "小节",
    chordsTip: "点击和弦区块跳转到对应位置",
    fifthsTitle: "五度圈",
    keyTitle: "调性",
    chordTitle: "和弦",
    melodyTitle: "旋律轮廓",
    bpmTitle: "速度 BPM",
    tsTitle: "拍号",
    tensionTitle: "和声张力曲线",
    tenLow: "协和", tenMid: "中等", tenHigh: "紧张",
    speedLabel: "倍速",
    exprTitle: "力度踏板与音轨",
    speedTitle: "播放速度",
    gmPiano: "钢琴", gmHarpsi: "羽管键琴", gmBell: "钟琴", gmOrgan: "风琴", gmGuitar: "吉他", gmBass: "贝斯", gmStrings: "弦乐", gmWind: "管乐", gmSynth: "合成", gmDrums: "鼓组",
    modalTitle: "主题工坊 · 二次开发接口 (MTPTheme)",
    modalDesc: "实时调整当前主题色板，或导出 / 导入 .theme.json。二次开发者可通过 window.MTPTheme.register(themeObj) 注册主题。",
    bgTitle: "背景图片设置 (支持本地上传或图片 URL)",
    bgUpload: "上传背景图…",
    bgUrlPlaceholder: "或输入图片 URL (https://...)",
    bgCover: "铺满 (cover)",
    bgContain: "完整包含 (contain)",
    bgRepeat: "平铺 (repeat)",
    bgOpacity: "背景图透明度",
    surfOpacity: "卡片透明度",
    bgClear: "清除",
    jsonPlaceholder: "在此粘贴自定义主题 JSON 并点击“应用文本框 JSON”...",
    importFile: "导入 .json",
    applyJson: "应用文本框 JSON",
    downloadJson: "下载 .theme.json",
    saveTheme: "保存为自定义主题",
    tokPaper: "背景底色", tokInk: "主文字", tokAccent: "强调色", tokDim: "次要文字",
    tokNoteFill: "音符底色", tokNoteActive: "激活音符", tokPlayhead: "播放头", tokPoly: "雷达线色",
    unloaded: "未载入文件",
    notesBars: (n, b) => `${n} 音符 · ${b} 小节`,
    beatOf: (c, n) => `第 ${c}/${n} 拍`,
    onset: "起音",
    stepwise: "级进",
    skip: "跳进",
    leap: "跳跃进行",
    samePitch: "同音保持",
    up: "上行",
    down: "下行",
    chordRoot: "和声音 · 根音",
    chordTone: "和声音 / 旋律音",
    passingTone: "经过音 / 变化音",
    scaleDeg: (i, name) => `音阶第${i}音 · ${name}`,
    degNames: ["主音", "上主音", "中音", "下属音", "属音", "下中音", "导音"],
    intervals: ["同度","小二度","大二度","小三度","大三度","纯四度","增四度","纯五度","小六度","大六度","小七度","大七度","纯八度","小九度","大九度"],
    shortInt: ["同","小2","大2","小3","大3","纯4","增4","纯5","小6","大6","小7","大7","纯8","小9","大9"],
    majorKeys: ["C大调","D♭大调","D大调","E♭大调","E大调","F大调","F♯大调","G大调","A♭大调","A大调","B♭大调","B大调"],
    minorKeys: ["C小调","C♯小调","D小调","E♭小调","E小调","F小调","F♯小调","G小调","G♯小调","A小调","B♭小调","B小调"],
    majorMode: "大调",
    minorMode: "小调",
    toastReset: "已重置面板布局与尺寸",
    toastLoadFail: "载入失败：",
    toastNoMidi: "请先载入一个 MIDI 文件",
    toastThemeApplied: "已导入并应用自定义主题",
    toastThemeSaved: "已保存为自定义主题：",
    toastJsonErr: "JSON 格式错误：",
    toastBgSet: "已设置背景图片：",
    soundTitle: "音色",
    soundNames: {
      "grand-piano": "三角钢琴",
      "harpsichord": "羽管键琴",
      "electric-piano": "电钢琴",
      "auto-midi": "🎻 原曲多乐器",
      "classic": "〰 极简合成"
    },
    toastSoundChanged: "已切换播放音色：",
    themeNames: {
      "paper-blueprint": "默认 · 工程制图纸张 (Paper Blueprint)",
      "cyber-slate": "深空赛博 (Cyber Slate)",
      "warm-manuscript": "古典羊皮纸手稿 (Warm Manuscript)"
    }
  },
  en: {
    brandSub: "Passacaglia · G minor",
    play: "▶ Play",
    pause: "⏸ Pause",
    loadSample: "Sample · Passacaglia",
    openMidi: "Open .mid…",
    fitAll: "Fit",
    themeStudio: "Theme",
    resetLayout: "↺ Reset",
    langBtn: "EN / 中",
    dropPrompt: "Drop .mid / .midi file to load",
    dropInsert: "▸ Drop Here ◂",
    dragTip: "Drag to move panel anywhere",
    resizeTip: "Drag bottom edge to resize",
    rollTitle: "Piano Roll",
    rollTip: "Wheel: zoom time · Shift+Wheel: zoom pitch · Right/Alt-drag: pan · Click: seek",
    waveTip: "Click or drag to seek",
    staffTitle: "Grand Staff",
    staffTip: "Wheel: zoom bar range · Shift+Wheel: zoom staff size",
    staffUnit: "bars",
    chordsTip: "Click chord block to jump",
    fifthsTitle: "Circle of Fifths",
    keyTitle: "Key",
    chordTitle: "Chord",
    melodyTitle: "Melody Contour",
    bpmTitle: "Tempo (BPM)",
    tsTitle: "Time Signature",
    tensionTitle: "Harmonic Tension",
    tenLow: "Stable", tenMid: "Moderate", tenHigh: "Tense",
    speedLabel: "Speed",
    exprTitle: "Expression & Tracks",
    speedTitle: "Playback Speed",
    gmPiano: "Piano", gmHarpsi: "Harpsi", gmBell: "Bell", gmOrgan: "Organ", gmGuitar: "Guitar", gmBass: "Bass", gmStrings: "Strings", gmWind: "Wind", gmSynth: "Synth", gmDrums: "Drums",
    modalTitle: "Theme Studio · Developer API (MTPTheme)",
    modalDesc: "Customize palette tokens live, or import/export .theme.json. Developers can call window.MTPTheme.register(themeObj).",
    bgTitle: "Background Image (Local upload or URL)",
    bgUpload: "Upload Image…",
    bgUrlPlaceholder: "Or enter image URL (https://...)",
    bgCover: "Cover",
    bgContain: "Contain",
    bgRepeat: "Repeat",
    bgOpacity: "BG Opacity",
    surfOpacity: "Card Alpha",
    bgClear: "Clear",
    jsonPlaceholder: "Paste custom theme JSON here and click 'Apply JSON'...",
    importFile: "Import .json",
    applyJson: "Apply JSON",
    downloadJson: "Download .theme.json",
    saveTheme: "Save as Custom Theme",
    tokPaper: "Background", tokInk: "Primary Ink", tokAccent: "Accent", tokDim: "Muted Text",
    tokNoteFill: "Note Fill", tokNoteActive: "Active Note", tokPlayhead: "Playhead", tokPoly: "Radar Stroke",
    unloaded: "No file loaded",
    notesBars: (n, b) => `${n} notes · ${b} bars`,
    beatOf: (c, n) => `Beat ${c}/${n}`,
    onset: "Onset",
    stepwise: "Stepwise",
    skip: "Skip",
    leap: "Leap",
    samePitch: "Unison",
    up: "↑",
    down: "↓",
    chordRoot: "Chord Tone · Root",
    chordTone: "Chord / Melody Tone",
    passingTone: "Passing / Chromatic",
    scaleDeg: (i, name) => `Degree ${i} · ${name}`,
    degNames: ["Tonic", "Supertonic", "Mediant", "Subdominant", "Dominant", "Submediant", "Leading"],
    intervals: ["Unison","Minor 2nd","Major 2nd","Minor 3rd","Major 3rd","Perfect 4th","Tritone","Perfect 5th","Minor 6th","Major 6th","Minor 7th","Major 7th","Octave","Minor 9th","Major 9th"],
    shortInt: ["P1","m2","M2","m3","M3","P4","TT","P5","m6","M6","m7","M7","P8","m9","M9"],
    majorKeys: ["C Major","D♭ Major","D Major","E♭ Major","E Major","F Major","F♯ Major","G Major","A♭ Major","A Major","B♭ Major","B Major"],
    minorKeys: ["C Minor","C♯ Minor","D Minor","E♭ Minor","E Minor","F Minor","F♯ Minor","G Minor","G♯ Minor","A Minor","B♭ Minor","B Minor"],
    majorMode: "Major",
    minorMode: "Minor",
    toastReset: "Layout & panel sizes reset",
    toastLoadFail: "Load failed: ",
    toastNoMidi: "Please load a MIDI file first",
    toastThemeApplied: "Custom theme imported & applied",
    toastThemeSaved: "Saved custom theme: ",
    toastJsonErr: "Invalid JSON: ",
    toastBgSet: "Background image updated: ",
    soundTitle: "音色",
    soundNames: {
      "grand-piano": "三角钢琴",
      "harpsichord": "羽管键琴",
      "electric-piano": "电钢琴",
      "auto-midi": "🎻 原曲多乐器",
      "classic": "〰 极简合成"
    },
    toastSoundChanged: "已切换播放音色：",
    soundTitle: "Sound",
    soundNames: {
      "grand-piano": "Grand Piano",
      "harpsichord": "Harpsichord",
      "electric-piano": "Electric Piano",
      "auto-midi": "🎻 Auto Multi-GM",
      "classic": "〰 Classic Sine"
    },
    toastSoundChanged: "Switched instrument: ",
    themeNames: {
      "paper-blueprint": "Default · Paper Blueprint",
      "cyber-slate": "Cyber Slate",
      "warm-manuscript": "Warm Manuscript"
    }
  }
};

let savedLang = null;
try { savedLang = localStorage.getItem("mtp.v2.lang"); } catch {}
const browserLang = (typeof navigator !== "undefined" ? (navigator.language || "en") : "en").toLowerCase();
export let currentLang = (savedLang === "zh" || savedLang === "en") ? savedLang : (browserLang.startsWith("zh") ? "zh" : "en");

export function L() { return DICT[currentLang] || DICT.en; }

export function applyLanguage(lang, hooks = {}) {
  currentLang = lang === "zh" ? "zh" : "en";
  try { localStorage.setItem("mtp.v2.lang", currentLang); } catch {}
  document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";
  const d = L();

  const map = {
    playBtn: app.playing ? d.pause : d.play,
    exampleBtn: d.loadSample,
    openBtn: d.openMidi,
    zoomFit: d.fitAll,
    themeStudioBtn: d.themeStudio,
    resetLayoutBtn: d.resetLayout,
    langBtn: d.langBtn,
    dropMask: d.dropPrompt,
    rollTitle: d.rollTitle,
    staffTitle: d.staffTitle,
    fifthsTitle: d.fifthsTitle,
    keyTitle: d.keyTitle,
    chordTitle: d.chordTitle,
    melodyTitle: d.melodyTitle,
    bpmTitle: d.bpmTitle,
    tsTitle: d.tsTitle,
    tensionTitle: d.tensionTitle,
    speedLbl: d.speedLabel,
    exprTitle: d.exprTitle,
    modalTitleEl: d.modalTitle,
    modalDescEl: d.modalDesc,
    bgTitleEl: d.bgTitle,
    uploadBgImgBtn: d.bgUpload,
    bgClearBtn: d.bgClear,
    importThemeFileBtn: d.importFile,
    importThemeJsonBtn: d.applyJson,
    downloadThemeBtn: d.downloadJson,
    saveCustomThemeBtn: d.saveTheme
  };
  for (const [id, txt] of Object.entries(map)) {
    const el = $(id);
    if (el) el.textContent = txt;
  }
  if ($("roll")) $("roll").title = d.rollTip;
  if ($("wave")) $("wave").title = d.waveTip;
  if ($("staff")) $("staff").title = d.staffTip;
  if ($("chords")) $("chords").title = d.chordsTip;
  if ($("speedSelect")) $("speedSelect").title = d.speedTitle;
  if ($("bgImgUrl")) $("bgImgUrl").placeholder = d.bgUrlPlaceholder;
  if ($("themeJsonBox")) $("themeJsonBox").placeholder = d.jsonPlaceholder;
  if ($("bgOpacityLbl")) $("bgOpacityLbl").textContent = d.bgOpacity;
  if ($("surfOpacityLbl")) $("surfOpacityLbl").textContent = d.surfOpacity;

  const sizeSel = $("bgImgSize");
  if (sizeSel && sizeSel.options.length >= 3) {
    sizeSel.options[0].textContent = d.bgCover;
    sizeSel.options[1].textContent = d.bgContain;
    sizeSel.options[2].textContent = d.bgRepeat;
  }
  document.querySelectorAll("[data-panel-id]").forEach(p => {
    p.setAttribute("data-drop-label", d.dropInsert);
    const g = p.querySelector(".drag-grip"); if (g) g.title = d.dragTip;
    const r = p.querySelector(".rsz-handle"); if (r) r.title = d.resizeTip;
  });

  const sndSel = $("soundSelect");
  if (sndSel) {
    sndSel.title = d.soundTitle;
    for (const opt of sndSel.options) if (d.soundNames[opt.value]) opt.textContent = d.soundNames[opt.value];
  }
  if (hooks.onLanguageChange) hooks.onLanguageChange();
}
