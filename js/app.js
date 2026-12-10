
    // ================= 1. MOBILE NAV & HERO MEMBER SWITCHER =================
    const menuToggle = document.getElementById('menuToggle');
    const mobileDrawer = document.getElementById('mobileDrawer');
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });

    const heroImgs = document.querySelectorAll('[data-hero-idx]');
    const memberTabs = document.querySelectorAll('.member-tab');
    const heroName = document.getElementById('heroMemberName');
    const heroTag = document.getElementById('heroMemberTag');
    memberTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const idx = tab.dataset.switch;
        memberTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        heroImgs.forEach(img => img.classList.toggle('active', img.dataset.heroIdx === idx));
        heroName.textContent = tab.dataset.name;
        heroTag.textContent = tab.dataset.tag;
      });
    });

    document.getElementById('replayLoaderBtn').addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (window.EyeLoader) window.EyeLoader.replay();
    });

    // ================= 2. AUTO-ROTATING CLIENT REELS + LOOP + MUTE TOGGLE =================
    const reelsRail = document.getElementById('reelsRail');
    const reelPrev = document.getElementById('reelPrev');
    const reelNext = document.getElementById('reelNext');
    const autoRotateToggle = document.getElementById('autoRotateToggle');
    const autoRotateLabel = document.getElementById('autoRotateLabel');

    let autoRotateEnabled = true;
    let userPausedReel = false;
    let anyUnmuted = false;
    let reelInteractTimer = null;

    function pauseBriefly() {
      userPausedReel = true;
      clearTimeout(reelInteractTimer);
      reelInteractTimer = setTimeout(() => { userPausedReel = false; }, 3200);
    }

    function scrollReels(dir) {
      pauseBriefly();
      const card = reelsRail.querySelector('.reel-card');
      const step = card ? card.getBoundingClientRect().width + 18 : 300;
      reelsRail.scrollBy({ left: dir * step, behavior: 'smooth' });
    }
    reelPrev.addEventListener('click', () => scrollReels(-1));
    reelNext.addEventListener('click', () => scrollReels(1));

    autoRotateToggle.addEventListener('click', () => {
      autoRotateEnabled = !autoRotateEnabled;
      autoRotateToggle.dataset.running = String(autoRotateEnabled);
      autoRotateToggle.setAttribute('aria-pressed', String(autoRotateEnabled));
      autoRotateLabel.textContent = autoRotateEnabled ? 'Auto-Rotate: ON' : 'Auto-Rotate: PAUSED';
    });

    reelsRail.addEventListener('pointerdown', pauseBriefly, { passive: true });
    reelsRail.addEventListener('touchstart', pauseBriefly, { passive: true });
    reelsRail.addEventListener('mouseenter', () => { userPausedReel = true; });
    reelsRail.addEventListener('mouseleave', () => { userPausedReel = false; });

    let lastReelTs = performance.now();
    function autoRotateStep(now) {
      const dt = Math.min(0.05, (now - lastReelTs) / 1000);
      lastReelTs = now;
      if (autoRotateEnabled && !userPausedReel && !anyUnmuted) {
        const maxScroll = reelsRail.scrollWidth - reelsRail.clientWidth;
        if (maxScroll > 10) {
          reelsRail.scrollLeft += 42 * dt;
          if (reelsRail.scrollLeft >= maxScroll - 2) {
            reelsRail.scrollLeft = 0;
          }
        }
      }
      requestAnimationFrame(autoRotateStep);
    }
    requestAnimationFrame(autoRotateStep);

    const reelCards = document.querySelectorAll('.reel-card');
    function setCardMuted(card, muted) {
      const video = card.querySelector('.reel-video');
      const btn = card.querySelector('.mute-btn');
      const label = btn.querySelector('.mute-label');
      video.muted = muted;
      btn.dataset.muted = String(muted);
      btn.setAttribute('aria-pressed', String(!muted));
      label.textContent = muted ? 'Muted' : 'Sound On';
      if (!muted) video.play().catch(() => {});
    }

    reelCards.forEach(card => {
      const video = card.querySelector('.reel-video');
      const btn = card.querySelector('.mute-btn');
      video.loop = true;
      video.muted = true;
      video.play().catch(() => {});

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const currentlyMuted = video.muted;
        if (currentlyMuted) {
          reelCards.forEach(other => { if (other !== card) setCardMuted(other, true); });
          setCardMuted(card, false);
          anyUnmuted = true;
        } else {
          setCardMuted(card, true);
          anyUnmuted = false;
        }
      });

      video.addEventListener('click', () => {
        pauseBriefly();
        if (video.paused) video.play().catch(() => {});
        else video.pause();
      });
    });

    // ================= 3. VEKTOR LAB WEBGL CURVED-GALLERY DESIGNS HUB =================
    (function initVektorLab() {
      const DESIGNS = [{"code": "NEW DROP", "title": "New Drop \u2014 Striped Polo Editorial", "desc": "Clean studio apparel drop visual pairing bold crimson display typography with a suspended orange-and-cream striped rugby polo on warm alabaster.", "img": "/assets/images/design-13.952159fb72.webp"}, {"code": "ARYAN 08", "title": "Aryan (08) \u2014 A Man of Beautiful Unrest", "desc": "High-contrast crimson and monochrome editorial portrait poster crafted in Bettiah, Bihar with towering condensed typography and magenta accent band.", "img": "/assets/images/design-14.3cbe193d95.webp"}, {"code": "UTD FC!", "title": "United FC! \u2014 Football Editorial Poster", "desc": "Expressive crimson script lockup and vibrant sports photography celebrating matchday energy and brotherhood in FC Barcelona colors.", "img": "/assets/images/design-15.a5a1d591ab.webp"}, {"code": "BROSKI'S", "title": "The Broski's \u2014 The Bro's United Presents", "desc": "Cinematic editorial poster layering monumental crimson display typography behind dual-subject foreground framing.", "img": "/assets/images/design-16.de78f667db.webp"}, {"code": "Z121 INV", "title": "Zero 121 \u2014 Studio Inauguration Invite", "desc": "Luxury ceremonial invitation featuring a burgundy satin ribbon, golden shears, and custom architectural sketch of Zero 121 Car Detailing Studio.", "img": "/assets/images/design-17.5d3c3a4eaf.webp"}, {"code": "Z121 BLK", "title": "Zero 121 \u2014 Grand Inauguration (Obsidian)", "desc": "Pitch-black automotive launch poster spotlighting a sleek hypercar silhouette, glowing LED signature, and razor-thin crimson vertical axis.", "img": "/assets/images/design-18.9580a31548.webp"}, {"code": "Z121 WAX", "title": "Zero 121 \u2014 Grand Inauguration (Alabaster)", "desc": "Editorial luxury invitation pairing textured cream stock, embossed 121 burgundy wax seal, and classic italic serif typography for Bettiah's new automotive studio.", "img": "/assets/images/design-19.0515260d67.webp"}, {"code": "Z121 CRD", "title": "Zero 121 Studio \u2014 F1 Flame Business Card", "desc": "Front-and-back F1-inspired visiting card for Zero 121 Studio featuring flame graphics, service iconography, and scannable QR code.", "img": "/assets/images/design-20.793d2de0a9.webp"}];
      window.__4WM_DESIGNS = DESIGNS;
      const section = document.getElementById('designs-lab');
      const canvas = document.getElementById('vlCanvas');
      const labelsRoot = document.getElementById('vlLabels');
      const titleEl = document.getElementById('vlTitle');
      const ruleEl = document.getElementById('vlRule');
      const tickEl = document.getElementById('vlTick');
      const crossWrap = document.getElementById('vlCrossWrap');
      const crossVid = document.getElementById('vlCrossVideo');
      const toastEl = document.getElementById('vlToast');
      const overlay = document.getElementById('vlOverlay');
      const ovImg = document.getElementById('vlOvImg');
      const ovNum = document.getElementById('vlOvNum');
      const ovCode = document.getElementById('vlOvCode');
      const ovTitle = document.getElementById('vlOvTitle');
      const ovDesc = document.getElementById('vlOvDesc');

      if (typeof THREE === 'undefined' || !section || !canvas) return;

      // WebAudio SFX
      let sfxOn = false;
      let audioCtx = null;
      function blip(freq) {
        if (!sfxOn) return;
        try {
          if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'square';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.035, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.065);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.07);
        } catch (e) {}
      }

      const sfxBtn = document.getElementById('vlSfxBtn');
      sfxBtn.addEventListener('click', () => {
        sfxOn = !sfxOn;
        sfxBtn.classList.toggle('on', sfxOn);
        sfxBtn.setAttribute('aria-pressed', String(sfxOn));
        blip(660);
      });

      let toastTimer = null;
      function showToast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
      }
      document.getElementById('vlExpBtn').addEventListener('click', () => showToast('DESIGNS.LAB — 8 CURATED WORKS'));
      document.getElementById('vlAboutBtn').addEventListener('click', () => showToast('4 WING MEN · APPAREL, POSTERS & BRAND DESIGN'));
      document.getElementById('vlTalkBtn').addEventListener('click', () => showToast('WHATSAPP +91 6202858781 · @4WINGMEN'));

      // Three.js Renderer & RenderTarget
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
      let W = section.clientWidth || window.innerWidth;
      let H = section.clientHeight || window.innerHeight;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(W, H, false);

      let rt = new THREE.WebGLRenderTarget(Math.floor(W * dpr), Math.floor(H * dpr), {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat
      });

      // Scene 1: flat background + 30 curved cards (orthographic in CSS pixels)
      const scene = new THREE.Scene();
      const cam = new THREE.OrthographicCamera(0, W, H, 0, -100, 100);

      // Background quad
      const palettes = {
        black:  new THREE.Vector3(0.055, 0.055, 0.065),
        red:    new THREE.Vector3(0.085, 0.050, 0.060),
        green:  new THREE.Vector3(0.059, 0.055, 0.078),
        yellow: new THREE.Vector3(0.080, 0.075, 0.050),
        blue:   new THREE.Vector3(0.050, 0.060, 0.090),
      };
      const uBase = palettes.green.clone();
      const targetBase = palettes.green.clone();

      document.querySelectorAll('.vl-pal-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.vl-pal-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          targetBase.copy(palettes[btn.dataset.pal]);
          blip(660);
        });
      });

      const bgMat = new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uBase: { value: uBase },
          uRes: { value: new THREE.Vector2(W, H) },
          uTime: { value: 0 }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uBase;
          uniform float uTime;
          varying vec2 vUv;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          void main() {
            float d = length(vUv - 0.5) * 1.414;
            vec3 col = uBase * (1.0 + 0.25 * (1.0 - clamp(d, 0.0, 1.0)));
            col += (hash(vUv * 500.0 + uTime) - 0.5) * 0.012;
            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
      const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bgMat);
      bgMesh.renderOrder = -10;
      scene.add(bgMesh);

      // Load 10 design textures
      const loader = new THREE.TextureLoader();
      const textures = DESIGNS.map((d) => {
        const obj = { tex: null, loaded: 0 };
        loader.load(d.img, (t) => {
          t.minFilter = THREE.LinearFilter;
          t.magFilter = THREE.LinearFilter;
          t.generateMipmaps = false;
          obj.tex = t;
          obj.loaded = 1;
        });
        return obj;
      });

      const CARD_W_FRAC = 0.174;
      const GAP_FRAC = 0.0046;
      const PITCH = CARD_W_FRAC + GAP_FRAC;
      const COUNT = DESIGNS.length;
      const TOTAL = COUNT * 3;
      const SPAN = TOTAL * PITCH;

      function smoothstep(e0, e1, x) {
        const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
        return t * t * (3 - 2 * t);
      }

      // Card Vertex & Fragment Shaders
      const cardVS = `
        uniform float uX;
        uniform vec2 uRes;
        uniform float uS;
        uniform float uGrid;
        uniform vec4 uGR;
        uniform float uMob;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          float W = uRes.x;
          float H = uRes.y;
          float cardW = 0.174 * W * (uMob > 0.5 ? 1.55 : 1.0);
          float px = (0.5 + uX) * W + (uv.x - 0.5) * cardW * uS;
          float dxn = abs(px / W - 0.5) * (uMob > 0.5 ? 1.6 : 1.0);
          float ax = abs(uX) * (uMob > 0.5 ? 1.6 : 1.0);

          float topBase = uMob > 0.5 ? 0.26 : 0.217;
          float botBase = uMob > 0.5 ? 0.60 : 0.659;
          float topY = H * (topBase - 0.03 * smoothstep(0.30, 0.45, dxn));
          float botY = H * (botBase - 0.135 * smoothstep(0.12, 0.39, ax));

          float midY = 0.5 * (topY + botY);
          float halfH = 0.5 * (botY - topY) * uS;
          // In orthographic (0..H bottom-to-top), screen top is H, bottom is 0
          float stripY = H - (midY + (0.5 - uv.y) * 2.0 * halfH);

          float gx = uGR.x + uv.x * uGR.z;
          float gy = H - (uGR.y + (1.0 - uv.y) * uGR.w);

          vec2 pos = mix(vec2(px, stripY), vec2(gx, gy), uGrid);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 0.0, 1.0);
        }
      `;

      const cardFS = `
        uniform sampler2D uTex;
        uniform float uLoaded;
        uniform float uRev;
        uniform float uSeed;
        uniform float uHov;
        uniform vec2 uSize;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float sdRoundedBox(vec2 p, vec2 b, float r) {
          vec2 q = abs(p) - b + r;
          return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
        }

        void main() {
          vec2 p = (vUv - 0.5) * uSize;
          float r = 0.048 * uSize.x;
          float d = sdRoundedBox(p, uSize * 0.5, r);
          float alpha = 1.0 - smoothstep(-0.8, 0.8, d);
          if (alpha <= 0.001) discard;

          vec3 col = vec3(0.05);
          if (uLoaded > 0.5) {
            col = texture2D(uTex, vUv).rgb;
            col *= (1.0 + 0.08 * uHov);
          }
          gl_FragColor = vec4(col, alpha * clamp(uRev, 0.0, 1.0));
        }
      `;

      const cardGeo = new THREE.PlaneGeometry(1, 1, 48, 1);
      const cards = [];
      for (let i = 0; i < TOTAL; i++) {
        const dataIdx = i % COUNT;
        const mat = new THREE.ShaderMaterial({
          transparent: true,
          uniforms: {
            uX: { value: 0 },
            uRes: { value: new THREE.Vector2(W, H) },
            uS: { value: 1 },
            uGrid: { value: 0 },
            uGR: { value: new THREE.Vector4(0, 0, 100, 140) },
            uMob: { value: W < 760 ? 1 : 0 },
            uTex: { value: null },
            uLoaded: { value: 0 },
            uRev: { value: 0 },
            uSeed: { value: (i * 13.37) % 97.1 },
            uHov: { value: 0 },
            uSize: { value: new THREE.Vector2(200, 300) }
          },
          vertexShader: cardVS,
          fragmentShader: cardFS
        });
        const mesh = new THREE.Mesh(cardGeo, mat);
        scene.add(mesh);

        const lbl = document.createElement('div');
        lbl.className = 'vl-card-label';
        lbl.textContent = DESIGNS[dataIdx].code;
        labelsRoot.appendChild(lbl);

        cards.push({
          index: i,
          dataIdx,
          mesh,
          mat,
          lbl,
          x: 0,
          visiblePrev: false,
          revStart: -1,
          hov: 0,
          scale: 1
        });
      }

      // Scene 2: Full-screen Glass-Slab Refraction + RGB Dispersion + Edge Lights Post-Process
      const postScene = new THREE.Scene();
      const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const postMat = new THREE.ShaderMaterial({
        uniforms: {
          tScene: { value: rt.texture },
          uRes: { value: new THREE.Vector2(W, H) },
          uTime: { value: 0 }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position.xy, 0.0, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D tScene;
          uniform vec2 uRes;
          uniform float uTime;
          varying vec2 vUv;

          float sdRoundRect(vec2 p, vec2 b, float r) {
            vec2 q = abs(p) - b + r;
            return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
          }

          void main() {
            vec2 W_H = uRes;
            float m = min(W_H.x, W_H.y);
            vec2 px = vUv * W_H;
            vec2 center = W_H * 0.5;
            float cornerR = 0.22 * m;

            float sd = sdRoundRect(px - center, center, cornerR);
            float d = max(0.0, -sd);
            float rim = 0.17 * m * (1.0 + 0.30 * smoothstep(0.25, 0.0, vUv.y));
            float t = clamp(1.0 - d / rim, 0.0, 1.0);

            // Finite-difference outward normal
            float eps = 1.5;
            float sdx = sdRoundRect(px + vec2(eps, 0.0) - center, center, cornerR)
                      - sdRoundRect(px - vec2(eps, 0.0) - center, center, cornerR);
            float sdy = sdRoundRect(px + vec2(0.0, eps) - center, center, cornerR)
                      - sdRoundRect(px - vec2(0.0, eps) - center, center, cornerR);
            vec2 n = normalize(vec2(sdx, sdy) + 1e-6);
            vec2 tanV = vec2(-n.y, n.x);

            float disp = t * t * rim * 0.46;
            float spread = t * t * t * 0.003 * m;

            vec3 col = vec3(0.0);
            for (int i = -2; i <= 2; i++) {
              float fi = float(i) * 0.5;
              vec2 tOff = tanV * fi * spread;
              vec2 uvR = (px - n * disp * 1.06 + tOff) / W_H;
              vec2 uvG = (px - n * disp * 1.00 + tOff) / W_H;
              vec2 uvB = (px - n * disp * 0.94 + tOff) / W_H;
              col.r += texture2D(tScene, clamp(uvR, 0.001, 0.999)).r;
              col.g += texture2D(tScene, clamp(uvG, 0.001, 0.999)).g;
              col.b += texture2D(tScene, clamp(uvB, 0.001, 0.999)).b;
            }
            col *= 0.2;

            // 3 independent drifting RGB edge-light patches
            float ang = atan((px.y - center.y) / W_H.y, (px.x - center.x) / W_H.x);
            float T = uTime;
            float lr = 0.5 + 0.5 * (0.62 * sin(2.0 * ang + 0.55 * T) + 0.38 * sin(3.0 * ang - 0.41 * T + 1.7));
            float lg = 0.5 + 0.5 * (0.62 * sin(2.0 * ang - 0.47 * T + 2.3) + 0.38 * sin(1.0 * ang - 0.33 * T + 4.1));
            float lb = 0.5 + 0.5 * (0.62 * sin(1.0 * ang + 0.38 * T + 4.6) + 0.38 * sin(3.0 * ang + 0.52 * T + 0.9));

            lr = smoothstep(0.32, 0.90, lr);
            lg = smoothstep(0.32, 0.90, lg);
            lb = smoothstep(0.32, 0.90, lb);
            lg *= (1.0 - 0.65 * lr);

            float xEdge = min(px.x, W_H.x - px.x);
            float bottom = px.y;
            float top = W_H.y - px.y;
            float k = clamp(min(min(xEdge / (0.12 * W_H.x), bottom / (0.19 * W_H.y)), top / (0.09 * W_H.y)), 0.0, 1.0);
            float mask = pow(1.0 - k, 1.7);

            vec3 light = vec3(lr, lg, lb) + vec3(0.16, 0.15, 0.34);
            float luma = dot(light, vec3(0.299, 0.587, 0.114));
            light = mix(light, vec3(luma), 0.12);
            col += light * mask * 0.34;

            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
      postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));

      // State & Motion (Scroll/Drag/Arrow Driven Only, Eased Inertia)
      let pos = 0;
      let target = 0;
      let isGrid = false;
      let gridP = 0;
      let centerIdx = 0;
      let frameCount = 0;
      let hoveredCard = null;
      let isDragging = false;
      let dragMoved = false;
      let dragStartX = 0;
      let dragStartY = 0;
      let dragStartTarget = 0;

      function wrapX(val) {
        let r = ((val + SPAN * 0.5) % SPAN + SPAN) % SPAN - SPAN * 0.5;
        return r;
      }

      function cardPt(card, u, v) {
        const mob = W < 760;
        if (gridP > 0.5) {
          const r = card.mat.uniforms.uGR.value;
          return [r.x + u * r.z, r.y + v * r.w];
        }
        const cw = CARD_W_FRAC * W * (mob ? 1.55 : 1.0);
        const px = (0.5 + card.x) * W + (u - 0.5) * cw * card.scale;
        const dxn = Math.abs(px / W - 0.5) * (mob ? 1.6 : 1.0);
        const ax = Math.abs(card.x) * (mob ? 1.6 : 1.0);
        const topBase = mob ? 0.26 : 0.217;
        const botBase = mob ? 0.60 : 0.659;
        const topY = H * (topBase - 0.03 * smoothstep(0.30, 0.45, dxn));
        const botY = H * (botBase - 0.135 * smoothstep(0.12, 0.39, ax));
        const midY = 0.5 * (topY + botY);
        const halfH = 0.5 * (botY - topY) * card.scale;
        const py = midY + (v - 0.5) * 2.0 * halfH;
        return [px, py];
      }

      function computeGridRect(dataIdx) {
        const mob = W < 760;
        const colsG = mob ? 2 : 4;
        const rowsG = mob ? 4 : 2;
        const cw = mob ? W * 0.38 : W * 0.155;
        const ch = cw / 0.68;
        const gapX = mob ? W * 0.04 : W * 0.022;
        const gapY = mob ? 14 : 20;
        const totalW = colsG * cw + (colsG - 1) * gapX;
        const totalH = rowsG * ch + (rowsG - 1) * gapY;
        const sx = (W - totalW) * 0.5;
        const sy = (H - totalH) * 0.5;
        const c = dataIdx % colsG;
        const r = Math.floor(dataIdx / colsG);
        return [sx + c * (cw + gapX), sy + r * (ch + gapY), cw, ch];
      }

      function pickCard(clientX, clientY) {
        const rect = section.getBoundingClientRect();
        const mx = clientX - rect.left;
        const my = clientY - rect.top;
        for (let i = 0; i < cards.length; i++) {
          const card = cards[i];
          if (isGrid && i >= COUNT) continue;
          if (!isGrid && Math.abs(card.x) > 0.65) continue;
          const tl = cardPt(card, 0, 0);
          const br = cardPt(card, 1, 1);
          if (mx >= tl[0] && mx <= br[0] && my >= tl[1] && my <= br[1]) {
            return card;
          }
        }
        return null;
      }

      function openOverlay(dataIdx) {
        const d = DESIGNS[dataIdx];
        ovImg.src = d.img;
        ovImg.alt = d.title;
        ovNum.textContent = 'DESIGN ' + String(dataIdx + 1).padStart(2, '0');
        ovCode.textContent = d.code;
        ovTitle.textContent = d.title;
        ovDesc.textContent = d.desc;
        overlay.classList.add('open');
        overlay.setAttribute('aria-hidden', 'false');
        blip(440);
      }

      function closeOverlay() {
        overlay.classList.remove('open');
        overlay.setAttribute('aria-hidden', 'true');
      }
      document.getElementById('vlOvClose').addEventListener('click', closeOverlay);
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeOverlay();
        const rect = section.getBoundingClientRect();
        const inView = rect.top < window.innerHeight * 0.6 && rect.bottom > window.innerHeight * 0.4;
        if (!inView || isGrid) return;
        if (e.key === 'ArrowRight') target = Math.round((target + PITCH) / PITCH) * PITCH;
        if (e.key === 'ArrowLeft') target = Math.round((target - PITCH) / PITCH) * PITCH;
      });

      // Buttons & Cross
      document.getElementById('vlPrevBtn').addEventListener('click', () => {
        if (!isGrid) target -= PITCH;
      });
      document.getElementById('vlNextBtn').addEventListener('click', () => {
        if (!isGrid) target += PITCH;
      });
      crossWrap.addEventListener('click', () => {
        if (isGrid) return;
        const jump = 3 + Math.floor(Math.random() * 4);
        target += jump * PITCH;
        blip(220);
      });
      document.getElementById('vlGridBtn').addEventListener('click', () => {
        isGrid = !isGrid;
        const now = performance.now() / 1000;
        cards.forEach(c => { c.revStart = now + Math.random() * 0.12; });
        blip(660);
      });

      // Pointer drag + horizontal wheel (non-trapping vertical scroll)
      section.addEventListener('wheel', (e) => {
        if (isGrid) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
          e.preventDefault();
          const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
          target += delta * 0.00042 * (W < 760 ? 2 : 1);
        }
      }, { passive: false });

      section.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button') || e.target.closest('.vl-cross-wrap')) return;
        isDragging = true;
        dragMoved = false;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragStartTarget = target;
      });

      window.addEventListener('pointermove', (e) => {
        if (!isDragging) {
          const hit = pickCard(e.clientX, e.clientY);
          hoveredCard = hit;
          canvas.style.cursor = hit ? 'pointer' : 'grab';
          return;
        }
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
          dragMoved = true;
          if (!isGrid) target = dragStartTarget - (dx / W) * 1.1;
        }
      });

      window.addEventListener('pointerup', (e) => {
        if (!isDragging) return;
        isDragging = false;
        if (!dragMoved) {
          const hit = pickCard(e.clientX, e.clientY);
          if (hit) openOverlay(hit.dataIdx);
        }
      });

      const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      function randomCode() {
        const l1 = 2 + Math.floor(Math.random() * 2);
        const l2 = 3 + Math.floor(Math.random() * 2);
        let s = '';
        for (let i = 0; i < l1; i++) s += CHARS[Math.floor(Math.random() * CHARS.length)];
        s += ' ';
        for (let i = 0; i < l2; i++) s += CHARS[Math.floor(Math.random() * CHARS.length)];
        return s;
      }

      function onResize() {
        W = section.clientWidth || window.innerWidth;
        H = section.clientHeight || window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(dpr);
        renderer.setSize(W, H, false);
        cam.right = W;
        cam.top = H;
        cam.updateProjectionMatrix();
        rt.setSize(Math.floor(W * dpr), Math.floor(H * dpr));
        bgMat.uniforms.uRes.value.set(W, H);
        postMat.uniforms.uRes.value.set(W, H);
        const mob = W < 760 ? 1 : 0;
        cards.forEach(c => {
          c.mat.uniforms.uRes.value.set(W, H);
          c.mat.uniforms.uMob.value = mob;
        });
      }
      window.addEventListener('resize', onResize);

      let startTime = performance.now() / 1000;
      let lastT = startTime;

      function animate() {
        requestAnimationFrame(animate);
        if (window.__4WM_HUB_PAUSED) return;
        const now = performance.now() / 1000;
        const dt = Math.min(0.05, now - lastT);
        lastT = now;
        const elapsed = now - startTime;
        frameCount++;

        // Palette lerp
        uBase.lerp(targetBase, 0.05);
        bgMat.uniforms.uTime.value = elapsed;
        postMat.uniforms.uTime.value = elapsed;

        // Scroll-driven inertia
        const easeFactor = 1 - Math.pow(1 - 0.12, dt * 30);
        const prevPos = pos;
        pos += (target - pos) * easeFactor;
        const vel = Math.abs(target - pos);

        // Grid morph progress
        const gTarget = isGrid ? 1 : 0;
        gridP += (gTarget - gridP) * (1 - Math.pow(0.88, dt * 60));

        // Cross video speed reacts to scroll speed
        if (crossVid && !crossVid.paused) {
          try { crossVid.playbackRate = Math.min(4.0, 1.0 + Math.abs(pos - prevPos) * 45); } catch (e) {}
        }

        const uiOp = String(Math.max(0, 1 - gridP * 1.4));
        titleEl.style.opacity = uiOp;
        ruleEl.style.opacity = uiOp;
        crossWrap.style.opacity = uiOp;
        crossWrap.style.pointerEvents = isGrid ? 'none' : 'auto';

        let bestCard = null;
        let bestAbs = 999;

        for (let i = 0; i < cards.length; i++) {
          const c = cards[i];
          const texObj = textures[c.dataIdx];
          if (texObj.loaded && !c.mat.uniforms.uTex.value) {
            c.mat.uniforms.uTex.value = texObj.tex;
            c.mat.uniforms.uLoaded.value = 1;
          }

          const x = wrapX(i * PITCH - pos);
          c.x = x;

          // Hide duplicate copies in grid mode
          const hideInGrid = isGrid && i >= COUNT;
          c.mesh.visible = !hideInGrid;

          if (!hideInGrid && Math.abs(x) < bestAbs) {
            bestAbs = Math.abs(x);
            bestCard = c;
          }

          // Entry block reveal
          const visNow = Math.abs(x) < 0.62;
          if (visNow && !c.visiblePrev && elapsed > 1.2) {
            c.revStart = now + Math.random() * 0.12;
          }
          c.visiblePrev = visNow;

          let rev = 1;
          if (c.revStart > 0) {
            rev = Math.max(0, Math.min(1, (now - c.revStart) / 0.75));
          } else {
            rev = Math.max(0, Math.min(1, (elapsed - 0.2 - Math.abs(x) * 0.8) / 0.9));
          }

          const isHov = hoveredCard === c ? 1 : 0;
          c.hov += (isHov - c.hov) * 0.15;
          c.scale = 1 + 0.015 * c.hov;

          const gr = computeGridRect(c.dataIdx);
          c.mat.uniforms.uX.value = x;
          c.mat.uniforms.uS.value = c.scale;
          c.mat.uniforms.uGrid.value = gridP;
          c.mat.uniforms.uGR.value.set(gr[0], gr[1], gr[2], gr[3]);
          c.mat.uniforms.uRev.value = rev;
          c.mat.uniforms.uHov.value = c.hov;

          const tl = cardPt(c, 0, 0);
          const tr = cardPt(c, 1, 0);
          const bl = cardPt(c, 0, 1);
          c.mat.uniforms.uSize.value.set(Math.max(10, tr[0] - tl[0]), Math.max(10, bl[1] - tl[1]));

          // Update DOM label aligned & tilted to top edge
          if (!hideInGrid && (visNow || gridP > 0.2)) {
            const angle = Math.atan2(tr[1] - tl[1], tr[0] - tl[0]);
            c.lbl.style.opacity = String(rev > 0.1 ? 1 : 0);
            c.lbl.style.transform = `translate3d(${tl[0] + 2}px, ${tl[1] - H * 0.006 - 12}px, 0) rotate(${angle}rad)`;
          } else {
            c.lbl.style.opacity = '0';
          }
        }

        if (bestCard && bestCard.dataIdx !== centerIdx) {
          centerIdx = bestCard.dataIdx;
          tickEl.style.left = (centerIdx / (COUNT - 1)) * 100 + '%';
          blip(1400);
        }

        if (vel > 0.004) {
          if (frameCount % 3 === 0) titleEl.textContent = randomCode();
        } else {
          titleEl.textContent = DESIGNS[centerIdx].code;
        }

        // Render pass 1 -> RT, pass 2 -> Glass Slab to screen
        renderer.setRenderTarget(rt);
        renderer.clear();
        renderer.render(scene, cam);
        renderer.setRenderTarget(null);
        renderer.render(postScene, postCam);
      }

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => { onResize(); animate(); });
      } else {
        onResize();
        animate();
      }
    })();

    // ================= 4. CASE STUDY TABS & BRIEF BUILDER =================
    const caseTabs = document.querySelectorAll('.campaign-tab');
    const casePanels = document.querySelectorAll('.campaign-panel');
    caseTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.case;
        caseTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        casePanels.forEach(p => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    const filterPills = document.querySelectorAll('.filter-pill[data-filter]');
    const serviceRows = document.querySelectorAll('.service-row');
    const briefChips = document.getElementById('briefChips');
    const brandNameInput = document.getElementById('brandNameInput');
    const waSendBtn = document.getElementById('waSendBtn');
    const selectedServices = new Set();

    filterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        const f = pill.dataset.filter;
        filterPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        serviceRows.forEach(row => {
          const cat = row.dataset.cat;
          const show = f === 'all' || cat === f || cat === 'both';
          row.classList.toggle('hidden', !show);
        });
      });
    });

    const waTemplatePreview = document.getElementById('waTemplatePreview');
    const selectAllPlansBtn = document.getElementById('selectAllPlansBtn');

    function updateBrief() {
      const list = Array.from(selectedServices);
      const allLabels = Array.from(serviceRows).map(r => r.dataset.label);
      briefChips.innerHTML = '';
      if (list.length === 0) {
        briefChips.innerHTML = '<span class="brief-chip">All 11 plans ready (tap any to customize)</span>';
      } else {
        list.forEach(item => {
          const chip = document.createElement('span');
          chip.className = 'brief-chip';
          chip.textContent = item;
          briefChips.appendChild(chip);
        });
      }
      if (selectAllPlansBtn) {
        const allSelected = list.length === allLabels.length && allLabels.length > 0;
        selectAllPlansBtn.classList.toggle('active', allSelected);
        selectAllPlansBtn.textContent = allSelected ? 'Clear All Plans' : 'Select All Plans';
      }
      const brand = brandNameInput.value.trim();
      const chosen = list.length ? list : allLabels;
      const planLines = chosen.map((p, idx) => `${idx + 1}. ${p}`).join('\n');
      const headerLine = list.length
        ? `Interested Plan(s) (${list.length}):`
        : `Interested in 4 Wing Men Plans (Full Catalog):`;
      const template = [
        `Hi 4 Wing Men Team! 👋`,
        ``,
        `Brand / Business: ${brand || '[Your Brand Name]'}`,
        headerLine,
        planLines,
        ``,
        `City / Location: [Your City]`,
        `Goal / Timeline: [Quick Note]`,
        ``,
        `Please share deliverables, pricing & next steps!`
      ].join('\n');
      if (waTemplatePreview) waTemplatePreview.textContent = template;
      waSendBtn.href = `https://wa.me/916202858781?text=${encodeURIComponent(template)}`;
    }

    if (selectAllPlansBtn) {
      selectAllPlansBtn.addEventListener('click', () => {
        const allLabels = Array.from(serviceRows).map(r => r.dataset.label);
        const allSelected = selectedServices.size === allLabels.length;
        selectedServices.clear();
        serviceRows.forEach(row => {
          const check = row.querySelector('.service-check');
          if (!allSelected) {
            selectedServices.add(row.dataset.label);
            row.classList.add('selected');
            if (check) check.textContent = '✓';
          } else {
            row.classList.remove('selected');
            if (check) check.textContent = '+';
          }
        });
        updateBrief();
      });
    }

    serviceRows.forEach(row => {
      row.addEventListener('click', () => {
        const label = row.dataset.label;
        const check = row.querySelector('.service-check');
        if (selectedServices.has(label)) {
          selectedServices.delete(label);
          row.classList.remove('selected');
          check.textContent = '+';
        } else {
          selectedServices.add(label);
          row.classList.add('selected');
          check.textContent = '✓';
        }
        updateBrief();
      });
    });

    brandNameInput.addEventListener('input', updateBrief);
    updateBrief();
    window.__4WM_SELECT_SERVICES = function(labels) {
      selectedServices.clear();
      serviceRows.forEach(row => {
        const lbl = row.dataset.label;
        const check = row.querySelector('.service-check');
        const on = labels.includes(lbl);
        if (on) selectedServices.add(lbl);
        row.classList.toggle('selected', on);
        if (check) check.textContent = on ? '✓' : '+';
      });
      updateBrief();
    };
  


