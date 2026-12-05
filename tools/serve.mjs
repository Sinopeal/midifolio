import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { extname, resolve, relative, isAbsolute } from "node:path";

const root = resolve(process.argv[2] || process.cwd());
const port = Number(process.argv[3] || 5180);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mid": "audio/midi",
  ".midi": "audio/midi",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

createServer((req, res) => {
  let p = decodeURIComponent((req.url || "/").split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const relPath = p.replace(/^\/+/, "");
  const f = resolve(root, relPath);
  const rel = relative(root, f);
  if (rel.startsWith("..") || isAbsolute(rel) || !existsSync(f) || !statSync(f).isFile()) {
    res.writeHead(404);
    res.end("404");
    return;
  }
  const buf = readFileSync(f);
  res.writeHead(200, {
    "Content-Type": types[extname(f).toLowerCase()] || "application/octet-stream",
    "Content-Length": buf.length
  });
  res.end(buf);
}).listen(port, "127.0.0.1", () => console.log("serving", root, "on", port));
