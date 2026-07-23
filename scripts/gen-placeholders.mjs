/* One-off helper that writes branded SVG placeholders + site chrome assets.
   These stand in until you drop real Figma exports over them.

   SAFE TO RE-RUN: it only ever *fills gaps*. It will NEVER overwrite a file that
   already exists, and never write a placeholder when a real image with the same
   name (any raster extension) is already there. So once you've dropped real
   assets in, re-running this changes nothing — no clobbering, no dupes. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const RASTER = ["avif", "webp", "png", "jpg", "jpeg", "gif"];

let wrote = 0, kept = 0;
// Write a placeholder ONLY if nothing is already standing in that spot: skip if
// the exact file exists, or if a same-named real image (raster) sits beside it.
const w = (rel, content) => {
  const p = path.join(ROOT, rel);
  const dir = path.dirname(p);
  const base = path.basename(rel).replace(/\.[^.]+$/, "");
  const taken =
    fs.existsSync(p) || RASTER.some((e) => fs.existsSync(path.join(dir, `${base}.${e}`)));
  if (taken) { kept++; return; }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(p, content);
  wrote++;
};

// A case is "real" once it has any exported raster in its folder — then we skip
// its placeholders entirely (so we never leave, e.g., a stray hero.svg behind).
const caseIsReal = (slug) => {
  const dir = path.join(ROOT, "assets", "cases", slug);
  if (!fs.existsSync(dir)) return false;
  return fs.readdirSync(dir).some((f) => RASTER.includes(f.split(".").pop().toLowerCase()));
};

/* ---- placeholder image ---- */
function ph(label, { bg = "#221f23", fg = "#ffffff", grad, ratio = "4x5", w: vw = 600, h: vh = 750 } = {}) {
  const fill = grad
    ? `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">${grad
        .map((c, i) => `<stop offset="${i / (grad.length - 1)}" stop-color="${c}"/>`)
        .join("")}</linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/>`
    : `<rect width="100%" height="100%" fill="${bg}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="xMidYMid slice">
${fill}
<text x="50%" y="49%" fill="${fg}" font-family="Figtree, sans-serif" font-size="30" font-weight="600" text-anchor="middle" opacity="0.92">${label}</text>
<text x="50%" y="49%" dy="34" fill="${fg}" font-family="Space Mono, monospace" font-size="13" letter-spacing="1" text-anchor="middle" opacity="0.6">replace me</text>
</svg>`;
}

/* ---- site chrome ---- */
// JK monogram (placeholder — swap for the real logo export)
w("assets/site/jk-logo.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 37 54" fill="none">
<text x="0" y="40" font-family="Averia Serif Libre, serif" font-size="40" fill="#14063A">jk</text>
</svg>`);

// copy icon
w("assets/site/copy.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" fill="none">
<rect x="3.2" y="3.2" width="6.3" height="6.3" rx="1.3" stroke="#14063A" stroke-width="1"/>
<path d="M2.5 8.2V2.5A1 1 0 0 1 3.5 1.5H8.2" stroke="#14063A" stroke-width="1" stroke-linecap="round"/>
</svg>`);

// soft cloudy hero backdrop
w("assets/site/clouds.svg", ph("", { grad: ["#cfe0ef", "#eef3f8", "#f7f2ea"], vw: 1248, vh: 187 }));

// nature photo for "what I'm really good at"
w("assets/site/nature.svg", ph("", { grad: ["#7d9b6a", "#4b5c3c", "#242b1a"], vw: 400, vh: 240 }));

// three skill icons
["web-app", "mvp", "landing"].forEach((n, i) =>
  w(`assets/site/${n}.svg`, ph(["web app", "mvp", "landing"][i], { bg: "#eef1f5", fg: "#5b6472", vw: 140, vh: 105 }))
);

/* ---- case placeholders ---- */
const cases = {
  omnomnom: { covers: [["om nom nom", { bg: "#1f1e1d" }], ["food shots", { grad: ["#ffd3ba", "#ff511a"] }], ["c'est quoi", { bg: "#161311", fg: "#ff7a3c" }]] },
  anyone:   { covers: [["acting app", { bg: "#221f23" }], ["profiles", { bg: "#0b1012" }], ["anyone", { grad: ["#a4140f", "#3b1748", "#18064e"] }]] },
  "agence-radar": { covers: [["radar app", { bg: "#1f1e1d" }], ["food shots", { grad: ["#ffd3ba", "#ff511a"] }], ["c'est quoi", { bg: "#161311", fg: "#ff7a3c" }]] },
  apollon:  { covers: [["Apollon", { grad: ["#cb0303", "#ed6020", "#ef9414"] }], ["app shots", { grad: ["#cb0303", "#ed6020", "#ef9414"] }]],
              hero: ["Apollon", { grad: ["#ff2fb4", "#a24bff", "#ffb020"], vw: 400, vh: 240 }],
              shots: [["fig-1", { grad: ["#ff2fb4", "#a24bff"], vw: 1200, vh: 900 }], ["fig-2", { grad: ["#a24bff", "#ffb020"], vw: 1200, vh: 900 }], ["fig-3", { grad: ["#ff2fb4", "#ffb020"], vw: 1200, vh: 900 }]],
              icon: true },
  uniloan:  { covers: [["Uniloan", { grad: ["#0555c9", "#43d2ff"] }], ["dashboard", { bg: "#0555c9" }]] },
};

for (const [slug, cfg] of Object.entries(cases)) {
  if (caseIsReal(slug)) continue;   // case already has real exports — leave it alone
  (cfg.covers || []).forEach(([label, opt], i) =>
    w(`assets/cases/${slug}/cover-${i + 1}.svg`, ph(label, opt))
  );
  if (cfg.hero) w(`assets/cases/${slug}/hero.svg`, ph(cfg.hero[0], cfg.hero[1]));
  (cfg.shots || []).forEach(([label, opt]) => w(`assets/cases/${slug}/${label}.svg`, ph(label, opt)));
  if (cfg.icon)
    w(`assets/cases/${slug}/icon.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="11" fill="#ef6020"/><path d="M8 15l4-8 4 8" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
}

/* ---- memory-lane placeholders ---- */
// Ten scattered "photo" placeholders. Warm/cool gradient variety so the wall
// reads as a pile of different snapshots. Swap each for a real image later —
// same filename, any extension (avif/webp/png/jpg) wins over the .svg.
const memGrads = [
  ["#e7d3b6", "#b98b57"], ["#bcd0dd", "#5c7b93"], ["#e9c9c1", "#a1544c"],
  ["#cdd8c2", "#5e7550"], ["#d9cce4", "#6f5a8f"], ["#f0d9b8", "#c9853f"],
  ["#c3d6da", "#4f7d84"], ["#e4c7d2", "#9a5c73"], ["#d2d6b9", "#787f4b"],
  ["#c9d3e6", "#5566a0"],
];
const memLabels = [
  "first map", "studio", "whiteboard", "ship day", "sketchbook",
  "talk", "late night", "field notes", "mentor", "paris",
];
memGrads.forEach((grad, i) => {
  const n = String(i + 1).padStart(2, "0");
  w(`assets/memory-lane/p${n}.svg`, ph(memLabels[i], { grad, vw: 600, vh: 720 }));
});

console.log(`✓ placeholders: ${wrote} written, ${kept} left untouched (real/existing files preserved)`);
