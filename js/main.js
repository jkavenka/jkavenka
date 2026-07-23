/* main.js — click-to-copy email + scroll reveals. No dependencies. */

/* ---- Scroll reveal (fade + rise) with a light stagger for lists ----
   Elements start hidden via CSS (html.js). We add .is-visible as each one
   enters the viewport. Honors prefers-reduced-motion by revealing everything
   immediately. */
(function () {
  const targets = document.querySelectorAll(".reveal-target, .stagger");
  if (!targets.length) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );
  targets.forEach((el) => io.observe(el));
})();

/* ---- Split-text entrance for section titles (.t-h30) ----
   Each title splits into per-character spans that fade + rise in with a stagger
   when it scrolls into view. Words stay intact so wrapping is unaffected. The
   full text stays readable to screen readers via aria-label. Skipped entirely
   under prefers-reduced-motion (titles just show normally). */
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  const titles = [];
  document.querySelectorAll(".t-h30").forEach((el) => {
    if (el.dataset.split) return;
    el.dataset.split = "1";
    const text = el.textContent;
    el.setAttribute("aria-label", text);
    el.textContent = "";
    let i = 0;
    // split on whitespace, keeping real spaces between words (so lines wrap)
    text.split(/(\s+)/).forEach((token) => {
      if (token === "") return;
      if (/^\s+$/.test(token)) { el.appendChild(document.createTextNode(" ")); return; }
      const word = document.createElement("span");
      word.className = "st-word";
      for (const ch of token) {
        const c = document.createElement("span");
        c.className = "st-char";
        c.setAttribute("aria-hidden", "true");
        c.textContent = ch;
        c.style.setProperty("--i", i++);
        word.appendChild(c);
      }
      el.appendChild(word);
    });
    titles.push(el);
  });
  if (!titles.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add("st-in"); io.unobserve(e.target); }
      }
    },
    { rootMargin: "0px 0px -5% 0px", threshold: 0.15 }
  );
  titles.forEach((el) => io.observe(el));
})();

/* ---- Shy bird: eases away from the cursor when it gets near ----
   Only on hover-capable pointers, and off under reduced-motion. */
(function () {
  const hero = document.querySelector(".hero");
  const bird = document.querySelector(".hero__bird");
  if (!hero || !bird) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const RADIUS = 100; // how close the cursor must get (px)
  const MAX = 16;     // how far the bird slips away (px) — keep it "slight"
  let shyX = 0, shyY = 0, lastE = null, queued = false;

  const set = (x, y) => {
    shyX = x; shyY = y;
    bird.style.setProperty("--shy-x", x.toFixed(1) + "px");
    bird.style.setProperty("--shy-y", y.toFixed(1) + "px");
  };

  const update = () => {
    queued = false;
    const r = bird.getBoundingClientRect();
    // rest centre = current centre minus the offset we're currently applying
    const cx = r.left + r.width / 2 - shyX;
    const cy = r.top + r.height / 2 - shyY;
    const dx = cx - lastE.clientX;
    const dy = cy - lastE.clientY;
    const dist = Math.hypot(dx, dy);
    if (dist < RADIUS) {
      const force = (1 - dist / RADIUS) * MAX;
      const n = dist || 1;
      set((dx / n) * force, (dy / n) * force); // push away from cursor
    } else if (shyX || shyY) {
      set(0, 0);
    }
  };

  hero.addEventListener("mousemove", (e) => {
    lastE = e;
    if (!queued) { queued = true; requestAnimationFrame(update); }
  });
  hero.addEventListener("mouseleave", () => set(0, 0));
})();

/* ---- Cursor light on case covers ----
   Moves a soft highlight (CSS vars --lx/--ly) to the cursor over each cover.
   Hover-capable pointers only; the CSS handles the fade in/out. */
