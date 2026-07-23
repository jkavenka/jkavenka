# Genia — portfolio

A lightweight portfolio. You write **markdown**, it builds to **plain HTML/CSS/JS**, and GitHub Pages hosts it for free. No framework, no database.

- **Home** = your intro + a grid of case cards.
- **Case page** = one page per project, generated from the same markdown file.

Everything you'll ever edit lives in two places: `content/` (text) and `assets/` (images).

---

## The 30-second mental model

```
content/site.yml         → home intro, "what I'm good at", email
content/cases/*.md        → one file per project (card + full case page)
assets/site/*             → logo, icons, background images
assets/cases/<slug>/*     → that project's images
```

You edit those, then either **push to GitHub** (it rebuilds itself) or run `npm run build` locally. That's the whole pipeline.

---

> **You never edit HTML.** `index.html` and everything in `cases/` are *generated* from the markdown by the build — if you edit them by hand, the next build overwrites your changes. All content lives in `content/`.

## Add a new case (the common task)

1. **Copy** any file in `content/cases/` to a new name, e.g. `content/cases/newproject.md`. The filename (minus `.md`) becomes the URL: `/cases/newproject.html`.
2. **Fill in the fields** (see the field reference below).
3. **Drop the images** into `assets/cases/newproject/` — filenames must match what you wrote in the file.
4. **Place it in the order** — add `newproject` to the `case_order:` list in `content/site.yml` where you want it (it also shows up at the end if you forget).
5. Push (or `npm run build`). Done.

To **edit** a case, just change its `.md` file. To **remove** one, delete the file (and its line in `case_order`).

## Reorder the home page

Open `content/site.yml` and rearrange the `case_order:` list — top of the list = first card. That's the whole job; no numbers to juggle.

```yaml
case_order:
  - omnomnom
  - apollon      # ← moved up
  - anyone
  - agence-radar
  - uniloan
```

Each entry is a case filename without `.md`. Any case not in the list still appears (at the end), so nothing ever silently disappears.

---

## Field reference

Each case file is YAML "front matter" between the `---` lines. Fields:

| Field | What it is |
|---|---|
| `title` | Project name (card + case-page header) |
| `year` | Shown on the case-page header panel |
| `order` | *(optional)* Fallback position, only used for cases not listed in `case_order` (see "Reorder the home page"). |
| `tags` | 1–3 short tags, shown in caps on the card |
| `card_description` | The one-liner on the home card |
| `card_background` | Hex colour behind the card images (e.g. `"#221f23"`) |
| `card_images` | **1–3** covers, shown left→right on the card. A plain filename fills an equal share; give an item a `span` to weight its width (see below). |
| `hero_image` | Cover image for the case-page header panel. Or just drop a `hero.*` file into the case's folder — it's picked up automatically. |
| `hero_color` | Panel colour used only when there's no hero image |
| `icon` | *(optional)* custom 24×24 header icon for this case |
| `description` | The lead paragraph at the top of the case page |
| `input` | "My input" — your role/deliverables |
| `results` | "Results" — a headline outcome |
| `live_url` | *(optional)* Adds a "See live" link in the hero, opening in a new tab. Omit it for projects with no live site. Add `live_label` to override the shown text (defaults to the cleaned domain). |
| `sections` | Text sections (Brief, Discovery, …). **Add as many as you like.** Each has a `title`, an optional `marker` icon, and a `body`. |
| `screenshots` | Screenshot blocks. Each has `fig`, `title`, a `features` list, and one `image`. |
| `blocks` | *(alternative to the two above)* One ordered list that **interleaves** text sections and screenshots in the order you write them. See below. |

### Cover widths on the home card

By default the covers share the card equally (two = 50/50, three = thirds). To make them unequal, give a cover a **`span`** (its share of the width). The order you list them is left→right.

```yaml
card_images:
  - src: cover-1.svg
    span: 1        # takes 1 part  → 1/3 of the width
  - src: cover-2.svg
    span: 2        # takes 2 parts → 2/3 of the width
```

Swap the spans (or the order) to flip which side is wider. Plain filenames (no `span`) count as `1`, so you can mix: `- cover-1.svg` and `- { src: cover-2.svg, span: 2 }` also works.

**Cover outline.** If a cover has a white/light background that bleeds into the page, add a thin 1px frame with **`outline`** — per image, so you can outline only the covers that need it:

```yaml
card_images:
  - src: cover-1.svg
    outline: "#e5e5e5"   # any hex/colour → hairline in that colour
  - cover-2.svg          # no outline
  - src: cover-3.svg
    outline: true        # subtle default grey (rgba(0,0,0,0.08))
```

The outline sits just inside the cover edge and doesn't change the layout. Combine it with `span` on the same item if needed.

**Text sections** vary per case — add or remove freely. Each can have its own little blue marker icon via `marker:`:

```yaml
sections:
  - title: Brief
    marker: flower        # optional — defaults to "flower" if omitted
    body: |
      First paragraph. Leave a blank line between paragraphs.

      Second paragraph. You can use **bold**, *italics*, and [links](https://…).
  - title: Discovery
    marker: sparkle
    body: |
      …
```

### Title marker icons (the 16×16 blue icons)

