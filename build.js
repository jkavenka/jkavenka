/* ==========================================================================
   build.js — turns markdown content into static HTML for GitHub Pages.

   Reads:   content/site.yml          (site-wide text)
            content/cases/*.md         (one file per project)
   Writes:  index.html                 (home)
            cases/<slug>.html          (one page per project)

   Run:     npm run build      (or: node build.js)
   Preview: npm run dev        (build + local server)
   ========================================================================== */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { marked } from "marked";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const CONTENT = path.join(ROOT, "content");
const CASES_DIR = path.join(CONTENT, "cases");

/* ---------- tiny helpers ---------- */
const read = (p) => fs.readFileSync(p, "utf8");

// Short content hash used to cache-bust css/js in the built HTML. The URL only
// changes when the file's contents change, so browsers pick up edits on the
// next build instead of serving a stale cached copy.
function ver(relFile) {
  try {
    return crypto.createHash("sha1").update(read(path.join(ROOT, relFile))).digest("hex").slice(0, 8);
  } catch {
    return "1";
  }
}
const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const md = (s = "") => marked.parse(String(s).trim());
const mdInline = (s = "") => marked.parseInline(String(s).trim());

// Parse a plain YAML file by borrowing gray-matter's front-matter parser.
function readYaml(file) {
  return matter(`---\n${read(file)}\n---\n`).data;
}

// Preferred order when a reference has no extension (real rasters win over a
// leftover .svg placeholder).
const IMG_EXT = ["avif", "webp", "png", "jpg", "jpeg", "gif", "svg"];

// Find the real file on disk for a root-relative reference. The extension is
// optional: write `clouds` or `clouds.jpg` — whichever file exists is used.
function resolveImage(relPath) {
  // Exact reference (with extension) that exists → use it as written.
  if (path.extname(relPath) && fs.existsSync(path.join(ROOT, relPath))) return relPath;

  const dir = path.posix.dirname(relPath);
  const base = path.posix.basename(relPath).replace(/\.[^.]+$/, "");
  const absDir = path.join(ROOT, dir);
  const found = IMG_EXT
    .map((e) => `${base}.${e}`)
    .filter((name) => fs.existsSync(path.join(absDir, name)));

  if (found.length === 0) {
    console.warn(`⚠ image not found: ${relPath} (looked for ${base}.{${IMG_EXT.join(",")}})`);
    return relPath; // leave the reference visible so the broken image is obvious
  }
  if (found.length > 1) {
    console.warn(`⚠ multiple files for "${dir}/${base}": ${found.join(", ")} — using ${found[0]}. Delete the extras.`);
  }
  return path.posix.join(dir, found[0]);
}

