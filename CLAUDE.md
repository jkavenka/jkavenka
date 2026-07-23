# CLAUDE.md — working rules for this repo

Read this before touching anything. It exists to keep an AI assistant from
accidentally destroying real, committed files. A past session overwrote the
logo and several icons by running a bulk generator blindly — these rules make
that class of mistake hard to repeat.

## What this project is

A markdown-driven **static site**. You edit `content/` (text) and `assets/`
(images); `build.js` turns them into `index.html` + `cases/*.html`. No
framework, no database. GitHub Pages hosts it.

```
content/site.yml      → home intro, "what I'm good at", memory lane, email
content/cases/*.md    → one file per project (card + full case page)
assets/site/*         → logo, icons, background images  (REAL, committed)
assets/cases/<slug>/* → that project's images           (REAL, committed)
assets/memory-lane/*  → memory-lane photos              (REAL, committed)
```

Commands: `npm run build` (build once) · `npm run dev` (build + local server) ·
`npm run watch` (rebuild on save).

## Generated vs source — never confuse them

- **GENERATED, never hand-edit:** `index.html`, everything in `cases/`. The
  build overwrites them. To change page content, edit `content/` and rebuild.
- **SOURCE, safe to edit:** `content/**`, `assets/**`, `css/**`, `js/**`,
  `build.js`, and the config files.

## File-safety rules (the important part)

1. **Never overwrite or delete a committed file to produce a placeholder,
   temp, or generated artifact.** Real assets in `assets/` are the source of
   truth and cannot be regenerated from this repo.
2. **`scripts/gen-placeholders.mjs` is a WHOLE-SET generator, not a
   single-asset tool.** It only ever fills *missing* files now (it skips any
   file that exists or has a real raster sibling), so it's safe to re-run — but
   still prefer **writing new placeholder images directly to their exact
   destination** over invoking bulk scripts.
3. **Before running any script or command that writes/deletes files, state
   what it will touch.** If it can hit anything outside the intended target,
   stop and confirm with the user first.
4. **Prefer creating a file at its final path** (e.g. write
   `assets/memory-lane/p11.svg`) over running a generator that rewrites a set.
5. **This mounted folder may not include `.git`.** The assistant often can't
   `git checkout` to recover here — so a wrong overwrite may only be
   recoverable from the user's machine. Treat every committed file as
   irreplaceable and act accordingly.

## Backup / restore habit

- **Before any destructive or bulk file operation** (running a generator,
  moving/renaming many files, mass edits), ask the user to commit first — or at
  minimum note that they should — so there's a clean restore point.
- **After file changes, verify:** run `git status` (from the user's repo root)
  and confirm only the intended files changed. Flag anything unexpected.
- Recovery for accidental overwrites of committed files:
  `git checkout -- <path>` from the repo root.

## Asset conventions

- Image references in `content/` may omit the extension; the build picks the
  real file (`avif` > `webp` > `png` > `jpg` > `svg`). Keep sources ≲1400px.
- One real image per name. Don't leave a placeholder `.svg` next to a real
  `.avif` of the same name — it triggers "multiple files" build warnings.

## Memory lane (recent feature)

Photos that float on the home page and open as an instant-photo card on tap.
Content lives under `memory_lane:` in `content/site.yml` (mirrors `skills:`);
images go in `assets/memory-lane/`. Layout/scatter is in `build.js`
(`renderMemoryLane` + `memoryScatter`), styles in `css/style.css`
(`.memory-lane` block), interaction in `js/main.js`.
