import { app } from "../state.js";

function gmFamily(ch, prog) {
  if (ch === 9) return "drums";
  if (prog >= 0 && prog <= 5) return "piano";
  if (prog === 6 || prog === 7) return "harpsichord";
  if (prog >= 8 && prog <= 15) return "bell";
  if (prog >= 16 && prog <= 23) return "organ";
  if (prog >= 24 && prog <= 31) return "guitar";
  if (prog >= 32 && prog <= 39) return "bass";
  if (prog >= 40 && prog <= 55) return "strings";
  if (prog >= 56 && prog <= 79) return "wind";
  return "piano";
}

function profileFor(mode, nt) {
  const kind = mode === "auto-midi" ? gmFamily(nt.ch, nt.program) : mode;
  const pitchNorm = Math.max(0, Math.min(1, (nt.midi - 21) / 87));

  if (kind === "grand-piano" || kind === "piano") {
    // Rich acoustic piano: 6 harmonics, pitch-dependent decay, subtle hammer transient
    return {
      harmonics: [1.0, 0.42, 0.20, 0.10, 0.05, 0.02],
      atkSec: 0.004,
      decSec: 1.65 - pitchNorm * 1.15,
      relSec: 0.22,
      hammer: 0.14,
      tail: 0.55
    };
  }
  if (kind === "harpsichord") {
    return {
      harmonics: [0.85, 0.68, 0.52, 0.36, 0.22, 0.12],
      atkSec: 0.002,
      decSec: 0.72 - pitchNorm * 0.42,
      relSec: 0.12,
      hammer: 0.18,
      tail: 0.25
    };
  }
  if (kind === "electric-piano") {
    return {
      harmonics: [1.0, 0.25, 0.06, 0.18, 0.02, 0.0],
      atkSec: 0.005,
      decSec: 1.4 - pitchNorm * 0.6,
      relSec: 0.25,
      hammer: 0.06,
      tail: 0.4
    };
  }
  if (kind === "strings" || kind === "organ" || kind === "wind") {
    return {
      harmonics: [0.9, 0.45, 0.28, 0.16, 0.08, 0.03],
      atkSec: kind === "organ" ? 0.012 : 0.045,
      decSec: 4.5,
      relSec: 0.18,
      hammer: 0.0,
      tail: 0.25
    };
  }
  if (kind === "bass" || kind === "guitar") {
    return {
      harmonics: [1.0, 0.55, 0.24, 0.12, 0.04, 0.0],
      atkSec: 0.004,
      decSec: kind === "bass" ? 0.9 : 0.75,
      relSec: 0.14,
      hammer: 0.1,
      tail: 0.25
    };
  }
  if (kind === "bell") {
    return {
      harmonics: [1.0, 0.1, 0.45, 0.05, 0.25, 0.0],
      atkSec: 0.002,
      decSec: 0.95,
      relSec: 0.3,
      hammer: 0.12,
      tail: 0.5
    };
  }
  if (kind === "drums") {
    return { drums: true };
  }
  // classic minimal sine
  return { harmonics: [1.0, 0.3], atkSec: 0.008, decSec: 0.32, relSec: 0.25, hammer: 0.0, tail: 0.3 };
}