// Resolve an image reference. Bare filenames live in a case's own asset folder;
// anything containing "/" is treated as a path from the site root.
function asset(ref, slug, base) {
  if (!ref) return "";
  if (/^https?:\/\//.test(ref)) return ref;
  const relPath = ref.includes("/") ? ref : `assets/cases/${slug}/${ref}`;
  return base + resolveImage(relPath);
}

// Small 16×16 marker icon next to a title (hangs left on desktop, sits after
// the title on mobile — handled in CSS). `name` maps to assets/icons/<name>.svg.
function marker(name, base) {
  let file = (name && String(name).trim()) || "flower";
  if (!fs.existsSync(path.join(ROOT, "assets", "icons", `${file}.svg`))) {
    console.warn(`⚠ marker icon "${file}.svg" not found in assets/icons — using flower.`);
    file = "flower";
  }
  return `<img class="flower" src="${base}assets/icons/${esc(file)}.svg" width="16" height="16" alt="" aria-hidden="true">`;
}

// A heading + its marker, wrapped so the marker can be positioned per breakpoint.
// `shimmer` adds the aurora-on-hover class to the title text.
function headTitle(titleText, markerName, base, { shimmer = false } = {}) {
  const cls = shimmer ? "t-h30 shimmer" : "t-h30";
  const dt = shimmer ? ` data-text="${esc(titleText)}"` : "";
  return `<div class="head-title"><span class="${cls}"${dt}>${esc(titleText)}</span>${marker(markerName, base)}</div>`;
}

// Look for a `<name>.mobile.<ext>` sibling to swap in on small screens.
function resolveMobileVariant(relPath) {
  const dir = path.posix.dirname(relPath);
  const base = path.posix.basename(relPath).replace(/\.[^.]+$/, "");
  const absDir = path.join(ROOT, dir);
  for (const e of IMG_EXT) {
    const name = `${base}.mobile.${e}`;
    if (fs.existsSync(path.join(absDir, name))) return path.posix.join(dir, name);
  }
  return null;
}

// Look for `assets/cases/<slug>/<name>.<ext>` (any known extension). Lets a
// case use a cover simply by dropping e.g. `hero.jpg` into its folder.
function autoCaseImage(slug, name) {
  for (const e of IMG_EXT) {
    if (fs.existsSync(path.join(ROOT, "assets", "cases", slug, `${name}.${e}`))) return `${name}.${e}`;
  }
  return null;
}

// Emit an <img>, or a <picture> with a mobile source when a `.mobile` sibling
// exists (used at ≤640px). Extension-agnostic like asset().
function pictureTag(ref, slug, base, { cls = "", alt = "" } = {}) {
  if (!ref) return "";
  if (/^https?:\/\//.test(ref)) return `<img${cls ? ` class="${cls}"` : ""} src="${ref}" alt="${esc(alt)}">`;
  const relPath = ref.includes("/") ? ref : `assets/cases/${slug}/${ref}`;
  const mainUrl = base + resolveImage(relPath);
  const mob = resolveMobileVariant(relPath);
  const clsAttr = cls ? ` class="${cls}"` : "";
  if (!mob) return `<img${clsAttr} src="${mainUrl}" alt="${esc(alt)}">`;
  return `<picture><source media="(max-width: 640px)" srcset="${base + mob}"><img${clsAttr} src="${mainUrl}" alt="${esc(alt)}"></picture>`;
}

/* ---------- shared partials ---------- */
function head(title, base, extra = "") {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Averia+Serif+Libre:ital@0;1&family=Figtree:wght@400;500;600&family=Just+Me+Again+Down+Here&family=Lato&family=Space+Mono&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${base}css/style.css?v=${ver("css/style.css")}">
<link rel="icon" type="image/png" href="${base}favicon-96x96.png" sizes="96x96">
<link rel="icon" type="image/svg+xml" href="${base}favicon.svg">
<link rel="shortcut icon" href="${base}favicon.ico">
<link rel="apple-touch-icon" sizes="180x180" href="${base}apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="jkavenka">
<link rel="manifest" href="${base}site.webmanifest">
${extra}<script>document.documentElement.classList.add('js')</script>
</head>
<body>`;
}

function header(site, base, icon = "") {
  const iconHtml = icon ? `<div class="header__icon"><img src="${icon}" alt=""></div>` : "";
  return `<header class="header">
  <a class="header__logo" href="${base}index.html" aria-label="Home">
    <img src="${asset("assets/site/jk-logo", null, base)}" alt="JK">
  </a>
  ${iconHtml}
  <button class="email" type="button" data-email="${esc(site.email)}" aria-label="Copy email address">
    <span class="email__text shimmer" data-text="${esc(site.email)}">${esc(site.email)}</span>
    <span class="email__icon">
      <img class="email__copy" src="${asset("assets/site/copy", null, base)}" alt="">
      <img class="email__check" src="${asset("assets/site/check", null, base)}" alt="Copied">
    </span>
  </button>
</header>`;
}

function footer(site, base) {
  // Footer text comes from site.yml `footer:` — {year} auto-fills the current
  // year. Set it to "" to hide the footer entirely.
  const raw = site.footer != null ? site.footer : `© {year} ${site.name}`;
  const text = String(raw).replace(/\{year\}/g, new Date().getFullYear());
  const bar = text.trim() ? `<footer class="site-footer page">${mdInline(text)}</footer>\n` : "";
  return `${bar}<script src="${base}js/main.js?v=${ver("js/main.js")}"></script>
</body>
</html>`;
}

/* ---------- home: case card ---------- */
function cardTags(tags = []) {
  return tags.map((t) => `<p class="t-caps">${esc(t)}</p>`).join("\n        ");
}

function caseCard(c, base) {
  const href = `${base}cases/${c.slug}.html`;
  const bg = c.card_background ? `background:${esc(c.card_background)}` : "";
  // Each cover is a filename (equal width) or { src, span } to weight its width.
  // e.g. spans of 1 and 2 give a 1/3 · 2/3 split; order controls which is which.
  const norm = (it) =>
    typeof it === "string"
      ? { src: it, span: 1 }
      : { src: it.src || it.image, span: Number(it.span) || 1, outline: it.outline };
  const imgs = (c.card_images || []).slice(0, 3).map(norm);
  // `outline:` on a card image draws a thin 1px border on that cover — useful
  // when the cover has a white/light background that blends into the page.
  // Accepts a hex/color string ("#e5e5e5") or `true` for a subtle default gray.
  const outlineColor = (o) =>
    o === true ? "rgba(0,0,0,0.08)" : (typeof o === "string" && o.trim() ? o.trim() : "");
  const shot = (src, span, outline) => {
    const col = outlineColor(outline);
    const parts = [bg, span !== 1 ? `flex-grow:${span}` : "", col ? `--shot-outline:${esc(col)}` : ""].filter(Boolean);
    const cls = col ? "shot shot--outline" : "shot";
    const style = parts.length ? ` style="${parts.join(";")}"` : "";
    const inner = src ? pictureTag(src, c.slug, base, { alt: `${c.title} preview` }) : "";
    return `<a class="${cls}" href="${href}"${style}>${inner}</a>`;
  };
  const shots = imgs.length
    ? imgs.map((im) => shot(im.src, im.span, im.outline)).join("\n      ")
    : shot(null, 1, false);
  return `<article class="case-card">
    <div class="case-card__left">
      <div class="case-card__desc">
        <a href="${href}"><p class="t-card-title shimmer" data-text="${esc(c.title)}">${esc(c.title)}</p></a>
        <p class="t-cap13 desc-text">${mdInline(c.card_description || "")}</p>
      </div>
      <div class="case-card__tags">
        ${cardTags(c.tags)}
      </div>
    </div>
    <div class="case-card__right stagger">
      ${shots}
    </div>
  </article>`;
}

/* ---------- home: memory lane ----------
   A wall of photos that float gently on the page. Positions are computed here,
   once, at build time — deterministic (seeded) so the layout is stable between
   builds and never shifts at runtime. Each photo gets scattered coordinates
   (as %), a base rotation and small drift parameters, all emitted as CSS custom
   properties; the actual motion is a transform-only CSS animation (cheap, GPU).
   On phones the scatter is ignored and a loose two-column grid takes over. */

// Tiny deterministic PRNG so the scatter is reproducible (same seed → same wall).
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Lay n photos on a jittered, half-offset grid inside a 1248-wide virtual
// canvas. Returns per-item placement (% of the field) plus drift params, and
// the field's height so the section can hold a matching aspect-ratio.
function memoryScatter(n) {
  const W = 1248;
  const RATIO = 1;                                    // square tiles — match the
                                                      // card's image region so the
                                                      // open morph is seamless
  const cols = n <= 6 ? 3 : n <= 12 ? 4 : 5;
  const rows = Math.ceil(n / cols);
  const cellW = W / cols;
  const tileW = cellW * 0.8;                          // gaps + room to overlap
  const tileH = tileW * RATIO;
  const rowGap = tileH * 0.66;                        // rows overlap → stacked feel
  const H = tileH + (rows - 1) * rowGap + tileH * 0.32;
  const rng = mulberry32(0x5eed1a9);
  const items = [];
  for (let i = 0; i < n; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const stagger = row % 2 ? cellW * 0.5 : 0;        // broken-grid offset
    const jx = (rng() * 2 - 1) * cellW * 0.16;
    const jy = (rng() * 2 - 1) * tileH * 0.14;
    let x = col * cellW + stagger + (cellW - tileW) / 2 + jx;
    let y = row * rowGap + tileH * 0.16 + jy;
    x = Math.max(8, Math.min(x, W - tileW - 8));      // keep inside the frame
    const rot = ((rng() * 2 - 1) * 6).toFixed(2);     // ±6°
    const dx = ((rng() * 2 - 1) * 10).toFixed(1);     // drift px
    const dy = (6 + rng() * 9).toFixed(1);            // gentle float up
    const dr = ((rng() * 2 - 1) * 2.2).toFixed(2);    // drift rotation
    const dur = (7.5 + rng() * 5).toFixed(1);         // seconds
    const delay = (-rng() * 9).toFixed(1);            // desync starts
    items.push({
      xl: (x / W * 100).toFixed(3),
      yt: (y / H * 100).toFixed(3),
      wl: (tileW / W * 100).toFixed(3),
      rot, dx, dy, dr, dur, delay,
    });
  }
  return { items, W, H };
}

function renderMemoryLane(site, base) {
  const ml = site.memory_lane;
  if (!ml || !Array.isArray(ml.items) || !ml.items.length) return "";
  const items = ml.items.filter((it) => it && it.image);
  if (!items.length) return "";

  const { items: pos, W, H } = memoryScatter(items.length);

  const photos = items
    .map((it, i) => {
      const p = pos[i];
      const src = asset(it.image, null, base);
      const title = esc(it.title || "");
      // Description can contain markdown (paragraphs, links, italics). It's placed
      // in a data- attribute and injected as HTML by the card, so escape quotes.
      const desc = String(md(it.text || "")).replace(/"/g, "&quot;").replace(/\n/g, " ");
      const style =
        `--x:${p.xl}%;--y:${p.yt}%;--w:${p.wl}%;--r:${p.rot}deg;` +
        `--dx:${p.dx}px;--dy:${p.dy}px;--dr:${p.dr}deg;--dur:${p.dur}s;--delay:${p.delay}s`;
      return `<button type="button" class="ml-photo" style="${style}" data-title="${title}" data-desc="${desc}" data-img="${src}" aria-label="Open photo: ${title}">
        <span class="ml-photo__frame">
          <img src="${src}" loading="lazy" decoding="async" alt="${title}">
        </span>
      </button>`;
    })
    .join("\n      ");

  // Reusable photo card, populated + positioned by js/main.js on tap. It's a
  // single white frame holding the image, the text and the handwritten name;
  // the floating photo morphs into its image region (FLIP) when it opens.
  const modal = `<div class="ml-modal" hidden>
      <article class="ml-card" role="dialog" aria-modal="true" aria-labelledby="ml-card-name" tabindex="-1">
        <div class="ml-card__sheet">
          <div class="ml-card__bg"></div>
          <div class="ml-card__inner">
            <div class="ml-card__img"><img alt=""></div>
            <div class="ml-card__body">
              <div class="ml-card__desc"></div>
              <p class="ml-card__name" id="ml-card-name"></p>
            </div>
          </div>
        </div>
      </article>
    </div>`;

  return `<section class="memory-lane">
      <div class="ml-head">
        ${headTitle(ml.title || "Memory lane", ml.marker, base, { shimmer: true })}
        <div class="section-title-sub">${esc(ml.subtitle || "")}</div>
      </div>
      <div class="ml-field" style="aspect-ratio:${W} / ${Math.round(H)}">
        <div class="ml-leaves" aria-hidden="true"></div>
      ${photos}
      </div>
      ${modal}
    </section>`;
}

/* ---------- home page ---------- */
function renderHome(site, cases) {
  const base = "";
  const cardsHtml = cases.map((c) => caseCard(c, base)).join("\n\n    ");

  // Optional hero bird: rendered only if an assets/site/bird.* file exists.
  const birdImg = IMG_EXT.some((e) => fs.existsSync(path.join(ROOT, "assets", "site", `bird.${e}`)))
    ? `<span class="hero__bird"><img class="hero__bird-img" src="${asset("assets/site/bird", null, base)}" alt=""></span>`
    : "";

  const skills = site.skills || {};
  const cookies = (skills.items || [])
    .map(
      (it) => `<div class="cookie">
          <div class="cookie__img"><img src="${asset(it.image, null, base)}" alt=""></div>
          <div class="cookie__text">
            <h3>${esc(it.title)}</h3>
            <p>${mdInline(it.text || "")}</p>
          </div>
        </div>`
    )
    .join("\n        ");

  const skillsBg = skills.image ? `<img class="bg" src="${asset(skills.image, null, base)}" alt="">` : "";

  return `${head(`${site.name} — interface designer`, base)}
${header(site, base)}
<main class="page">
  <div class="sections">

    <section class="hero">
      ${site.clouds_image ? `<img class="hero__clouds" src="${asset(site.clouds_image, null, base)}" alt="">` : ""}
      ${birdImg}
      <div class="hero__title">
        <span class="t-display">${esc(site.name)}</span>
        <span class="hero__caption"><span class="ipa">${esc(site.pronunciation || "")}</span><span>${esc(site.noun_label || "")}</span></span>
      </div>
      <p class="hero__subtitle">${esc(site.tagline || "")}</p>
    </section>

    <section class="work">
      <div class="work__head">
        ${headTitle(site.work_title || "Selected work", site.work_marker, base, { shimmer: true })}
        <div class="section-title-sub">${esc(site.work_subtitle || "")}</div>
      </div>

    ${cardsHtml}
    </section>

    <section class="piece">
      <div class="piece__title">
        ${skillsBg}
        <h2 class="t-h30 shimmer" data-text="${esc(skills.title || "")}">${esc(skills.title || "")}</h2>
      </div>
      <div class="piece__right">
        <div class="cookies">
        ${cookies}
        </div>
        ${skills.note ? `<div class="piece__note">${mdInline(skills.note)}</div>` : ""}
      </div>
    </section>

    ${renderMemoryLane(site, base)}

  </div>
</main>
${footer(site, base)}`;
}

/* ---------- case page ---------- */
function textSection(s, base) {
  return `<div class="text-section">
      ${headTitle(s.title, s.marker, base)}
      <div class="t-base body">${md(s.body || "")}</div>
    </div>`;
}

function shotSection(s, slug, base) {
  const features = (s.features || [])
    .map((f) => `<p>${mdInline(f)}</p>`)
    .join("\n        ");
  const figLabel = s.fig != null ? `fig. ${esc(s.fig)}` : "";
  // `embeds:` renders a row of lazy-loaded iframes (self-contained animations
  // living in assets/cases/<slug>/). They stack into a column on mobile via CSS.
  const embeds = Array.isArray(s.embeds) && s.embeds.length
    ? `<div class="shot-anim-row">\n        ${s.embeds.map((f) => {
        const src = String(f).includes("/") ? `${base}${f}` : `${base}assets/cases/${slug}/${f}`;
        return `<iframe class="shot-anim" src="${esc(src)}" loading="lazy" scrolling="no" title="${esc(s.title || "")}"></iframe>`;
      }).join("\n        ")}\n      </div>`
    : "";
  const image = embeds || (s.image
    ? `<div class="shot-section__img">${pictureTag(s.image, slug, base, { alt: s.title || "" })}</div>`
    : "");
  return `<section class="shot-section">
      <div class="shot-section__head">
        <div class="shot-section__title">
          <span class="fig">${figLabel}</span>
          <span class="t-cap16">${esc(s.title || "")}</span>
        </div>
        <div class="shot-section__features">
        ${features}
        </div>
      </div>
      ${image}
    </section>`;
}

// Ordered list of text sections and screenshots, interleaved however the case
// file lists them. Consecutive text blocks are grouped (like the Figma
// section-groups); each screenshot renders on its own. A block is a screenshot
// if it has an image/features/fig (or type: screenshot), otherwise a text section.
function renderBlocks(blocks, c, base) {
  const out = [];
  let group = [];
  const flush = () => {
    if (group.length) {
      out.push(`<div class="section-group">\n    ${group.join("\n\n    ")}\n    </div>`);
      group = [];
    }
  };
  for (const b of blocks) {
    const isText =
      b.type === "text" || b.type === "section" ||
      (b.type == null && b.body != null && b.image == null && b.features == null && b.fig == null);
    if (isText) group.push(textSection(b, base));
    else { flush(); out.push(shotSection(b, c.slug, base)); }
  }
  flush();
  return out.join("\n\n    ");
}

// Prev / next case navigation. `prev` sits on the left, `next` on the right.
function caseNav(prev, next, base) {
  if (!prev && !next) {
    return `<div class="backlink"><a href="${base}index.html">← Back to all work</a></div>`;
  }
  const link = (item, dir) => {
    if (!item) return `<span class="case-nav__link"></span>`;
    const label = dir === "prev" ? "Previous" : "Next";
    return `<a class="case-nav__link case-nav__${dir}" href="${base}cases/${item.slug}.html">
      <span class="case-nav__label">${label}</span>
      <span class="case-nav__name t-h30 shimmer" data-text="${esc(item.title)}">${esc(item.title)}</span>
    </a>`;
  };
  return `<nav class="case-nav">
    ${link(prev, "prev")}
    ${link(next, "next")}
  </nav>`;
}

function renderCase(site, c, prev, next) {
  const base = "../";
  const icon = c.icon ? asset(c.icon, c.slug, base) : "";
  // Hero cover: an explicit field, or just a `hero.*` file dropped in the case
  // folder. Falls back to hero_color when there's no image.
  const heroRef = c.hero_image || c.hero_cover || c.hero_background || autoCaseImage(c.slug, "hero");
  const heroImg = heroRef ? pictureTag(heroRef, c.slug, base, { cls: "bg", alt: "" }) : "";
  // Panel inline style: optional `hero_color` background and, when set,
  // `hero_text_color` — the colour of the title + year overlaid on the hero
  // (defaults to white via CSS var). One value drives both.
  const heroStyleParts = [];
  if (c.hero_color) heroStyleParts.push(`background:${esc(c.hero_color)}`);
  if (c.hero_text_color) heroStyleParts.push(`--hero-text:${esc(c.hero_text_color)}`);
  const heroStyle = heroStyleParts.length ? ` style="${heroStyleParts.join(";")}"` : "";

  // Optional animated hero. `hero_animation: lamps` overlays a canvas of
  // dressing-table bulbs (js/hero-lamps.js) behind the panel title. The
  // `hero_color` still renders as the no-JS fallback background.
  const heroAnim = c.hero_animation ? String(c.hero_animation).trim() : "";
  const panelAttr = heroAnim ? `${heroStyle} data-lamps` : heroStyle;
  const heroCanvas = heroAnim ? `<canvas class="hero-lamps" aria-hidden="true"></canvas>\n        ` : "";
  const heroScript = heroAnim ? `<script defer src="${base}js/hero-lamps.js?v=${ver("js/hero-lamps.js")}"></script>\n` : "";

  // Body: either an ordered `blocks:` list (interleaved), or the classic
  // `sections:` (grouped) followed by `screenshots:`.
  let bodyHtml;
  if (Array.isArray(c.blocks) && c.blocks.length) {
    bodyHtml = renderBlocks(c.blocks, c, base);
  } else {
    const sections = (c.sections || []).map((s) => textSection(s, base)).join("\n\n    ");
    const sectionGroup = sections ? `<div class="section-group">\n    ${sections}\n    </div>` : "";
    const shots = (c.screenshots || []).map((s) => shotSection(s, c.slug, base)).join("\n\n    ");
    bodyHtml = [sectionGroup, shots].filter(Boolean).join("\n\n    ");
  }

  const list = [];
  if (c.input) list.push(`<div class="thing"><p class="label">My input</p><p class="value">${mdInline(c.input)}</p></div>`);
  if (c.results) list.push(`<div class="thing"><p class="label">Results</p><p class="value">${mdInline(c.results)}</p></div>`);
  if (c.live_url) {
    const raw = String(c.live_url).trim();
    const href = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const label = c.live_label || href.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/+$/, "");
    list.push(`<div class="thing"><p class="label">See live</p><p class="value"><a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a></p></div>`);
  }

  return `${head(`${c.title} — ${site.name}`, base, heroScript)}
${header(site, base, icon)}
<main class="page">
  <div class="sections">

    <section class="case-hero">
      <div class="case-hero__panel"${panelAttr}>
        ${heroCanvas}${heroImg}
        <p class="name t-display">${esc(c.title)}</p>
        <p class="case-study t-caps">${c.year ? `Case study / ${esc(c.year)}` : "Case study"}</p>
      </div>
      <div class="case-hero__meta">
        <p class="lead t-base">${mdInline(c.description || "")}</p>
        <div class="case-hero__list">
          ${list.join("\n          ")}
        </div>
      </div>
    </section>

    ${bodyHtml}

    ${caseNav(prev, next, base)}

  </div>
</main>
${footer(site, base)}`;
}

/* ---------- run ---------- */
function build() {
  const site = readYaml(path.join(CONTENT, "site.yml"));

  const files = fs.existsSync(CASES_DIR)
    ? fs.readdirSync(CASES_DIR).filter((f) => f.endsWith(".md"))
    : [];

  const cases = files
    .map((f) => {
      try {
        const { data } = matter(read(path.join(CASES_DIR, f)));
        return { ...data, slug: data.slug || f.replace(/\.md$/, "") };
      } catch (e) {
        // Don't let one bad file abort the whole build — skip it with a clear note.
        const where = e.mark ? ` (line ${e.mark.line + 1})` : "";
        console.error(`\n✗ Skipped content/cases/${f}${where}: ${e.reason || e.message}`);
        console.error(`  Common cause: a TAB character in the front matter — YAML needs spaces for indentation.\n`);
        return null;
      }
    })
    .filter(Boolean);

  // Order: primarily by the `case_order` list in site.yml (just rearrange it to
  // reorder the home page). Any case not listed falls back to its `order:` field,
  // then its name — so a new file still shows up (at the end) even if you forget
  // to add it to the list.
  const orderList = Array.isArray(site.case_order) ? site.case_order : [];
  const rank = (c) => {
    const i = orderList.indexOf(c.slug);
    return i === -1 ? Infinity : i;
  };
  cases.sort(
    (a, b) =>
      rank(a) - rank(b) ||
      (a.order ?? 999) - (b.order ?? 999) ||
      String(a.title).localeCompare(String(b.title))
  );

  // Home
  fs.writeFileSync(path.join(ROOT, "index.html"), renderHome(site, cases));

  // Case pages
  const outCases = path.join(ROOT, "cases");
  fs.mkdirSync(outCases, { recursive: true });
  const n = cases.length;
  cases.forEach((c, i) => {
    // Wrap around so every case has both a previous and a next.
    const prev = n > 1 ? cases[(i - 1 + n) % n] : null;
    const next = n > 1 ? cases[(i + 1) % n] : null;
    fs.writeFileSync(path.join(outCases, `${c.slug}.html`), renderCase(site, c, prev, next));
  });

  console.log(`✓ Built index.html + ${cases.length} case page(s): ${cases.map((c) => c.slug).join(", ")}`);
}

build();
