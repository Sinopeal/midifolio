export function parseMidi(buf) {
  const dv = new DataView(buf);
  let p = 0;
  const u32 = () => { const v = dv.getUint32(p); p += 4; return v; };
  const u16 = () => { const v = dv.getUint16(p); p += 2; return v; };
  const u8 = () => dv.getUint8(p++);
  const str = n => { let s = ""; for (let i = 0; i < n; i++) s += String.fromCharCode(u8()); return s; };
  const vlq = () => { let v = 0, b; do { b = u8(); v = (v << 7) | (b & 0x7f); } while (b & 0x80); return v; };

  if (str(4) !== "MThd") throw new Error("Invalid MIDI file (missing MThd)");
  const hlen = u32();
  u16();
  const ntrks = u16();
  const division = u16();
  if (division & 0x8000) throw new Error("SMPTE timebase not supported");
  p = 8 + hlen;

  const tempoEvents = [{ tick: 0, us: 500000 }];
  const timeSigs = [{ tick: 0, num: 4, den: 4 }];
  const programChanges = [];
  const sustainEvents = [];
  const chPrograms = new Uint8Array(16);
  let keySig = null;
  const notes = [];
  let maxTick = 0;

  for (let t = 0; t < ntrks && p < buf.byteLength; t++) {
    const id = str(4), len = u32();
    if (id !== "MTrk") { p += len; continue; }
    const end = p + len;
    let tick = 0, running = 0;
    const open = new Map();
    while (p < end) {
      tick += vlq();
      let status = dv.getUint8(p);
      if (status & 0x80) { p++; running = status; } else { status = running; }
      if (!running) throw new Error("Corrupted MIDI data");

      if (status === 0xFF) {
        const type = u8(), mlen = vlq(), mstart = p;
        if (type === 0x51 && mlen === 3) {
          const us = (dv.getUint8(p) << 16) | (dv.getUint8(p + 1) << 8) | dv.getUint8(p + 2);
          tempoEvents.push({ tick, us });
        } else if (type === 0x58 && mlen >= 2) {
          timeSigs.push({ tick, num: dv.getUint8(p), den: 1 << dv.getUint8(p + 1) });
        } else if (type === 0x59 && mlen >= 2) {
          keySig = { sf: dv.getInt8(p), mi: dv.getUint8(p + 1) };
        }
        p = mstart + mlen;
        if (type === 0x2F) break;
        continue;
      }
      if (status === 0xF0 || status === 0xF7) { const l = vlq(); p += l; continue; }

      const cmd = status & 0xF0, ch = status & 0x0F;
      if (cmd === 0x90) {
        const note = u8(), vel = u8();
        if (vel > 0) open.set(ch * 128 + note, { tick, vel, note, ch, program: chPrograms[ch] });
        else { const k = ch * 128 + note, n = open.get(k); if (n) { n.endTick = tick; notes.push(n); open.delete(k); } }
      } else if (cmd === 0x80) {
        const note = u8(); u8();
        const k = ch * 128 + note, n = open.get(k);
        if (n) { n.endTick = tick; notes.push(n); open.delete(k); }
      } else if (cmd === 0xC0) {
        const prog = u8();
        chPrograms[ch] = prog;
        programChanges.push({ tick, ch, program: prog });
      } else if (cmd === 0xD0) {
        u8();
      } else if (cmd === 0xB0) {
        const cc = u8(), val = u8();
        if (cc === 64) sustainEvents.push({ tick, ch, val });
      } else if (cmd === 0xE0 || cmd === 0xA0) {
        u8(); u8();
      }
    }
    maxTick = Math.max(maxTick, tick);
    for (const n of open.values()) { n.endTick = tick; notes.push(n); }
    p = end;
  }
  return { division, tempoEvents, timeSigs, keySig, programChanges, sustainEvents, notes, maxTick };
}

export function makeConverter(m) {
  const tempos = m.tempoEvents.slice().sort((a, b) => a.tick - b.tick);
  return tick => {
    let sec = 0, lastTick = 0, us = 500000;
    for (const e of tempos) {
      if (e.tick >= tick) break;
      sec += (e.tick - lastTick) / m.division * (us / 1e6);
      lastTick = e.tick; us = e.us;
    }
    sec += (tick - lastTick) / m.division * (us / 1e6);
    return sec;
  };
}