(function () {
'use strict';
const MEMBER_ORDER = ['aryan', 'ayush', 'saad', 'zaid'];
const MEMBER_META = {
aryan: { name: 'Aryan Singh', short: 'Aryan', role: 'TECH OFFICER · WEB, SEO & DIGITAL SYSTEMS', heroIdx: '0', services: ['Landing Page / Full Frontend Website', 'Local SEO, GEO, AEO & NFC Reputation', 'Interactive 3D Flipbook / AR Menu'] },
ayush: { name: 'The Ayush', short: 'Ayush', role: 'DESIGNER · REELS STRATEGY & ANALYSIS', heroIdx: '3', services: ['Posters & Designs', 'Social Media Management & Growth Strategy'] },
saad:  { name: 'Saad Gani', short: 'Gani', role: 'THE EDITOR · REELS & VIDEO PRODUCTION', heroIdx: '2', services: ['8 Reels Monthly Package', '12 Reels + 2 Structured Meta Ads', 'AI-Powered Commercial & Brand Film'] },
zaid:  { name: 'Zaid Ahmad', short: 'Zaid', role: 'BUSINESS STRATEGY · ANALYTICS & MEETINGS', heroIdx: '1', services: ['Social Media Management & Growth Strategy', '12 Reels + 2 Structured Meta Ads'] }
};
const REDUCED_MOTION = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function fireSparks(x, y, color) {
if (REDUCED_MOTION()) return;
for (let k = 0; k < 8; k++) {
const sp = document.createElement('span');
sp.className = 'm-spark';
const ang = (Math.PI * 2 * k) / 8, dist = 22 + Math.random() * 20;
sp.style.left = x + 'px'; sp.style.top = y + 'px';
sp.style.setProperty('--sp-col', color || '#E63B2E');
sp.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
sp.style.setProperty('--dy', (Math.sin(ang) * dist).toFixed(1) + 'px');
document.body.appendChild(sp);
setTimeout(() => sp.remove(), 460);
}
}
function collectHubMedia() {
const portraits = {};
Object.keys(MEMBER_META).forEach(slug => {
const img = document.querySelector('#hub-root [data-hero-idx="' + MEMBER_META[slug].heroIdx + '"]');
portraits[slug] = img ? img.getAttribute('src') : '';
});
const reels = [];
document.querySelectorAll('#hub-root .reel-card').forEach((card, idx) => {
const v = card.querySelector('video.reel-video');
const srcEl = v ? v.querySelector('source') : null;
const src = (srcEl && srcEl.getAttribute('src')) || (v && v.getAttribute('src')) || '';
const titleEl = card.querySelector('h3, .reel-title, strong');
const tagEl = card.querySelector('.reel-tag, .reel-client, span');
if (src) reels.push({ id: idx, src, title: titleEl ? titleEl.textContent.trim() : ('Client Reel #' + (idx + 1)), tag: tagEl ? tagEl.textContent.trim() : '4 WING MEN EDIT' });
});
const designs = (Array.isArray(window.__4WM_DESIGNS) ? window.__4WM_DESIGNS : []).map(d => ({
code: d.code || 'PLATE',
title: d.title || 'Designs Lab Plate',
desc: d.desc || '',
img: d.img || d.src || ''
}));
window.__4WM_MEDIA = { portraits, reels, designs };
return window.__4WM_MEDIA;
}
function svgIcon(name) {
const map = {
arrowLeft: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
arrowUpRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>',
terminal: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>',
cpu: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/></svg>',
globe: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/></svg>',
palette: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".8" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".8" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".8" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6Z"/></svg>',
layers: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
scissors: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/></svg>',
film: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/></svg>',
play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
pause: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
chart: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
calendar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
codeMark: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>'
};
return map[name] || '';
}
function createTechTextEngine(container, opts) {
const s = Object.assign({
text: 'Aryan Singh', fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 132,
letterSpacing: -0.04, color: '#E7E4EE', accentColor: '#4F6BFF', align: 'left',
reach: 190, softness: 0.7, dashLength: 4, dashGap: 2, strokeWidth: 1.5, lineStyle: 'dashed',
reveal: 'letter', specks: 15, selection: true, labels: true, draggable: true, bounce: 0.4,
sweep: true, speed: 1, clickKick: true, intro: 'metrics', introDuration: 1.8, guides: true
}, opts);
const LABEL_FONT = '10px JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace';
const SPRING = 320, KICK_DECAY = 0.62, INTRO_DELAY = 0.12;
const approach = (c, t, dt, sec) => c + (t - c) * (1 - Math.exp(-dt / Math.max(0.001, sec)));
const clamp01 = v => Math.min(1, Math.max(0, Number(v) || 0));
const smoothstep = (e0, e1, v) => { const t = clamp01((v - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
const signed = v => (v > 0 ? '+' + v : v < 0 ? '−' + (-v) : '0');
const noise = (...vals) => { let h = 2166136261; for (const val of vals) { h = Math.imul(h ^ (val | 0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; } return (h >>> 0) / 4294967296; };
const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
container.innerHTML = ''; container.classList.add('tech-text'); container.appendChild(canvas);
const ctx = canvas.getContext('2d'), scratch = document.createElement('canvas'), sctx = scratch.getContext('2d');
if (!ctx || !sctx) return { step() {}, destroy() {}, setOption() {}, replayIntro() {}, triggerWave() {} };
const reduced = REDUCED_MOTION();
let width = 1, height = 1, dpr = 1, layoutKey = '', word = null, glyphs = [];
let clock = 0, presence = 0, guideAlpha = s.guides ? 0.55 : 0, introClock = 0, introducing = !reduced && s.intro !== 'none', dragging = -1;
const pointer = { x: 0, y: 0, inside: false }, grab = { x: 0, y: 0 }, press = { x: 0, y: 0, time: 0, index: -1 }, lens = { x: 0, y: 0 }, frame = { x1: 0, y1: 0, x2: 0, y2: 0, alpha: 0, index: -1 }, kicks = [];
function setFont(target, size) { target.font = s.fontWeight + ' ' + size + 'px ' + s.fontFamily; target.textAlign = 'left'; target.textBaseline = 'alphabetic'; }
function makeSprite(view, g, stroke) {
const pad = Math.ceil(s.strokeWidth * 2 + 5), left = g.box.x1 - pad, top = g.box.y1 - pad, w = g.box.x2 - g.box.x1 + pad * 2, h = g.box.y2 - g.box.y1 + pad * 2;
const img = document.createElement('canvas'); img.width = Math.max(1, Math.ceil(w * dpr)); img.height = Math.max(1, Math.ceil(h * dpr));
const c = img.getContext('2d'); if (!c) return { image: img, left, top };
c.setTransform(dpr, 0, 0, dpr, -left * dpr, -top * dpr); setFont(c, view.size);
if (stroke) {
c.lineJoin = 'round'; c.lineWidth = s.strokeWidth * 2; c.lineCap = 'butt'; c.strokeStyle = s.color;
if (s.lineStyle !== 'solid') c.setLineDash([Math.max(1, s.dashLength), Math.max(1, s.dashGap)]);
c.strokeText(g.char, g.x, view.baseline); c.setLineDash([]); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fillText(g.char, g.x, view.baseline); c.globalCompositeOperation = 'source-over';
} else { c.fillStyle = s.color; c.fillText(g.char, g.x, view.baseline); }
return { image: img, left, top };
}
function ensureLayout() {
const rect = container.getBoundingClientRect();
width = Math.max(1, Math.round(rect.width)); height = Math.max(1, Math.round(rect.height)); dpr = Math.min(window.devicePixelRatio || 1, 2);
const key = [s.text, s.fontSize, s.lineStyle, s.dashLength, s.dashGap, width, height, dpr].join('|');
if (key === layoutKey) return; layoutKey = key;
canvas.width = Math.max(1, Math.round(width * dpr)); canvas.height = Math.max(1, Math.round(height * dpr));
const chars = Array.from(s.text); let size = Math.min(s.fontSize, height * 0.72); const padX = Math.max(12, width * 0.02);
const measureTotal = (sz) => { setFont(sctx, sz); let t = 0; const ls = s.letterSpacing * sz; chars.forEach((ch, i) => { t += sctx.measureText(ch).width + (i < chars.length - 1 ? ls : 0); }); return t; };
let totalW = measureTotal(size); const maxW = Math.max(40, width - padX * 2);
if (totalW > maxW) { size = Math.max(16, size * (maxW / totalW)); totalW = measureTotal(size); }
setFont(sctx, size); const mH = sctx.measureText('Hg');
const asc = mH.actualBoundingBoxAscent || size * 0.74, desc = mH.actualBoundingBoxDescent || size * 0.2, xH = (sctx.measureText('x').actualBoundingBoxAscent) || asc * 0.68;
const baseline = Math.round(height * 0.5 + (asc - desc) * 0.5);
let cursorX = s.align === 'left' ? padX : (s.align === 'right' ? width - padX - totalW : (width - totalW) * 0.5);
word = { size, baseline, capTop: baseline - asc, xTop: baseline - xH, descBottom: baseline + desc, left: cursorX, right: cursorX + totalW };
const ls = s.letterSpacing * size; glyphs = []; let x = cursorX;
chars.forEach((ch) => {
const mt = sctx.measureText(ch); const adv = mt.width;
if (ch.trim()) {
const gAsc = mt.actualBoundingBoxAscent || asc, gDesc = mt.actualBoundingBoxDescent || 0;
const box = { x1: x - 2, y1: baseline - gAsc - 2, x2: x + adv + 2, y2: baseline + gDesc + 2 };
const g = { index: glyphs.length, char: ch, x, cx: (box.x1 + box.x2) * 0.5, cy: (box.y1 + box.y2) * 0.5, w: Math.round(box.x2 - box.x1), h: Math.round(box.y2 - box.y1), box, ox: 0, oy: 0, vx: 0, vy: 0, outlineAmt: 0 };
g.solid = makeSprite(word, g, false); g.stroke = makeSprite(word, g, true); glyphs.push(g);
}
x += adv + ls;
});
}
function hitGlyph(px, py) { for (let i = 0; i < glyphs.length; i++) { const g = glyphs[i]; if (px >= g.box.x1 + g.ox - 6 && px <= g.box.x2 + g.ox + 6 && py >= g.box.y1 + g.oy - 6 && py <= g.box.y2 + g.oy + 6) return i; } return -1; }
function triggerKick(index, strength) { if (!glyphs.length || reduced) return; const base = strength || 360; for (let i = 0; i < glyphs.length; i++) { const dist = Math.abs(i - index), amp = base * Math.pow(KICK_DECAY, dist); if (amp > 14) kicks.push({ index: i, delay: dist * 0.048, amp }); } }
function toLocal(e) { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
const ac = new AbortController(), sig = { signal: ac.signal };
canvas.addEventListener('pointerenter', (e) => { const p = toLocal(e); pointer.x = p.x; pointer.y = p.y; pointer.inside = true; }, sig);
canvas.addEventListener('pointerleave', () => { pointer.inside = false; if (dragging === -1) canvas.style.cursor = 'default'; }, sig);
canvas.addEventListener('pointermove', (e) => {
const p = toLocal(e); pointer.x = p.x; pointer.y = p.y; pointer.inside = true;
if (dragging >= 0 && glyphs[dragging]) { glyphs[dragging].ox = p.x - grab.x; glyphs[dragging].oy = p.y - grab.y; glyphs[dragging].vx = 0; glyphs[dragging].vy = 0; canvas.style.cursor = 'grabbing'; }
else canvas.style.cursor = hitGlyph(p.x, p.y) >= 0 && s.draggable ? 'grab' : 'default';
}, sig);
canvas.addEventListener('pointerdown', (e) => {
const p = toLocal(e); pointer.x = p.x; pointer.y = p.y; pointer.inside = true;
const h = hitGlyph(p.x, p.y); press.x = p.x; press.y = p.y; press.time = performance.now(); press.index = h;
if (h >= 0 && s.draggable && !reduced) { dragging = h; grab.x = p.x - glyphs[h].ox; grab.y = p.y - glyphs[h].oy; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; }
}, sig);
canvas.addEventListener('pointerup', (e) => {
const p = toLocal(e);
if (s.clickKick && press.index >= 0 && Math.hypot(p.x - press.x, p.y - press.y) < 8 && (performance.now() - press.time) < 320) triggerKick(press.index, 420);
dragging = -1; canvas.style.cursor = hitGlyph(p.x, p.y) >= 0 && s.draggable ? 'grab' : 'default';
}, sig);
function drawSpecks(g, strength) {
if (s.specks <= 0 || strength < 0.06) return;
const tick = Math.floor(clock * 7); ctx.fillStyle = s.accentColor;
for (let i = 0; i < s.specks; i++) {
const blink = noise(g.index * 31, i * 17, tick); if (blink < 0.46) continue;
const nx = noise(g.index * 13, i * 7, Math.floor(tick / 3)), ny = noise(g.index * 19, i * 23, Math.floor(tick / 3));
ctx.globalAlpha = clamp01(strength * (0.45 + blink * 0.55));
ctx.fillRect(g.box.x1 + g.ox - 8 + nx * (g.w + 16), g.box.y1 + g.oy - 8 + ny * (g.h + 16), blink > 0.82 ? 3.2 : 2.1, blink > 0.82 ? 3.2 : 2.1);
}
ctx.globalAlpha = 1;
}
function step(dt) {
ensureLayout(); if (!word || !glyphs.length) return;
const clampedDt = Math.min(0.05, dt); clock += clampedDt;
for (let i = kicks.length - 1; i >= 0; i--) { kicks[i].delay -= clampedDt; if (kicks[i].delay <= 0) { const g = glyphs[kicks[i].index]; if (g) g.vy -= kicks[i].amp; kicks.splice(i, 1); } }
const damping = 2 * Math.sqrt(SPRING) * (1 - clamp01(s.bounce) * 0.72);
glyphs.forEach((g, idx) => {
if (idx === dragging) return;
g.vx += (-SPRING * g.ox - damping * g.vx) * clampedDt; g.vy += (-SPRING * g.oy - damping * g.vy) * clampedDt;
g.ox += g.vx * clampedDt; g.oy += g.vy * clampedDt;
if (Math.abs(g.ox) < 0.05 && Math.abs(g.vx) < 0.05) { g.ox = 0; g.vx = 0; }
if (Math.abs(g.oy) < 0.05 && Math.abs(g.vy) < 0.05) { g.oy = 0; g.vy = 0; }
});
let introP = 1; if (introducing) { introClock += clampedDt; introP = clamp01((introClock - INTRO_DELAY) / Math.max(0.3, s.introDuration)); if (introP >= 1) introducing = false; }
let activeIdx = -1;
if (dragging >= 0) { activeIdx = dragging; lens.x = glyphs[dragging].cx + glyphs[dragging].ox; lens.y = glyphs[dragging].cy + glyphs[dragging].oy; }
else if (pointer.inside) { lens.x = approach(lens.x || pointer.x, pointer.x, clampedDt, 0.06); lens.y = approach(lens.y || pointer.y, pointer.y, clampedDt, 0.06); activeIdx = hitGlyph(pointer.x, pointer.y); }
else if (s.sweep && !reduced) {
const sweepT = (Math.sin(clock * 0.75 * s.speed - Math.PI * 0.5) + 1) * 0.5;
lens.x = word.left + (word.right - word.left) * sweepT; lens.y = (word.capTop + word.baseline) * 0.5;
let best = -1, bestD = 1e9; glyphs.forEach((g, idx) => { const d = Math.abs(g.cx - lens.x); if (d < bestD) { bestD = d; best = idx; } }); activeIdx = best;
}
guideAlpha = approach(guideAlpha, (s.guides && (activeIdx >= 0 || introducing || reduced)) ? 1 : 0, clampedDt, 0.14);
presence = approach(presence, (pointer.inside || dragging >= 0 || (s.sweep && !reduced)) ? 1 : 0, clampedDt, 0.12);
ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, width, height);
if (guideAlpha > 0.02) {
const gLines = [{ y: word.capTop, lbl: 'CAP' }, { y: word.xTop, lbl: 'X-H' }, { y: word.baseline, lbl: 'BASE' }, { y: word.descBottom, lbl: 'DESC' }];
const ruleSweep = introducing ? smoothstep(0, 0.35, introP) : 1;
ctx.save(); ctx.font = LABEL_FONT; ctx.strokeStyle = s.accentColor; ctx.fillStyle = s.accentColor;
gLines.forEach((ln) => {
ctx.globalAlpha = guideAlpha * 0.24 * ruleSweep; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(0, ln.y); ctx.lineTo(width * ruleSweep, ln.y); ctx.stroke();
ctx.setLineDash([]); ctx.globalAlpha = guideAlpha * 0.52 * ruleSweep; ctx.fillText(ln.lbl, Math.max(4, width - 34), ln.y - 3);
});
ctx.restore();
}
glyphs.forEach((g, idx) => {
const disp = Math.hypot(g.ox, g.oy); let targetOutline = 0;
if (reduced) targetOutline = idx % 3 === 0 ? 0.85 : 0;
else if (s.reveal === 'letter') targetOutline = (idx === activeIdx || disp > 3) ? 1 : 0;
else if (s.reveal === 'area') { const d = Math.hypot(g.cx + g.ox - lens.x, g.cy + g.oy - lens.y); targetOutline = presence * (1 - smoothstep(s.reach * (1 - s.softness), s.reach, d)); }
if (introducing) { const charGate = smoothstep(0.18 + (idx / Math.max(1, glyphs.length)) * 0.45, 0.45 + (idx / Math.max(1, glyphs.length)) * 0.55, introP); targetOutline = Math.max(targetOutline, 1 - charGate); }
g.outlineAmt = approach(g.outlineAmt, targetOutline, clampedDt, 0.08);
if (disp > 2.5) { ctx.save(); ctx.globalAlpha = clamp01(disp / 24) * 0.65; ctx.drawImage(g.stroke.image, g.stroke.left, g.stroke.top, g.stroke.image.width / dpr, g.stroke.image.height / dpr); ctx.restore(); }
const solidAlpha = clamp01(1 - g.outlineAmt * 0.92);
if (solidAlpha > 0.02) { ctx.save(); ctx.globalAlpha = solidAlpha; ctx.drawImage(g.solid.image, g.solid.left + g.ox, g.solid.top + g.oy, g.solid.image.width / dpr, g.solid.image.height / dpr); ctx.restore(); }
if (g.outlineAmt > 0.02) { ctx.save(); ctx.globalAlpha = g.outlineAmt; ctx.drawImage(g.stroke.image, g.stroke.left + g.ox, g.stroke.top + g.oy, g.stroke.image.width / dpr, g.stroke.image.height / dpr); ctx.restore(); }
if (g.outlineAmt > 0.15 && !reduced) drawSpecks(g, g.outlineAmt);
});
if (s.selection && activeIdx >= 0 && glyphs[activeIdx]) {
const ag = glyphs[activeIdx], tx1 = ag.box.x1 + ag.ox - 5, ty1 = ag.box.y1 + ag.oy - 5, tx2 = ag.box.x2 + ag.ox + 5, ty2 = ag.box.y2 + ag.oy + 5;
if (frame.alpha < 0.05) { frame.x1 = tx1; frame.y1 = ty1; frame.x2 = tx2; frame.y2 = ty2; }
else { frame.x1 = approach(frame.x1, tx1, clampedDt, 0.055); frame.y1 = approach(frame.y1, ty1, clampedDt, 0.055); frame.x2 = approach(frame.x2, tx2, clampedDt, 0.055); frame.y2 = approach(frame.y2, ty2, clampedDt, 0.055); }
frame.alpha = approach(frame.alpha, 1, clampedDt, 0.08); frame.index = activeIdx;
} else frame.alpha = approach(frame.alpha, 0, clampedDt, 0.1);
if (s.selection && frame.alpha > 0.03 && glyphs[frame.index]) {
const ag = glyphs[frame.index]; ctx.save(); ctx.globalAlpha = frame.alpha; ctx.strokeStyle = s.accentColor; ctx.lineWidth = 1.25;
ctx.strokeRect(frame.x1, frame.y1, frame.x2 - frame.x1, frame.y2 - frame.y1);
const cs = 4; ctx.fillStyle = s.accentColor;
[[frame.x1, frame.y1], [frame.x2, frame.y1], [frame.x1, frame.y2], [frame.x2, frame.y2]].forEach(([cx, cy]) => ctx.fillRect(cx - cs * 0.5, cy - cs * 0.5, cs, cs));
if (s.labels) { ctx.font = LABEL_FONT; const txt = Math.hypot(ag.ox, ag.oy) > 2 ? (ag.char + ' [' + signed(Math.round(ag.ox)) + ', ' + signed(Math.round(ag.oy)) + ']') : (ag.char + ' · ' + ag.w + '×' + ag.h + 'px'); ctx.fillStyle = s.accentColor; ctx.fillText(txt, frame.x1, Math.max(11, frame.y1 - 6)); }
ctx.restore();
}
}
return { step, setOption(k, v) { s[k] = v; layoutKey = ''; }, replayIntro() { introClock = 0; introducing = !reduced; }, triggerWave() { triggerKick(Math.floor(glyphs.length / 2), 460); }, destroy() { ac.abort(); } };
}
function runScramble(el, targetText) {
if (!el) return;
if (REDUCED_MOTION()) { el.textContent = targetText; return; }
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·_'; let iter = 0;
const timer = setInterval(() => {
el.textContent = targetText.split('').map((ch, idx) => (ch === ' ' || ch === '·') ? ch : (idx < iter ? targetText[idx] : chars[Math.floor(Math.random() * chars.length)])).join('');
iter += 0.7; if (iter >= targetText.length) { el.textContent = targetText; clearInterval(timer); }
}, 28);
return () => clearInterval(timer);
}
function bindSpotlights(root, signal) {
root.querySelectorAll('.m-spot').forEach(card => {
card.addEventListener('pointermove', (e) => {
const r = card.getBoundingClientRect();
card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
card.style.setProperty('--my', (e.clientY - r.top) + 'px');
}, { signal });
});
}
function bindCountUps(root) {
const els = root.querySelectorAll('[data-countup]');
if (!els.length) return () => {};
if (REDUCED_MOTION()) { els.forEach(el => { el.textContent = (el.dataset.prefix || '') + el.dataset.countup + (el.dataset.suffix || ''); }); return () => {}; }
const io = new IntersectionObserver((entries) => {
entries.forEach(entry => {
if (!entry.isIntersecting) return;
const el = entry.target; io.unobserve(el);
const target = parseFloat(el.dataset.countup) || 0, dec = (el.dataset.countup.split('.')[1] || '').length;
const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '', start = performance.now(), dur = 1100;
function tick(now) { const p = Math.min(1, (now - start) / dur); el.textContent = pre + (target * (1 - Math.pow(1 - p, 3))).toFixed(dec) + suf; if (p < 1) requestAnimationFrame(tick); }
requestAnimationFrame(tick);
});
}, { threshold: 0.25 });
els.forEach(el => io.observe(el));
return () => io.disconnect();
}
function renderNav(activeSlug) {
const links = MEMBER_ORDER.map(slug => '<a href="#/' + slug + '" class="m-switch-btn' + (slug === activeSlug ? ' is-active' : '') + '">' + MEMBER_META[slug].short + '</a>').join('');
return '<header class="m-nav"><div class="m-nav-inner">' +
'<a href="#/" class="m-hub-back"><span class="m-hub-badge">4W</span>' + svgIcon('arrowLeft') + '<span class="m-back-label">4 Wing Men Hub</span></a>' +
'<nav class="m-switcher" aria-label="Switch Wing Man"><span class="m-switch-pill" aria-hidden="true"></span>' + links + '</nav>' +
'<div class="m-nav-actions">' + '<a href="https://wa.me/916202858781" target="_blank" rel="noopener" class="m-nav-wa">WhatsApp ' + svgIcon('arrowUpRight') + '</a>' + '<button type="button" class="m-nav-cta" data-brief-for="' + activeSlug + '">Start a Brief ' + svgIcon('arrowUpRight') + '</button></div>' +
'</div></header>';
}
function positionNavPill(root) {
const pill = root.querySelector('.m-switch-pill'), active = root.querySelector('.m-switch-btn.is-active');
if (!pill || !active) return;
pill.style.width = active.offsetWidth + 'px'; pill.style.transform = 'translateX(' + active.offsetLeft + 'px)';
}
function gaugeSVG(val, label, sub) {
const r = 42, c = 2 * Math.PI * r, dash = (c * (val / 100)).toFixed(1);
return '<div class="ar-gauge-card">' +
'<svg class="ar-gauge-ring" viewBox="0 0 104 104" aria-hidden="true">' +
'<circle cx="52" cy="52" r="' + r + '" fill="none" stroke="rgba(231,228,238,0.1)" stroke-width="7"/>' +
'<circle cx="52" cy="52" r="' + r + '" fill="none" stroke="#4F6BFF" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + dash + ' ' + c.toFixed(1) + '" transform="rotate(-90 52 52)"/>' +
'<text x="52" y="57" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="20" font-weight="700" data-countup="' + val + '">' + val + '</text>' +
'</svg>' +
'<span class="ar-gauge-lbl">' + label + '</span>' +
'<span class="ar-gauge-sub">' + sub + '</span>' +
'</div>';
}
function buildAryanHTML(media) {
return '<div class="m-grain" aria-hidden="true"></div>' + renderNav('aryan') +
'<div class="ar-grid-bg">' +
'<section class="ar-hero">' +
'<div class="m-wrap ar-hero-grid">' +
'<div class="m-reveal">' +
'<div class="ar-hud-chip-row">' +
'<span class="ar-hud-pill"><span class="ar-pulse"></span><span id="arRoleScramble">TECH OFFICER · WEB, SEO &amp; DIGITAL SYSTEMS</span></span>' +
'<span class="ar-hud-pill">WORKSTATION // 4WM-01</span>' +
'</div>' +
'<div class="ar-techtext-stage">' +
'<div class="ar-tt-head">' +
'<span>REACT BITS // TECHTEXT_2D_CANVAS [SOLE 2D CANVAS]</span>' +
'<div class="ar-tt-controls">' +
'<button type="button" class="ar-tt-btn is-on" id="arBtnGuides">Guides: ON</button>' +
'<button type="button" class="ar-tt-btn" id="arBtnReplay">Replay Metrics</button>' +
'<button type="button" class="ar-tt-btn" id="arBtnKick">Kick Wave</button>' +
'</div>' +
'</div>' +
'<h1 class="m-sr-only">Aryan Singh — Tech Officer, Web, SEO and Digital Systems at 4 Wing Men</h1>' +
'<div class="ar-tt-name-box" id="arTechName"></div>' +
'<p class="m-sr-only">Websites, SEO/GEO/AEO, NFC and AR digital systems engineered for speed and conversion.</p>' +
'<div class="ar-tt-intro-box" id="arTechIntro"></div>' +
'<div class="ar-tt-hint"><span>Hover letters for vector outlines · Drag to stretch · Click to kick ripple</span><span>60FPS · DPR ≤ 2</span></div>' +
'</div>' +
'<div class="ar-terminal">' +
'<div class="ar-term-bar">' +
'<span>aryan@4wingmen:~$ live-shell (type "help" or click presets)</span>' +
'<div class="ar-term-cmds">' +
'<button type="button" class="ar-term-cmd is-on" data-cmd="whoami">whoami</button>' +
'<button type="button" class="ar-term-cmd" data-cmd="stack">stack</button>' +
'<button type="button" class="ar-term-cmd" data-cmd="seo">seo --schema</button>' +
'<button type="button" class="ar-term-cmd" data-cmd="nfc">nfc --ar</button>' +
'<button type="button" class="ar-term-cmd" data-cmd="help">help</button>' +
'</div>' +
'</div>' +
'<div class="ar-term-body" id="arTermBody"></div>' +
'<form class="ar-term-input-row" id="arTermForm"><span style="color:#4F6BFF;">aryan@4wingmen:~$</span><input type="text" class="ar-term-input" id="arTermInput" placeholder="type help, stack, seo, nfc, inspect seo, clear..." autocomplete="off" /></form>' +
'</div>' +
'<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;">' +
'<button type="button" class="m-btn-beam" data-brief-for="aryan">' + svgIcon('terminal') + ' Book a Systems Build ' + svgIcon('arrowUpRight') + '</button>' +
'<a href="#/ayush" style="color:#9CB0FF;font-family:\'JetBrains Mono\',monospace;font-size:0.76rem;text-decoration:none;">Next Wing Man: The Ayush →</a>' +
'</div>' +
'</div>' +
'<aside class="ar-logbook m-reveal" aria-label="Aryan Technical Logbook">' +
'<div class="ar-portrait-box"><img src="' + media.portraits.aryan + '" alt="Aryan Singh — Tech Officer, 4 Wing Men" /><div class="ar-coord-badge"><span>SYS.ID // 4WM-01</span><span>STATUS: SHIPPING</span></div></div>' +
'<div class="ar-log-rows">' +
'<div class="ar-log-row"><span>[ROLE]</span><strong>Tech Officer</strong></div>' +
'<div class="ar-log-row"><span>[CORE]</span><strong>Web · SEO/GEO/AEO · NFC · AR</strong></div>' +
'<div class="ar-log-row"><span>[BASE]</span><strong>Bettiah, Bihar · Remote</strong></div>' +
'<div class="ar-log-row"><span>[BUDGET]</span><strong>0 Extra WebGL · DPR ≤ 2</strong></div>' +
'</div>' +
'</aside>' +
'</div>' +
'</section>' +
'<section class="ar-sec" id="arTopoSec">' +
'<div class="m-wrap">' +
'<div class="ar-sec-head"><div><span class="ar-tag">[01] // ANIMATED SVG SYSTEMS TOPOLOGY</span><h2 class="ar-h2">Signal Flow: Brand → Web → SEO → NFC → Leads</h2></div></div>' +
'<div class="ar-topo-wrap">' +
'<svg class="ar-topo-beam-svg" viewBox="0 0 1000 42" preserveAspectRatio="none" aria-hidden="true">' +
'<path d="M 90 24 C 190 6, 260 6, 300 24 C 380 40, 460 40, 500 24 C 580 6, 660 6, 700 24 C 780 40, 860 40, 910 24" fill="none" stroke="rgba(231,228,238,0.14)" stroke-width="1.5"/>' +
'<path class="ar-beam-pulse" d="M 90 24 C 190 6, 260 6, 300 24 C 380 40, 460 40, 500 24 C 580 6, 660 6, 700 24 C 780 40, 860 40, 910 24" fill="none" stroke="#4F6BFF" stroke-width="2.6" stroke-linecap="round"/>' +
'</svg>' +
'<div class="ar-topo-nodes">' +
'<button type="button" class="ar-node is-active" data-ar-node="0"><span>NODE 01</span><strong>Client Brand</strong><small>Offer &amp; Local Entity</small></button>' +
'<button type="button" class="ar-node" data-ar-node="1"><span>NODE 02</span><strong>Web / WebGL Core</strong><small>Custom Frontend</small></button>' +
'<button type="button" class="ar-node" data-ar-node="2"><span>NODE 03</span><strong>SEO / GEO / AEO</strong><small>Maps + AI Indexing</small></button>' +
'<button type="button" class="ar-node" data-ar-node="3"><span>NODE 04</span><strong>NFC / AR Touch</strong><small>Tap Cards &amp; Flipbooks</small></button>' +
'<button type="button" class="ar-node" data-ar-node="4"><span>NODE 05</span><strong>WhatsApp Leads</strong><small>Structured Briefs</small></button>' +
'</div>' +
'<div class="ar-json-bar" id="arJsonBar">' +
'<div><span>STACK</span><strong>Entity Architecture + Brief</strong></div>' +
'<div><span>PROTOCOL</span><strong>Brand Audit → Tech Spec</strong></div>' +
'<div><span>TARGET SLA</span><strong>24h Spec Turnaround</strong></div>' +
'<div><span>OUTPUT</span><strong>Conversion-Ready Scope</strong></div>' +
'</div>' +
'</div>' +
'</div>' +
'</section>' +
'<section class="ar-sec">' +
'<div class="m-wrap">' +
'<div class="ar-sec-head"><div><span class="ar-tag">[02] // ENGINEERING TELEMETRY &amp; LIGHTHOUSE TARGETS</span><h2 class="ar-h2">Production Audit Benchmarks</h2></div><span class="zd-badge" style="border-color:rgba(79,107,255,0.45);color:#9CB0FF;background:rgba(27,59,245,0.12);">LIGHTHOUSE TARGET // PRODUCTION AUDIT</span></div>' +
'<div class="ar-gauge-grid">' +
gaugeSVG(99, 'Performance', 'Sub-1s First Paint') +
gaugeSVG(100, 'SEO / Schema', 'JSON-LD + Local Maps') +
gaugeSVG(100, 'Accessibility', 'ARIA + Reduced Motion') +
gaugeSVG(100, 'Best Practices', 'Zero Bloat · Clean DOM') +
'</div>' +
'<div class="ar-telem-strip" id="arTelemStrip"><span>VIEWPORT DPR: ' + Math.min(window.devicePixelRatio || 1, 2) + 'x (CAPPED)</span><span>EXTRA WEBGL CONTEXTS: 0</span><span>SOLE 2D CANVAS: TechText</span><span>SCHEMA: JSON-LD + GEO/AEO</span></div>' +
'</div>' +
'</section>' +
'<section class="ar-sec">' +
'<div class="m-wrap">' +
'<div class="ar-sec-head">' +
'<div><span class="ar-tag">[02B] // PHYSICAL-TO-DIGITAL HARDWARE</span><h2 class="ar-h2">NFC Smart Card Tap-to-Action Simulator</h2></div>' +
'<span class="m-mono" style="font-size:0.68rem;color:rgba(245,247,255,0.55);">TILT IN 3D · CLICK TO SIMULATE NDEF TAP</span>' +
'</div>' +
'<div class="ar-nfc-grid">' +
'<div class="ar-nfc-stage" id="arNfcStage">' +
'<div class="ar-nfc-rings" aria-hidden="true"><span></span><span></span></div>' +
'<button type="button" class="ar-nfc-card" id="arNfcCard" aria-label="Tap NFC Card to simulate mobile action">' +
'<div class="ar-nfc-glare" aria-hidden="true"></div>' +
'<div class="ar-nfc-top"><span class="ar-nfc-chip" aria-hidden="true"></span><span id="arNfcTag">F1 EDITION · NTAG215</span><span style="color:#4F6BFF;">)))</span></div>' +
'<div class="ar-nfc-mid"><strong id="arNfcBrand">ZERO 121</strong><span id="arNfcSub">CAR DETAILING STUDIO · 11 SERVICES</span></div>' +
'<div class="ar-nfc-foot"><span id="arNfcUid">UID 04:A9:1F:8C:12:10</span><span style="color:#4F6BFF;">TAP CARD ↗</span></div>' +
'</button>' +
'</div>' +
'<div class="ar-nfc-console">' +
'<div class="ar-nfc-bar">' +
'<span class="ar-nfc-status" id="arNfcStatus"><i></i> READY · 13.56 MHz</span>' +
'<div class="ar-chips"><button type="button" class="ar-chip is-active" data-nfc-preset="zero121">ZERO 121</button><button type="button" class="ar-chip" data-nfc-preset="4wm">4 Wing Men</button></div>' +
'</div>' +
'<div class="ar-nfc-sheet">' +
'<div class="ar-nfc-meta"><span id="arNfcUri">NDEF URI → zero121.in/card</span><code id="arNfcMs" style="color:#4F6BFF;">14 ms</code></div>' +
'<ul class="ar-nfc-acts" id="arNfcActs"></ul>' +
'</div>' +
'<button type="button" class="ar-nfc-btn" id="arNfcTrigger"><span>Simulate Physical NFC Tap</span><span>↗</span></button>' +
'</div>' +
'</div>' +
'</div>' +
'</section>' +
'<section class="ar-sec">' +
'<div class="m-wrap">' +
'<div class="ar-sec-head">' +
'<div><span class="ar-tag">[03] // PRODUCTION DEPLOYMENT MATRIX</span><h2 class="ar-h2">Live Shipped Systems (7/5/5/7 Bento)</h2></div>' +
'<div class="ar-chips" role="group"><button type="button" class="ar-chip is-active" data-ar-filter="all">All (4)</button><button type="button" class="ar-chip" data-ar-filter="web">Web</button><button type="button" class="ar-chip" data-ar-filter="seo">SEO / AEO</button><button type="button" class="ar-chip" data-ar-filter="nfc">Flipbook &amp; QR</button></div>' +
'</div>' +
'<div class="ar-bento-12">' +
'<article class="ar-card ar-b-wide m-spot m-spot-border" data-ar-cat="web seo nfc"><div class="ar-card-top"><span>01 // WEB ARCHITECTURE</span><span style="color:#86EFAC;">PROD · LIVE</span></div><h3>ZERO 121 &amp; 4 Wing Men Studio</h3><p>11-service interactive automotive detailing storefront &amp; agency flagship engineered for sub-second paint, Finish Studio flows, and instant WhatsApp conversion.</p><div class="ar-spec-pills"><span>11 Detailing Flows</span><span>7-Section Site</span><span>SPA Hash Router</span><span>4WM Studio</span></div></article>' +
'<article class="ar-card ar-b-narrow m-spot m-spot-border" data-ar-cat="seo"><div class="ar-card-top"><span>02 // LOCAL SEO · GEO · AEO</span><span>GBP + SCHEMA</span></div><h3>Discovery &amp; AI Answer Engine</h3><p>Google Business Profile velocity, JSON-LD local schema, and AI-overview citation architecture.</p><div class="ar-spark"><svg viewBox="0 0 180 42" fill="none" aria-hidden="true"><path d="M2 37 L26 33 L50 35 L74 24 L98 25 L122 15 L146 11 L178 3" stroke="#4F6BFF" stroke-width="2" stroke-linecap="round"/><path d="M2 37 L26 33 L50 35 L74 24 L98 25 L122 15 L146 11 L178 3 V42 H2 Z" fill="rgba(79,107,255,0.18)"/></svg><div class="ar-spark-row"><span><b>GBP</b> Map Pack</span><span><b>AEO</b> JSON-LD</span><span><b>GEO</b> Entity Graph</span></div></div></article>' +
'<article class="ar-card ar-b-narrow m-spot m-spot-border" data-ar-cat="nfc"><div class="ar-card-top"><span>03 // 3D DIGITAL FLIPBOOK</span><span>BRINDAVANWALA</span></div><h3>Brindavanwala 3D Flipbook</h3><p>Zero-app, tactile 3D page-turn restaurant menu built for instant mobile QR scanning.</p><button type="button" class="ar-mini-book" id="arMiniBook" aria-label="Flip Brindavanwala mini catalog"><span class="ar-mb-base"><span>SPREAD 02 // MENU</span><small style="color:#7D95FF;">BRINDAVANWALA PURE VEG</small></span><span class="ar-mb-leaf"><span>COVER 01 // 3D BOOK</span><small>CLICK TO FLIP ↻</small></span></button></article>' +
'<article class="ar-card ar-b-wide m-spot m-spot-border" data-ar-cat="web nfc"><div class="ar-card-top"><span>04 // LIVE QR PORTAL + AI WORKFLOW</span><span style="color:#86EFAC;">RIGID FITNESS CLUB</span></div><h3>QR Feedback Portal &amp; AI Triage</h3><p>Floor-mounted QR web portal capturing member complaints and routing AI-classified summaries straight to management.</p><div class="ar-qr-pipe"><div class="ar-qr-steps"><span class="ar-qr-st is-done" data-qr-st="0">01 QR Scan</span><span>→</span><span class="ar-qr-st" data-qr-st="1">02 AI Classify</span><span>→</span><span class="ar-qr-st" data-qr-st="2">03 Owner Alert</span></div><button type="button" class="ar-qr-run" id="arQrRun">Test Dispatch</button></div><div class="ar-qr-log" id="arQrLog">LOG: Portal active · Tap "Test Dispatch" to simulate floor QR scan.</div></article>' +
'</div>' +
'<div class="m-dock"><span class="m-dock-item">' + svgIcon('codeMark') + ' Next.js</span><span class="m-dock-item">' + svgIcon('codeMark') + ' React</span><span class="m-dock-item">' + svgIcon('codeMark') + ' TypeScript</span><span class="m-dock-item">' + svgIcon('codeMark') + ' Tailwind CSS</span><span class="m-dock-item">' + svgIcon('globe') + ' Cloudflare</span><span class="m-dock-item">' + svgIcon('terminal') + ' Vercel</span><span class="m-dock-item">' + svgIcon('cpu') + ' Supabase</span></div>' +
'</div>' +
'</section>' +
'</div>';
}
function buildAyushHTML(media) {
const plates = (media.designs.length ? media.designs : [
{ code: 'PLATE 01', title: 'New Drop — Apparel Editorial', desc: 'High-contrast streetwear drop visual.', img: media.portraits.ayush }
]).map((d, i) => ({
code: d.code || ('PLATE 0' + (i + 1)),
title: d.title || ('Campaign Plate 0' + (i + 1)),
desc: d.desc || 'Art-directed poster and Reels visual system crafted at 4 Wing Men.',
img: d.img || media.portraits.ayush,
hook: ['0–2s Bold Typography Stop-Scroll', 'Editorial Portrait & Contrast Cut', 'Sports Poster Kinetic Motion Hook', 'Streetwear Drop Texture Macro', 'Luxury Matte Invite Reveal', 'Obsidian Dark-Lab Offer Hook', 'Alabaster Editorial Contrast', 'F1 Telemetry Card Close-Up'][i % 8],
system: ['Instrument Serif + Vermilion Tag', 'Archival Editorial + Film Grain', 'Condensed Sports Grid + Bleed', 'Bold Mascot + Streetwear Spec', 'Gold/Ivory Invitation System', 'Obsidian Matte + Metallic Foil', 'Warm Paper Print Grid + 3mm Bleed', 'F1 Telemetry Print + NFC Spec'][i % 8],
cmyk: [[12, 82, 78, 8], [24, 68, 45, 32], [75, 18, 88, 12], [18, 92, 62, 16], [8, 22, 48, 86], [20, 14, 18, 94], [6, 10, 18, 12], [14, 88, 82, 22]][i % 8]
}));
const swissCols = Array.from({ length: 12 }, (_, i) => '<div class="ay-swiss-col" data-col="' + String(i + 1).padStart(2, '0') + '"></div>').join('');
const slidesHTML = plates.map((p, i) =>
'<div class="ay-poster-slide' + (i === 0 ? ' is-center' : '') + '" data-ay-slide="' + i + '">' +
'<img src="' + p.img + '" alt="' + p.title + '" />' +
'<div class="ay-grid-overlay" aria-hidden="true"></div>' +
'<div class="ay-poster-cap"><strong>' + p.title + '</strong><span>' + p.code + ' · 0' + (i + 1) + '/0' + plates.length + '</span></div>' +
'</div>'
).join('');
return '<div class="m-grain" aria-hidden="true"></div>' + renderNav('ayush') +
'<section class="ay-hero">' +
'<div class="m-wrap ay-hero-grid">' +
'<div class="m-reveal">' +
'<div class="ay-status-row"><span class="ay-live-dot"></span><span style="color:var(--ay-swatch);font-weight:600;">DESIGNS LAB // PRINT-PRESS &amp; ART DIRECTION</span><span class="sd-tc-shimmer">CMYK · 300DPI · REELS STRATEGY</span></div>' +
'<h1 class="ay-h1">The <em>Ayush.</em></h1>' +
'<div class="ay-specimen">' +
'<div class="ay-spec-bar">' +
'<span class="m-mono" style="font-size:0.68rem;color:rgba(245,241,232,0.62);">LIVE ARTBOARD // SWATCH &amp; OPTICAL TYPE</span>' +
'<div class="ay-swatches">' +
'<button type="button" class="ay-swatch-btn is-active" data-ay-swatch="#E63B2E"><span class="ay-swatch-dot" style="background:#E63B2E"></span>Vermilion</button>' +
'<button type="button" class="ay-swatch-btn" data-ay-swatch="#1B3BF5"><span class="ay-swatch-dot" style="background:#1B3BF5"></span>Cobalt</button>' +
'<button type="button" class="ay-swatch-btn" data-ay-swatch="#D4AF37"><span class="ay-swatch-dot" style="background:#D4AF37"></span>Gold</button>' +
'<button type="button" class="ay-swatch-btn" data-ay-swatch="#10B981"><span class="ay-swatch-dot" style="background:#10B981"></span>Mint</button>' +
'</div>' +
'</div>' +
'<div class="ay-artboard">' +
'<span class="m-mono" style="font-size:0.64rem;color:#4A4843;">4WM // SPECIMEN_PROOF_01</span>' +
'<div class="ay-live-type m-serif" id="ayLiveType" style="font-size:44px;letter-spacing:-0.02em;">Design That <em>Stops</em> the Scroll.</div>' +
'<span class="m-mono" style="font-size:0.64rem;color:#4A4843;">POSTERS · BRAND VISUALS · REELS STRATEGY · TREND ANALYSIS</span>' +
'</div>' +
'<div class="ay-sliders">' +
'<label>SIZE <input type="range" id="aySizeRange" min="28" max="60" value="44" /></label>' +
'<label>TRACK <input type="range" id="ayTrackRange" min="-4" max="8" value="-2" /></label>' +
'<button type="button" class="ar-tt-btn" id="ayFontToggle">Font: Instrument Serif</button>' +
'</div>' +
'</div>' +
'<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;">' +
'<button type="button" class="m-btn-shimmer" data-brief-for="ayush">' + svgIcon('palette') + ' Commission Design &amp; Strategy ' + svgIcon('arrowUpRight') + '</button>' +
'<a href="#/saad" style="color:#ff9b92;font-family:\'JetBrains Mono\',monospace;font-size:0.76rem;text-decoration:none;">Next Wing Man: Saad Gani →</a>' +
'</div>' +
'</div>' +
'<div class="ay-pantone-card m-reveal">' +
'<div class="ay-pantone-img"><img src="' + media.portraits.ayush + '" alt="The Ayush — Designer & Reels Strategist, 4 Wing Men" /></div>' +
'<div class="ay-pantone-strip"></div>' +
'<div class="ay-pantone-foot"><div><strong>THE AYUSH</strong><span>DESIGNER · REELS STRATEGY</span></div><span class="m-mono">4WM-04</span></div>' +
'</div>' +
'</div>' +
'</section>' +
'<div class="ay-curve-strip" aria-hidden="true">' +
'<svg viewBox="0 0 1440 72" preserveAspectRatio="none">' +
'<defs><path id="ayCurvePath" d="M -80,54 Q 720,4 1520,54" /></defs>' +
'<text fill="rgba(245,241,232,0.58)" font-family="JetBrains Mono, monospace" font-size="12" letter-spacing="4">' +
'<textPath id="ayCurveText" href="#ayCurvePath" startOffset="0%">POSTER SYSTEMS ✦ REELS HOOKS ✦ ZERO 121 ✦ RIGID FITNESS ✦ VANAKAM DOSA ✦ STREETWEAR DROPS ✦ PRINT &amp; MERCH ✦ 4 WING MEN DESIGNS LAB ✦ POSTER SYSTEMS ✦ REELS HOOKS ✦ ZERO 121 ✦</textPath>' +
'</text>' +
'</svg>' +
'</div>' +
'<section class="ay-sec">' +
'<div class="m-wrap">' +
'<div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;margin-bottom:14px;">' +
'<div><span class="m-mono" style="font-size:0.72rem;color:var(--ay-swatch);letter-spacing:0.08em;">01 // POSTER PLATES &amp; VISUAL PROOF (ALL ' + plates.length + ' LIVE PLATES)</span><h2 style="margin:4px 0 0;font-size:clamp(1.6rem,3vw,2.3rem);">Auto-Scrolling Designs Lab Gallery</h2></div>' +
'<span class="m-mono" style="font-size:0.7rem;color:rgba(245,241,232,0.58);">12-COL SWISS GRID ON · HOVER PAUSES AUTO-SCROLL</span>' +
'</div>' +
'<div class="ay-gallery-shell show-grid" id="ayGalleryShell">' +
'<div class="ay-swiss-overlay" aria-hidden="true">' + swissCols + '</div>' +
'<div class="ay-crop-marks" aria-hidden="true"></div>' +
'<div class="ay-gallery-stage" id="ayGalleryStage">' + slidesHTML + '</div>' +
'<div class="sd-carousel-bar">' +
'<button type="button" class="sd-ctrl-btn" id="ayPrev">← Prev Plate</button>' +
'<button type="button" class="sd-ctrl-btn is-on" id="ayGridToggle">Grid Overlay: ON</button>' +
'<button type="button" class="sd-ctrl-btn is-on" id="ayAutoToggle">Auto-Scroll: ON</button>' +
'<button type="button" class="sd-ctrl-btn" id="ayNext">Next Plate →</button>' +
'</div>' +
'</div>' +
'<div class="ay-rail-bar" aria-live="polite">' +
'<div class="ay-rail-cell"><strong id="ayRailCode">' + plates[0].code + '</strong><span id="ayRailTitle" style="font-weight:600;display:block;margin-bottom:3px;">' + plates[0].title + '</span><span id="ayRailDesc" style="font-size:0.82rem;color:rgba(245,241,232,0.68);">' + plates[0].desc + '</span></div>' +
'<div class="ay-rail-cell"><strong>Reels Strategy Hook</strong><span id="ayRailHook">' + plates[0].hook + '</span></div>' +
'<div class="ay-rail-cell"><strong>Visual System Spec</strong><span id="ayRailSys">' + plates[0].system + '</span></div>' +
'<div class="ay-rail-cell"><strong>CMYK Ink Profile</strong><div class="ay-cmyk-bars" id="ayCmykBars"></div></div>' +
'</div>' +
'</div>' +
'</section>' +
'<section class="ay-sec">' +
'<div class="m-wrap">' +
'<div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;margin-bottom:14px;">' +
'<div><span class="m-mono" style="font-size:0.72rem;color:#E63B2E;letter-spacing:0.08em;">01B // F1 PIT-WALL CREATIVE TELEMETRY</span><h2 style="margin:4px 0 0;font-size:clamp(1.6rem,3vw,2.2rem);">Reels &amp; Design Race-Pace Dashboard</h2></div>' +
'<span class="m-mono" style="font-size:0.68rem;color:rgba(245,241,232,0.58);">COMPOUND MODE · SECTOR SPLITS · LIVE CIRCUIT</span>' +
'</div>' +
'<div class="ay-f1-shell">' +
'<div class="ay-f1-topbar">' +
'<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">' +
'<span class="m-mono" style="font-size:0.7rem;color:#E63B2E;font-weight:700;">RPM // HOOK VELOCITY</span>' +
'<div class="ay-rpm-bar" id="ayRpmBar" aria-hidden="true">' +
Array.from({ length: 15 }, (_, i) => '<span class="ay-rpm-led" data-led="' + i + '"></span>').join('') +
'</div>' +
'</div>' +
'<div class="ay-tyre-row">' +
'<button type="button" class="ay-tyre-btn is-active" data-ay-tyre="soft"><span class="ay-tyre-dot" style="color:#EF4444;">S</span> SOFT · Viral Hook</button>' +
'<button type="button" class="ay-tyre-btn" data-ay-tyre="med"><span class="ay-tyre-dot" style="color:#FACC15;">M</span> MEDIUM · Carousel</button>' +
'<button type="button" class="ay-tyre-btn" data-ay-tyre="hard"><span class="ay-tyre-dot" style="color:#F5F1E8;">H</span> HARD · Brand Print</button>' +
'</div>' +
'</div>' +
'<div class="ay-f1-grid">' +
'<div class="ay-f1-panel">' +
'<div class="ay-f1-hud-row">' +
'<div class="ay-f1-stat"><span>GEAR</span><strong id="ayF1Gear" style="color:#E63B2E;">7</strong></div>' +
'<div class="ay-f1-stat"><span>HOOK INDEX</span><strong id="ayF1Speed">318</strong></div>' +
'<div class="ay-f1-stat"><span>DRS / GRID</span><strong id="ayF1Drs" style="color:#22C55E;">OPEN</strong></div>' +
'<div class="ay-f1-stat"><span>RETENTION</span><strong id="ayF1Ret">94%</strong></div>' +
'</div>' +
'<svg class="ay-f1-track-svg" id="ayF1TrackSvg" viewBox="0 0 520 210" role="img" aria-label="F1 Attention Circuit Map">' +
'<path id="ayF1FullPath" d="M 62 152 L 210 152 C 258 152 268 124 242 104 C 216 84 228 46 290 46 L 434 46 C 472 46 476 92 436 106 L 368 128 C 334 140 342 174 390 174 L 448 174 C 468 174 470 192 438 192 L 90 192 C 42 192 26 152 62 152 Z" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="14" stroke-linejoin="round"/>' +
'<path d="M 62 152 L 210 152 C 258 152 268 124 242 104" fill="none" stroke="#A855F7" stroke-width="4" stroke-linecap="round"/>' +
'<path d="M 242 104 C 216 84 228 46 290 46 L 434 46 C 472 46 476 92 436 106" fill="none" stroke="#22C55E" stroke-width="4" stroke-linecap="round"/>' +
'<path d="M 436 106 L 368 128 C 334 140 342 174 390 174 L 448 174 C 468 174 470 192 438 192 L 90 192 C 42 192 26 152 62 152" fill="none" stroke="#FACC15" stroke-width="4" stroke-linecap="round"/>' +
'<text x="72" y="138" fill="#D8B4FE" font-family="JetBrains Mono, monospace" font-size="9.5">S1 · 0–3s HOOK</text>' +
'<text x="292" y="34" fill="#86EFAC" font-family="JetBrains Mono, monospace" font-size="9.5">S2 · 3–18s VISUAL PROOF</text>' +
'<text x="196" y="185" fill="#FDE047" font-family="JetBrains Mono, monospace" font-size="9.5">S3 · 18–30s SAVE LOOP</text>' +
'<circle id="ayF1CarGlow" cx="62" cy="152" r="10" fill="rgba(230,59,46,0.35)"/>' +
'<circle id="ayF1CarDot" cx="62" cy="152" r="5" fill="#E63B2E" stroke="#FFFFFF" stroke-width="1.8"/>' +
'</svg>' +
'</div>' +
'<div class="ay-f1-panel">' +
'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-family:\'JetBrains Mono\',monospace;font-size:0.64rem;color:rgba(245,241,232,0.55);">' +
'<span>TIMING TOWER // DESIGNS LAB</span><span>S1 · S2 · S3</span>' +
'</div>' +
'<div class="ay-f1-tower" id="ayF1Tower">' +
'<div class="ay-f1-row is-active" data-f1-lap="0"><strong style="color:#E63B2E;">P1</strong><span>ZERO 121 F1</span><span class="ay-tyre-dot" style="color:#EF4444;width:20px;height:20px;">S</span><span class="ay-sec-pill p">0.8s</span><span class="ay-sec-pill p">98%</span><span class="ay-sec-pill g">CMYK</span></div>' +
'<div class="ay-f1-row" data-f1-lap="1"><strong>P2</strong><span>NEW DROP</span><span class="ay-tyre-dot" style="color:#EF4444;width:20px;height:20px;">S</span><span class="ay-sec-pill p">0.9s</span><span class="ay-sec-pill g">94%</span><span class="ay-sec-pill g">4:5</span></div>' +
'<div class="ay-f1-row" data-f1-lap="2"><strong>P3</strong><span>UTD FC!</span><span class="ay-tyre-dot" style="color:#FACC15;width:20px;height:20px;">M</span><span class="ay-sec-pill g">1.1s</span><span class="ay-sec-pill p">96%</span><span class="ay-sec-pill y">GRID</span></div>' +
'<div class="ay-f1-row" data-f1-lap="3"><strong>P4</strong><span>ARYAN 08</span><span class="ay-tyre-dot" style="color:#F5F1E8;width:20px;height:20px;">H</span><span class="ay-sec-pill g">1.2s</span><span class="ay-sec-pill g">92%</span><span class="ay-sec-pill p">PRINT</span></div>' +
'</div>' +
'<div class="ay-f1-radio" id="ayF1Radio">PIT RADIO → AYUSH: ZERO 121 F1 card locked on Soft compound — maximum red-on-obsidian contrast for instant 0.8s focal grab.</div>' +
'</div>' +
'</div>' +
'</div>' +
'</div>' +
'</section>' +
'<section class="ay-sec">' +
'<div class="m-wrap">' +
'<span class="m-mono" style="font-size:0.72rem;color:var(--ay-swatch);letter-spacing:0.08em;">02 // REELS HOOK-TO-RETENTION FRAME RULER</span>' +
'<h2 style="margin:6px 0 18px;font-size:clamp(1.6rem,3vw,2.2rem);">Visual Strategy Beats (0.0s → 30.0s)</h2>' +
'<div class="ay-ruler-box">' +
'<div class="ay-ruler-scale" aria-hidden="true"></div>' +
'<div class="ay-beat-grid">' +
'<button type="button" class="ay-beat-btn is-active" data-ay-beat="0"><span>0.0s — 3.0s</span><strong>Visual Tension Hook</strong></button>' +
'<button type="button" class="ay-beat-btn" data-ay-beat="1"><span>3.0s — 9.0s</span><strong>Pattern Interrupt</strong></button>' +
'<button type="button" class="ay-beat-btn" data-ay-beat="2"><span>9.0s — 22.0s</span><strong>Visual Proof Grid</strong></button>' +
'<button type="button" class="ay-beat-btn" data-ay-beat="3"><span>22.0s — 30.0s</span><strong>Save / Share Loop</strong></button>' +
'</div>' +
'<p id="ayBeatOut" class="m-mono" style="margin:0;font-size:0.76rem;color:#F5F1E8;">BEAT 01 // Bold headline contrast + unexpected visual crop inside the first 12 frames so viewers halt mid-scroll.</p>' +
'</div>' +
'<div class="ay-spec-lab">' +
'<div>' +
'<span class="m-mono" style="font-size:0.68rem;color:var(--ay-swatch);display:block;margin-bottom:8px;">03 // SAFE-ZONE GEOMETRY INSPECTOR</span>' +
'<div class="zd-tabs" style="margin-bottom:12px;">' +
'<button type="button" class="zd-tab is-active" data-ay-fmt="0">4:5 Feed Poster</button>' +
'<button type="button" class="zd-tab" data-ay-fmt="1">9:16 Reel Cover</button>' +
'<button type="button" class="zd-tab" data-ay-fmt="2">1:1 Grid Lock</button>' +
'<button type="button" class="zd-tab" data-ay-fmt="3">A3 Print &amp; Merch</button>' +
'</div>' +
'<p id="ayFmtOut" class="m-mono" style="margin:0;font-size:0.75rem;line-height:1.65;color:rgba(245,241,232,0.82);">1080×1350px · 4:5 portrait ratio · 64px outer safe margin · high-contrast focal hierarchy for instant feed legibility.</p>' +
'</div>' +
'<div class="ay-wireframe-stage"><div class="ay-wire-box" id="ayWireBox" style="width:128px;height:160px;">4:5 SAFE</div></div>' +
'</div>' +
'<div class="m-dock"><span class="m-dock-item">' + svgIcon('layers') + ' Figma</span><span class="m-dock-item">' + svgIcon('palette') + ' Photoshop</span><span class="m-dock-item">' + svgIcon('palette') + ' Illustrator</span><span class="m-dock-item">' + svgIcon('layers') + ' Canva Pro</span><span class="m-dock-item">' + svgIcon('codeMark') + ' Framer</span><span class="m-dock-item">' + svgIcon('globe') + ' Instagram Insights</span></div>' +
'</div>' +
'</section>';
}
function buildSaadHTML(media) {
const waveBars = Array.from({ length: 32 }, (_, i) => '<span class="sd-wave-bar" style="--i:' + i + ';--h:' + (0.28 + Math.abs(Math.sin(i * 0.65)) * 0.72).toFixed(2) + '"></span>').join('');
const reels = media.reels.length ? media.reels : [
{ id: 0, src: '', title: 'ZERO 121 PPF Showcase', tag: 'AUTOMOTIVE REEL' },
{ id: 1, src: '', title: 'RIGID GTA VI Launch', tag: 'AI + MOTION EDIT' },
{ id: 2, src: '', title: 'Vanakam Dosa Story', tag: 'F&B CINEMATIC' },
{ id: 3, src: '', title: 'Lakmé Campus Cut', tag: 'BEAUTY EDITORIAL' }
];
const slidesHTML = reels.map((r, i) =>
'<div class="sd-reel-slide' + (i === 0 ? ' is-center' : '') + '" data-sd-slide="' + i + '">' +
'<div class="sd-poster-bg"><span class="m-mono" style="font-size:0.68rem;color:#E63B2E;">TRACK V' + (i + 1) + ' // 9:16</span><strong style="font-size:1.05rem;margin-top:6px;">' + r.title + '</strong></div>' +
'<div class="sd-slide-cap"><strong>' + r.title + '</strong><span>' + r.tag + '</span></div>' +
'</div>'
).join('');
return '<div class="m-grain" aria-hidden="true"></div>' + renderNav('saad') +
'<section class="sd-hero"><div class="m-wrap sd-hero-grid">' +
'<div class="m-reveal">' +
'<div class="sd-rec-row"><span class="sd-rec-dot"></span><span style="color:#E63B2E;font-weight:600;">REC // NLE SUITE</span><span class="sd-tc-shimmer">00:00:03:14 · HOOK LOCK</span></div>' +
'<h1 class="m-sr-only">Saad Gani — The Editor, Reels and Video Production at 4 Wing Men</h1>' +
'<div class="sd-flap-board" id="sdFlapBoard" aria-hidden="true"></div>' +
'<p style="color:rgba(245,243,238,0.78);font-size:1rem;line-height:1.62;max-width:58ch;margin:0 0 18px;">I cut every Reel that leaves 4 Wing Men — frame-accurate hooks, beat-locked pacing, layered sound design, and seamless loop endings built to hold attention past the three-second cliff.</p>' +
'<div class="sd-wave-box" id="sdWaveBox"><button type="button" class="sd-wave-toggle" id="sdWaveToggle" aria-label="Toggle sound wave animation">' + svgIcon('pause') + '</button><div class="sd-wave-bars" aria-hidden="true">' + waveBars + '</div><span class="m-mono" style="font-size:0.68rem;color:rgba(245,243,238,0.6);">A1 · SFX BED</span></div>' +
'<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;"><button type="button" class="m-btn-shimmer" data-brief-for="saad">' + svgIcon('scissors') + ' Book a Reels Edit Sprint ' + svgIcon('arrowUpRight') + '</button><a href="#/zaid" style="color:#ff8e85;font-family:\'JetBrains Mono\',monospace;font-size:0.76rem;text-decoration:none;">Next Wing Man: Zaid Ahmad →</a></div>' +
'</div>' +
'<div class="sd-portrait-frame m-reveal"><img src="' + media.portraits.saad + '" alt="Saad Gani — The Editor, 4 Wing Men" /><div class="sd-portrait-hud"><div style="display:flex;justify-content:space-between;"><span>CAM A · 60FPS</span><span style="color:#E63B2E;">● LIVE</span></div><div style="display:flex;justify-content:space-between;"><span>SAAD GANI</span><span>4WM // EDIT</span></div></div></div>' +
'</div></section>' +
'<section class="sd-sec"><div class="m-wrap">' +
'<div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;margin-bottom:14px;"><div><span class="m-mono" style="font-size:0.72rem;color:#E63B2E;letter-spacing:0.08em;">V1 // CURVED 9:16 REELS CAROUSEL</span><h2 style="margin:4px 0 0;font-size:clamp(1.6rem,3vw,2.3rem);">Live Cutting-Room Showreel</h2></div><span class="m-mono" style="font-size:0.7rem;color:rgba(245,243,238,0.58);">SINGLE ACTIVE DECODER · CLICK CONTROLS</span></div>' +
'<div class="sd-carousel-wrap"><div class="sd-carousel-stage" id="sdCarouselStage">' + slidesHTML + '</div><div class="sd-carousel-bar"><button type="button" class="sd-ctrl-btn" id="sdPrev">← Prev Cut</button><button type="button" class="sd-ctrl-btn is-on" id="sdMute">Sound: Muted</button><button type="button" class="sd-ctrl-btn" id="sdNext">Next Cut →</button></div></div>' +
'</div></section>' +
'<section class="sd-sec" id="sdGlazeSec"><div class="m-wrap sd-glaze-wrap">' +
'<div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;margin-bottom:16px;">' +
'<div><span class="m-mono" style="font-size:0.72rem;color:#FF5512;letter-spacing:0.08em;">V1 / V2 // INTERACTIVE TIMELINE → STATEMENT</span><h2 style="margin:4px 0 0;font-size:clamp(1.6rem,3vw,2.2rem);">Scroll Down to Launch Clips Into Copy</h2></div>' +
'<button type="button" class="sd-ctrl-btn" id="sdGzFlipBtn">Fly Clips to Statement ↓</button>' +
'</div>' +
'<div class="sd-glaze-tl" id="sdGzTimeline">' +
'<button type="button" class="sd-gz-pause" id="sdGzPause" aria-label="Pause or play timeline">' + svgIcon('pause') + '</button>' +
'<div class="sd-gz-ruler"><span>0s</span><span class="sd-gz-tick"></span><span>1s</span><span class="sd-gz-tick"></span><span>2s</span><span class="sd-gz-tick"></span><span>3s</span><span class="sd-gz-tick"></span><span>4s</span><span class="sd-gz-tick"></span><span>5s</span><span class="sd-gz-tick"></span><span>6s</span></div>' +
'<span class="sd-gz-vlbl" style="top:32.5%;">V1</span>' +
'<span class="sd-gz-vlbl" style="top:72.5%;">V2</span>' +
'<div class="sd-gz-lane" style="top:16%;"></div>' +
'<div class="sd-gz-lane" style="top:56%;"></div>' +
'<div class="sd-gz-slot" data-gz-tl="0" style="left:9.5%;top:18.5%;"><div class="sd-gz-block" data-gz-block="0"><div class="sd-gz-tile t1"><div class="sd-gz-tile-inner">★<br>HOOK</div></div></div></div>' +
'<div class="sd-gz-slot" data-gz-tl="1" style="left:22.9%;top:58.5%;"><div class="sd-gz-block" data-gz-block="1"><div class="sd-gz-tile t2"><div class="sd-gz-tile-inner">saad<br>cuts</div></div></div></div>' +
'<div class="sd-gz-slot" data-gz-tl="2" style="left:34.1%;top:18.5%;"><div class="sd-gz-block" data-gz-block="2"><div class="sd-gz-tile t3"><div class="sd-gz-tile-inner">SFX<br>128</div></div></div></div>' +
'<div class="sd-gz-slot" data-gz-tl="3" style="left:50.6%;top:58.5%;"><div class="sd-gz-block" data-gz-block="3"><div class="sd-gz-tile t4"><div class="sd-gz-tile-inner">JUST<br>EDIT</div></div></div></div>' +
'<div class="sd-gz-slot" data-gz-tl="4" style="left:66.2%;top:18.5%;"><div class="sd-gz-block" data-gz-block="4"><div class="sd-gz-tile t5"><div class="sd-gz-tile-inner">MOTION<br>LOOP</div></div></div></div>' +
'<div class="sd-gz-playhead" id="sdGzPlayhead"><span class="sd-gz-tc" id="sdGzTc">00:02.40</span></div>' +
'</div>' +
'<div class="sd-gz-statement" id="sdGzStatement">' +
'<h2>Saad <span class="sd-gz-inline-slot" data-gz-inline="0"></span> edits every <span class="sd-gz-inline-slot" data-gz-inline="1"></span> frame where<br>brands turn <span class="sd-gz-inline-slot" data-gz-inline="2"></span> raw clips into <span class="sd-gz-inline-slot" data-gz-inline="3"></span> viral<br>scroll-stoppers <span class="sd-gz-inline-slot" data-gz-inline="4"></span> right on timeline.</h2>' +
'</div>' +
'</div></section>' +
'<section class="sd-sec"><div class="m-wrap">' +
'<span class="m-mono" style="font-size:0.72rem;color:#E63B2E;letter-spacing:0.08em;">A1 // RETENTION PACING</span><h2 style="margin:6px 0 24px;font-size:clamp(1.6rem,3vw,2.3rem);">The 4-Beat Retention Formula</h2>' +
'<div class="sd-axis-grid">' +
'<article class="sd-pace-card m-spot m-spot-border"><span>00:00 — 00:02 // PATTERN INTERRUPT</span><h3>Visual &amp; Motion Hook Lock</h3><p>Immediate camera movement, kinetic typography, or contrast shift on frame 1 so viewers never swipe past the opening beat.</p></article>' +
'<article class="sd-pace-card m-spot m-spot-border"><span>00:02 — 00:08 // MICRO-CUT CADENCE</span><h3>Beat-Synced J &amp; L Cuts</h3><p>Audio leads picture by 4–6 frames to keep narrative momentum invisible while cutting dead air to zero.</p></article>' +
'<article class="sd-pace-card m-spot m-spot-border"><span>00:08 — 00:20 // SOUND DESIGN</span><h3>Layered Risers, Whooshes &amp; Foley</h3><p>Tactile sub-hits, engine revs (ZERO 121), gym iron clanks (RIGID), and sizzle foley (Vanakam) that make edits feel physical.</p></article>' +
'<article class="sd-pace-card m-spot m-spot-border"><span>00:20+ // LOOP ENGINEERING</span><h3>Color LUT Polish &amp; Seamless Loop</h3><p>Consistent cinema grade paired with a rhythmic audio/visual bridge back to frame 1 to boost replays and watch time.</p></article>' +
'</div>' +
'</div></section>' +
'<section class="sd-sec"><div class="m-wrap">' +
'<span class="m-mono" style="font-size:0.72rem;color:#E63B2E;letter-spacing:0.08em;">FX // MULTI-TRACK NLE TIMELINE</span><h2 style="margin:6px 0 18px;font-size:clamp(1.5rem,2.8vw,2.1rem);">Click Any Clip to Fire a Cut Marker</h2>' +
'<div class="sd-nle" id="sdNle"><div class="sd-nle-tracks">' +
'<div class="sd-track"><span class="sd-track-lbl">V1 // CUTS</span><div class="sd-track-lane"><div class="sd-clip v1" style="flex:1.2">01_HOOK_LOCK.mov</div><div class="sd-clip v1" style="flex:2">02_SPEED_RAMP_BROLL.mov</div><div class="sd-clip v1" style="flex:1.4">03_LOOP_OUT.mov</div></div></div>' +
'<div class="sd-track"><span class="sd-track-lbl">A1 // SFX</span><div class="sd-track-lane"><div class="sd-clip a1" style="flex:1">WHOOSH_SUB.wav</div><div class="sd-clip a1" style="flex:2.2">BEAT_BED_128BPM.wav</div><div class="sd-clip a1" style="flex:1.4">RISER_LOOP.wav</div></div></div>' +
'<div class="sd-track"><span class="sd-track-lbl">FX // GRADE</span><div class="sd-track-lane"><div class="sd-clip fx" style="flex:1.8">4WM_FILMIC_LUT.cube</div><div class="sd-clip fx" style="flex:2.8">KINETIC_CAPTIONS + HALATION</div></div></div>' +
'</div><p id="sdNleStatus" class="m-mono" style="margin:14px 0 0;font-size:0.72rem;color:#ff8e85;">PLAYHEAD READY · Tap any clip block above to inspect cut telemetry.</p></div>' +
'<div class="m-dock"><span class="m-dock-item">' + svgIcon('film') + ' Premiere Pro</span><span class="m-dock-item">' + svgIcon('scissors') + ' After Effects</span><span class="m-dock-item">' + svgIcon('film') + ' DaVinci Resolve</span><span class="m-dock-item">' + svgIcon('film') + ' Audition</span><span class="m-dock-item">' + svgIcon('layers') + ' Blender</span><span class="m-dock-item">' + svgIcon('play') + ' YouTube &amp; Reels</span></div>' +
'</div></section>';
}
function buildZaidHTML(media) {
return '<div class="m-grain" aria-hidden="true"></div>' + renderNav('zaid') +
'<section class="zd-hero">' +
'<div class="m-wrap zd-hero-grid">' +
'<div class="m-reveal">' +
'<div class="zd-status-bar"><span class="zd-em-dot"></span><span style="color:#10B981;font-weight:600;">STRATEGY COMMAND // BOARDROOM LIVE</span><span class="sd-tc-shimmer">ANALYTICS · FUNNELS · CLIENT MEETINGS</span></div>' +
'<h1 class="zd-h1"><span class="zd-shiny">Zaid Ahmad</span></h1>' +
'<div class="zd-kpi-strip">' +
'<div class="zd-mini-kpi"><span>Brief Turnaround</span><strong class="m-tabular" data-countup="24" data-suffix="h">24h</strong><span style="color:#10B981;">Operating SLA</span></div>' +
'<div class="zd-mini-kpi"><span>Service Pillars</span><strong class="m-tabular" data-countup="3">3</strong><span style="color:#7D95FF;">Tech · Content · Creative</span></div>' +
'<div class="zd-mini-kpi"><span>Active Verticals</span><strong class="m-tabular" data-countup="6" data-suffix="+">6+</strong><span style="color:#EED174;">Auto · Gym · F&amp;B · Retail</span></div>' +
'<div class="zd-mini-kpi"><span>Reporting</span><strong class="m-tabular" data-countup="100" data-suffix="%">100%</strong><span style="color:#10B981;">Direct Founder Access</span></div>' +
'</div>' +
'<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;">' +
'<button type="button" class="m-btn-gold" data-brief-for="zaid">' + svgIcon('calendar') + ' Book 30-Min Strategy Call ' + svgIcon('arrowUpRight') + '</button>' +
'<a href="#/aryan" style="color:#EED174;font-family:\'JetBrains Mono\',monospace;font-size:0.76rem;text-decoration:none;">Next Wing Man: Aryan Singh →</a>' +
'</div>' +
'</div>' +
'<div class="zd-portrait m-reveal">' +
'<img src="' + media.portraits.zaid + '" alt="Zaid Ahmad — Business Strategy & Analytics, 4 Wing Men" />' +
'<div class="zd-portrait-hud"><div style="display:flex;justify-content:space-between;"><span>EXEC // 4WM-02</span><span style="color:#10B981;">● OPEN</span></div><div style="display:flex;justify-content:space-between;"><span>ZAID AHMAD</span><span>STRATEGY LEAD</span></div></div>' +
'</div>' +
'</div>' +
'</section>' +
'<section class="zsc-sec">' +
'<div class="m-wrap">' +
'<div class="zsc-shell" id="zaidStrategyCmd">' +
'<div class="zsc-top">' +
'<div><span class="m-mono" style="font-size:0.68rem;color:#D4AF37;letter-spacing:0.12em;">00 // BOARDROOM STRATEGY COMMAND · LIVE SPRINT BLUEPRINT</span><h2 style="margin:5px 0 4px;font-size:clamp(1.5rem,2.8vw,2.15rem);">Simulate Your 90-Day Growth Architecture</h2><p style="margin:0;font-size:0.86rem;color:rgba(242,244,248,0.68);max-width:64ch;">Select your vertical and primary objective to preview Zaid’s 30/60/90-day roadmap, pillar allocation, meeting cadence, and 4 Wing Men squad handoff.</p></div>' +
'<span class="zd-badge">OPERATIONAL BLUEPRINT</span>' +
'</div>' +
'<div class="zsc-controls">' +
'<div><span class="zsc-lbl">01 / Business Vertical</span><div class="zsc-pills">' +
'<button type="button" class="zsc-pill is-active" data-zsc-v="retail">Retail &amp; Showroom</button>' +
'<button type="button" class="zsc-pill" data-zsc-v="hospitality">Cafe &amp; Hospitality</button>' +
'<button type="button" class="zsc-pill" data-zsc-v="fitness">Fitness &amp; Coaching</button>' +
'<button type="button" class="zsc-pill" data-zsc-v="apparel">Apparel &amp; D2C</button>' +
'</div></div>' +
'<div><span class="zsc-lbl">02 / Primary 90-Day Goal</span><div class="zsc-pills">' +
'<button type="button" class="zsc-pill zsc-pill--gold is-active" data-zsc-g="discovery">Local Discovery</button>' +
'<button type="button" class="zsc-pill zsc-pill--gold" data-zsc-g="leads">Qualified Leads</button>' +
'<button type="button" class="zsc-pill zsc-pill--gold" data-zsc-g="authority">Brand Authority</button>' +
'</div></div>' +
'</div>' +
'<div class="zsc-bento">' +
'<article class="zsc-card m-spot m-spot-border">' +
'<div class="zsc-top"><span class="m-mono" style="font-size:0.66rem;color:rgba(242,244,248,0.58);">ROADMAP EXECUTION</span><span class="zd-badge" id="zscCadence">Bi-Weekly Boardroom Sync</span></div>' +
'<div class="zsc-rail"><div class="zsc-track"><div class="zsc-fill" id="zscFill"></div></div>' +
'<button type="button" class="zsc-step is-active" data-zsc-p="0"><span class="zsc-node">30D</span><span style="font-size:0.68rem;">Audit</span></button>' +
'<button type="button" class="zsc-step" data-zsc-p="1"><span class="zsc-node">60D</span><span style="font-size:0.68rem;">Traction</span></button>' +
'<button type="button" class="zsc-step" data-zsc-p="2"><span class="zsc-node">90D</span><span style="font-size:0.68rem;">Scale</span></button>' +
'</div>' +
'<div class="zsc-panel">' +
'<div class="zsc-top"><h3 id="zscPTitle" style="margin:0;font-size:1.05rem;"></h3><span class="m-mono" id="zscPTag" style="font-size:0.64rem;color:#7D95FF;"></span></div>' +
'<p id="zscPDesc" style="margin:0;font-size:0.84rem;line-height:1.55;color:rgba(242,244,248,0.78);"></p>' +
'<div class="zsc-tgrid"><div class="zsc-mbox"><span>ANALYTICS CHECKPOINT</span><strong id="zscPKpi"></strong></div><div class="zsc-mbox"><span>CLIENT MEETING CADENCE</span><strong id="zscPMeet"></strong></div></div>' +
'</div>' +
'</article>' +
'<article class="zsc-card m-spot m-spot-border">' +
'<div class="zsc-top"><span class="m-mono" style="font-size:0.66rem;color:rgba(242,244,248,0.58);">WING MEN SQUAD HANDOFF</span><span class="zd-badge">ALLOCATION · 100%</span></div>' +
'<div class="zsc-stage">' +
'<div class="zsc-hub"><span class="m-mono" style="font-size:0.58rem;color:#D4AF37;">STRATEGY LEAD</span><strong style="display:block;font-size:0.95rem;margin:3px 0;">Zaid Ahmad</strong><span style="font-size:0.66rem;color:rgba(242,244,248,0.62);">3 Execution Pods</span></div>' +
'<svg class="zsc-conn" viewBox="0 0 100 204" preserveAspectRatio="none" aria-hidden="true">' +
'<defs><linearGradient id="zscGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#D4AF37"/><stop offset="100%" stop-color="#1B3BF5"/></linearGradient></defs>' +
'<path class="zsc-pbase" d="M 0 102 C 44 102, 44 30, 100 30"/><path class="zsc-pbase" d="M 0 102 L 100 102"/><path class="zsc-pbase" d="M 0 102 C 44 102, 44 174, 100 174"/>' +
'<path class="zsc-ppulse" d="M 0 102 C 44 102, 44 30, 100 30"/><path class="zsc-ppulse zsc-pp2" d="M 0 102 L 100 102"/><path class="zsc-ppulse zsc-pp3" d="M 0 102 C 44 102, 44 174, 100 174"/>' +
'</svg>' +
'<div class="zsc-pods">' +
'<div class="zsc-pod"><div class="zsc-prow"><span>Tech &amp; Web (Aryan)</span><span class="m-mono" id="zscPctT" style="color:#D4AF37;">35%</span></div><div class="zsc-btrack"><div class="zsc-bfill" id="zscBarT" style="background:linear-gradient(90deg,#1B3BF5,#5B7BFF);"></div></div><p id="zscBrfT" style="margin:0;font-size:0.72rem;color:rgba(242,244,248,0.66);"></p></div>' +
'<div class="zsc-pod"><div class="zsc-prow"><span>Reels &amp; Ads (Saad)</span><span class="m-mono" id="zscPctC" style="color:#D4AF37;">40%</span></div><div class="zsc-btrack"><div class="zsc-bfill" id="zscBarC" style="background:linear-gradient(90deg,#B88E1E,#E7C864);"></div></div><p id="zscBrfC" style="margin:0;font-size:0.72rem;color:rgba(242,244,248,0.66);"></p></div>' +
'<div class="zsc-pod"><div class="zsc-prow"><span>Creative &amp; Design (Ayush)</span><span class="m-mono" id="zscPctD" style="color:#D4AF37;">25%</span></div><div class="zsc-btrack"><div class="zsc-bfill" id="zscBarD" style="background:linear-gradient(90deg,#3B82F6,#93C5FD);"></div></div><p id="zscBrfD" style="margin:0;font-size:0.72rem;color:rgba(242,244,248,0.66);"></p></div>' +
'</div>' +
'</div>' +
'<div class="zsc-agenda"><span class="m-mono" style="font-size:0.6rem;color:#D4AF37;font-weight:700;">CALL AGENDA PREVIEW //</span><span id="zscAgenda"></span></div>' +
'</article>' +
'</div>' +
'</div>' +
'</div>' +
'</section>' +
'<section class="zd-sec">' +
'<div class="m-wrap">' +
'<div class="zd-charts-grid">' +
'<article class="zd-chart-card m-spot m-spot-border">' +
'<div class="zd-chart-head">' +
'<div><span class="m-mono" style="font-size:0.66rem;color:#EED174;">INFOGRAPHIC 01 // CONVERSION FUNNEL MODEL</span><h2 style="margin:3px 0 0;font-size:1.25rem;">4-Stage Drop-Off &amp; Conversion Architecture</h2></div>' +
'<span class="zd-badge">BENCHMARK MODEL</span>' +
'</div>' +
'<div class="zd-tabs" style="margin-bottom:12px;">' +
'<button type="button" class="zd-tab is-active" data-zd-funnel="0">Local Footfall</button>' +
'<button type="button" class="zd-tab" data-zd-funnel="1">High-Ticket Lead Gen</button>' +
'<button type="button" class="zd-tab" data-zd-funnel="2">Brand Authority</button>' +
'</div>' +
'<svg class="zd-funnel-svg" id="zdFunnelSvg" viewBox="0 0 600 250" role="img" aria-label="4-Stage Conversion Funnel Infographic"></svg>' +
'<div class="zd-lever-bar" id="zdFunnelLever">LEVER // Click or hover any funnel stage to inspect Zaid\'s primary conversion fix.</div>' +
'</article>' +
'<article class="zd-chart-card m-spot m-spot-border">' +
'<div class="zd-chart-head">' +
'<div><span class="m-mono" style="font-size:0.66rem;color:#7D95FF;">INFOGRAPHIC 02 // CHANNEL ALLOCATION</span><h2 style="margin:3px 0 0;font-size:1.25rem;">3-Pillar Strategy Mix Donut</h2></div>' +
'<span class="zd-badge">SCOPE TELEMETRY</span>' +
'</div>' +
'<div class="zd-tabs" style="margin-bottom:14px;">' +
'<button type="button" class="zd-tab is-active" data-zd-donut="0">Auto (ZERO 121)</button>' +
'<button type="button" class="zd-tab" data-zd-donut="1">Gym &amp; Academy</button>' +
'<button type="button" class="zd-tab" data-zd-donut="2">Local F&amp;B</button>' +
'</div>' +
'<div class="zd-donut-wrap">' +
'<svg class="zd-donut-svg" id="zdDonutSvg" viewBox="0 0 220 220" role="img" aria-label="3-Pillar Channel Mix Donut Chart"></svg>' +
'<div class="zd-legend" id="zdDonutLegend"></div>' +
'</div>' +
'</article>' +
'</div>' +
'<div class="zd-charts-grid-2">' +
'<article class="zd-chart-card m-spot m-spot-border">' +
'<div class="zd-chart-head">' +
'<div><span class="m-mono" style="font-size:0.66rem;color:#EED174;">INFOGRAPHIC 03 // MOMENTUM CURVE</span><h2 style="margin:3px 0 0;font-size:1.25rem;">Strategy Engine vs. Ad-Hoc Posting</h2></div>' +
'<div class="zd-tabs">' +
'<button type="button" class="zd-tab" data-zd-vel="7d">7D</button>' +
'<button type="button" class="zd-tab is-active" data-zd-vel="30d">30D</button>' +
'<button type="button" class="zd-tab" data-zd-vel="90d">90D</button>' +
'</div>' +
'</div>' +
'<svg id="zdAreaSvg" viewBox="0 0 600 225" style="width:100%;height:auto;display:block;" role="img" aria-label="Growth Velocity Area Chart"></svg>' +
'<div class="zd-lever-bar" id="zdAreaNote" style="color:#C9D5FF;border-color:rgba(91,123,255,0.35);">30D RETAINER CYCLE // 12 Reels + 2 Structured Ads + Maps Review Loop compounds indexed momentum (15 → 68) vs. unstructured baseline (15 → 26).</div>' +
'</article>' +
'<article class="zd-chart-card m-spot m-spot-border">' +
'<div class="zd-chart-head">' +
'<div><span class="m-mono" style="font-size:0.66rem;color:#7D95FF;">INFOGRAPHIC 04 // DEPLOYED SCOPE DEPTH</span><h2 style="margin:3px 0 0;font-size:1.25rem;">Client Strategy Impact Matrix</h2></div>' +
'<span class="zd-badge">REAL BETTIAH CLIENTS</span>' +
'</div>' +
'<div class="zd-matrix-rows" id="zdImpactRows"></div>' +
'<div class="zd-lever-bar" id="zdImpactProof" style="margin-top:12px;">ZERO 121 // 6-pg strategy deck, F1 NFC cards, 11-service site, 12 Reels + 2 Ads, direct WhatsApp Quote funnel.</div>' +
'</article>' +
'</div>' +
'</div>' +
'</section>' +
'<section class="zd-sec">' +
'<div class="m-wrap">' +
'<span class="m-mono" style="font-size:0.72rem;color:#EED174;letter-spacing:0.08em;">05 // VISUAL 30-MINUTE DISCOVERY CALL TIMELINE</span>' +
'<h2 style="margin:6px 0 6px;font-size:clamp(1.6rem,3vw,2.2rem);">Tap Any Timeblock to Preview Our Meeting Flow</h2>' +
'<div class="zd-call-bar">' +
'<button type="button" class="zd-call-seg is-active" data-zd-call="0"><span>00 — 05 MIN</span><strong>Diagnostic Snapshot</strong></button>' +
'<button type="button" class="zd-call-seg" data-zd-call="1"><span>05 — 15 MIN</span><strong>Funnel &amp; Leak Teardown</strong></button>' +
'<button type="button" class="zd-call-seg" data-zd-call="2"><span>15 — 25 MIN</span><strong>30/90-Day Growth Levers</strong></button>' +
'<button type="button" class="zd-call-seg" data-zd-call="3"><span>25 — 30 MIN</span><strong>Scope &amp; Maker Fit</strong></button>' +
'</div>' +
'<div class="zd-chart-card" style="padding:16px 18px;">' +
'<strong id="zdCallTitle" style="font-size:1rem;color:#fff;display:block;margin-bottom:4px;">00–05m // Business &amp; Local Market Snapshot</strong>' +
'<div class="zd-call-chips" id="zdCallChips"><span class="zd-call-chip">Current Revenue Bottleneck</span><span class="zd-call-chip">Category Competitor Check</span><span class="zd-call-chip">Target Customer Profile</span></div>' +
'</div>' +
'<div class="m-dock"><span class="m-dock-item">' + svgIcon('chart') + ' Google Analytics</span><span class="m-dock-item">' + svgIcon('globe') + ' Meta Business Suite</span><span class="m-dock-item">' + svgIcon('calendar') + ' Google Calendar</span><span class="m-dock-item">' + svgIcon('chart') + ' Google Sheets</span><span class="m-dock-item">' + svgIcon('layers') + ' Notion</span><span class="m-dock-item">' + svgIcon('globe') + ' WhatsApp &amp; LinkedIn</span></div>' +
'</div>' +
'</section>';
}
const MemberFXManager = {
activeCleanup: null,
unmount() { if (this.activeCleanup) { try { this.activeCleanup(); } catch (e) {} this.activeCleanup = null; } },
mount(slug, root, media) {
this.unmount();
const ac = new AbortController(), sig = ac.signal;
const disposers = [() => ac.abort()];
let rafId = 0, paused = document.hidden;
bindSpotlights(root, sig);
disposers.push(bindCountUps(root));
positionNavPill(root);
window.addEventListener('resize', () => positionNavPill(root), { signal: sig });
document.addEventListener('visibilitychange', () => { paused = document.hidden; }, { signal: sig });
root.querySelectorAll('[data-brief-for]').forEach(btn => {
btn.addEventListener('click', () => {
window.__4WM_PRESELECT = btn.getAttribute('data-brief-for');
window.location.hash = '#/#scope';
}, { signal: sig });
});
if (slug === 'aryan') {
let arLoaderDone = REDUCED_MOTION();
if (!REDUCED_MOTION()) {
const oldLd = document.getElementById('arMonsLoader');
if (oldLd) oldLd.remove();
const ld = document.createElement('div');
ld.id = 'arMonsLoader';
ld.className = 'ar-mons-ld';
const stripsHtml = Array.from({ length: 10 }, (_, i) => '<div class="ar-mons-strip" style="--i:' + i + '"></div>').join('');
let cIdx = 0;
const charsHtml = 'ARYAN SINGH'.split('').map((ch) => {
if (ch === ' ') return '<span class="ar-mons-ch is-space">&nbsp;</span>';
const first = cIdx === 0 ? ' is-first' : '';
const html = '<span class="ar-mons-ch' + first + '" data-ch="' + ch + '" style="--c:' + cIdx + '">' + ch + '</span>';
cIdx++;
return html;
}).join('');
ld.innerHTML = '<div class="ar-mons-strips">' + stripsHtml + '</div><div class="ar-mons-hud"><div class="ar-mons-word">' + charsHtml + '</div><div class="ar-mons-bar-wrap"><div class="ar-mons-bar"></div></div></div>';
document.body.appendChild(ld);
const stopScroll = (e) => e.preventDefault();
ld.addEventListener('wheel', stopScroll, { passive: false });
ld.addEventListener('touchmove', stopScroll, { passive: false });
const ldTimers = [];
const sched = (fn, ms) => { ldTimers.push(setTimeout(fn, ms)); };
sched(() => { ld.classList.add('is-fading'); }, 1400);
sched(() => { ld.classList.add('is-wiping'); arLoaderDone = true; }, 1500);
sched(() => {
ld.removeEventListener('wheel', stopScroll);
ld.removeEventListener('touchmove', stopScroll);
ld.remove();
}, 1920);
disposers.push(() => {
ldTimers.forEach(clearTimeout);
ld.removeEventListener('wheel', stopScroll);
ld.removeEventListener('touchmove', stopScroll);
ld.remove();
});
}
const nfcStage = root.querySelector('#arNfcStage'), nfcCard = root.querySelector('#arNfcCard');
const nfcStatus = root.querySelector('#arNfcStatus'), nfcActs = root.querySelector('#arNfcActs');
const nfcUri = root.querySelector('#arNfcUri'), nfcMs = root.querySelector('#arNfcMs');
const nfcPresets = {
zero121: {
brand: 'ZERO 121', sub: 'CAR DETAILING STUDIO · 11 SERVICES', tag: 'F1 EDITION · NTAG215', uid: 'UID 04:A9:1F:8C:12:10',
uri: 'NDEF URI → zero121.in/card', ms: '14 ms',
acts: [['Book Ceramic / PPF Slot', '11 SERVICES'], ['Direct Google Review Link', 'GBP 5.0★'], ['Save Studio Contact (.vcf)', 'VCARD 4.0'], ['WhatsApp Detailing Desk', 'AUTO-PREFILL']]
},
'4wm': {
brand: '4 WING MEN', sub: 'ARYAN SINGH · TECH OFFICER', tag: 'OBSIDIAN · NTAG424', uid: 'UID 04:4W:9A:2F:00:01',
uri: 'NDEF URI → 4wingmen.in/#/aryan', ms: '11 ms',
acts: [['Open Live Tech Portfolio', 'SPA ROUTE'], ['Launch Web / SEO Audit', 'AI WORKFLOW'], ['Save Aryan Singh (.vcf)', 'DIRECT LINE'], ['Book Discovery Sprint', 'CALENDAR']]
}
};
let nfcCur = 'zero121';
function tapNfc(presetKey) {
if (presetKey) nfcCur = presetKey;
const p = nfcPresets[nfcCur] || nfcPresets.zero121;
const bEl = root.querySelector('#arNfcBrand'), sEl = root.querySelector('#arNfcSub'), tEl = root.querySelector('#arNfcTag'), uEl = root.querySelector('#arNfcUid');
if (bEl) bEl.textContent = p.brand; if (sEl) sEl.textContent = p.sub; if (tEl) tEl.textContent = p.tag; if (uEl) uEl.textContent = p.uid;
if (nfcStage) { nfcStage.classList.remove('is-tapped'); void nfcStage.offsetWidth; nfcStage.classList.add('is-tapped'); }
if (nfcStatus) { nfcStatus.classList.add('is-live'); nfcStatus.innerHTML = '<i></i> NDEF RESOLVED · 200 OK'; }
if (nfcUri) nfcUri.textContent = p.uri; if (nfcMs) nfcMs.textContent = p.ms;
if (nfcActs) nfcActs.innerHTML = p.acts.map(([l, t]) => '<li><span>' + l + '</span><small>' + t + '</small></li>').join('');
}
tapNfc('zero121');
nfcCard?.addEventListener('click', (e) => { tapNfc(); fireSparks(e.clientX, e.clientY, '#4F6BFF'); }, { signal: sig });
root.querySelector('#arNfcTrigger')?.addEventListener('click', (e) => { tapNfc(); fireSparks(e.clientX, e.clientY, '#4F6BFF'); }, { signal: sig });
root.querySelectorAll('[data-nfc-preset]').forEach(btn => {
btn.addEventListener('click', () => {
root.querySelectorAll('[data-nfc-preset]').forEach(b => b.classList.toggle('is-active', b === btn));
tapNfc(btn.getAttribute('data-nfc-preset'));
}, { signal: sig });
});
if (nfcStage && nfcCard && !REDUCED_MOTION() && window.matchMedia('(hover: hover)').matches) {
let tx = 0, ty = 0, rx = 0, ry = 0, nRaf = 0;
const tiltLoop = () => {
rx += (tx - rx) * 0.14; ry += (ty - ry) * 0.14;
nfcCard.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
nRaf = (Math.abs(tx - rx) > 0.05 || Math.abs(ty - ry) > 0.05) ? requestAnimationFrame(tiltLoop) : 0;
};
nfcStage.addEventListener('pointermove', (e) => {
const r = nfcStage.getBoundingClientRect();
const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
tx = -ny * 20; ty = nx * 24;
nfcCard.style.setProperty('--gx', ((nx + 0.5) * 100).toFixed(1) + '%');
nfcCard.style.setProperty('--gy', ((ny + 0.5) * 100).toFixed(1) + '%');
if (!nRaf) nRaf = requestAnimationFrame(tiltLoop);
}, { passive: true, signal: sig });
nfcStage.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!nRaf) nRaf = requestAnimationFrame(tiltLoop); }, { signal: sig });
disposers.push(() => cancelAnimationFrame(nRaf));
}
const miniBook = root.querySelector('#arMiniBook');
miniBook?.addEventListener('click', () => miniBook.classList.toggle('is-flipped'), { signal: sig });
const qrRun = root.querySelector('#arQrRun'), qrLog = root.querySelector('#arQrLog');
qrRun?.addEventListener('click', (e) => {
fireSparks(e.clientX, e.clientY, '#22C55E');
const sts = root.querySelectorAll('[data-qr-st]');
sts.forEach((s, i) => s.classList.toggle('is-done', i === 0));
if (qrLog) qrLog.textContent = 'LOG: [01] Floor QR scanned (RIGID Zone B)...';
setTimeout(() => { if (sig.aborted) return; sts[1]?.classList.add('is-done'); if (qrLog) qrLog.textContent = 'LOG: [02] AI classified priority: Equipment Maintenance...'; }, 240);
setTimeout(() => { if (sig.aborted) return; sts[2]?.classList.add('is-done'); if (qrLog) qrLog.textContent = 'LOG: [03] Owner WhatsApp alert dispatched · RESOLVED 0.8s.'; }, 520);
}, { signal: sig });
const stopScramble = runScramble(root.querySelector('#arRoleScramble'), MEMBER_META.aryan.role);
if (stopScramble) disposers.push(stopScramble);
const nameBox = root.querySelector('#arTechName'), introBox = root.querySelector('#arTechIntro');
let ttName = null, ttIntro = null, heroInView = true;
const heroIo = new IntersectionObserver((entries) => { heroInView = entries.some(e => e.isIntersecting); }, { threshold: 0.05 });
if (nameBox) heroIo.observe(nameBox);
disposers.push(() => heroIo.disconnect());
const startTechText = () => {
if (sig.aborted) return;
ttName = createTechTextEngine(nameBox, {
text: 'Aryan Singh', fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 126,
letterSpacing: -0.04, align: 'left', color: '#F2F4FF', accentColor: '#4F6BFF',
reveal: 'letter', intro: 'metrics', introDuration: 1.7, guides: true, selection: true, labels: true,
specks: 15, draggable: true, bounce: 0.42, clickKick: true, sweep: true, speed: 1
});
ttIntro = createTechTextEngine(introBox, {
text: 'WEB · SEO · NFC · AR SYSTEMS', fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, fontSize: 28,
letterSpacing: 0.02, align: 'left', color: '#9CB0FF', accentColor: '#1B3BF5',
reveal: 'area', reach: 130, intro: 'metrics', introDuration: 1.4, guides: false, selection: true, labels: false,
specks: 7, draggable: true, bounce: 0.35, clickKick: true, sweep: true, speed: 0.8
});
disposers.push(() => { if (ttName) ttName.destroy(); if (ttIntro) ttIntro.destroy(); });
let last = performance.now();
function loop(now) {
if (sig.aborted) return;
rafId = requestAnimationFrame(loop);
const dt = (now - last) / 1000; last = now;
if (paused || !heroInView) return;
if (ttName) ttName.step(dt);
if (ttIntro) ttIntro.step(dt);
}
rafId = requestAnimationFrame(loop);
};
if (document.fonts && document.fonts.ready) document.fonts.ready.then(startTechText); else startTechText();
let guidesOn = true;
const btnGuides = root.querySelector('#arBtnGuides');
btnGuides && btnGuides.addEventListener('click', () => { guidesOn = !guidesOn; btnGuides.classList.toggle('is-on', guidesOn); btnGuides.textContent = 'Guides: ' + (guidesOn ? 'ON' : 'OFF'); if (ttName) ttName.setOption('guides', guidesOn); }, { signal: sig });
root.querySelector('#arBtnReplay')?.addEventListener('click', () => { if (ttName) ttName.replayIntro(); if (ttIntro) ttIntro.replayIntro(); }, { signal: sig });
root.querySelector('#arBtnKick')?.addEventListener('click', () => { if (ttName) ttName.triggerWave(); if (ttIntro) ttIntro.triggerWave(); }, { signal: sig });
const jsonBar = root.querySelector('#arJsonBar');
const topoSpecs = [
['Entity Architecture + Brief', 'Brand Audit → Tech Spec', '24h Spec Turnaround', 'Conversion-Ready Scope'],
['Next.js · React · Three.js · Canvas', 'Zero-Bloat Semantic DOM', 'Sub-1s First Paint', 'High-Converting Web App'],
['JSON-LD · GBP · GEO/AEO', 'Local Maps + AI Entity Graph', 'Top-3 Local Visibility', 'Organic Inbound Calls'],
['NFC Tap Cards · 3D Flipbooks', 'Zero-App Mobile Browser', 'Instant Tap-to-Action', 'Reviews & Digital Menus'],
['WhatsApp API · Brief Builder', 'Pre-Filled Lead Routing', 'Direct Founder Handoff', 'Qualified Client Inquiries']
];
function selectTopoNode(idx) {
const row = topoSpecs[idx] || topoSpecs[0];
root.querySelectorAll('[data-ar-node]').forEach((n, i) => n.classList.toggle('is-active', i === idx));
if (jsonBar) {
const keys = ['STACK', 'PROTOCOL', 'TARGET SLA', 'OUTPUT'];
jsonBar.innerHTML = keys.map((k, i) => '<div><span>' + k + '</span><strong>' + row[i] + '</strong></div>').join('');
}
}
root.querySelectorAll('[data-ar-node]').forEach(node => {
node.addEventListener('click', (e) => { selectTopoNode(Number(node.getAttribute('data-ar-node'))); fireSparks(e.clientX, e.clientY, '#4F6BFF'); }, { signal: sig });
});
const termOut = root.querySelector('#arTermBody'), termForm = root.querySelector('#arTermForm'), termInput = root.querySelector('#arTermInput');
const cmdOutputs = {
whoami: '> aryan_singh // Tech Officer @ 4 Wing Men (Bettiah, Bihar)\n> role: Custom websites, SEO/GEO/AEO, NFC cards, 3D Flipbooks & AR systems\n> status: SHIPPING · 0 extra WebGL contexts',
stack: '> frontend: Next.js, React, TypeScript, Tailwind, Three.js, Canvas 2D\n> infra: Cloudflare, Vercel, Supabase · single-file zero-bundler capability',
seo: '> seo_protocol: Google Business Profile + Local Schema + GEO/AEO entity signals\n> goal: Rank in Google Maps & AI search answers (ChatGPT / Perplexity)',
nfc: '> hardware: F1-style NFC tap cards & review standees (ZERO 121)\n> interactive: Browser-native 3D menus & QR portals (RIGID, Brindavanwala)',
help: '> commands: whoami | stack | seo | nfc | inspect web | inspect seo | inspect nfc | clear'
};
function execCli(raw) {
const cmd = (raw || '').trim().toLowerCase();
if (!termOut) return;
if (cmd === 'clear') { termOut.textContent = '> terminal cleared. type "help" for commands.'; return; }
if (cmd.startsWith('inspect ')) {
const map = { brand: 0, web: 1, seo: 2, nfc: 3, leads: 4 };
const target = cmd.replace('inspect ', '').trim();
if (target in map) {
selectTopoNode(map[target]);
termOut.textContent = '> topology node locked: [' + target.toUpperCase() + '] — see Systems Topology panel below.';
root.querySelector('#arTopoSec')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
return;
}
}
const key = cmd.split(' ')[0];
termOut.textContent = cmdOutputs[key] || ('> command not found: "' + cmd + '" — try "help", "stack", "seo", or "inspect seo"');
}
execCli('whoami');
root.querySelectorAll('[data-cmd]').forEach(btn => {
btn.addEventListener('click', (e) => {
root.querySelectorAll('[data-cmd]').forEach(b => b.classList.toggle('is-on', b === btn));
execCli(btn.getAttribute('data-cmd'));
fireSparks(e.clientX, e.clientY, '#4F6BFF');
}, { signal: sig });
});
termForm && termForm.addEventListener('submit', (e) => {
e.preventDefault();
if (!termInput || !termInput.value.trim()) return;
execCli(termInput.value);
termInput.value = '';
}, { signal: sig });
root.querySelectorAll('[data-ar-filter]').forEach(chip => {
chip.addEventListener('click', () => {
const f = chip.getAttribute('data-ar-filter');
root.querySelectorAll('[data-ar-filter]').forEach(c => c.classList.toggle('is-active', c === chip));
root.querySelectorAll('[data-ar-cat]').forEach(card => card.classList.toggle('is-hidden', f !== 'all' && !(card.getAttribute('data-ar-cat') || '').includes(f)));
}, { signal: sig });
});
}
if (slug === 'ayush') {
root.querySelectorAll('[data-ay-swatch]').forEach(btn => {
btn.addEventListener('click', (e) => {
const col = btn.getAttribute('data-ay-swatch');
root.querySelectorAll('[data-ay-swatch]').forEach(b => b.classList.toggle('is-active', b === btn));
root.style.setProperty('--ay-swatch', col); root.style.setProperty('--m-accent', col);
fireSparks(e.clientX, e.clientY, col);
}, { signal: sig });
});
const liveType = root.querySelector('#ayLiveType'), sizeR = root.querySelector('#aySizeRange'), trackR = root.querySelector('#ayTrackRange'), fontBtn = root.querySelector('#ayFontToggle');
const fonts = [
{ name: 'Instrument Serif', fam: "'Instrument Serif', Georgia, serif", wt: 400 },
{ name: 'Space Grotesk', fam: "'Space Grotesk', sans-serif", wt: 700 },
{ name: 'JetBrains Mono', fam: "'JetBrains Mono', monospace", wt: 600 }
];
let fi = 0;
sizeR?.addEventListener('input', () => { if (liveType) liveType.style.fontSize = sizeR.value + 'px'; }, { signal: sig });
trackR?.addEventListener('input', () => { if (liveType) liveType.style.letterSpacing = (Number(trackR.value) * 0.01).toFixed(2) + 'em'; }, { signal: sig });
fontBtn?.addEventListener('click', () => { fi = (fi + 1) % fonts.length; fontBtn.textContent = 'Font: ' + fonts[fi].name; if (liveType) { liveType.style.fontFamily = fonts[fi].fam; liveType.style.fontWeight = String(fonts[fi].wt); } }, { signal: sig });
const curveText = root.querySelector('#ayCurveText');
if (curveText && !REDUCED_MOTION()) {
let offset = 0;
function stepMarquee() {
if (sig.aborted) return;
rafId = requestAnimationFrame(stepMarquee);
if (paused) return;
offset = (offset - 0.06);
if (offset < -38) offset = 0;
curveText.setAttribute('startOffset', offset.toFixed(2) + '%');
}
rafId = requestAnimationFrame(stepMarquee);
}
const platesData = (media.designs.length ? media.designs : [
{ code: 'PLATE 01', title: 'New Drop — Apparel Editorial', desc: 'High-contrast streetwear drop visual.' }
]).map((d, i) => ({
code: d.code || ('PLATE 0' + (i + 1)),
title: d.title || ('Campaign Plate 0' + (i + 1)),
desc: d.desc || 'Art-directed poster and Reels visual system crafted at 4 Wing Men.',
hook: ['0–2s Bold Typography Stop-Scroll', 'Editorial Portrait & Contrast Cut', 'Sports Poster Kinetic Motion Hook', 'Streetwear Drop Texture Macro', 'Luxury Matte Invite Reveal', 'Obsidian Dark-Lab Offer Hook', 'Alabaster Editorial Contrast', 'F1 Telemetry Card Close-Up'][i % 8],
system: ['Instrument Serif + Vermilion Tag', 'Archival Editorial + Film Grain', 'Condensed Sports Grid + Bleed', 'Bold Mascot + Streetwear Spec', 'Gold/Ivory Invitation System', 'Obsidian Matte + Metallic Foil', 'Warm Paper Print Grid + 3mm Bleed', 'F1 Telemetry Print + NFC Spec'][i % 8],
cmyk: [[12, 82, 78, 8], [24, 68, 45, 32], [75, 18, 88, 12], [18, 92, 62, 16], [8, 22, 48, 86], [20, 14, 18, 94], [6, 10, 18, 12], [14, 88, 82, 22]][i % 8]
}));
const slideEls = root.querySelectorAll('[data-ay-slide]');
const shell = root.querySelector('#ayGalleryShell');
const rCode = root.querySelector('#ayRailCode'), rTitle = root.querySelector('#ayRailTitle'), rDesc = root.querySelector('#ayRailDesc');
const rHook = root.querySelector('#ayRailHook'), rSys = root.querySelector('#ayRailSys'), cmykEl = root.querySelector('#ayCmykBars');
let cur = 0, autoOn = !REDUCED_MOTION(), hoverPaused = false;
function renderCmyk(vals) {
if (!cmykEl) return;
const ch = [['C', '#06B6D4'], ['M', '#EC4899'], ['Y', '#FACC15'], ['K', '#E5E7EB']];
cmykEl.innerHTML = ch.map(([l, col], idx) =>
'<div class="ay-cmyk-row"><span>' + l + '</span><div class="ay-cmyk-track"><div class="ay-cmyk-fill" style="width:' + vals[idx] + '%;background:' + col + ';"></div></div><span class="m-tabular">' + vals[idx] + '%</span></div>'
).join('');
}
function renderGallery(idx) {
const total = slideEls.length; if (!total) return;
cur = (idx + total) % total;
slideEls.forEach((el, i) => {
let d = i - cur;
if (d < -Math.floor(total / 2)) d += total;
if (d > Math.floor(total / 2)) d -= total;
const abs = Math.abs(d);
el.style.transform = 'translate3d(' + (d * 235) + 'px,' + (abs * 14) + 'px,0) scale(' + Math.max(0.72, 1 - abs * 0.14) + ') rotateY(' + (d * -14) + 'deg)';
el.style.opacity = abs > 2 ? '0' : String(Math.max(0.32, 1 - abs * 0.3));
el.style.zIndex = String(10 - abs);
el.classList.toggle('is-center', abs === 0);
});
const p = platesData[cur];
if (rCode) rCode.textContent = p.code + ' · ' + String(cur + 1).padStart(2, '0') + '/' + String(total).padStart(2, '0');
if (rTitle) rTitle.textContent = p.title;
if (rDesc) rDesc.textContent = p.desc;
if (rHook) rHook.textContent = p.hook;
if (rSys) rSys.textContent = p.system;
renderCmyk(p.cmyk);
}
renderGallery(0);
const autoTimer = setInterval(() => {
if (!paused && autoOn && !hoverPaused) renderGallery(cur + 1);
}, 3200);
disposers.push(() => clearInterval(autoTimer));
shell?.addEventListener('pointerenter', () => { hoverPaused = true; }, { signal: sig });
shell?.addEventListener('pointerleave', () => { hoverPaused = false; }, { signal: sig });
root.querySelector('#ayPrev')?.addEventListener('click', () => renderGallery(cur - 1), { signal: sig });
root.querySelector('#ayNext')?.addEventListener('click', () => renderGallery(cur + 1), { signal: sig });
slideEls.forEach((el, i) => el.addEventListener('click', () => { if (i !== cur) renderGallery(i); }, { signal: sig }));
const gridBtn = root.querySelector('#ayGridToggle');
gridBtn?.addEventListener('click', () => {
const on = shell.classList.toggle('show-grid');
gridBtn.classList.toggle('is-on', on);
gridBtn.textContent = 'Grid Overlay: ' + (on ? 'ON' : 'OFF');
}, { signal: sig });
const autoBtn = root.querySelector('#ayAutoToggle');
autoBtn?.addEventListener('click', () => {
autoOn = !autoOn;
autoBtn.classList.toggle('is-on', autoOn);
autoBtn.textContent = 'Auto-Scroll: ' + (autoOn ? 'ON' : 'OFF');
}, { signal: sig });
const beatTexts = [
'BEAT 01 // Bold headline contrast + unexpected visual crop inside the first 12 frames so viewers halt mid-scroll.',
'BEAT 02 // Typography shift, color block, or angle cut at 3–9s to reset attention before swipe fatigue sets in.',
'BEAT 03 // Product macro proof, before/after reveal, or carousel-style visual breakdown holding watch time.',
'BEAT 04 // High-contrast closing frame engineered to loop seamlessly back to frame 1 and trigger saves/shares.'
];
const beatOut = root.querySelector('#ayBeatOut');
root.querySelectorAll('[data-ay-beat]').forEach(btn => {
btn.addEventListener('click', () => {
root.querySelectorAll('[data-ay-beat]').forEach(b => b.classList.toggle('is-active', b === btn));
if (beatOut) beatOut.textContent = beatTexts[Number(btn.getAttribute('data-ay-beat'))] || beatTexts[0];
}, { signal: sig });
});
const fmts = [
{ w: 128, h: 160, lbl: '4:5 SAFE', txt: '1080×1350px · 4:5 portrait ratio · 64px outer safe margin · high-contrast focal hierarchy for instant feed legibility.' },
{ w: 102, h: 180, lbl: '9:16 REEL', txt: '1080×1920px · 9:16 vertical cover · center 1080×1080 grid crop locked so profile grid stays razor-sharp.' },
{ w: 156, h: 156, lbl: '1:1 GRID', txt: '1080×1080px · 5–7 slide narrative carousel · slide 1 tension headline, slides 2–5 visual proof, final slide save CTA.' },
{ w: 136, h: 184, lbl: 'A3 CMYK', txt: '300 DPI CMYK + 3mm bleed · vector typography + halftone/distressed print tests for streetwear & studio cards.' }
];
const fmtOut = root.querySelector('#ayFmtOut'), wireBox = root.querySelector('#ayWireBox');
root.querySelectorAll('[data-ay-fmt]').forEach(btn => {
btn.addEventListener('click', () => {
const f = fmts[Number(btn.getAttribute('data-ay-fmt'))] || fmts[0];
root.querySelectorAll('[data-ay-fmt]').forEach(b => b.classList.toggle('is-active', b === btn));
if (fmtOut) fmtOut.textContent = f.txt;
if (wireBox) { wireBox.style.width = f.w + 'px'; wireBox.style.height = f.h + 'px'; wireBox.textContent = f.lbl; }
}, { signal: sig });
});
const rpmLeds = root.querySelectorAll('#ayRpmBar .ay-rpm-led');
const f1Gear = root.querySelector('#ayF1Gear'), f1Speed = root.querySelector('#ayF1Speed'), f1Drs = root.querySelector('#ayF1Drs'), f1Ret = root.querySelector('#ayF1Ret'), f1Radio = root.querySelector('#ayF1Radio');
const tyreSpecs = {
soft: { gear: '7', speed: '318', drs: 'OPEN', ret: '94%', leds: 14, radio: 'PIT RADIO → AYUSH: SOFT compound active — maximum 0–3s hook contrast & aggressive crop velocity.' },
med:  { gear: '6', speed: '286', drs: 'AUTO', ret: '91%', leds: 10, radio: 'PIT RADIO → AYUSH: MEDIUM compound active — balanced editorial carousel rhythm across 5–7 slides.' },
hard: { gear: '5', speed: '254', drs: 'LOCK', ret: '97%', leds: 7,  radio: 'PIT RADIO → AYUSH: HARD compound active — 300 DPI CMYK Swiss grid & print-grade brand endurance.' }
};
function setRpmLeds(count) {
rpmLeds.forEach((led, idx) => {
led.classList.remove('is-g', 'is-r', 'is-p');
if (idx < count) led.classList.add(idx < 5 ? 'is-g' : idx < 10 ? 'is-r' : 'is-p');
});
}
function applyTyre(key) {
const sp = tyreSpecs[key] || tyreSpecs.soft;
if (f1Gear) f1Gear.textContent = sp.gear;
if (f1Speed) f1Speed.textContent = sp.speed;
if (f1Drs) f1Drs.textContent = sp.drs;
if (f1Ret) f1Ret.textContent = sp.ret;
if (f1Radio) f1Radio.textContent = sp.radio;
setRpmLeds(sp.leds);
root.querySelectorAll('[data-ay-tyre]').forEach(b => b.classList.toggle('is-active', b.getAttribute('data-ay-tyre') === key));
}
applyTyre('soft');
root.querySelectorAll('[data-ay-tyre]').forEach(btn => {
btn.addEventListener('click', (e) => {
applyTyre(btn.getAttribute('data-ay-tyre'));
fireSparks(e.clientX, e.clientY, '#E63B2E');
}, { signal: sig });
});
const lapData = [
{ tyre: 'soft', msg: 'PIT RADIO → AYUSH: ZERO 121 F1 card locked on Soft compound — maximum red-on-obsidian contrast for instant 0.8s focal grab.' },
{ tyre: 'soft', msg: 'PIT RADIO → AYUSH: NEW DROP poster hitting Purple S1 — editorial polo crop stops feed scroll in under 0.9s.' },
{ tyre: 'med',  msg: 'PIT RADIO → AYUSH: UTD FC! running Medium compound — high-energy matchday typography with Purple S2 retention.' },
{ tyre: 'hard', msg: 'PIT RADIO → AYUSH: ARYAN 08 on Hard compound — monochrome print-press tonal depth built for long-term brand recall.' }
];
root.querySelectorAll('[data-f1-lap]').forEach(row => {
row.addEventListener('click', () => {
const ld = lapData[Number(row.getAttribute('data-f1-lap'))] || lapData[0];
root.querySelectorAll('[data-f1-lap]').forEach(r => r.classList.toggle('is-active', r === row));
applyTyre(ld.tyre);
if (f1Radio) f1Radio.textContent = ld.msg;
}, { signal: sig });
});
const fullPath = root.querySelector('#ayF1FullPath');
const carDot = root.querySelector('#ayF1CarDot'), carGlow = root.querySelector('#ayF1CarGlow');
if (fullPath && carDot && !REDUCED_MOTION()) {
const totalLen = fullPath.getTotalLength();
let trackT = 0, lastTs = performance.now(), f1Raf = 0;
function stepTrack(ts) {
if (sig.aborted) return;
const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
if (!paused) {
trackT = (trackT + dt * 0.14) % 1;
const pt = fullPath.getPointAtLength(trackT * totalLen);
carDot.setAttribute('cx', pt.x.toFixed(1)); carDot.setAttribute('cy', pt.y.toFixed(1));
if (carGlow) { carGlow.setAttribute('cx', pt.x.toFixed(1)); carGlow.setAttribute('cy', pt.y.toFixed(1)); }
}
f1Raf = requestAnimationFrame(stepTrack);
}
f1Raf = requestAnimationFrame(stepTrack);
disposers.push(() => cancelAnimationFrame(f1Raf));
}
}
if (slug === 'saad') {
const flapWords = ['SAAD GANI', 'REELS EDITOR', 'SOUND DESIGN', 'MOTION CUTS'];
const board = root.querySelector('#sdFlapBoard'); let fwIdx = 0;
function renderFlap(word, animate) {
if (!board) return; board.innerHTML = '';
word.split('').forEach((ch, idx) => {
if (ch === ' ') { const sp = document.createElement('span'); sp.className = 'sd-flap-space'; board.appendChild(sp); return; }
const tile = document.createElement('span'); tile.className = 'sd-flap-tile'; tile.textContent = ch;
if (animate && !REDUCED_MOTION()) { tile.classList.add('is-flipping'); setTimeout(() => tile.classList.remove('is-flipping'), 90 + idx * 35); }
board.appendChild(tile);
});
}
renderFlap(flapWords[0], false);
if (!REDUCED_MOTION()) { const fiv = setInterval(() => { if (paused) return; fwIdx = (fwIdx + 1) % flapWords.length; renderFlap(flapWords[fwIdx], true); }, 2800); disposers.push(() => clearInterval(fiv)); }
const waveBox = root.querySelector('#sdWaveBox'), waveBtn = root.querySelector('#sdWaveToggle');
waveBtn && waveBtn.addEventListener('click', () => { const isP = waveBox.classList.toggle('is-paused'); waveBtn.innerHTML = isP ? svgIcon('play') : svgIcon('pause'); }, { signal: sig });
const reels = media.reels.length ? media.reels : [];
const slideEls = root.querySelectorAll('[data-sd-slide]');
let curSlide = 0, isMuted = true, activeVideoEl = null;
function clearActiveVideo() { if (activeVideoEl) { try { activeVideoEl.pause(); activeVideoEl.removeAttribute('src'); activeVideoEl.load(); } catch (e) {} activeVideoEl.remove(); activeVideoEl = null; } }
disposers.push(clearActiveVideo);
function renderCarousel(idx) {
const total = slideEls.length; if (!total) return;
curSlide = (idx + total) % total; clearActiveVideo();
slideEls.forEach((el, i) => {
let d = i - curSlide; if (d < -Math.floor(total / 2)) d += total; if (d > Math.floor(total / 2)) d -= total;
const abs = Math.abs(d);
el.style.transform = 'translate3d(' + (d * 215) + 'px,' + (abs * 14) + 'px,' + (-abs * 90) + 'px) scale(' + Math.max(0.72, 1 - abs * 0.14) + ') rotateY(' + (d * -14) + 'deg)';
el.style.opacity = abs > 2 ? '0' : String(Math.max(0.32, 1 - abs * 0.3));
el.style.zIndex = String(10 - abs); el.classList.toggle('is-center', abs === 0);
if (abs === 0 && reels[i] && reels[i].src) {
const vid = document.createElement('video'); vid.src = reels[i].src; vid.muted = isMuted; vid.loop = true; vid.playsInline = true; vid.preload = 'metadata';
vid.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1;';
el.insertBefore(vid, el.querySelector('.sd-slide-cap')); activeVideoEl = vid;
if (!REDUCED_MOTION()) vid.play().catch(() => {});
}
});
}
renderCarousel(0);
root.querySelector('#sdPrev')?.addEventListener('click', () => renderCarousel(curSlide - 1), { signal: sig });
root.querySelector('#sdNext')?.addEventListener('click', () => renderCarousel(curSlide + 1), { signal: sig });
const muteBtn = root.querySelector('#sdMute');
muteBtn && muteBtn.addEventListener('click', () => { isMuted = !isMuted; if (activeVideoEl) activeVideoEl.muted = isMuted; muteBtn.textContent = isMuted ? 'Sound: Muted' : 'Sound: On'; muteBtn.classList.toggle('is-on', !isMuted); }, { signal: sig });
slideEls.forEach((el, i) => el.addEventListener('click', () => { if (i !== curSlide) renderCarousel(i); }, { signal: sig }));
const nleStatus = root.querySelector('#sdNleStatus');
root.querySelectorAll('#sdNle .sd-clip').forEach(clip => clip.addEventListener('click', (e) => { if (nleStatus) nleStatus.textContent = 'MARKER DROPPED // ' + clip.textContent.trim() + ' · FRAME LOCKED'; fireSparks(e.clientX, e.clientY, '#E63B2E'); }, { signal: sig }));
const gzTl = root.querySelector('#sdGzTimeline');
const gzPause = root.querySelector('#sdGzPause');
const gzPlayhead = root.querySelector('#sdGzPlayhead');
const gzTc = root.querySelector('#sdGzTc');
const gzStmt = root.querySelector('#sdGzStatement');
const gzFlipBtn = root.querySelector('#sdGzFlipBtn');
const gzBlocks = Array.from(root.querySelectorAll('[data-gz-block]'));
const gzTlSlots = Array.from(root.querySelectorAll('[data-gz-tl]'));
const gzInlineSlots = Array.from(root.querySelectorAll('[data-gz-inline]'));
let gzPaused = false, gzTime = 2.4, gzInStatement = false, gzLastScrollY = window.scrollY || 0, gzRaf = 0, gzLastTs = performance.now();
gzPause?.addEventListener('click', () => {
gzPaused = !gzPaused;
if (gzTl) gzTl.classList.toggle('is-paused', gzPaused);
gzPause.innerHTML = gzPaused ? svgIcon('play') : svgIcon('pause');
}, { signal: sig });
function setGzFlight(toStatement, instant) {
if (gzInStatement === toStatement && !instant) return;
gzInStatement = toStatement;
if (gzFlipBtn) gzFlipBtn.textContent = toStatement ? 'Return Clips to Tracks ↑' : 'Fly Clips to Statement ↓';
gzBlocks.forEach((blk, i) => {
const tlSlot = gzTlSlots[i], inSlot = gzInlineSlots[i];
if (!tlSlot || !inSlot) return;
if (!toStatement) {
if (instant || REDUCED_MOTION()) {
blk.style.transition = 'none';
blk.style.transform = 'translate3d(0,0,0) scale(1) rotate(0deg)';
} else {
const rot = (i % 2 === 0 ? -1 : 1) * (8 + (i * 3) % 7);
blk.style.transition = 'transform 0.95s cubic-bezier(0.45, 0, 0.25, 1) ' + (i * 55) + 'ms';
blk.style.transform = 'translate3d(0,0,0) scale(1) rotate(' + rot + 'deg)';
setTimeout(() => { if (!sig.aborted && !gzInStatement) { blk.style.transition = 'transform 0.35s ease-out'; blk.style.transform = 'translate3d(0,0,0) scale(1) rotate(0deg)'; } }, 600 + i * 55);
}
return;
}
const rFrom = tlSlot.getBoundingClientRect();
const rTo = inSlot.getBoundingClientRect();
if (!rFrom.width || !rTo.width) return;
const scale = rTo.width / rFrom.width;
const dx = (rTo.left + rTo.width / 2) - (rFrom.left + rFrom.width / 2);
const dy = (rTo.top + rTo.height / 2) - (rFrom.top + rFrom.height / 2);
if (instant || REDUCED_MOTION()) {
blk.style.transition = 'none';
blk.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) scale(' + scale.toFixed(3) + ') rotate(0deg)';
} else {
const rot = (i % 2 === 0 ? 1 : -1) * (9 + (i * 4) % 7);
blk.style.transition = 'transform 1.15s cubic-bezier(0.45, 0, 0.2, 1) ' + (i * 85) + 'ms';
blk.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) scale(' + scale.toFixed(3) + ') rotate(' + rot + 'deg)';
setTimeout(() => { if (!sig.aborted && gzInStatement) { blk.style.transition = 'transform 0.35s ease-out'; blk.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) scale(' + scale.toFixed(3) + ') rotate(0deg)'; } }, 720 + i * 85);
}
});
}
gzFlipBtn?.addEventListener('click', (e) => {
setGzFlight(!gzInStatement, false);
fireSparks(e.clientX, e.clientY, '#FF5512');
}, { signal: sig });
window.addEventListener('scroll', () => {
if (!gzStmt) return;
const curY = window.scrollY || 0, goingDown = curY > gzLastScrollY;
gzLastScrollY = curY;
const r = gzStmt.getBoundingClientRect();
const stmtVisible = r.top < window.innerHeight * 0.92 && r.bottom > 40;
if (stmtVisible && goingDown && !gzInStatement) setGzFlight(true, false);
else if (!goingDown && r.top > window.innerHeight * 0.45 && gzInStatement) setGzFlight(false, false);
}, { passive: true, signal: sig });
window.addEventListener('resize', () => { if (gzInStatement) setGzFlight(true, true); }, { signal: sig });
if (!REDUCED_MOTION() && gzPlayhead) {
function tickGz(ts) {
if (sig.aborted) return;
const dt = Math.min(0.05, (ts - gzLastTs) / 1000); gzLastTs = ts;
if (!paused && !gzPaused) {
gzTime = (gzTime + dt) % 6;
gzPlayhead.style.left = (8 + 89.6 * (gzTime / 6)).toFixed(2) + '%';
if (gzTc) {
const s = Math.floor(gzTime), cs = Math.floor((gzTime - s) * 100);
gzTc.textContent = '00:' + String(s).padStart(2, '0') + '.' + String(cs).padStart(2, '0');
}
}
gzRaf = requestAnimationFrame(tickGz);
}
gzRaf = requestAnimationFrame(tickGz);
disposers.push(() => cancelAnimationFrame(gzRaf));
}
}
if (slug === 'zaid') {
const ZSC_DATA = {
retail: {
cadence: 'Weekly Storefront Audit + Bi-Weekly Sync',
agenda: 'Local search gap audit, high-margin SKU spotlight plan & showroom footfall tracking.',
weights: { discovery: [35, 40, 25], leads: [40, 35, 25], authority: [25, 35, 40] },
handoff: ['GBP optimization, local SEO/AEO pages & NFC review touchpoints.', 'Geo-targeted showroom Reels, seasonal offers & Meta local reach ads.', 'Interactive digital catalog flipbook & retail poster identity.'],
phases: [
{ t: 'Day 1–30: Local Footprint & Competitor Audit', tag: 'DIAGNOSTIC', d: 'Zaid maps local search gaps, benchmarks nearby showrooms, and fixes Google Business Profile & inquiry routing leaks before ad spend begins.', kpi: 'GBP discovery actions & baseline inquiries', meet: '60m Kickoff + Week 2 Sync' },
{ t: 'Day 31–60: High-Intent Reels & Catalog Activation', tag: 'TRACTION', d: 'Launch structured Reel hooks paired with a mobile flipbook catalog so shoppers browse collections before stepping into the store.', kpi: 'Catalog dwell, DM/WhatsApp inquiries & retention', meet: 'Bi-Weekly 30m KPI Review' },
{ t: 'Day 61–90: Repeat Footfall & Review Flywheel', tag: 'SCALE', d: 'Double down on winning offer angles, automate post-visit NFC review capture, and lock the next-quarter seasonal campaign calendar.', kpi: 'Review velocity & cost-per-conversation', meet: 'Monthly Strategy Reset' }
]
},
hospitality: {
cadence: 'Bi-Weekly Menu & Footfall Review',
agenda: 'Peak-hour occupancy levers, interactive menu conversion & neighborhood Reel reach.',
weights: { discovery: [30, 45, 25], leads: [35, 40, 25], authority: [20, 40, 40] },
handoff: ['Interactive 3D/digital menu, map-pack SEO & table-booking flow.', 'Crave-worthy Reels cadence, local creators & weekend geo-ads.', 'Editorial menu flipbook, table-tent printables & campaign posters.'],
phases: [
{ t: 'Day 1–30: Menu Positioning & Discovery Setup', tag: 'DIAGNOSTIC', d: 'Audit signature dishes, peak vs. off-peak hours, and Google Maps visibility to craft a focused hero-item content angle.', kpi: 'Maps direction clicks & menu link taps', meet: '60m Kickoff + Menu Sign-Off' },
{ t: 'Day 31–60: Neighborhood Buzz & Geo Reels', tag: 'TRACTION', d: 'Deploy 8–12 high-retention Reels around hero dishes and ambience, backed by hyper-local radius targeting during lunch/dinner windows.', kpi: 'Local reach density & reservation DMs', meet: 'Bi-Weekly 25m Huddle' },
{ t: 'Day 61–90: Loyalty Loops & Event Drops', tag: 'SCALE', d: 'Convert first-time diners into repeat regulars with WhatsApp VIP drops, seasonal menu launches, and consistent UGC reposting.', kpi: 'Repeat list growth & off-peak lift', meet: 'Monthly Retrospective' }
]
},
fitness: {
cadence: 'Bi-Weekly Trial Funnel Review',
agenda: 'Trial-to-member drop-off diagnosis, transformation storytelling & WhatsApp lead follow-up.',
weights: { discovery: [30, 45, 25], leads: [40, 40, 20], authority: [25, 35, 40] },
handoff: ['High-converting trial page, local SEO & QR member feedback portal.', 'Trainer authority Reels, GTA-style launches & Meta lead ads.', 'Brand playbook PDF, gym floor posters & transformation templates.'],
phases: [
{ t: 'Day 1–30: Trial Funnel & Positioning Reset', tag: 'DIAGNOSTIC', d: 'Clarify membership tiers, remove friction from trial sign-ups, and define clear persona hooks for beginners vs. serious lifters.', kpi: 'Landing click-to-inquiry & response SLA', meet: '60m Kickoff + Offer Call' },
{ t: 'Day 31–60: Lead Engine & Authority Reels', tag: 'TRACTION', d: 'Pair daily coaching/vibe Reels with structured trial ads and a tight WhatsApp follow-up script to book floor walkthroughs.', kpi: 'Qualified trial bookings & show-up rate', meet: 'Bi-Weekly Funnel Call' },
{ t: 'Day 61–90: Referral & Retention Engine', tag: 'SCALE', d: 'Introduce community challenges, member referral incentives, and quarterly renewal campaigns backed by clean cohort tracking.', kpi: 'Trial-to-member conversion signals', meet: 'Monthly Growth Review' }
]
},
apparel: {
cadence: 'Weekly Drop & Creative Review',
agenda: 'Lookbook conversion flow, drop-calendar sequencing & audience segmentation.',
weights: { discovery: [30, 40, 30], leads: [45, 35, 20], authority: [25, 30, 45] },
handoff: ['Fast D2C landing page, analytics events & AEO product pages.', 'Styling Reels, founder POV storytelling & retargeting ad sequences.', 'Interactive 3D lookbook flipbook, graphic packs & key visuals.'],
phases: [
{ t: 'Day 1–30: Brand Positioning & Storefront Audit', tag: 'DIAGNOSTIC', d: 'Map collection hierarchy, audit mobile product-page friction, and lock a cohesive visual language before scaling traffic.', kpi: 'Product page dwell & DM purchase intent', meet: '60m Kickoff + Brief Lock' },
{ t: 'Day 31–60: Drop Campaign & Lookbook Launch', tag: 'TRACTION', d: 'Release an interactive digital lookbook alongside multi-angle styling Reels and segmented retargeting creatives.', kpi: 'Lookbook engagement & creative CTR', meet: 'Bi-Weekly Creative Sync' },
{ t: 'Day 61–90: Repeat Buyers & Evergreen Scaling', tag: 'SCALE', d: 'Build post-purchase retention loops, refine winning creative hooks, and plan the next capsule drop with live demand data.', kpi: 'Repeat buyer share & hook stability', meet: 'Monthly Drop Debrief' }
]
}
};
const zscState = { v: 'retail', g: 'discovery', p: 0 };
function renderZsc() {
const bp = ZSC_DATA[zscState.v] || ZSC_DATA.retail;
const ph = bp.phases[zscState.p] || bp.phases[0];
const [wT, wC, wD] = bp.weights[zscState.g] || bp.weights.discovery;
const fill = root.querySelector('#zscFill'); if (fill) fill.style.width = (zscState.p * 50) + '%';
root.querySelectorAll('[data-zsc-p]').forEach((b, i) => { b.classList.toggle('is-active', i === zscState.p); b.classList.toggle('is-passed', i < zscState.p); });
const setTxt = (id, v) => { const el = root.querySelector('#' + id); if (el) el.textContent = v; };
setTxt('zscCadence', bp.cadence); setTxt('zscPTitle', ph.t); setTxt('zscPTag', ph.tag);
setTxt('zscPDesc', ph.d); setTxt('zscPKpi', ph.kpi); setTxt('zscPMeet', ph.meet);
setTxt('zscPctT', wT + '%'); setTxt('zscPctC', wC + '%'); setTxt('zscPctD', wD + '%');
setTxt('zscBrfT', bp.handoff[0]); setTxt('zscBrfC', bp.handoff[1]); setTxt('zscBrfD', bp.handoff[2]);
setTxt('zscAgenda', bp.agenda);
const bT = root.querySelector('#zscBarT'), bC = root.querySelector('#zscBarC'), bD = root.querySelector('#zscBarD');
if (bT) bT.style.width = wT + '%'; if (bC) bC.style.width = wC + '%'; if (bD) bD.style.width = wD + '%';
}
renderZsc();
root.querySelectorAll('[data-zsc-v]').forEach(b => b.addEventListener('click', (e) => {
zscState.v = b.getAttribute('data-zsc-v');
root.querySelectorAll('[data-zsc-v]').forEach(x => x.classList.toggle('is-active', x === b));
renderZsc(); fireSparks(e.clientX, e.clientY, '#1B3BF5');
}, { signal: sig }));
root.querySelectorAll('[data-zsc-g]').forEach(b => b.addEventListener('click', (e) => {
zscState.g = b.getAttribute('data-zsc-g');
root.querySelectorAll('[data-zsc-g]').forEach(x => x.classList.toggle('is-active', x === b));
renderZsc(); fireSparks(e.clientX, e.clientY, '#D4AF37');
}, { signal: sig }));
root.querySelectorAll('[data-zsc-p]').forEach(b => b.addEventListener('click', () => {
zscState.p = Number(b.getAttribute('data-zsc-p'));
renderZsc();
}, { signal: sig }));
const funnelData = [
[
{ lbl: '01 Local Reach', pct: 100, w: 420, col: '#1B3BF5', fix: 'FIX // Geo-targeted 3s hook Reels + local creator collabs for Vanakam & Brindavanwala.' },
{ lbl: '02 Reel / Menu View', pct: 38, w: 280, col: '#3B5BFF', fix: 'FIX // Interactive 3D digital menu + crisp dish storytelling holds attention.' },
{ lbl: '03 Maps / Directions', pct: 14, w: 190, col: '#8C84D9', fix: 'FIX // Google Business Profile optimization + NFC tabletop review loops.' },
{ lbl: '04 In-Store Visit', pct: 6, w: 130, col: '#D4AF37', fix: 'FIX // Clear weekend offer hooks turning digital discovery into table footfall.' }
],
[
{ lbl: '01 Targeted Reach', pct: 100, w: 420, col: '#1B3BF5', fix: 'FIX // High-gloss PPF & ceramic Reels filtered for local car owners (ZERO 121).' },
{ lbl: '02 Service Page Visit', pct: 24, w: 250, col: '#3B5BFF', fix: 'FIX // 11-service tiered landing page clarifies pricing & builds studio authority.' },
{ lbl: '03 WhatsApp Quote', pct: 9, w: 170, col: '#8C84D9', fix: 'FIX // 1-tap structured WhatsApp brief eliminates inquiry friction.' },
{ lbl: '04 Bay Booking', pct: 3.5, w: 120, col: '#D4AF37', fix: 'FIX // Same-day founder callback & transparent PPF inspection checklist.' }
],
[
{ lbl: '01 Local Discovery', pct: 100, w: 420, col: '#1B3BF5', fix: 'FIX // Viral GTA VI-styled launch film + 12-Reel monthly engine (RIGID / Lakmé).' },
{ lbl: '02 Playbook Read', pct: 31, w: 270, col: '#3B5BFF', fix: 'FIX // 8-page interactive brand playbook builds instant category differentiation.' },
{ lbl: '03 Inquiry / Walk-In', pct: 12, w: 185, col: '#8C84D9', fix: 'FIX // Structured Meta lead-gen ads + direct WhatsApp trial pass.' },
{ lbl: '04 Enrollment', pct: 5, w: 128, col: '#D4AF37', fix: 'FIX // Live QR member feedback loop strengthens retention & referrals.' }
]
];
const funnelSvg = root.querySelector('#zdFunnelSvg'), funnelLever = root.querySelector('#zdFunnelLever');
function renderFunnel(idx) {
if (!funnelSvg) return;
const stages = funnelData[idx] || funnelData[0];
const cx = 240, h = 48, gap = 10;
let html = '';
stages.forEach((st, i) => {
const y = 12 + i * (h + gap);
const wTop = st.w;
const wBot = i < stages.length - 1 ? Math.max(stages[i + 1].w + 26, st.w * 0.78) : st.w * 0.84;
const pts = `${cx - wTop/2},${y} ${cx + wTop/2},${y} ${cx + wBot/2},${y+h} ${cx - wBot/2},${y+h}`;
html += `<g class="zd-funnel-stage" data-fstage="${i}">` +
`<polygon points="${pts}" fill="${st.col}" fill-opacity="0.86" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>` +
`<text x="${cx}" y="${y + 22}" text-anchor="middle" fill="#FFFFFF" font-family="Space Grotesk, sans-serif" font-size="12.5" font-weight="600">${st.lbl}</text>` +
`<text x="${cx}" y="${y + 39}" text-anchor="middle" fill="rgba(255,255,255,0.88)" font-family="JetBrains Mono, monospace" font-size="11">${st.pct}% benchmark</text>` +
`<line x1="${cx + wTop/2 + 8}" y1="${y + h/2}" x2="476" y2="${y + h/2}" stroke="rgba(255,255,255,0.18)" stroke-dasharray="3 3"/>` +
`<text x="484" y="${y + h/2 + 4}" fill="#EED174" font-family="JetBrains Mono, monospace" font-size="10.5">${i === 0 ? 'ENTRY' : ('→ ' + st.pct + '%')}</text>` +
`</g>`;
});
funnelSvg.innerHTML = html;
if (funnelLever) funnelLever.textContent = stages[0].fix;
funnelSvg.querySelectorAll('[data-fstage]').forEach(g => {
const show = () => { const s = stages[Number(g.getAttribute('data-fstage'))]; if (s && funnelLever) funnelLever.textContent = s.fix; };
g.addEventListener('pointerenter', show, { signal: sig });
g.addEventListener('click', show, { signal: sig });
});
}
renderFunnel(0);
root.querySelectorAll('[data-zd-funnel]').forEach(btn => {
btn.addEventListener('click', (e) => {
root.querySelectorAll('[data-zd-funnel]').forEach(b => b.classList.toggle('is-active', b === btn));
renderFunnel(Number(btn.getAttribute('data-zd-funnel')));
fireSparks(e.clientX, e.clientY, '#D4AF37');
}, { signal: sig });
});
const donutData = [
[{ lbl: 'Content & Reels', pct: 45, col: '#D4AF37', sub: '12 Reels, PPF showcases & 2 Meta Ads' }, { lbl: 'Tech & Local SEO', pct: 35, col: '#1B3BF5', sub: '11-service site, GBP & NFC cards' }, { lbl: 'Creative & Print', pct: 20, col: '#94A3B8', sub: 'F1 cards, inauguration invites & kits' }],
[{ lbl: 'Content & Reels', pct: 50, col: '#D4AF37', sub: 'GTA VI launch film + 12-Reel engine' }, { lbl: 'Tech & Ops', pct: 25, col: '#1B3BF5', sub: 'Live QR feedback portal & Maps SEO' }, { lbl: 'Creative & Playbooks', pct: 25, col: '#94A3B8', sub: '8-page interactive brand playbook' }],
[{ lbl: 'Content & Reels', pct: 55, col: '#D4AF37', sub: '4-pillar dish Reels & food-creator hooks' }, { lbl: 'Creative & 3D Menus', pct: 30, col: '#94A3B8', sub: 'Interactive 3D flipbook & visual identity' }, { lbl: 'Tech & Local Maps', pct: 15, col: '#1B3BF5', sub: 'Google Business Profile & QR routing' }]
];
const donutSvg = root.querySelector('#zdDonutSvg'), donutLegend = root.querySelector('#zdDonutLegend');
function renderDonut(idx) {
if (!donutSvg || !donutLegend) return;
const segs = donutData[idx] || donutData[0];
const r = 74, c = 2 * Math.PI * r;
let acc = 0, circles = '';
segs.forEach((sg, i) => {
const len = (sg.pct / 100) * c;
circles += `<circle class="zd-donut-seg" data-dseg="${i}" cx="110" cy="110" r="${r}" fill="none" stroke="${sg.col}" stroke-width="24" stroke-dasharray="${len.toFixed(1)} ${c.toFixed(1)}" stroke-dashoffset="${(-acc).toFixed(1)}" transform="rotate(-90 110 110)"/>`;
acc += len;
});
donutSvg.innerHTML = `<circle cx="110" cy="110" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="24"/>` + circles +
`<text id="zdDonutPct" x="110" y="108" text-anchor="middle" fill="#FFFFFF" font-family="Space Grotesk, sans-serif" font-size="26" font-weight="700">${segs[0].pct}%</text>` +
`<text id="zdDonutLbl" x="110" y="128" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="9.5">${segs[0].lbl.toUpperCase()}</text>`;
donutLegend.innerHTML = segs.map((sg, i) =>
`<div class="zd-leg-row" data-dseg="${i}"><div class="zd-leg-top"><span style="color:${sg.col};font-weight:600;">● ${sg.lbl}</span><strong class="m-tabular">${sg.pct}%</strong></div><div class="zd-leg-sub">${sg.sub}</div></div>`
).join('');
const pctTxt = donutSvg.querySelector('#zdDonutPct'), lblTxt = donutSvg.querySelector('#zdDonutLbl');
root.querySelectorAll('[data-dseg]').forEach(el => {
el.addEventListener('pointerenter', () => {
const sg = segs[Number(el.getAttribute('data-dseg'))];
if (sg && pctTxt && lblTxt) { pctTxt.textContent = sg.pct + '%'; lblTxt.textContent = sg.lbl.toUpperCase(); }
}, { signal: sig });
});
}
renderDonut(0);
root.querySelectorAll('[data-zd-donut]').forEach(btn => {
btn.addEventListener('click', () => {
root.querySelectorAll('[data-zd-donut]').forEach(b => b.classList.toggle('is-active', b === btn));
renderDonut(Number(btn.getAttribute('data-zd-donut')));
}, { signal: sig });
});
const areaData = {
'7d':  { labels: ['D1','D2','D3','D4','D5','D6','D7'], eng: [12,18,24,29,34,38,42], base: [12,13,14,15,16,17,18], note: '7D LAUNCH SPRINT // GBP setup + first 3 Reels + landing/menu launch (Momentum 12 → 42 vs. Ad-Hoc 12 → 18).' },
'30d': { labels: ['D5','D10','D15','D20','D25','D30'], eng: [15,26,38,49,59,68], base: [15,17,20,22,24,26], note: '30D RETAINER CYCLE // 12 Reels + 2 Structured Ads + Maps Review Loop (Momentum 15 → 68 vs. Ad-Hoc 15 → 26).' },
'90d': { labels: ['W2','W4','W6','W8','W10','W12'], eng: [18,34,50,66,81,94], base: [18,21,24,26,29,31], note: '90D COMPOUNDING QUARTER // SEO/GEO indexing + retargeting + repeat footfall (Momentum 18 → 94 vs. Ad-Hoc 18 → 31).' }
};
const areaSvg = root.querySelector('#zdAreaSvg'), areaNote = root.querySelector('#zdAreaNote');
function renderArea(key) {
if (!areaSvg) return;
const d = areaData[key] || areaData['30d'];
const padL = 36, padR = 20, padT = 18, padB = 28, W = 600 - padL - padR, H = 225 - padT - padB;
const toXY = (arr) => arr.map((v, i) => [padL + (i / (arr.length - 1)) * W, padT + H - (v / 100) * H]);
const pEng = toXY(d.eng), pBase = toXY(d.base);
const linePath = (pts) => pts.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
const areaPath = linePath(pEng) + ` L${pEng[pEng.length-1][0].toFixed(1)} ${(padT+H).toFixed(1)} L${pEng[0][0].toFixed(1)} ${(padT+H).toFixed(1)} Z`;
let grid = '';
[0, 25, 50, 75, 100].forEach(v => {
const y = padT + H - (v / 100) * H;
grid += `<line x1="${padL}" y1="${y}" x2="${padL+W}" y2="${y}" stroke="rgba(255,255,255,0.08)"/><text x="${padL-8}" y="${y+3}" text-anchor="end" fill="rgba(255,255,255,0.45)" font-family="JetBrains Mono, monospace" font-size="9">${v}</text>`;
});
const xLbls = d.labels.map((l, i) => `<text x="${(padL + (i/(d.labels.length-1))*W).toFixed(1)}" y="${padT+H+18}" text-anchor="middle" fill="rgba(255,255,255,0.55)" font-family="JetBrains Mono, monospace" font-size="9.5">${l}</text>`).join('');
const dots = pEng.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.2" fill="#D4AF37" stroke="#0C101B" stroke-width="1.5"/>`).join('');
areaSvg.innerHTML = `<defs><linearGradient id="zdGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#D4AF37" stop-opacity="0.34"/><stop offset="100%" stop-color="#D4AF37" stop-opacity="0"/></linearGradient></defs>` +
grid + xLbls +
`<path d="${areaPath}" fill="url(#zdGrad)"/>` +
`<path d="${linePath(pBase)}" fill="none" stroke="#64748B" stroke-width="2" stroke-dasharray="5 5"/>` +
`<path d="${linePath(pEng)}" fill="none" stroke="#D4AF37" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` + dots;
if (areaNote) areaNote.textContent = d.note;
}
renderArea('30d');
root.querySelectorAll('[data-zd-vel]').forEach(btn => {
btn.addEventListener('click', () => {
root.querySelectorAll('[data-zd-vel]').forEach(b => b.classList.toggle('is-active', b === btn));
renderArea(btn.getAttribute('data-zd-vel'));
}, { signal: sig });
});
const matrixData = [
{ name: 'ZERO 121 Car Detailing', tag: 'AUTOMOTIVE', scores: [95, 90, 95, 90], proof: 'ZERO 121 // 6-pg strategy deck, F1 NFC cards, 11-service site, 12 Reels + 2 Ads, direct WhatsApp Quote funnel.' },
{ name: 'RIGID Fitness Club', tag: 'FITNESS', scores: [90, 95, 65, 90], proof: 'RIGID FITNESS // 8-pg interactive brand playbook, GTA VI launch commercial, live QR complaint & feedback portal.' },
{ name: 'Vanakam Dosa Cafe', tag: 'F&B', scores: [80, 90, 20, 65], proof: 'VANAKAM DOSA // 7-pg brand deck, 4-pillar 12-Reel strategy, AI dish commercials (Web/SEO intentionally deferred for Reels-first footfall).' },
{ name: 'Brindavanwala Pure Veg', tag: 'HOSPITALITY', scores: [85, 55, 75, 85], proof: 'BRINDAVANWALA // Editorial menu transformed into a live hosted interactive 3D digital flipbook + Maps presence.' }
];
const impactRows = root.querySelector('#zdImpactRows'), impactProof = root.querySelector('#zdImpactProof');
const dimLabels = ['Positioning', 'Content', 'Web/SEO', 'Conversion'];
if (impactRows) {
impactRows.innerHTML = matrixData.map((c, idx) =>
`<div class="zd-mx-row${idx === 0 ? ' is-active' : ''}" data-mx-idx="${idx}">` +
`<div class="zd-mx-head"><span>${c.name}</span><span class="m-mono" style="font-size:0.62rem;color:#7D95FF;">${c.tag}</span></div>` +
`<div class="zd-mx-bars">` +
c.scores.map((sc, si) => `<div class="zd-bar-col"><span><em>${dimLabels[si]}</em><b>${sc}%</b></span><div class="zd-bar-track"><div class="zd-bar-fill" style="width:${sc}%;"></div></div></div>`).join('') +
`</div>` +
`</div>`
).join('');
impactRows.querySelectorAll('[data-mx-idx]').forEach(row => {
row.addEventListener('click', () => {
const idx = Number(row.getAttribute('data-mx-idx'));
impactRows.querySelectorAll('[data-mx-idx]').forEach(r => r.classList.toggle('is-active', r === row));
if (impactProof) impactProof.textContent = matrixData[idx].proof;
}, { signal: sig });
});
}
const callSteps = [
{ t: '00–05m // Business & Local Market Snapshot', chips: ['Current Revenue Bottleneck', 'Category Competitor Check', 'Target Customer Profile'] },
{ t: '05–15m // Funnel & Content Leak Teardown', chips: ['Instagram Grid & Hook Audit', 'Google Maps & SEO Check', 'Website / WhatsApp Friction'] },
{ t: '15–25m // 30/90-Day Growth Levers', chips: ['Priority Service Pillar Mix', '12-Reel + Meta Ads Blueprint', 'KPI & Review Cadence'] },
{ t: '25–30m // Scope & Direct Maker Fit', chips: ['Written Brief within 24h', 'Aryan / Ayush / Saad Allocation', 'Sprint Kickoff Date'] }
];
const callTitle = root.querySelector('#zdCallTitle'), callChips = root.querySelector('#zdCallChips');
root.querySelectorAll('[data-zd-call]').forEach(seg => {
seg.addEventListener('click', () => {
const st = callSteps[Number(seg.getAttribute('data-zd-call'))] || callSteps[0];
root.querySelectorAll('[data-zd-call]').forEach(s => s.classList.toggle('is-active', s === seg));
if (callTitle) callTitle.textContent = st.t;
if (callChips) callChips.innerHTML = st.chips.map(c => '<span class="zd-call-chip">' + c + '</span>').join('');
}, { signal: sig });
});
}
this.activeCleanup = () => { if (rafId) cancelAnimationFrame(rafId); disposers.forEach(fn => { try { fn(); } catch (e) {} }); };
}
};
const memberRoot = document.getElementById('member-root');
let savedHubScroll = 0, mediaCache = null;
function pauseHubMedia(shouldPause) {
window.__4WM_HUB_PAUSED = shouldPause;
if (shouldPause) document.querySelectorAll('#hub-root video').forEach(v => { try { v.pause(); } catch (e) {} });
}
function applyRoute() {
if (!mediaCache) mediaCache = collectHubMedia();
const raw = window.location.hash || '', lower = raw.toLowerCase();
const m = lower.match(/^#\/(aryan|ayush|saad|zaid)(?:\/.*)?$/);
if (m) {
const slug = m[1];
if (document.documentElement.dataset.route !== 'member') savedHubScroll = window.scrollY || 0;
document.documentElement.dataset.route = 'member';
document.documentElement.dataset.member = slug;
document.documentElement.classList.add('eye-loaded');
pauseHubMedia(true);
memberRoot.setAttribute('data-member', slug);
memberRoot.hidden = false;
if (slug === 'aryan') memberRoot.innerHTML = buildAryanHTML(mediaCache);
else if (slug === 'ayush') memberRoot.innerHTML = buildAyushHTML(mediaCache);
else if (slug === 'saad') memberRoot.innerHTML = buildSaadHTML(mediaCache);
else if (slug === 'zaid') memberRoot.innerHTML = buildZaidHTML(mediaCache);
window.scrollTo({ top: 0, behavior: 'instant' });
MemberFXManager.mount(slug, memberRoot, mediaCache);
return;
}
const wasMember = document.documentElement.dataset.route === 'member';
MemberFXManager.unmount();
memberRoot.hidden = true; memberRoot.innerHTML = '';
document.documentElement.dataset.route = 'hub';
document.documentElement.dataset.member = '';
pauseHubMedia(false);
const anchorMatch = raw.match(/^#\/?#([a-zA-Z0-9_-]+)$/);
if (window.__4WM_PRESELECT && typeof window.__4WM_SELECT_SERVICES === 'function') {
const meta = MEMBER_META[window.__4WM_PRESELECT];
if (meta) window.__4WM_SELECT_SERVICES(meta.services);
window.__4WM_PRESELECT = null;
}
if (anchorMatch) {
const target = document.getElementById(anchorMatch[1]);
if (target) { requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth' })); return; }
}
if (wasMember) window.scrollTo({ top: savedHubScroll, behavior: 'instant' });
}
document.querySelectorAll('#hub-root .member-card[data-member-route]').forEach(card => {
card.addEventListener('click', (e) => {
if (e.target && e.target.closest('a')) return;
window.location.hash = '#/' + card.getAttribute('data-member-route');
});
});
window.addEventListener('hashchange', applyRoute);
applyRoute();
})();