(function () {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.querySelectorAll(".case-card__right .shot").forEach((shot) => {
    let rect = null;
    shot.addEventListener("mouseenter", () => { rect = shot.getBoundingClientRect(); });
    shot.addEventListener("mousemove", (e) => {
      if (!rect) rect = shot.getBoundingClientRect();
      const fx = (e.clientX - rect.left) / rect.width;   // 0..1
      const fy = (e.clientY - rect.top) / rect.height;   // 0..1
      shot.style.setProperty("--lx", (fx * 100).toFixed(1) + "%");
      shot.style.setProperty("--ly", (fy * 100).toFixed(1) + "%");
      shot.style.setProperty("--hue", ((fx - 0.5) * 40).toFixed(1) + "deg"); // ~-14..+14
    });
  });
})();

/* ---- Graceful image fade-in ----
   Case-page hero panels and home-page cover thumbs both fade in over their own
   background as they decode, so there's no jarring flat-rectangle→picture swap.
   Fully automatic — no per-image colors. Cached images (already complete) are
   marked loaded right away. */
(function () {
  document.querySelectorAll(".case-hero__panel img.bg, .case-card__right .shot img").forEach((img) => {
    const show = () => img.classList.add("is-loaded");
    if (img.complete && img.naturalWidth) show();
    else { img.addEventListener("load", show, { once: true }); img.addEventListener("error", show, { once: true }); }
  });
})();

/* ---- Click-to-copy email ---- */
document.querySelectorAll(".email").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const email = btn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const t = document.createElement("textarea");
      t.value = email; document.body.appendChild(t); t.select();
      document.execCommand("copy"); t.remove();
    }
    btn.classList.add("is-copied");
    setTimeout(() => btn.classList.remove("is-copied"), 1400);
  });
});

/* ---- Memory lane: tap a floating photo and it morphs into a single photo card
   (a shared-element / FLIP transition — the photo grows into the card's image
   region while the frame + text scale and fade in around it). The other photos
   recede (blur + shrink); tap anywhere or press Esc to close. The drift runs
   only while the section is on screen and freezes while a card is open. */
