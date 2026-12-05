import { app } from "../state.js";
import { makeConverter } from "./midi-parser.js";
import { L } from "../ui/i18n.js";

export const NOTE_SHARP = ["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];
export const NOTE_FLAT  = ["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"];

export const TEMPLATES = [
  ["5", [0,7], "P5"], ["sus4", [0,5,7], "sus4"], ["sus2", [0,2,7], "sus2"],
  ["", [0,4,7], "maj"], ["m", [0,3,7], "min"], ["dim", [0,3,6], "dim"], ["aug", [0,4,8], "aug"],
  ["maj7", [0,4,7,11], "maj7"], ["m7", [0,3,7,10], "min7"], ["7", [0,4,7,10], "dom7"],
  ["m7♭5", [0,3,6,10], "m7b5"], ["dim7", [0,3,6,9], "dim7"], ["6", [0,4,7,9], "6"],
  ["m6", [0,3,7,9], "m6"], ["maj9", [0,4,7,11,14], "maj9"], ["m9", [0,3,7,10,14], "min9"],
  ["9", [0,4,7,10,14], "9"], ["m11", [0,3,7,10,14,17], "m11"], ["add9", [0,4,7,14], "add9"]
];

const MAJ_SF = { 0:0, 7:1, 2:2, 9:3, 4:4, 11:5, 6:6, 1:-5, 8:-4, 3:-3, 10:-2, 5:-1 };

export function useFlats() {
  if (!app.state) return false;
  if (app.state.keyMinor) return [2, 7, 0, 5, 10, 3, 8].includes(app.state.keyIdx);
  return [5, 10, 3, 8, 1, 6].includes(app.state.keyIdx);
}
export function pcName(pc) {
  const idx = ((pc % 12) + 12) % 12;
  return useFlats() ? NOTE_FLAT[idx] : NOTE_SHARP[idx];
}
export function noteFull(m) { return pcName(m) + (Math.floor(m / 12) - 1); }
export function intervalText(a, b) {
  const d = Math.abs(b - a), dict = L();
  if (d === 0) return dict.samePitch;
  const label = d <= 14 ? dict.intervals[d] : `${d}st`;
  return `${label} ${b > a ? dict.up : dict.down}`;
}
export function shortInt(d) {
  const ad = Math.abs(d), dict = L();
  return ad <= 14 ? dict.shortInt[ad] : `${ad}st`;
}

export function detectChords(notes, duration) {
  const HOP = 0.25, WIN = 0.6, PEN = 1.1;
  const nf = Math.max(1, Math.ceil(duration / HOP));
  const states = [];
  for (let root = 0; root < 12; root++) for (const [suf, ints] of TEMPLATES) states.push({ root, suf, ints });
  const NS = states.length;
  const SMSK = new Uint16Array(NS), SROOT = new Uint8Array(NS);
  states.forEach((st, i) => { let m = 0; for (const iv of st.ints) m |= 1 << ((st.root + iv) % 12); SMSK[i] = m; SROOT[i] = st.root; });
  const emit = new Float32Array(nf * NS), chroma = new Float32Array(12);
  for (let f = 0; f < nf; f++) {
    chroma.fill(0);
    const a = f * HOP, b = a + WIN;
    let tot = 0;
    for (const n of notes) {
      const ov = Math.min(n.end, b) - Math.max(n.start, a);
      if (ov > 0) { const w = ov * (0.3 + n.vel / 127); chroma[n.midi % 12] += w; tot += w; }
    }
    if (!tot) continue;
    const inv = 1 / tot, base = f * NS;
    for (let s = 0; s < NS; s++) {
      const m = SMSK[s]; let hit = 0;
      for (let pc = 0; pc < 12; pc++) if (m & (1 << pc)) hit += chroma[pc];
      emit[base + s] = (6 * hit - 2.2 * (tot - hit)) * inv + 1.4 * chroma[SROOT[s]] * inv;
    }
  }
  let dp = new Float32Array(NS), ndp = new Float32Array(NS);
  const bp = new Int32Array(nf * NS);
  for (let f = 0; f < nf; f++) {
    const base = f * NS;
    let i1 = 0; for (let s = 1; s < NS; s++) if (dp[s] > dp[i1]) i1 = s;
    let i2 = -1; for (let s = 0; s < NS; s++) if (s !== i1 && (i2 < 0 || dp[s] > dp[i2])) i2 = s;
    const v1 = dp[i1], v2 = i2 >= 0 ? dp[i2] : -1e9;
    for (let s = 0; s < NS; s++) {
      const alt = (s === i1 ? v2 : v1) - PEN;
      if (dp[s] >= alt) { ndp[s] = dp[s] + emit[base + s]; bp[base + s] = s; }
      else { ndp[s] = alt + emit[base + s]; bp[base + s] = (s === i1 ? i2 : i1); }
    }
    const tmp = dp; dp = ndp; ndp = tmp;
  }
  let cur = 0; for (let s = 1; s < NS; s++) if (dp[s] > dp[cur]) cur = s;
  const path = new Int32Array(nf);
  for (let f = nf - 1; f >= 0; f--) { path[f] = cur; cur = bp[f * NS + cur]; }
  const raw = []; let start = 0, curS = path[0];
  for (let f = 1; f <= nf; f++) {
    const s = f < nf ? path[f] : -1;
    if (s !== curS) { raw.push({ start: start * HOP, end: Math.min(duration, f * HOP), st: states[curS] }); start = f; curS = s; }
  }
  const segs = [];
  for (const seg of raw) {
    const last = segs[segs.length - 1];
    if (last && seg.end - seg.start < 0.5) { last.end = seg.end; continue; }
    if (last && last.st.root === seg.st.root && last.st.suf === seg.st.suf) { last.end = seg.end; continue; }
    segs.push(seg);
  }
  return segs;
}


export function computeTension(notes, duration, keyIdx, keyMinor) {
  const HOP = 0.25;
  const nf = Math.max(1, Math.ceil(duration / HOP));
  const steps = keyMinor ? [0,2,3,5,7,8,10] : [0,2,4,5,7,9,11];
  const scaleSet = new Set(steps.map(s => (keyIdx + s) % 12));
  // Interval dissonance weights by mod-12 semitone distance
  const DISSONANCE = [0.02, 0.90, 0.42, 0.14, 0.12, 0.08, 0.78, 0.04, 0.16, 0.14, 0.45, 0.85];
  const vals = new Float32Array(nf);
  for (let f = 0; f < nf; f++) {
    const t = f * HOP + 0.05;
    const act = [];
    for (const nt of notes) {
      if (nt.start > t) break;
      if (nt.end > t) act.push(nt);
    }
    if (!act.length) { vals[f] = 0; continue; }
    let score = 0, pairs = 0;
    const pcs = [...new Set(act.map(x => x.midi % 12))];
    for (let i = 0; i < pcs.length; i++) {
      if (!scaleSet.has(pcs[i])) score += 0.28;
      for (let j = i + 1; j < pcs.length; j++) {
        const iv = Math.abs(pcs[j] - pcs[i]) % 12;
        score += DISSONANCE[iv];
        pairs++;
      }
    }
    const raw = pairs ? (score / Math.sqrt(pairs + 0.5)) : score * 0.5;
    vals[f] = Math.min(1, raw * 0.72);
  }
  const smooth = new Float32Array(nf);
  for (let f = 0; f < nf; f++) {
    const a = vals[Math.max(0, f - 1)], b = vals[f], c = vals[Math.min(nf - 1, f + 1)];
    smooth[f] = 0.25 * a + 0.5 * b + 0.25 * c;
  }
  return { hop: HOP, vals: smooth };
}

export function analyze(m) {
  const toSec = makeConverter(m);
  const notes = m.notes.filter(n => n.endTick > n.tick)
    .map(n => ({ midi: n.note, vel: n.vel, ch: n.ch, program: n.program || 0, start: toSec(n.tick), end: toSec(n.endTick) }))
    .sort((a, b) => a.start - b.start);
  if (!notes.length) throw new Error("No notes found in MIDI");

  const duration = Math.max(...notes.map(n => n.end));
  const hist = new Array(12).fill(0);
  notes.forEach(n => { hist[n.midi % 12] += Math.min(n.end - n.start, 2); });

  const MAJ = [6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88];
  const MIN = [6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
  let keyIdx = 0, keyMinor = false, keyConf = 0;
  if (m.keySig) {
    const sf = m.keySig.sf, mi = m.keySig.mi;
    const majorPcs = [0,7,2,9,4,11,6,1,8,3,10,5];
    const majTonic = sf >= 0 ? majorPcs[sf % 12] : majorPcs[(12 + sf) % 12];
    keyMinor = !!mi;
    keyIdx = keyMinor ? (majTonic + 9) % 12 : majTonic;
  } else {
    const corr = (arr, rot) => {
      let num = 0, d1 = 0, d2 = 0;
      for (let i = 0; i < 12; i++) { const x = hist[i], y = arr[(i - rot + 12) % 12]; num += x * y; d1 += x * x; d2 += y * y; }
      return num / Math.sqrt(d1 * d2 || 1);
    };
    let best = -2;
    for (let r = 0; r < 12; r++) for (const nm of [false, true]) {
      const c = corr(nm ? MIN : MAJ, r);
      if (c > best) { best = c; keyIdx = r; keyMinor = nm; }
    }
    keyConf = best;
  }
  const relMaj = keyMinor ? (keyIdx + 3) % 12 : keyIdx;
  const sfCount = m.keySig ? m.keySig.sf : (MAJ_SF[relMaj] ?? 0);
  const keyName = (sfCount < 0 ? NOTE_FLAT[keyIdx] : NOTE_SHARP[keyIdx]) + (keyMinor ? " minor" : " major");

  // Accurate tick-based bar & mid-song tempo tracking
  const tss = m.timeSigs.slice().sort((a, b) => a.tick - b.tick);
  const tempos = m.tempoEvents.slice().sort((a, b) => a.tick - b.tick);
  const maxNoteTick = Math.max(m.maxTick || 0, ...m.notes.map(n => n.endTick || 0));
  const bars = [];
  for (let i = 0; i < tss.length; i++) {
    const startTick = tss[i].tick;
    const endTick = i + 1 < tss.length ? tss[i + 1].tick : maxNoteTick;
    const barTicks = Math.max(1, Math.round(tss[i].num * (4 / tss[i].den) * m.division));
    for (let tk = startTick; tk < endTick - 1e-6; tk += barTicks) {
      const tStart = toSec(tk);
      const tEnd = toSec(tk + barTicks);
      let tempoAt = tempos[0];
      for (const te of tempos) { if (te.tick <= tk) tempoAt = te; else break; }
      const bpm = tempoAt ? 60 / (tempoAt.us / 1e6) : 120;
      bars.push({ t: tStart, dur: Math.max(0.05, tEnd - tStart), num: tss[i].num, den: tss[i].den, bpm });
    }
  }
  if (!bars.length) bars.push({ t: 0, dur: Math.max(0.5, duration), num: 4, den: 4, bpm: 120 });

  const chCounts = new Map();
  for (const nt of notes) {
    const cur = chCounts.get(nt.ch) || { ch: nt.ch, program: nt.ch === 9 ? -1 : nt.program, count: 0 };
    cur.count++;
    chCounts.set(nt.ch, cur);
  }
  const channels = [...chCounts.values()].sort((a, b) => a.ch - b.ch);
  const sustains = (m.sustainEvents || [])
    .map(e => ({ t: toSec(e.tick), ch: e.ch, on: e.val >= 64 }))
    .sort((a, b) => a.t - b.t);
  const segments = detectChords(notes, duration);
  const tension = computeTension(notes, duration, keyIdx, keyMinor);
  return { notes, duration, hist, keyName, keyIdx, keyMinor, keyConf, sfCount, bars, segments, channels, sustains, tension };
}

export function romanOf(chord, keyIdx, keyMinor) {
  if (!chord) return "—";
  const rel = (chord.root - keyIdx + 12) % 12;
  const majDeg = { 0:"I",2:"II",4:"III",5:"IV",7:"V",9:"VI",11:"VII",1:"♭II",3:"♭III",6:"♯IV",8:"♭VI",10:"♭VII" };
  const minDeg = { 0:"i",2:"ii",3:"III",5:"iv",7:"v",8:"VI",10:"VII",1:"♭II",4:"♯III",6:"♯iv",9:"♭VI",11:"♯vii" };
  const base = (keyMinor ? minDeg[rel] : majDeg[rel]) || "?";
  const SUF = {
    "": ["upper",""], "m": ["lower",""], "dim": ["lower","°"], "aug": ["upper","+"],
    "maj7": ["upper","maj7"], "m7": ["lower","7"], "7": ["upper","7"], "m7♭5": ["lower","ø7"],
    "dim7": ["lower","°7"], "6": ["upper","6"], "m6": ["lower","6"], "maj9": ["upper","maj9"],
    "m9": ["lower","9"], "9": ["upper","9"], "m11": ["lower","11"], "add9": ["upper","add9"],
    "sus4": ["upper","sus4"], "sus2": ["upper","sus2"], "5": ["upper","5"]
  };
  const [c, suf] = SUF[chord.suf] || ["upper", chord.suf];
  return (c === "lower" ? base.toLowerCase() : base.toUpperCase()) + suf;
}