export function renderPiece(soundMode = app.soundMode || "grand-piano") {
  const n = app.state;
  const sr = 22050, tail = 1.4;
  const total = Math.max(1, Math.ceil((n.duration + tail) * sr));
  const L = new Float32Array(total);
  const R = new Float32Array(total);

  let noiseSeed = 1234567;
  const nextNoise = () => {
    noiseSeed = (noiseSeed * 1664525 + 1013904223) >>> 0;
    return (noiseSeed / 4294967296) * 2 - 1;
  };

  for (const nt of n.notes) {
    if (app.soloCh !== null ? nt.ch !== app.soloCh : app.mutedCh.has(nt.ch)) continue;
    const prof = profileFor(soundMode, nt);
    const amp = 0.045 + 0.075 * (nt.vel / 127);

    // Stereo panorama by MIDI pitch (subtle width: bass slightly left, treble slightly right)
    const pan = nt.ch === 9 ? 0.5 : 0.32 + 0.36 * Math.max(0, Math.min(1, (nt.midi - 24) / 72));
    const gL = Math.cos(pan * Math.PI * 0.5);
    const gR = Math.sin(pan * Math.PI * 0.5);

    if (prof.drums) {
      const s0 = Math.max(0, Math.floor(nt.start * sr));
      const len = Math.min(total - s0, Math.round((nt.midi < 40 ? 0.16 : 0.08) * sr));
      const isKick = nt.midi <= 38;
      let phase = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.exp(-i / (sr * (isKick ? 0.05 : 0.025)));
        const sig = isKick
          ? (Math.sin(phase) * 0.8 + nextNoise() * 0.2) * env
          : nextNoise() * env * 0.65;
        phase += (2 * Math.PI * (110 * Math.exp(-i / (sr * 0.04)) + 42)) / sr;
        L[s0 + i] += sig * amp * 1.4;
        R[s0 + i] += sig * amp * 1.4;
      }
      continue;
    }

    const f = 440 * Math.pow(2, (nt.midi - 69) / 12);
    const dur = Math.max(0.05, nt.end - nt.start);
    const s0 = Math.max(0, Math.floor((nt.start - 0.004) * sr));
    const sOff = Math.min(total, Math.ceil((nt.start + dur) * sr));
    const s1 = Math.min(total, Math.ceil((nt.start + dur + prof.tail) * sr));
    if (s1 <= s0) continue;

    const atkStep = 1 / Math.max(1, Math.round(prof.atkSec * sr));
    const decMul = Math.exp(-1 / (prof.decSec * sr));
    const relMul = Math.exp(-1 / (prof.relSec * sr));
    const nyquist = sr * 0.46;

    // Precompute recursive oscillator coefficients for active harmonics below Nyquist
    const hs = [];
    for (let h = 0; h < prof.harmonics.length; h++) {
      const fh = f * (h + 1) * (1 + h * h * 0.00018); // subtle string inharmonicity
      if (fh >= nyquist || prof.harmonics[h] <= 0) continue;
      const w = (2 * Math.PI * fh) / sr;
      hs.push({ w: prof.harmonics[h], cs: Math.cos(w), sn: Math.sin(w), c: 1, q: 0, damp: Math.pow(0.99993, h) });
    }
    if (!hs.length) continue;

    const hammerSamples = Math.round(0.012 * sr);
    let env = 0, lpNoise = 0;
    for (let i = s0; i < s1; i++) {
      if (i < sOff) {
        if (env < 1) env = Math.min(1, env + atkStep);
        else env *= decMul;
      } else {
        env *= relMul;
      }

      let sample = 0;
      for (let k = 0; k < hs.length; k++) {
        const osc = hs[k];
        sample += osc.q * osc.w;
        const nq = osc.q * osc.cs + osc.c * osc.sn;
        const nc = osc.c * osc.cs - osc.q * osc.sn;
        osc.q = nq * osc.damp;
        osc.c = nc * osc.damp;
      }

      if (prof.hammer > 0 && i - s0 < hammerSamples) {
        lpNoise = lpNoise * 0.72 + nextNoise() * 0.28;
        const hEnv = 1 - (i - s0) / hammerSamples;
        sample += lpNoise * prof.hammer * hEnv * hEnv;
      }

      const v = sample * amp * env;
      L[i] += v * gL;
      R[i] += v * gR;
    }
  }

  let peak = 0;
  for (let i = 0; i < total; i++) {
    const a = Math.max(Math.abs(L[i]), Math.abs(R[i]));
    if (a > peak) peak = a;
  }
  const g = peak > 1e-4 ? 0.85 / peak : 1;
  for (let i = 0; i < total; i++) { L[i] *= g; R[i] *= g; }

  const buf = new AudioBuffer({ numberOfChannels: 2, length: total, sampleRate: sr });
  buf.copyToChannel(L, 0);
  buf.copyToChannel(R, 1);

  const pw = 240, peaks = new Float32Array(pw), per = Math.max(1, Math.floor(total / pw));
  for (let x = 0; x < pw; x++) {
    let mx = 0; const base = x * per;
    for (let i = 0; i < per && base + i < total; i++) {
      const a = Math.max(Math.abs(L[base + i]), Math.abs(R[base + i]));
      if (a > mx) mx = a;
    }
    peaks[x] = mx;
  }
  n.buffer = buf; n.peaks = peaks;
  return Promise.resolve(buf);
}
