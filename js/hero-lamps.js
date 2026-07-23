/* Animated case hero — a column of dressing-table lamps down the right edge of
   the panel. Bulbs light up in a staggered wave, hold, then fade, on a loop.
   No pointer interaction. Adapted from the "mirror" prototype.

   Activated by build.js: any `.case-hero__panel[data-lamps]` gets a
   `<canvas class="hero-lamps">` that this script drives. Multiple panels on a
   page are supported. Honors `prefers-reduced-motion`. */
(function () {
  "use strict";

  var canvases = document.querySelectorAll("canvas.hero-lamps");
  if (!canvases.length) return;

  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var PAD = 16;               // px inset from panel edges
  var R = 18 / 1.3;           // bulb radius (~13.8px), matches the prototype
  var MIN_GAP = 8;            // min vertical gap between bulbs
  var BG = "#170634";         // dark panel background

  var WAVE_ROW_DELAY = 120;   // stagger between bulbs (ms)
  var WAVE_HOLD = 500;        // full-brightness hold (ms)
  var WAVE_FADE = 1400;       // fade-out duration (ms)
  var WAVE_INTERVAL = 5200;   // gap between wave starts (ms)
  var MAX_GLOW = 1 / 1.4;     // peak brightness

  Array.prototype.forEach.call(canvases, function (canvas) {
    init(canvas);
  });

  function init(canvas) {
    var ctx = canvas.getContext("2d");
    var cssW = 0, cssH = 0;
    var bulbs = [];
    var waveStart = -1;

    function buildLayout() {
      var prev = bulbs;
      bulbs = [];
      var DIAM = R * 2;
      var availH = cssH - PAD * 2;
      var n = Math.floor((availH + MIN_GAP) / (DIAM + MIN_GAP));
      if (n < 1) n = 1;
      var gap = n > 1 ? (availH - DIAM * n) / (n - 1) : 0;
      var startY = PAD + R;
      var cx = cssW - PAD - R;
      for (var i = 0; i < n; i++) {
        bulbs.push({
          cx: cx,
          cy: startY + i * (DIAM + gap),
          glow: prev[i] ? prev[i].glow : 0
        });
      }
    }

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var dpr = window.devicePixelRatio || 1;
      cssW = rect.width;
      cssH = rect.height;
      // Setting width/height resets the transform, so re-apply the DPR scale.
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildLayout();
    }

    var ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement);
    resize();

    // --- Wave scheduling ---
    function triggerWave() { waveStart = performance.now(); }
    if (!REDUCED) {
      setTimeout(function () {
        triggerWave();
        setInterval(triggerWave, WAVE_INTERVAL);
      }, 500);
    }

    // Target glow [0..1] for bulb i at time `now`. Top bulb fires first.
    function waveTarget(i, now) {
      if (waveStart < 0) return 0;
      var firetime = waveStart + i * WAVE_ROW_DELAY;
      var t = now - firetime;
      if (t <= 0) return 0;
      if (t < 80) return (t / 80) * MAX_GLOW;
      if (t < 80 + WAVE_HOLD) return MAX_GLOW;
      var ft = t - 80 - WAVE_HOLD;
      if (ft >= WAVE_FADE) return 0;
      return MAX_GLOW * (0.5 + 0.5 * Math.cos(Math.PI * ft / WAVE_FADE));
    }

    // Reduced motion: hold every bulb at a gentle steady glow, no animation.
    var STATIC_GLOW = 0.32;

    function draw(now) {
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, cssW, cssH);

      for (var i = 0; i < bulbs.length; i++) {
        var c = bulbs[i];
        var target = REDUCED ? STATIC_GLOW : waveTarget(i, now);

        if (target > c.glow) {
          c.glow += (target - c.glow) * 0.20;   // fast attack
        } else {
          c.glow += (target - c.glow) * 0.018;  // slow decay
        }
        var g = c.glow;

        if (g > 0.008) {
          var haloR = R + 20 + g * 40;
          var halo = ctx.createRadialGradient(c.cx, c.cy, R * 0.5, c.cx, c.cy, haloR);
          halo.addColorStop(0, "rgba(255,240,160," + (g * 0.55) + ")");
          halo.addColorStop(0.5, "rgba(255,200,60," + (g * 0.3) + ")");
          halo.addColorStop(1, "rgba(255,150,0,0)");
          ctx.beginPath(); ctx.arc(c.cx, c.cy, haloR, 0, Math.PI * 2);
          ctx.fillStyle = halo; ctx.fill();

          var bloomR = R + 60 + g * 110;
          var bloom = ctx.createRadialGradient(c.cx, c.cy, 0, c.cx, c.cy, bloomR);
          bloom.addColorStop(0, "rgba(255,220,100," + (g * 0.38) + ")");
          bloom.addColorStop(0.35, "rgba(255,180,40," + (g * 0.18) + ")");
          bloom.addColorStop(1, "rgba(255,120,0,0)");
          ctx.beginPath(); ctx.arc(c.cx, c.cy, bloomR, 0, Math.PI * 2);
          ctx.fillStyle = bloom; ctx.fill();
        }

        // Bulb body
        ctx.beginPath();
        ctx.arc(c.cx, c.cy, R, 0, Math.PI * 2);
        var body = ctx.createRadialGradient(
          c.cx - R * 0.12, c.cy - R * 0.15, 0, c.cx, c.cy, R
        );
        body.addColorStop(0, "rgba(255,255,255," + (0.03 + g * 0.97) + ")");
        body.addColorStop(0.3, "rgba(255,255,220," + (0.02 + g * 0.98) + ")");
        body.addColorStop(0.65, "rgba(255,210,80," + (g * 0.9) + ")");
        body.addColorStop(1, "rgba(240,160,10," + (g * 0.7) + ")");
        ctx.fillStyle = body; ctx.fill();

        ctx.strokeStyle = "rgba(255,255,255," + (0.12 + g * 0.5) + ")";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        if (g > 0.05) {
          var sx = c.cx - R * 0.3, sy = c.cy - R * 0.32, sr = R * 0.28;
          var spec = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
          spec.addColorStop(0, "rgba(255,255,255," + (g * 0.9) + ")");
          spec.addColorStop(0.6, "rgba(255,255,255," + (g * 0.2) + ")");
          spec.addColorStop(1, "rgba(255,255,255,0)");
          ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fillStyle = spec; ctx.fill();
        }
      }

      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }
})();
