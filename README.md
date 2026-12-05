# Midifolio

A zero-dependency, themeable local MIDI player and music theory workbench built with native ES Modules.

**Live Demo:** https://sinopeal.github.io/midifolio/

## Features

- **Piano Roll & Waveform Timeline**: Interactive zoom/pan, pitch-row shading, and click-to-seek waveform scrubber.
- **Real-Time Grand Staff**: Treble and bass clefs with key signatures, time signatures, full ledger lines, and wheel zoom.
- **Music Theory Analysis**: Krumhansl-Schmuckler key detection, HMM Viterbi chord recognition, Circle of Fifths, Melody Contour, and Harmonic Tension Curve.
- **Keyboard & Expression**: 88-key piano with in-scale / out-of-scale note indicators, scrolling chord strip, velocity & sustain pedal (CC64) view, and per-channel Mute / Solo mixer.
- **Built-In Synthesis & Speed Control**: Grand Piano, Harpsichord, and Electric Piano presets with `0.5× – 1.5×` playback speed.
- **Customizable Workspace**: Global drag-and-drop panel reordering, resizable cards/columns, and persistent layout.
- **Extensible Themes & Bilingual UI**: Paper Blueprint, Cyber Slate, and Warm Manuscript themes, custom background image & card opacity controls, `.theme.json` import/export, and English / Simplified Chinese switching.

## Quick Start

```bash
# Run locally with Node.js (zero external dependencies)
node tools/serve.mjs . 5180
# Open [http://127.0.0.1:5180/](http://127.0.0.1:5180/)

# Or bundle into a standalone single-file HTML
node tools/build-single.mjs
