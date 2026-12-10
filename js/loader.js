
  (function () {
    var cfg = Object.assign({
      speed: 1.15,
      once: false,
      bg: "#0c0907",
      accent: "#f2804a",
      cream: "#f3ead8"
    }, window.EyeLoaderConfig || {});

    var root = document.documentElement;
    var RAMP = " .`-':,_^=;><+!rc*/z?sLTv)J7(|Fi{C}fI31tlu[neoZ5Yxjya]2ESwqkP6h9d4VpOGbUAKXHm8RD#$Bg0MNWQ%&@";
    var CW = 8, CH = 12;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function hexToRgb(h) {
      h = h.replace("#", "");
      return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)];
    }
    function mixRgb(a, b, t) {
      return [
        Math.round(a[0] + (b[0] - a[0]) * t),
        Math.round(a[1] + (b[1] - a[1]) * t),
        Math.round(a[2] + (b[2] - a[2]) * t)
      ];
    }
    function rgbStr(c) { return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; }
    function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
    function ease(t) {
      t = clamp(t, 0, 1);
      return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
    }
    function hash2(x, y) {
      var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
      return n - Math.floor(n);
    }

    function buildRamp(stops, steps) {
      var out = [];
      for (var i = 0; i < steps; i++) {
        var p = i / (steps - 1) * (stops.length - 1);
        var idx = Math.min(stops.length - 2, Math.floor(p));
        out.push(rgbStr(mixRgb(stops[idx], stops[idx + 1], p - idx)));
      }
      return out;
    }

    var bgRgb = hexToRgb(cfg.bg);
    var accRgb = hexToRgb(cfg.accent);
    var crmRgb = hexToRgb(cfg.cream);
    var whiteRgb = [255, 255, 255];
    var blackRgb = [0, 0, 0];

    var deep = mixRgb(accRgb, bgRgb, 0.80);
    var orangeRamp = buildRamp([
      deep,
      mixRgb(accRgb, blackRgb, 0.38),
      accRgb,
      mixRgb(accRgb, whiteRgb, 0.50),
      whiteRgb
    ], 16);
    var creamRamp = buildRamp([
      deep,
      mixRgb(crmRgb, bgRgb, 0.62),
      crmRgb,
      whiteRgb
    ], 16);

    var coverStyle = null;
    var canvas = null, ctx = null;
    var frameC = null, frameCtx = null;
    var remC = null, remCtx = null;
    var atlas = null;
    var rafId = 0;
    var active = false;
    var savedOverflow = "";
    var clock = 0;
    var lastTs = 0;
    var loadedFired = false;
    var dissolveInited = false;
    var particles = [];
    var cellFade = null;
    var cellBg = null;
    var cellJit = null;
    var lastJitBucket = -1;
    var cols = 0, rows = 0, W = 0, H = 0, dpr = 1;

    var T_OPEN = 0.45, D_OPEN = 0.95;
    var T_LOOK = 1.40, D_LOOK = 1.75;
    var T_ZOOM = 3.15, D_ZOOM = 1.10;
    var T_WING = 3.85, D_WING = 2.05;
    var T_DISS = 5.90, D_DISS = 1.25;

    var gazeKeys = [
      [0.00,  0.00,  0.00],
      [0.12,  0.00,  0.00],
      [0.24, -0.42,  0.02],
      [0.40, -0.42,  0.02],
      [0.50,  0.38, -0.04],
      [0.64,  0.38, -0.04],
      [0.74, -0.12, -0.16],
      [0.86, -0.12, -0.16],
      [1.00,  0.00,  0.00]
    ];

    function periodicNoise(ang, n) {
      var a = ((ang / (Math.PI * 2)) % 1 + 1) % 1 * n;
      var i0 = Math.floor(a) % n;
      var i1 = (i0 + 1) % n;
      var f = a - Math.floor(a);
      f = f * f * (3 - 2 * f);
      return hash2(i0, n) * (1 - f) + hash2(i1, n) * f;
    }

    function buildAtlas() {
      atlas = document.createElement("canvas");
      atlas.width = RAMP.length * CW * dpr;
      atlas.height = 32 * CH * dpr;
      var ax = atlas.getContext("2d");
      ax.scale(dpr, dpr);
      ax.font = "600 11px ui-monospace, Menlo, Consolas, monospace";
      ax.textAlign = "center";
      ax.textBaseline = "middle";
      for (var r = 0; r < 32; r++) {
        ax.fillStyle = r < 16 ? orangeRamp[r] : creamRamp[r - 16];
        for (var c = 1; c < RAMP.length; c++) {
          ax.fillText(RAMP[c], c * CW + CW * 0.5, r * CH + CH * 0.5 + 0.5);
        }
      }
    }

    function resize() {
      if (dissolveInited) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      frameC.width = canvas.width;
      frameC.height = canvas.height;
      remC.width = canvas.width;
      remC.height = canvas.height;
      cols = Math.ceil(W / CW);
      rows = Math.ceil(H / CH);
      var total = cols * rows;
      cellFade = new Float32Array(total);
      cellBg = new Float32Array(total);
      cellJit = new Float32Array(total);
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var i = r * cols + c;
          cellFade[i] = Math.random() * 0.33 + (r / rows) * 0.12;
          cellBg[i] = Math.random() < 0.55 ? (0.03 + Math.random() * 0.10) : 0;
          cellJit[i] = (Math.random() * 2 - 1) * 0.08;
        }
      }
      buildAtlas();
    }

    function initDissolve() {
      dissolveInited = true;
      remCtx.setTransform(1, 0, 0, 1, 0, 0);
      remCtx.clearRect(0, 0, remC.width, remC.height);
      remCtx.drawImage(frameC, 0, 0);
      particles = [];
      var count = Math.min(180, Math.max(80, Math.floor(W / 7)));
      var span = Math.min(W * 0.44, H * 0.54);
      for (var i = 0; i < count; i++) {
        var side = (i % 2 === 0) ? 1 : -1;
        var along = 0.12 + Math.random() * 0.88;
        var px = W * 0.5 + side * along * span;
        var py = H * 0.5 - Math.sin(along * Math.PI) * span * 0.24 + (Math.random() - 0.5) * span * 0.22;
        var spdX = side * (90 + Math.random() * 260) * (0.5 + along * 0.7);
        var spdY = -45 - Math.random() * 140;
        particles.push({
          x: px,
          y: py,
          vx: spdX,
          vy: spdY,
          len: 10 + Math.random() * 18,
          thick: 2 + Math.random() * 2.4,
          rot: side * (-0.25 - Math.random() * 0.5),
          life: 0.55 + Math.random() * 0.65,
          age: Math.random() * 0.14,
          col: Math.random() < 0.62 ? cfg.accent : cfg.cream
        });
      }
    }

    function drawSingleWing(g, side, cx, cy, span, spread, flap, glowP) {
      g.save();
      g.translate(cx, cy);
      g.scale(side, 1);

      var wingLift = -0.34 * spread + flap * 0.30;
      g.rotate(wingLift);

      var feathers = 7;
      for (var f = 0; f < feathers; f++) {
        var u = f / (feathers - 1); // 0 = top longest primary, 1 = inner lower secondary
        var fSpread = clamp((spread - u * 0.22) / 0.78, 0, 1);
        if (fSpread <= 0.01) continue;
        var fe = ease(fSpread);
        var len = span * (1.02 - u * 0.52) * (0.28 + 0.72 * fe);
        var ang = (-0.28 + u * 0.84) + flap * (0.14 + (1 - u) * 0.22);
        var thick = Math.max(4, span * (0.048 - u * 0.016));

        g.save();
        g.rotate(ang);

        // Sweeping feathered pinion silhouette
        g.beginPath();
        g.moveTo(span * 0.05, 0);
        g.quadraticCurveTo(len * 0.48, -thick * 1.15, len, -thick * 0.12);
        g.quadraticCurveTo(len * 0.62, thick * 0.85, span * 0.05, thick * 0.42);
        g.closePath();

        var grad = g.createLinearGradient(0, 0, len, 0);
        grad.addColorStop(0, "rgba(242,128,74," + (0.95 * fe) + ")");
        grad.addColorStop(0.55, "rgba(243,234,216," + (0.92 * fe) + ")");
        grad.addColorStop(1, "rgba(255,255,255," + (0.98 * fe) + ")");
        g.fillStyle = grad;
        g.shadowColor = cfg.accent;
        g.shadowBlur = 14 + 16 * glowP;
        g.fill();

        // Crisp glowing spine quill
        g.beginPath();
        g.moveTo(span * 0.06, thick * 0.08);
        g.quadraticCurveTo(len * 0.52, -thick * 0.38, len * 0.94, -thick * 0.06);
        g.strokeStyle = "rgba(255,248,236," + (0.72 * fe) + ")";
        g.lineWidth = Math.max(1.1, 2.2 - u * 0.9);
        g.stroke();

        g.restore();
      }

      // Upper leading-edge wing arch
      var archLen = span * 0.98 * ease(spread);
      g.beginPath();
      g.moveTo(span * 0.03, -span * 0.02);
      g.bezierCurveTo(archLen * 0.35, -span * 0.24, archLen * 0.72, -span * 0.30, archLen, -span * 0.14 + flap * span * 0.16);
      g.strokeStyle = cfg.cream;
      g.lineWidth = 3.2;
      g.shadowColor = cfg.accent;
      g.shadowBlur = 22;
      g.stroke();

      g.restore();
    }

    function getGaze(t) {
      if (t < T_LOOK) return [0, 0];
      var f = clamp((t - T_LOOK) / D_LOOK, 0, 1);
      for (var i = 0; i < gazeKeys.length - 1; i++) {
        var a = gazeKeys[i], b = gazeKeys[i + 1];
        if (f <= b[0]) {
          var u = ease((f - a[0]) / Math.max(0.0001, b[0] - a[0]));
          return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
        }
      }
      return [0, 0];
    }

    function renderEyeFrame(t) {
      var jitBucket = Math.floor(t * 12);
      if (jitBucket !== lastJitBucket) {
        lastJitBucket = jitBucket;
        for (var j = 0; j < cellJit.length; j++) {
          cellJit[j] = (Math.random() * 2 - 1) * 0.08;
        }
      }

      var openP = t < T_OPEN ? 0 : ease((t - T_OPEN) / D_OPEN);
      var openness = 0.04 + 0.96 * openP;
      if (t >= 2.4 && t <= 2.64) {
        var bp = (t - 2.4) / 0.24;
        openness *= (1 - 0.97 * Math.sin(Math.PI * bp));
      }

      var gaze = getGaze(t);
      var lift = gaze[1] < 0 ? 0.06 * (-gaze[1]) : 0;
      var zoom = t < T_ZOOM ? 1 : 1 + 0.9 * ease((t - T_ZOOM) / D_ZOOM);
      var wingP = t < T_WING ? 0 : clamp((t - T_WING) / D_WING, 0, 1);
      var morph = ease(clamp(wingP / 0.42, 0, 1));
      var sparkP = wingP;

      var unit = Math.min(W * 0.37, H * 0.6) * zoom;
      var cx = W * 0.5, cy = H * 0.5;
      var topEdge = -(0.5 + lift) * openness;
      var botEdge = 0.5 * openness;
      var irisR = 0.47;
      var ix = gaze[0] * 0.5 * (1 - morph);
      var iy = gaze[1] * 0.5 * (1 - morph);
      var pupilR = 0.39 * irisR * (1 + 0.05 * Math.sin(t * 1.6));
      var houseFade = 1 - morph;

      frameCtx.setTransform(1, 0, 0, 1, 0, 0);
      frameCtx.fillStyle = cfg.bg;
      frameCtx.fillRect(0, 0, frameC.width, frameC.height);

      var cwP = CW * dpr, chP = CH * dpr;

      for (var r = 0; r < rows; r++) {
        var py = r * CH + CH * 0.5;
        var y = (py - cy) / unit;
        var scan = (r & 1) ? 0.84 : 1.0;

        for (var c = 0; c < cols; c++) {
          var idx = r * cols + c;
          var fadeA = clamp((t - cellFade[idx]) / 0.15, 0, 1);
          if (fadeA <= 0) continue;

          var px = c * CW + CW * 0.5;
          var x = (px - cx) / unit;

          var rampId = 1; // 0=orange, 1=cream
          var rampPos = 0.05;
          var bright = cellBg[idx] * (1 - 0.5 * sparkP);

          var rad = Math.hypot(x, y);
          var q = Math.pow(Math.abs(x), 4) + Math.pow(Math.abs(y) / 0.74, 4);

          if (wingP > 0.01) {
            // ASCII aerodynamic wing-silhouette energy field expanding outward
            var axW = Math.abs(x);
            var flapWave = Math.sin(Math.max(0, wingP - 0.35) * Math.PI * 3.2) * 0.16 * axW;
            var wy = y + 0.24 * Math.sin(clamp(axW / 1.35, 0, 1) * Math.PI) - flapWave;
            var wingSpan = 0.28 + 1.18 * ease(clamp(wingP / 0.55, 0, 1));
            var inWingX = axW > 0.06 && axW < wingSpan;
            var bandH = (0.34 - 0.22 * (axW / Math.max(0.2, wingSpan))) * (0.65 + 0.35 * Math.cos(axW * 12.0));
            if (inWingX && Math.abs(wy) < bandH) {
              rampId = (Math.abs(wy) < bandH * 0.45) ? 1 : 0;
              var wGlow = 1 - Math.abs(wy) / Math.max(0.01, bandH);
              bright = Math.max(bright, (0.42 + 0.58 * wGlow) * morph);
              rampPos = clamp(0.45 + 0.55 * wGlow, 0, 1);
            }
          }

          if (houseFade > 0.01) {
            var inSocket = rad < 0.6;
            var inBezel = rad >= 0.6 && rad < 0.67;
            var inTopBar = Math.abs(x) < 0.64 && y <= topEdge && y >= topEdge - 0.17;
            var inBotBar = Math.abs(x) < 0.64 && y >= botEdge && y <= botEdge + 0.17;
            var inShutter = (inSocket && (y <= topEdge || y >= botEdge)) || inTopBar || inBotBar;

            if (inShutter) {
              rampId = 0;
              var groove = (Math.floor(Math.abs(y) / 0.042) & 1) ? 0.95 : 0.70;
              var distLip = Math.min(Math.abs(y - topEdge), Math.abs(y - botEdge));
              var lip = distLip < 0.025 ? 0.25 : 0;
              var endDark = 1 - 0.3 * Math.pow(clamp(Math.abs(x) / 0.64, 0, 1), 4);
              bright = (groove * endDark + lip) * houseFade;
              rampPos = clamp(0.56 + (lip > 0 ? 0.15 : 0), 0, 1);
            } else if (inSocket) {
              var dx = x - ix, dy = y - iy;
              var ir = Math.hypot(dx, dy);
              if (ir < irisR && morph < 0.92) {
                var nr = ir / irisR;
                if (ir < pupilR * (1 - morph * 0.8)) {
                  rampId = 0;
                  bright = 0.02 * houseFade;
                  rampPos = 0.05;
                } else {
                  var ang = Math.atan2(dy, dx);
                  var rings = 0.5 + 0.5 * Math.cos(nr * 9 * Math.PI);
                  var fib = 0.5 * periodicNoise(ang, 24) + 0.3 * periodicNoise(ang, 48) + 0.2 * periodicNoise(ang, 96);
                  var colla = 0.25 * Math.exp(-Math.pow((nr - 0.6) / 0.06, 2));
                  var limbal = nr > 0.9 ? 0.55 : 1.0;
                  var nearP = nr < 0.5 ? 0.9 : 1.0;
                  var lgt = 1 + 0.15 * (dy / irisR);
                  var tShad = 0.55 * Math.exp(-Math.max(0, y - topEdge) / 0.12);
                  rampId = 0;
                  var ib = (0.74 + 0.22 * rings + 0.12 * fib + colla) * limbal * nearP * lgt * (1 - tShad);
                  bright = Math.max(bright, ib * (1 - morph * 0.65));
                  rampPos = clamp(0.58 + 0.2 * (1 - nr) + 0.08 * rings, 0, 1);
                }
                // Catchlights
                var c1 = Math.hypot(dx + 0.14, dy + 0.14);
                var c2 = Math.hypot(dx - 0.11, dy - 0.10);
                if (c1 < 0.065 || c2 < 0.032) {
                  rampId = 1;
                  rampPos = 1.0;
                  bright = Math.max(bright, 0.98 * houseFade);
                }
              } else {
                var rimGlow = Math.exp(-Math.pow((rad - 0.6) / 0.03, 2));
                var topSh = 1 - 0.5 * Math.exp(-Math.max(0, y - topEdge) / 0.1);
                rampId = 0;
                bright = Math.max(bright, (0.13 + 0.45 * rimGlow) * topSh * houseFade);
                rampPos = 0.12 + 0.30 * rimGlow;
              }
            } else if (inBezel) {
              rampId = 0;
              bright = Math.max(bright, 0.22 * houseFade);
              rampPos = 0.08;
            } else if (q < 1.0) {
              // Bolts
              var bdx = Math.abs(x) - 0.82, bdy = Math.abs(y) - 0.47;
              var bd = Math.hypot(bdx, bdy);
              if (bd < 0.055) {
                rampId = 1;
                if (bd < 0.025) {
                  rampPos = 0.9;
                  bright = Math.max(bright, 0.85 * houseFade);
                } else {
                  rampPos = 0.25;
                  bright = Math.max(bright, 0.20 * houseFade);
                }
              } else {
                rampId = 1;
                var dome = 1 - 0.32 * q * q;
                var lgtH = 1 - 0.12 * y;
                var seam = Math.abs(Math.abs(x) - 0.74) < 0.012 ? 0.45 : 1.0;
                var outl = q > 0.92 ? 0.55 : 1.0;
                bright = Math.max(bright, 0.95 * dome * lgtH * seam * outl * houseFade);
                rampPos = clamp(0.6 + 0.2 * dome, 0, 1);
              }
            }
          }

          var finalB = clamp((bright + cellJit[idx]) * scan, 0, 1);
          var charIdx = Math.round(finalB * (RAMP.length - 1));
          if (charIdx <= 0) continue;

          var rowIdx = (rampId === 0 ? 0 : 16) + Math.min(15, Math.max(0, Math.round(rampPos * 15)));
          frameCtx.globalAlpha = fadeA * (0.3 + 0.7 * finalB);
          frameCtx.drawImage(
            atlas,
            charIdx * cwP, rowIdx * chP, cwP, chP,
            c * cwP, r * chP, cwP, chP
          );
        }
      }
      frameCtx.globalAlpha = 1;

      // 4 WING MEN Twin Wing Unfurl & Aerodynamic Flap Animation
      if (wingP > 0.01) {
        var spread = ease(clamp(wingP / 0.48, 0, 1));
        var flapPhase = clamp((wingP - 0.36) / 0.64, 0, 1);
        var flap = Math.sin(flapPhase * Math.PI * 3.0) * (1 - 0.25 * flapPhase) * spread;
        var span = Math.min(W * 0.42, H * 0.48);

        frameCtx.save();
        frameCtx.scale(dpr, dpr);

        // Subtle radial ember aura behind wings
        var rg = frameCtx.createRadialGradient(cx, cy, 6, cx, cy, span * 1.15);
        rg.addColorStop(0, "rgba(242,128,74," + (0.28 * spread) + ")");
        rg.addColorStop(0.55, "rgba(242,128,74," + (0.08 * spread) + ")");
        rg.addColorStop(1, "rgba(12,9,7,0)");
        frameCtx.fillStyle = rg;
        frameCtx.fillRect(0, 0, W, H);

        // Twin sculpted feathered wings
        drawSingleWing(frameCtx, -1, cx - 10, cy + 6, span, spread, flap, wingP);
        drawSingleWing(frameCtx,  1, cx + 10, cy + 6, span, spread, flap, wingP);

        // Center crest emblem & 4 WING MEN wordmark
        frameCtx.globalAlpha = ease(clamp((wingP - 0.18) / 0.35, 0, 1));
        frameCtx.fillStyle = cfg.cream;
        frameCtx.shadowColor = cfg.accent;
        frameCtx.shadowBlur = 18;
        frameCtx.beginPath();
        frameCtx.moveTo(cx, cy - 18);
        frameCtx.lineTo(cx + 12, cy + 4);
        frameCtx.lineTo(cx, cy + 16);
        frameCtx.lineTo(cx - 12, cy + 4);
        frameCtx.closePath();
        frameCtx.fill();

        if (wingP > 0.35) {
          var txtA = ease(clamp((wingP - 0.35) / 0.32, 0, 1));
          frameCtx.globalAlpha = txtA;
          frameCtx.shadowBlur = 12;
          frameCtx.fillStyle = cfg.cream;
          frameCtx.font = "600 " + Math.max(12, Math.min(18, Math.round(W * 0.016))) + 'px "JetBrains Mono", ui-monospace, monospace';
          frameCtx.textAlign = "center";
          frameCtx.textBaseline = "middle";
          frameCtx.fillText("4 WING MEN  //  TAKING FLIGHT", cx, cy + Math.min(H * 0.25, 130));
        }

        frameCtx.restore();
      }
    }

    function cleanup() {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      if (coverStyle && coverStyle.parentNode) coverStyle.parentNode.removeChild(coverStyle);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onSkip, true);
      window.removeEventListener("keydown", onSkip, true);
      root.style.overflow = savedOverflow;
      try { sessionStorage.setItem("fourwingmen-eyeloader-seen", "1"); } catch (e) {}
      document.dispatchEvent(new CustomEvent("eyeloader:done"));
    }

    function tick(ts) {
      if (!active) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.1, (ts - lastTs) / 1000) * cfg.speed;
      lastTs = ts;
      clock += dt;

      if (clock < T_DISS) {
        renderEyeFrame(clock);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(frameC, 0, 0);
        if (coverStyle && coverStyle.parentNode) {
          coverStyle.parentNode.removeChild(coverStyle);
          coverStyle = null;
        }
      } else {
        if (!dissolveInited) initDissolve();
        var dp = clamp((clock - T_DISS) / D_DISS, 0, 1);
        if (!loadedFired && dp >= 0.25) {
          loadedFired = true;
          root.classList.add("eye-loaded");
        }
        // Wing-split portal opening from center outward to reveal the website
        var ep = ease(dp);
        remCtx.save();
        remCtx.scale(dpr, dpr);
        remCtx.globalCompositeOperation = "destination-out";
        var openW = ep * W * 0.72;
        var openH = ep * H * 0.85;
        remCtx.beginPath();
        remCtx.moveTo(W * 0.5, H * 0.5 - openH * 1.15);
        remCtx.quadraticCurveTo(W * 0.5 + openW * 1.25, H * 0.5 - openH * 0.35, W * 0.5 + openW, H * 0.5 + openH * 0.95);
        remCtx.lineTo(W * 0.5, H * 0.5 + openH * 1.15);
        remCtx.lineTo(W * 0.5 - openW, H * 0.5 + openH * 0.95);
        remCtx.quadraticCurveTo(W * 0.5 - openW * 1.25, H * 0.5 - openH * 0.35, W * 0.5, H * 0.5 - openH * 1.15);
        remCtx.closePath();
        remCtx.fill();
        remCtx.restore();

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(remC, 0, 0);

        // Sweeping twin wings parting wide to left & right edges as site opens
        if (ep < 0.92) {
          var spanD = Math.min(W * 0.42, H * 0.48) * (1 + ep * 0.42);
          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.globalAlpha = 1 - ep;
          drawSingleWing(ctx, -1, W * 0.5 - 10 - ep * W * 0.48, H * 0.5 + 6 - ep * H * 0.08, spanD, 1, -0.55 * ep, 1);
          drawSingleWing(ctx,  1, W * 0.5 + 10 + ep * W * 0.48, H * 0.5 + 6 - ep * H * 0.08, spanD, 1, -0.55 * ep, 1);
          ctx.restore();
        }

        // Feathered ember streaks drifting outward
        ctx.save();
        ctx.scale(dpr, dpr);
        var alive = 0;
        for (var i = 0; i < particles.length; i++) {
          var p = particles[i];
          p.age += dt;
          if (p.age >= p.life) continue;
          alive++;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 40 * dt;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = (1 - p.age / p.life) * 0.9;
          ctx.fillStyle = p.col;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.len * 0.5, p.thick * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();

        if (dp >= 1 && alive === 0) {
          cleanup();
          return;
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    function onSkip(e) {
      if (!active) return;
      if (clock < T_DISS) {
        clock = T_DISS;
      }
    }

    function start() {
      if (reduced) {
        root.classList.add("eye-loaded", "eye-static");
        document.dispatchEvent(new CustomEvent("eyeloader:done"));
        return;
      }
      if (cfg.once) {
        try {
          if (sessionStorage.getItem("fourwingmen-eyeloader-seen")) {
            root.classList.add("eye-loaded", "eye-static");
            return;
          }
        } catch (e) {}
      }
      active = true;
      clock = 0;
      lastTs = 0;
      loadedFired = false;
      dissolveInited = false;
      savedOverflow = root.style.overflow;
      root.style.overflow = "hidden";

      coverStyle = document.createElement("style");
      coverStyle.textContent = "html::after{content:'';position:fixed;inset:0;background:" + cfg.bg + ";z-index:2147483646;pointer-events:none}";
      document.head.appendChild(coverStyle);

      canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:2147483647;display:block;pointer-events:auto;background:transparent;cursor:pointer;";
      canvas.title = "Tap or press any key to skip";
      root.appendChild(canvas);
      ctx = canvas.getContext("2d");

      frameC = document.createElement("canvas");
      frameCtx = frameC.getContext("2d");
      remC = document.createElement("canvas");
      remCtx = remC.getContext("2d");

      resize();
      window.addEventListener("resize", resize);
      window.addEventListener("pointerdown", onSkip, true);
      window.addEventListener("keydown", onSkip, true);

      var kicked = false;
      function go() {
        if (kicked || !active) return;
        kicked = true;
        rafId = requestAnimationFrame(tick);
      }
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(go);
      }
      setTimeout(go, 300);
    }

    window.EyeLoader = {
      skip: function () { if (active && clock < T_DISS) clock = T_DISS; },
      replay: function () {
        if (active) cleanup();
        root.classList.remove("eye-loaded", "eye-static");
        cfg.once = false;
        start();
      }
    };

    if (document.documentElement.dataset.route !== 'member') start();
  })();
  