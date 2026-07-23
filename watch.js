/* watch.js — run ONE command and forget about building.
   Does an initial build, serves a live preview, and (on macOS/Windows)
   rebuilds automatically whenever you save a file or drop in an image.

   Run:  npm run watch   ->  http://localhost:8080
   Stop: click this window and press Ctrl + C
*/
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 8080;

function build() {
  const r = spawnSync("node", ["build.js"], { cwd: ROOT, encoding: "utf8" });
  process.stdout.write(r.stdout || "");
  if (r.stderr) process.stderr.write(r.stderr);
}

/* ---------- serve (start first, so preview always works) ---------- */
const TYPES = {
  ".html": "text/html", ".css": "text/css", ".js": "text/javascript",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif",
  ".ico": "image/x-icon", ".json": "application/json", ".woff2": "font/woff2",
};
http.createServer((req, res) => {
  let url = decodeURIComponent(req.url.split("?")[0]);
  if (url.endsWith("/")) url += "index.html";
  let file = path.join(ROOT, url);
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  if (!fs.existsSync(file) && fs.existsSync(file + ".html")) file += ".html";
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain" }).end("404 Not Found"); return; }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(data);
  });
}).listen(PORT, () => {
  console.log(`\n▶ Live preview:  http://localhost:${PORT}`);
  console.log(`  Press Ctrl + C to stop.\n`);
});

build(); // initial build

/* ---------- watch (best-effort; degrades gracefully) ---------- */
let timer = null;
const scheduleBuild = (file) => {
  clearTimeout(timer);
  timer = setTimeout(() => { console.log(`↻ change (${file}) - rebuilding...`); build(); }, 150);
};
let watching = false;
for (const d of ["content", "assets"]) {
  try {
    const abs = path.join(ROOT, d);
    if (fs.existsSync(abs)) {
      fs.watch(abs, { recursive: true }, (_e, f) => scheduleBuild(f || d));
      watching = true;
    }
  } catch { /* platform without recursive watch; ignore */ }
}
try { fs.watch(path.join(ROOT, "build.js"), () => scheduleBuild("build.js")); } catch {}

if (watching) {
  console.log("  Auto-rebuild ON — edit content/ or drop images in assets/, then refresh your browser.");
} else {
  console.log("  Auto-rebuild unavailable on this system — re-run `npm run build` after edits.");
}