(function () {
  const section = document.querySelector(".memory-lane");
  if (!section) return;
  const field = section.querySelector(".ml-field");
  const modal = section.querySelector(".ml-modal");
  if (!field || !modal) return;

  const card = modal.querySelector(".ml-card");
  const sheet = modal.querySelector(".ml-card__sheet");
  const bg = modal.querySelector(".ml-card__bg");   // white frame + shadow (chrome)
  const imgWrap = modal.querySelector(".ml-card__img");
  const mImg = imgWrap.querySelector("img");
  const mDesc = modal.querySelector(".ml-card__desc");
  const mName = modal.querySelector(".ml-card__name");
  const body = modal.querySelector(".ml-card__body");
  const photos = Array.from(field.querySelectorAll(".ml-photo"));
  if (!photos.length) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
  const MORPH = 400;      // morph duration, ms
  const MAX_TILT = 5;     // resting tilt of the open card, degrees
  // Strong ease-in-out for the on-screen morph (grow/shrink travel) — Emil's
  // recommended curve for movement, vs the ease-out used for enter/exit fades.
  const EASE = "cubic-bezier(0.77, 0, 0.175, 1)";
  const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
  const TR = `transform ${MORPH}ms ${EASE}`;        // position/scale/tilt (travel)
  // The image's rotation stays on ease-out (fast start) so it straightens almost
  // immediately on open — otherwise it lingers at the pile angle against the
  // upright frame while the chrome fades in. Decoupled from the travel curve.
  const IMG_TR = `transform ${MORPH}ms ${EASE_OUT}`;

  let active = null;      // the open photo button
  let cardLeft = 0, cardTop = 0, tilt = 0;
  // Image-region geometry, measured once at open while the sheet is FLAT and
  // cached — so the close morph uses the same numbers and can't be thrown off by
  // the resting tilt (a rotated element's bounding box is bigger and offset).
  let imgOffX = 0, imgOffY = 0, imgW = 1, imgH = 1;
  let closeTimer = 0, endTimer = 0;
  let animating = false;

  // On-screen rotation of an element (deg) from its computed transform matrix.
  function angleOf(el) {
    const t = getComputedStyle(el).transform;
    if (!t || t === "none") return 0;
    const m = new DOMMatrixReadOnly(t);
    return Math.atan2(m.b, m.a) * 180 / Math.PI;
  }

  // The thumbnail's true geometry: center, actual square side (backing out its
  // rotation from the axis-aligned bounding box), and its on-screen angle (photo
  // rotation + any frame rotation). The card image morphs to match all three.
  function thumbGeom(btn) {
    const frame = btn.querySelector(".ml-photo__frame");
    const r = frame.getBoundingClientRect();
    const angle = angleOf(btn) + angleOf(frame);
    const th = angle * Math.PI / 180;
    const denom = Math.abs(Math.cos(th)) + Math.abs(Math.sin(th)) || 1;
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, side: r.width / denom, angle };
  }

  // Translate/scale (origin 0,0) that lands the card's flat image square exactly
  // on the thumbnail — centre onto centre, side onto side. Rotation is applied
  // separately (on the image, about its own centre) so it doesn't shift this.
  function flipTransform(g) {
    const scale = g.side / imgW;
    const cx = imgOffX + imgW / 2;
    const cy = imgOffY + imgH / 2;
    const tx = g.cx - cardLeft - cx * scale;
    const ty = g.cy - cardTop - cy * scale;
    return `translate(${tx}px, ${ty}px) scale(${scale})`;
  }

  function open(btn) {
    if (animating || active) return;
    clearTimeout(closeTimer); clearTimeout(endTimer);
    active = btn;

    // Populate the card.
    mImg.src = btn.dataset.img || "";
    mImg.alt = btn.dataset.title || "";
    mName.textContent = btn.dataset.title || "";
    mDesc.innerHTML = btn.dataset.desc || "";   // markdown baked at build

    btn.classList.add("is-active");
    section.classList.add("ml-focused");
    document.body.classList.add("ml-open");
    modal.hidden = false;
    card.style.opacity = "";                    // clear any leftover fade

    // A gentle random resting tilt (center-pivot, on the sheet).
    tilt = ((Math.random() * 2 - 1) * MAX_TILT).toFixed(2);

    // Lay the card out at its final resting place (centred on the photo, clamped
    // to the viewport) so we can measure it, then morph in from the thumbnail.
    card.style.transition = "none";
    card.style.transform = "none";
    sheet.style.transition = "none";
    sheet.style.transform = "rotate(0deg)";     // measure/align flat
    imgWrap.style.transition = "none";
    imgWrap.style.transform = "rotate(0deg)";
    card.style.left = "0px";
    card.style.top = "0px";
    const cw = card.offsetWidth, ch = card.offsetHeight;
    const g = thumbGeom(btn);
    const M = 16;
    cardLeft = cw <= window.innerWidth - 2 * M
      ? clamp(g.cx - cw / 2, M, window.innerWidth - cw - M)
      : (window.innerWidth - cw) / 2;
    cardTop = ch <= window.innerHeight - 2 * M
      ? clamp(g.cy - ch / 2, M, window.innerHeight - ch - M)
      : (window.innerHeight - ch) / 2;
    card.style.left = cardLeft + "px";
    card.style.top = cardTop + "px";

    // Cache the flat image-region geometry now (sheet + image un-rotated), so both
    // morphs use identical, tilt-proof numbers.
    const ir = imgWrap.getBoundingClientRect();
    imgOffX = ir.left - cardLeft;
    imgOffY = ir.top - cardTop;
    imgW = ir.width;
    imgH = ir.height;

    card.focus();

    if (reduce) {                               // no morph — gentle opacity fade
      card.style.transform = "none";
      sheet.style.transform = "";
      imgWrap.style.transform = "";
      bg.style.opacity = "";
      body.style.opacity = "";
      card.style.opacity = "0";
      requestAnimationFrame(() => { card.style.opacity = "1"; });
    } else {
      // Start state = only the image, sitting exactly over the thumbnail AND at
      // its angle; the white chrome + text are invisible (they fade in).
      card.style.transform = flipTransform(g);
      imgWrap.style.transform = "rotate(" + g.angle + "deg)";
      bg.style.opacity = "0";
      body.style.opacity = "0";
      animating = true;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        card.style.transition = TR;             // explicit inline transition
        sheet.style.transition = TR;
        imgWrap.style.transition = IMG_TR;
        card.style.transform = "none";          // → grow to the resting place
        sheet.style.transform = "rotate(" + tilt + "deg)";  // → settle into the tilt
        imgWrap.style.transform = "rotate(0deg)";           // → straighten the image
        bg.style.opacity = "";                  // white frame + shadow fade in
        body.style.opacity = "";                // text fades in
        endTimer = setTimeout(() => { animating = false; }, MORPH + 40);
      }));
    }
    document.addEventListener("keydown", onKey);
  }

  // Fully hide + reset the card so the next open starts clean.
  function reset(btn) {
    modal.hidden = true;
    card.style.transition = "none";
    card.style.transform = "none";
    card.style.opacity = "";
    sheet.style.transition = "none";
    sheet.style.transform = "none";
    imgWrap.style.transition = "none";
    imgWrap.style.transform = "none";
    bg.style.opacity = "";
    body.style.opacity = "";
    section.classList.remove("ml-focused");
    document.body.classList.remove("ml-open");
    btn.classList.remove("is-active");
    active = null;
    animating = false;
    if (btn.focus) btn.focus();
    // restore CSS-driven transitions next frame
    requestAnimationFrame(() => {
      card.style.transition = ""; sheet.style.transition = ""; imgWrap.style.transition = "";
    });
  }

  function close() {
    if (!active || animating) return;
    const btn = active;
    document.removeEventListener("keydown", onKey);

    if (reduce) {                               // gentle fade out, no movement
      animating = true;
      card.style.opacity = "0";
      closeTimer = setTimeout(() => reset(btn), 200);
      return;
    }

    animating = true;
    // Exact reverse of the open: un-tilt + shrink the image back into the
    // thumbnail while the white chrome + text fade out, so the end state is just
    // the image sitting on the thumbnail. The hand-off is then invisible — the
    // image doesn't move or pop, it simply becomes the pile photo.
    const g = thumbGeom(btn);
    card.style.transition = TR;
    sheet.style.transition = TR;
    imgWrap.style.transition = IMG_TR;
    card.style.transform = flipTransform(g);              // shrink onto the thumbnail
    sheet.style.transform = "rotate(0deg)";               // un-tilt the frame
    imgWrap.style.transform = "rotate(" + g.angle + "deg)"; // rotate image to match the pile
    bg.style.opacity = "0";
    body.style.opacity = "0";
    closeTimer = setTimeout(() => reset(btn), MORPH);
  }

  function onKey(e) { if (e.key === "Escape") close(); }

  photos.forEach((b) => b.addEventListener("click", () => open(b)));
  // Tap anywhere closes — but let links inside the description work.
  modal.addEventListener("click", (e) => {
    if (e.target.closest("a")) return;
    close();
  });
  // A resize would misplace the fixed card — close rather than fight it.
  window.addEventListener("resize", () => { if (active) close(); });

  // Only run the drift while the wall is actually visible (saves battery).
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) section.classList.toggle("ml-inview", e.isIntersecting);
      },
      { rootMargin: "80px" }
    );
    io.observe(field);
  } else {
    section.classList.add("ml-inview");
  }

  /* ---- Falling leaves ----
     A calm layer that appears once the section has been ~40% in view for 5s,
     drifts down behind the photos, and fades out when you scroll away. Sparse,
     transform/opacity only, skipped entirely under reduced motion. */
  const leavesEl = field.querySelector(".ml-leaves");
  if (leavesEl && !reduce && "IntersectionObserver" in window) {
    // ── Leaf knobs — tweak these ──────────────────────────────────────────
    const MAX = 12;                    // QUANTITY: how many leaves on screen at once
    const SPAWN_MS = 1900;            // QUANTITY: ms between new leaves (lower = more)
    const FALL_MIN = 3, FALL_MAX = 10;   // SPEED: seconds to fall (higher = slower)
    const SIZE_MIN = 1, SIZE_MAX = 2; // SIZE: multiplier on the base shapes
    const DWELL_MS = 5000;            // how long the section must be in view first
    // ──────────────────────────────────────────────────────────────────────
    const SHAPES = [{ n: 1, w: 20, h: 16 }, { n: 2, w: 20, h: 26 }, { n: 3, w: 11, h: 20 }];
    const COLORS = ["#D3CDB7", "#AEBFB9", "#F9E9BA", "#D3BDB7", "#B3AEBF"];
    const leaves = new Set();
    const rnd = (a, b) => a + Math.random() * (b - a);
    const pick = (a) => a[(Math.random() * a.length) | 0];
    let spawnTimer = 0, dwellTimer = 0, clearTimer = 0, leavesOn = false;

    function spawn() {
      if (document.hidden || leaves.size >= MAX) return;
      const sh = pick(SHAPES), s = rnd(SIZE_MIN, SIZE_MAX);
      // Outer: constant downward fall.
      const el = document.createElement("span");
      el.className = "ml-leaf";
      el.style.width = (sh.w * s).toFixed(1) + "px";
      el.style.height = (sh.h * s).toFixed(1) + "px";
      el.style.left = rnd(0, 100).toFixed(2) + "%";
      el.style.setProperty("--fall", (leavesEl.clientHeight + 40) + "px");
      el.style.setProperty("--leaf-op", rnd(0.7, 0.95).toFixed(2));
      el.style.animationDuration = rnd(FALL_MIN, FALL_MAX).toFixed(1) + "s";
      // Inner: the visible leaf, rocking side to side on its own gentle loop.
      const inner = document.createElement("span");
      inner.className = "ml-leaf__i ml-leaf--" + sh.n;
      inner.style.backgroundColor = pick(COLORS);
      inner.style.setProperty("--sway", rnd(10, 26).toFixed(0) + "px");   // rock distance
      inner.style.setProperty("--rock", rnd(8, 22).toFixed(0) + "deg");   // tilt amount
      const swayDur = rnd(2, 3.6);
      inner.style.animationDuration = swayDur.toFixed(2) + "s";
      inner.style.animationDelay = (-rnd(0, swayDur)).toFixed(2) + "s";    // desync leaves
      el.appendChild(inner);
      el.addEventListener("animationend", (e) => {
        if (e.target === el) { el.remove(); leaves.delete(el); }   // only the fall ending
      });
      leavesEl.appendChild(el);
      leaves.add(el);
    }

    function activate() {
      if (leavesOn) return;
      leavesOn = true;
      clearTimeout(clearTimer);
      leavesEl.classList.add("is-active");
      spawn(); spawn();
      spawnTimer = setInterval(spawn, SPAWN_MS);
    }
    function deactivate() {
      if (!leavesOn) return;
      leavesOn = false;
      leavesEl.classList.remove("is-active");   // fade the whole layer out
      clearInterval(spawnTimer); spawnTimer = 0;
      clearTimer = setTimeout(() => {           // remove leaves once faded
        if (!leavesOn) { leaves.forEach((l) => l.remove()); leaves.clear(); }
      }, 800);
    }

    const leafIO = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        if (e.intersectionRatio >= 0.35) {
          if (!leavesOn && !dwellTimer) {
            dwellTimer = setTimeout(() => { dwellTimer = 0; activate(); }, DWELL_MS);
          }
        } else {
          if (dwellTimer) { clearTimeout(dwellTimer); dwellTimer = 0; }
          deactivate();
        }
      },
      { threshold: [0, 0.35, 0.6] }
    );
    leafIO.observe(field);
  }
})();
