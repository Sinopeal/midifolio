import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "dist");
fs.mkdirSync(outDir, { recursive: true });

let html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = ["styles/tokens.css", "styles/layout.css", "styles/components.css"]
  .map(f => fs.readFileSync(path.join(root, f), "utf8")).join("\n");

html = html.replace(/<link rel="stylesheet" href="styles\/[^"]+" \/>\s*/g, "");
html = html.replace("</head>", `<style>\n${css}\n</style>\n</head>`);

const order = [
  "src/state.js",
  "src/views/canvas-utils.js",
  "src/core/midi-parser.js",
  "src/ui/i18n.js",
  "src/views/i18n-bridge.js",
  "src/core/theory-analyzer.js",
  "src/core/synth-engine.js",
  "src/ui/theme-manager.js",
  "src/ui/workspace-layout.js",
  "src/views/piano-roll.js",
  "src/views/waveform.js",
  "src/views/grand-staff.js",
  "src/views/keyboard.js",
  "src/views/circle-of-fifths.js",
  "src/views/melody-contour.js",
  "src/views/tension-curve.js",
  "src/views/meters.js",
  "src/views/expression-tracks.js",
  "src/main.js"
];

const bundled = order.map(f => {
  let code = fs.readFileSync(path.join(root, f), "utf8");
  code = code.replace(/^import\s+[^;]+;\s*$/gm, "");
  code = code.replace(/^export\s+\{[^}]+\}\s+from\s+[^;]+;\s*$/gm, "");
  code = code.replace(/^export\s+(default\s+)?/gm, "");
  return `// === ${f} ===\n${code}`;
}).join("\n\n");

html = html.replace('<script type="module" src="src/main.js"></script>', `<script>\n(() => {\n"use strict";\n${bundled}\n})();\n</script>`);
const outFile = path.join(outDir, "index.html");
fs.writeFileSync(outFile, html, "utf8");
console.log("Built standalone:", outFile, "bytes:", Buffer.byteLength(html));