Every section title — and the "Selected work" heading — shows a small 16×16 icon to its left. You choose it per title with `marker:` (on a section) or `work_marker:` (in `site.yml`).

Built-in options live in `assets/icons/`: **flower, sparkle, star, leaf, asterisk, dot**. Reference them by filename without the extension (`marker: star`).

**Add your own:** drop a 16×16 SVG into `assets/icons/` (e.g. `heart.svg`), then use `marker: heart`. Keep the fill colour `#9FB4C7` to match, or use any colour you like.

**Screenshot sections** follow the "fig. N → description → image" structure:

```yaml
screenshots:
  - fig: 1
    title: Content-focused feed
    features:
      - First highlight;
      - Second highlight.
    image: fig-1.png
```

> Image filenames with **no slash** (`fig-1.png`) are looked up in that case's own folder (`assets/cases/<slug>/`). A path with a slash (`assets/site/x.png`) is taken from the project root.

### Interleaving text and screenshots (`blocks`)

`sections:` always renders **all** text first, then `screenshots:` renders all images. When you want them mixed — text, then a screenshot, then more text, then screenshots — use a single ordered list called **`blocks`** instead. Each item appears in the exact order you write it:

```yaml
blocks:
  - title: Brief            # a text section (has `body`)
    marker: brief
    body: |
      …
  - title: Discovery
    marker: eye
    body: |
      …
  - fig: 1                  # a screenshot (has `fig`/`features`/`image`)
    title: Content-focused feed
    features:
      - First highlight;
    image: fig-1.png
  - title: Design           # back to text — appears AFTER the screenshot
    marker: design
    body: |
      …
  - fig: 2
    title: Easy search
    features:
      - …
    image: fig-2.png
```

A block is treated as a **screenshot** if it has `fig`, `features`, or `image`; otherwise it's a **text section**. Consecutive text blocks are grouped together automatically (matching the spacing in the design). See `content/cases/apollon.md` for a full working example.

> ⚠️ **Don't repeat `sections:` or `screenshots:` to interleave** — YAML only allows each key once, so the second one silently overwrites the first. Use one `blocks:` list instead. And use *either* `blocks:` *or* `sections:`+`screenshots:` in a file, not both (if `blocks` is present it wins).

---

## Replacing the placeholder images

Every image right now is a grey **placeholder** (`.svg`) that says "replace me". To use real artwork:

1. In Figma, select the frame/cover, **Export** it (PNG @2x, or JPG for photos).
2. Save it into the matching folder (`assets/cases/<slug>/` for a case, `assets/site/` for site chrome).
3. That's it — **you don't need to touch the extension in the code.**

**Extensions are optional.** References are resolved by *name*: `clouds` matches whatever `clouds.*` file is present (`.jpg`, `.png`, `.webp`, `.svg`, …). So to replace a placeholder you can simply drop `clouds.jpg` in and delete `clouds.svg` — no edit to `site.yml` needed. (Writing the full `clouds.jpg` in the reference also works; both are fine.)

> ⚠️ **Don't keep two files with the same name.** If both `clouds.svg` and `clouds.jpg` exist, the build prints a warning and picks the raster one — delete the leftover so it's unambiguous.

Recommended sizes: **card covers** ~600×750, **case-page screenshots** ~1200px wide. Keep files reasonably small (JPG for photos, PNG for UI).

The **logo** (`assets/site/jk-logo`), **copy icon**, cloud/nature backdrops, and skill icons are placeholders too — swap them the same way. If the build can't find an image, it warns you by name at build time.

### Separate mobile version of an image

Some screenshots look better with a mobile-specific crop. To provide one, drop a second file **next to** the original with `.mobile` before the extension:

```
assets/cases/apollon/fig-1.png          ← desktop / tablet
assets/cases/apollon/fig-1.mobile.png   ← used at ≤640px (phones)
```

You don't change anything in the markdown — the build notices the `.mobile` sibling and emits a `<picture>` that automatically serves it on phones and the normal file everywhere else. No mobile file? It just uses the one image everywhere. The two files don't even need the same extension (`fig-1.png` + `fig-1.mobile.jpg` is fine).

---

## Preview locally (optional)

You need [Node](https://nodejs.org) installed. Then, in this folder:

```bash
npm install       # first time only
npm run watch     # builds, serves at http://localhost:8080, and auto-rebuilds on every save
```

`npm run watch` is the easiest way to work: run it once, leave it open, edit content or drop in images, then just refresh your browser. Stop it with `Ctrl + C`.

Other commands: `npm run build` (build once, no server), `npm run dev` (build once + serve, no auto-rebuild).

---

## Publish on GitHub Pages

1. Create a GitHub repo and push this folder to the `main` branch.
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push. The included workflow (`.github/workflows/deploy.yml`) builds the markdown and publishes automatically. Your site appears at `https://<username>.github.io/<repo>/`.

From then on: **edit markdown → commit → push → live.** You never have to build by hand.

### Custom domain (later)
Add a file named `CNAME` (no extension) containing your domain, e.g. `genia.design`, then set the domain in Settings → Pages.

---

## Files you normally *don't* touch

`build.js` (the generator), `serve.js` (local preview), `css/style.css` (the design system — colours, fonts, grid, all from the Figma source), `js/main.js` (email copy button). Edit these only if you want to change the design itself.
