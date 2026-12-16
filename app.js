/* ==========================================================================
   TRIEU VO — ENGINEER PASSPORT CV 2026
   Procedural Cutting Mat, Canopy Shadows, Pebbled Leather, Dot-Matrix Art,
   and 3D Multi-Leaf Passport Engine
   ========================================================================== */

(() => {
  'use strict';

  const TOTAL_LEAVES = 7; // Desktop states 0 (front cover) .. 7 (back cover + companion card)
  const SPREAD_LABELS = [
    'COVER · 2026',
    '01 · PROFILE & MILESTONES',
    '02 · EMPLOYMENT HERO ($2B+)',
    '03 · KITE METRIC & PHENIKAA',
    '04 · SKILLS & BADGES',
    '05 · EDUCATION & CERTS',
    '06 · BY THE NUMBERS',
    'BACK COVER · CONTACT'
  ];

  // Mobile single-page stops (every page centered full-size on phones/portrait tablets)
  const MOBILE_STOPS = [
    { state: 0, focus: 'right',     pan: -220, label: 'COVER' },
    { state: 1, focus: 'left',      pan:  220, label: 'PROFILE' },
    { state: 1, focus: 'right',     pan: -220, label: 'MILESTONES' },
    { state: 2, focus: 'left',      pan:  220, label: 'HERO CLEAR' },
    { state: 2, focus: 'right',     pan: -220, label: 'SUPERFUND' },
    { state: 3, focus: 'left',      pan:  220, label: 'KITE METRIC' },
    { state: 3, focus: 'right',     pan: -220, label: 'PHENIKAA' },
    { state: 4, focus: 'left',      pan:  220, label: 'SKILLS' },
    { state: 4, focus: 'right',     pan: -220, label: 'SKILL BADGES' },
    { state: 5, focus: 'left',      pan:  220, label: 'EDUCATION' },
    { state: 5, focus: 'right',     pan: -220, label: 'CERTS & TOEIC' },
    { state: 6, focus: 'left',      pan:  220, label: 'BY NUMBERS' },
    { state: 6, focus: 'right',     pan: -220, label: 'CONTACT' },
    { state: 7, focus: 'left',      pan:  220, label: 'BACK COVER' },
    { state: 7, focus: 'companion', pan: -243, label: 'CONNECT' }
  ];

  let isMobile = false;
  let currentState = 0;
  let mobileIndex = 0;
  let isAnimating = false;
  let gatefoldOpen = false;
  let pointerX = 0.5;
  let pointerY = 0.5;
  let toastTimer = null;

  const assembly = document.getElementById('book-assembly');
  const stageScaler = document.getElementById('stage-scaler');
  const leaves = [...document.querySelectorAll('.leaf')];
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnPrevMobile = document.getElementById('btn-prev-mobile');
  const btnNextMobile = document.getElementById('btn-next-mobile');
  const mobilePageNum = document.getElementById('mobile-page-num');
  const mobilePageTitle = document.getElementById('mobile-page-title');
  const coverHint = document.querySelector('.cover-hint');
  const btnHome = document.getElementById('btn-home');
  const btnDownload = document.getElementById('btn-download');
  const btnShare = document.getElementById('btn-share');
  const spreadLabel = document.getElementById('spread-label');
  const dotBtns = [...document.querySelectorAll('.dot-btn')];
  const gatefoldPanel = document.getElementById('gatefold-panel');
  const btnGatefold = document.getElementById('btn-gatefold');
  const btnGatefoldClose = document.getElementById('btn-gatefold-close');
  const coverGlint = document.getElementById('cover-glint');
  const toastEl = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');

  /* ------------------------------------------------------------------------
     1. RESPONSIVE MODE DETECTION & STAGE SCALING
     ------------------------------------------------------------------------ */
  function detectMobileMode() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    return vw < 820 || (vw < 1040 && vh > vw * 1.12);
  }

  function syncViewportMode(initial = false) {
    const nextMobile = detectMobileMode();
    if (initial || nextMobile !== isMobile) {
      isMobile = nextMobile;
      document.body.classList.toggle('is-mobile', isMobile);
      if (coverHint) {
        coverHint.textContent = isMobile ? 'Tap or swipe to open →' : 'Click to open book →';
      }
      if (isMobile) {
        // Map desktop spread -> matching mobile stop
        const found = MOBILE_STOPS.findIndex((s) => s.state === targetState);
        mobileIndex = found >= 0 ? found : 0;
        document.documentElement.style.setProperty('--tilt-x', '0deg');
        document.documentElement.style.setProperty('--tilt-y', '0deg');
      } else {
        targetState = MOBILE_STOPS[mobileIndex]?.state ?? targetState;
        currentState = targetState;
        assembly.removeAttribute('data-mobile-focus');
        updateStackZ();
      }
      updateHUD();
    }
    updateScale();
  }

  function updateScale() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (isMobile) {
      // Scale a single 440x624 page (plus slight overhang allowance for stickers/postcard)
      const padX = 24;
      const padY = 128; // top HUD + bottom thumb bar
      const baseW = 472;
      const baseH = 668;
      const scale = Math.min((vw - padX) / baseW, (vh - padY) / baseH, 1.08);
      stageScaler.style.transform = `scale(${Math.max(0.42, scale).toFixed(4)})`;
    } else {
      const padX = vw < 960 ? 84 : 136;
      const padY = vh < 680 ? 74 : 112;
      const baseW = gatefoldOpen && currentState === 2 ? 1140 : 940;
      const baseH = 684;
      const scale = Math.min((vw - padX) / baseW, (vh - padY) / baseH, 1.32);
      stageScaler.style.transform = `scale(${Math.max(0.36, scale).toFixed(4)})`;
    }
  }

  /* ------------------------------------------------------------------------
     2. CLEAN MATTE ARCHITECTURAL DESK SURFACE (NO GRID)
     ------------------------------------------------------------------------ */
  function drawCuttingMat() {
    const canvas = document.getElementById('mat-canvas');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Rich matte petrol-slate studio desk with soft warm overhead lamp falloff
    const grad = ctx.createRadialGradient(w * 0.48, h * 0.42, Math.min(w, h) * 0.06, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    grad.addColorStop(0, '#325a6a');
    grad.addColorStop(0.48, '#22414e');
    grad.addColorStop(1, '#132630');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm light sheen in top-left corner
    const glow = ctx.createRadialGradient(w * 0.28, h * 0.18, 0, w * 0.28, h * 0.18, Math.max(w, h) * 0.52);
    glow.addColorStop(0, 'rgba(255, 232, 185, 0.08)');
    glow.addColorStop(1, 'rgba(255, 232, 185, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Tactile matte paper/felt micro-grain (no lines or grid)
    const grainCanvas = document.createElement('canvas');
    grainCanvas.width = 160;
    grainCanvas.height = 160;
    const gctx = grainCanvas.getContext('2d');
    const gImg = gctx.createImageData(160, 160);
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < gImg.data.length; i += 4) {
      const v = rand() > 0.5 ? 255 : 0;
      gImg.data[i] = v;
      gImg.data[i + 1] = v;
      gImg.data[i + 2] = v;
      gImg.data[i + 3] = Math.floor(rand() * 14);
    }
    gctx.putImageData(gImg, 0, 0);
    ctx.fillStyle = ctx.createPattern(grainCanvas, 'repeat');
    ctx.fillRect(0, 0, w, h);
  }

  /* ------------------------------------------------------------------------
     3. DAPPLED SUNLIGHT & SWAYING LEAF CANOPY SHADOWS
     ------------------------------------------------------------------------ */
  const canopyMul = document.getElementById('canopy-multiply');
  const canopySoft = document.getElementById('canopy-softlight');
  const cw = 640;
  const ch = 360;
  canopyMul.width = cw;
  canopyMul.height = ch;
  canopySoft.width = cw;
  canopySoft.height = ch;

  // Pre-generate organic foliage clusters framing the mat & drifting softly over passport
  const leafClusters = [];
  function initFoliage() {
    let s = 4201;
    const rng = () => {
      s = (s * 48271) % 2147483647;
      return (s - 1) / 2147483646;
    };

    const anchors = [
      // Left branches
      { x: 40, y: 50, n: 18, spread: 95 },
      { x: 75, y: 185, n: 16, spread: 85 },
      { x: 55, y: 310, n: 18, spread: 95 },
      // Top-left & bottom-center dappled cast onto passport
      { x: 245, y: 18, n: 12, spread: 70 },
      { x: 255, y: 332, n: 14, spread: 88 },
      // Right sweeping branches
      { x: 475, y: 55, n: 18, spread: 100 },
      { x: 585, y: 130, n: 20, spread: 96 },
      { x: 525, y: 265, n: 22, spread: 108 },
      { x: 610, y: 335, n: 16, spread: 85 },
      // Soft mid-right overlapping leaf silhouette
      { x: 375, y: 155, n: 10, spread: 64 }
    ];

    anchors.forEach((a, gi) => {
      for (let i = 0; i < a.n; i++) {
        const ang = rng() * Math.PI * 2;
        const dist = Math.pow(rng(), 0.7) * a.spread;
        leafClusters.push({
          bx: a.x + Math.cos(ang) * dist,
          by: a.y + Math.sin(ang) * dist * 0.82,
          rx: 13 + rng() * 25,
          ry: 8 + rng() * 15,
          rot: rng() * Math.PI,
          phase: rng() * Math.PI * 2,
          speed: 0.35 + rng() * 0.45,
          ampX: 3 + rng() * 5.5,
          ampY: 1.8 + rng() * 3.5,
          alpha: 0.28 + rng() * 0.32,
          group: gi
        });
      }
    });
  }
  initFoliage();

  const ctxMul = canopyMul.getContext('2d');
  const ctxSoft = canopySoft.getContext('2d');
  let lastCanopyFrame = 0;

  function renderCanopy(now) {
    requestAnimationFrame(renderCanopy);
    if (now - lastCanopyFrame < 36) return; // ~28fps silky smooth, ultra-low CPU
    lastCanopyFrame = now;

    const t = now * 0.001;
    const wind = Math.sin(t * 0.42) * 0.7 + Math.sin(t * 0.95) * 0.3;

    // 1) Multiply shadow canvas
    ctxMul.clearRect(0, 0, cw, ch);
    ctxMul.fillStyle = '#ffffff';
    ctxMul.fillRect(0, 0, cw, ch);

    ctxMul.save();
    ctxMul.filter = 'blur(12px)';

    for (let i = 0; i < leafClusters.length; i++) {
      const l = leafClusters[i];
      const swayX = Math.sin(t * l.speed + l.phase) * l.ampX + wind * 4.5;
      const swayY = Math.cos(t * l.speed * 0.8 + l.phase) * l.ampY;
      const x = l.bx + swayX;
      const y = l.by + swayY;

      ctxMul.save();
      ctxMul.translate(x, y);
      ctxMul.rotate(l.rot + wind * 0.06);
      ctxMul.fillStyle = `rgba(9, 20, 28, ${l.alpha.toFixed(3)})`;
      ctxMul.beginPath();
      ctxMul.ellipse(0, 0, l.rx, l.ry, 0, 0, Math.PI * 2);
      ctxMul.fill();
      ctxMul.restore();
    }
    ctxMul.restore();

    // 2) Warm golden-hour sunlight highlight patches (soft-light)
    ctxSoft.clearRect(0, 0, cw, ch);
    const sunGrad = ctxSoft.createRadialGradient(
      cw * (0.48 + wind * 0.015),
      ch * 0.42,
      20,
      cw * 0.48,
      ch * 0.45,
      cw * 0.48
    );
    sunGrad.addColorStop(0, 'rgba(255, 238, 192, 0.76)');
    sunGrad.addColorStop(0.55, 'rgba(255, 228, 172, 0.22)');
    sunGrad.addColorStop(1, 'rgba(10, 22, 30, 0.28)');
    ctxSoft.fillStyle = sunGrad;
    ctxSoft.fillRect(0, 0, cw, ch);
  }
  requestAnimationFrame(renderCanopy);

  /* ------------------------------------------------------------------------
     4. PROCEDURAL PEBBLED LEATHER TEXTURE (FRONT & BACK COVERS)
     ------------------------------------------------------------------------ */
  function renderLeatherTexture(canvasId, seedStart) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const w = 440;
    const h = 624;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    // Generate fine luxury pebbled calfskin grain
    const cellSize = 4.6;
    const gx = Math.ceil(w / cellSize) + 2;
    const gy = Math.ceil(h / cellSize) + 2;
    let s = seedStart;
    const rng = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    const pts = new Float32Array(gx * gy * 2);
    for (let y = 0; y < gy; y++) {
      for (let x = 0; x < gx; x++) {
        const idx = (y * gx + x) * 2;
        pts[idx] = (x + 0.15 + rng() * 0.7) * cellSize;
        pts[idx + 1] = (y + 0.15 + rng() * 0.7) * cellSize;
      }
    }

    const img = ctx.createImageData(w, h);
    const data = img.data;

    for (let py = 0; py < h; py++) {
      const cy = Math.floor(py / cellSize);
      for (let px = 0; px < w; px++) {
        const cx = Math.floor(px / cellSize);
        let d1 = 9999;
        let d2 = 9999;
        let bx = 0;
        let by = 0;

        for (let oy = -1; oy <= 1; oy++) {
          const ny = cy + oy;
          if (ny < 0 || ny >= gy) continue;
          for (let ox = -1; ox <= 1; ox++) {
            const nx = cx + ox;
            if (nx < 0 || nx >= gx) continue;
            const idx = (ny * gx + nx) * 2;
            const dx = px - pts[idx];
            const dy = py - pts[idx + 1];
            const d = Math.hypot(dx, dy);
            if (d < d1) {
              d2 = d1;
              d1 = d;
              bx = dx;
              by = dy;
            } else if (d < d2) {
              d2 = d;
            }
          }
        }

        // Ridge crease between pebbles + top-left directional bevel shading
        const edge = Math.min(1, (d2 - d1) / (cellSize * 0.42));
        const bevel = (-bx * 0.65 - by * 0.75) / (cellSize * 0.65);
        const shade = Math.max(0, Math.min(255, Math.round(122 + (edge - 0.5) * 95 + bevel * 34)));
        const off = (py * w + px) * 4;
        data[off] = shade;
        data[off + 1] = shade;
        data[off + 2] = Math.min(255, shade + 12);
        data[off + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  /* ------------------------------------------------------------------------
     5. COVER CHAMPAGNE-GOLD DOT-MATRIX ENGINEERING CREST ("</>" + DIAMOND)
     ------------------------------------------------------------------------ */
  const coverEmblemCanvas = document.getElementById('cover-emblem');
  const emblemCtx = coverEmblemCanvas.getContext('2d');

  // Helper: distance from point (px,py) to line segment (ax,ay)-(bx,by)
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  // Returns dot tier: 2 = bold hero crest glyph, 1 = delicate outer passport compass ring, 0 = empty
  function getCrestDotTier(nx, ny) {
    const r = Math.hypot(nx, ny);
    const manhattan = Math.abs(nx) + Math.abs(ny);

    // Bold inner "< / >" engineering monogram
    const strokeW = 0.088;
    const leftChev = Math.min(
      segDist(nx, ny, -0.25, -0.26, -0.52, 0.0),
      segDist(nx, ny, -0.52, 0.0, -0.25, 0.26)
    );
    const rightChev = Math.min(
      segDist(nx, ny, 0.25, -0.26, 0.52, 0.0),
      segDist(nx, ny, 0.52, 0.0, 0.25, 0.26)
    );
    const slash = segDist(nx, ny, 0.11, -0.34, -0.11, 0.34);

    if (leftChev < strokeW || rightChev < strokeW || slash < strokeW * 0.92) {
      return 2;
    }

    // Crisp diamond crest border
    if (Math.abs(manhattan - 0.94) < 0.068 && r < 0.98) {
      return 2;
    }

    // Subtle circular passport globe meridian accents
    if (Math.abs(r - 0.88) < 0.045) {
      return 1;
    }

    // 4 cardinal compass spark accents
    if ((Math.abs(nx) < 0.05 && Math.abs(Math.abs(ny) - 0.72) < 0.05) ||
        (Math.abs(ny) < 0.05 && Math.abs(Math.abs(nx) - 0.72) < 0.05)) {
      return 1;
    }

    return 0;
  }

  function renderCoverEmblem(lx = 0.35, ly = 0.35) {
    const w = coverEmblemCanvas.width;
    const h = coverEmblemCanvas.height;
    emblemCtx.clearRect(0, 0, w, h);

    const grid = 29;
    const step = w / (grid + 2);

    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const nx = (c / (grid - 1)) * 2 - 1;
        const ny = (r / (grid - 1)) * 2 - 1;
        const tier = getCrestDotTier(nx, ny);
        if (tier === 0) continue;

        const cx = (c + 1.5) * step;
        const cy = (r + 1.5) * step;
        const radius = tier === 2 ? step * 0.39 : step * 0.24;

        // Warm champagne-gold metallic foil response to cursor light position
        const dx = c / grid - lx;
        const dy = r / grid - ly;
        const dist = Math.hypot(dx, dy);
        const glint = Math.max(0, 1 - dist * 1.55);

        const baseR = Math.round(196 + glint * 59);
        const baseG = Math.round(152 + glint * 88);
        const baseB = Math.round(78 + glint * 112);

        // Subtle debossed leather socket under each foil dot
        emblemCtx.fillStyle = 'rgba(26, 4, 10, 0.48)';
        emblemCtx.beginPath();
        emblemCtx.arc(cx + 0.8, cy + 1.2, radius, 0, Math.PI * 2);
        emblemCtx.fill();

        const dotGrad = emblemCtx.createRadialGradient(
          cx - radius * 0.35,
          cy - radius * 0.35,
          0.4,
          cx,
          cy,
          radius
        );
        const alpha = tier === 2 ? 1 : 0.72;
        dotGrad.addColorStop(0, `rgba(${Math.min(255, baseR + 28)}, ${Math.min(255, baseG + 28)}, ${Math.min(255, baseB + 22)}, ${alpha})`);
        dotGrad.addColorStop(1, `rgba(${Math.max(120, baseR - 52)}, ${Math.max(85, baseG - 50)}, ${Math.max(32, baseB - 38)}, ${alpha})`);

        emblemCtx.fillStyle = dotGrad;
        emblemCtx.beginPath();
        emblemCtx.arc(cx, cy, radius, 0, Math.PI * 2);
        emblemCtx.fill();
      }
    }
  }

  /* ------------------------------------------------------------------------
     6. SPREAD 01 DITHERED HALFTONE COBALT AVATAR ("TV")
     ------------------------------------------------------------------------ */
  function renderDitherAvatar() {
    const canvas = document.getElementById('avatar-dither');
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f8f7f2';
    ctx.fillRect(0, 0, w, h);

    // Subtle scattered cobalt blue dither noise around silhouette (matching settled_01.jpg!)
    let s = 9001;
    const rng = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    const headCx = w * 0.5;
    const headCy = h * 0.38;
    const headR = w * 0.245;

    const bodyCx = w * 0.5;
    const bodyCy = h * 1.03;
    const bodyRx = w * 0.43;
    const bodyRy = h * 0.36;

    const pxStep = 3;
    for (let y = 8; y < h - 6; y += pxStep) {
      for (let x = 8; x < w - 6; x += pxStep) {
        const dHead = Math.hypot(x - headCx, y - headCy);
        const dBody = Math.hypot((x - bodyCx) / bodyRx, (y - bodyCy) / bodyRy);

        let prob = 0.04;
        if (dHead < headR) prob = 1;
        else if (dHead < headR + 36) prob = 0.42 * (1 - (dHead - headR) / 36);

        if (dBody < 1) prob = 1;
        else if (dBody < 1.38) prob = Math.max(prob, 0.38 * (1 - (dBody - 1) / 0.38));

        if (rng() < prob) {
          ctx.fillStyle = prob === 1 ? '#3650e8' : 'rgba(54, 80, 232, 0.78)';
          ctx.fillRect(x, y, pxStep - 0.5, pxStep - 0.5);
        }
      }
    }

    // Crisp white dashed halo ring inside head circle
    ctx.strokeStyle = '#f8f7f2';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(headCx, headCy, headR - 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Bold "TV" monogram inside head
    ctx.fillStyle = '#f8f7f2';
    ctx.font = '900 44px "Anton", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TV', headCx, headCy + 2);

    // Cute tiny sparkle pixel on shoulder (signature detail from settled_01.jpg!)
    const sx = w * 0.71;
    const sy = h * 0.84;
    ctx.fillStyle = '#f8f7f2';
    ctx.fillRect(sx - 5, sy - 1.5, 10, 3);
    ctx.fillRect(sx - 1.5, sy - 5, 3, 10);
  }

  /* ------------------------------------------------------------------------
     7. BACK COVER COMPANION CARD DOT-MATRIX ART
     ------------------------------------------------------------------------ */
  function renderCompanionDots() {
    const canvas = document.getElementById('companion-dot-canvas');
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    // 23 cols x 14 rows dot matrix depicting a bold code-sparkle / rocket gift icon
    const cols = 25;
    const rows = 15;
    const dx = w / (cols + 1);
    const dy = h / (rows + 1);

    // Pixel mask for stylized "< / >" sparkle box
    const pattern = [
      '.........................',
      '...........***...........',
      '..........*****..........',
      '.......***..*..***.......',
      '......****..*..****......',
      '.....***....*....***.....',
      '....***....***....***....',
      '...***....*****....***...',
      '....***....***....***....',
      '.....***....*....***.....',
      '......****..*..****......',
      '.......***..*..***.......',
      '..........*****..........',
      '...........***...........',
      '.........................'
    ];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const chCell = pattern[r][c];
        const x = (c + 1) * dx;
        const y = (r + 1) * dy;
        const isOn = chCell === '*';
        ctx.fillStyle = isOn ? '#191815' : 'rgba(29, 28, 25, 0.34)';
        ctx.beginPath();
        ctx.arc(x, y, isOn ? 3.9 : 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /* ------------------------------------------------------------------------
     8. SVG BUILDERS (SPREAD 05 GPA DIAL + SPREAD 06 GOLD SEAL TEETH)
     ------------------------------------------------------------------------ */
  function buildSvgDecorations() {
    // 24-segment GPA ring dial (3.58 / 4.00 => 21.5 segments filled in warm gold!)
    const dialSvg = document.getElementById('gpa-dial-svg');
    if (dialSvg) {
      const ns = 'http://www.w3.org/2000/svg';
      const totalSegs = 24;
      const filledSegs = 21; // 3.58 / 4.00 ≈ 89.5%
      const cx = 110;
      const cy = 110;
      const rIn = 64;
      const rOut = 86;

      for (let i = 0; i < totalSegs; i++) {
        const a0 = ((i / totalSegs) * 360 - 90 + 2.5) * (Math.PI / 180);
        const a1 = (((i + 1) / totalSegs) * 360 - 90 - 2.5) * (Math.PI / 180);

        const x1 = cx + Math.cos(a0) * rIn;
        const y1 = cy + Math.sin(a0) * rIn;
        const x2 = cx + Math.cos(a0) * rOut;
        const y2 = cy + Math.sin(a0) * rOut;
        const x3 = cx + Math.cos(a1) * rOut;
        const y3 = cy + Math.sin(a1) * rOut;
        const x4 = cx + Math.cos(a1) * rIn;
        const y4 = cy + Math.sin(a1) * rIn;

        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)} A${rOut},${rOut} 0 0,1 ${x3.toFixed(1)},${y3.toFixed(1)} L${x4.toFixed(1)},${y4.toFixed(1)} A${rIn},${rIn} 0 0,0 ${x1.toFixed(1)},${y1.toFixed(1)} Z`);
        path.setAttribute('fill', i < filledSegs ? '#F6CF38' : 'rgba(255, 255, 255, 0.22)');
        dialSvg.insertBefore(path, dialSvg.firstChild);
      }
    }

    // 36-tooth serrated gold seal edge
    const teethGroup = document.getElementById('seal-teeth');
    if (teethGroup) {
      const ns = 'http://www.w3.org/2000/svg';
      const teeth = 36;
      const cx = 60;
      const cy = 60;
      const rOuter = 54;
      const rInner = 46;
      const pts = [];
      for (let i = 0; i < teeth * 2; i++) {
        const angle = (i / (teeth * 2)) * Math.PI * 2;
        const r = i % 2 === 0 ? rOuter : rInner;
        pts.push(`${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`);
      }
      const poly = document.createElementNS(ns, 'polygon');
      poly.setAttribute('points', pts.join(' '));
      poly.setAttribute('fill', 'url(#goldRim)');
      teethGroup.appendChild(poly);
    }
  }

  /* ------------------------------------------------------------------------
     9. 3D MULTI-LEAF BOOK STATE MACHINE (RAF PARABOLIC FLIP QUEUE)
     ------------------------------------------------------------------------ */
  const BASE_TURN_MS = 680;
  let targetState = 0;       // Where the user wants to end up (supports rapid clicks)
  let activeTurn = null;     // { leaf, leafIdx, goingForward, startTime, duration, swapped, rafId }

  function setGatefold(open) {
    gatefoldOpen = open;
    gatefoldPanel.classList.toggle('open', open);
    gatefoldPanel.setAttribute('aria-hidden', String(!open));
    assembly.classList.toggle('gatefold-open', open);
    if (btnGatefold) {
      btnGatefold.setAttribute('aria-expanded', String(open));
      btnGatefold.querySelector('.gf-cta').textContent = open ? 'CLOSE FLAP ←' : 'OPEN FLAP →';
    }
    updateScale();
  }

  function updateStackZ() {
    leaves.forEach((leaf, idx) => {
      const flipped = idx < currentState;
      const zUnflipped = (TOTAL_LEAVES - idx) * 1.0;
      const zFlipped = (idx + 1) * 1.0;
      leaf.style.setProperty('--leaf-z', `${zUnflipped.toFixed(2)}px`);
      leaf.style.setProperty('--leaf-z-flipped', `${zFlipped.toFixed(2)}px`);
      leaf.style.transform = '';
      leaf.classList.remove('turning');
      leaf.classList.toggle('flipped', flipped);
      leaf.classList.toggle('show-back', flipped);
      leaf.classList.toggle('buried-left', idx < currentState - 1);
    });
  }

  function updateActiveFaces() {
    const shown = targetState;
    leaves.forEach((leaf, idx) => {
      const front = leaf.querySelector('.face-front');
      const back = leaf.querySelector('.face-back');
      if (front) front.classList.toggle('is-active', idx === shown);
      if (back) back.classList.toggle('is-active', idx === shown - 1);
    });
  }

  function syncBookPose(poseState, poseMs = BASE_TURN_MS) {
    assembly.style.setProperty('--pose-ms', `${Math.round(poseMs)}ms`);
    assembly.dataset.state = String(poseState);
  }

  function updateHUD() {
    const displayState = targetState;
    if (!activeTurn && currentState === targetState) {
      syncBookPose(currentState, BASE_TURN_MS);
    }
    updateActiveFaces();
    spreadLabel.textContent = SPREAD_LABELS[displayState] || '';
    btnPrev.hidden = displayState === 0;
    btnNext.hidden = displayState === TOTAL_LEAVES;

    if (isMobile) {
      const stop = MOBILE_STOPS[mobileIndex] || MOBILE_STOPS[0];
      assembly.style.setProperty('--mobile-pan-x', `${stop.pan}px`);
      assembly.dataset.mobileFocus = stop.focus;
      if (btnPrevMobile) btnPrevMobile.disabled = mobileIndex === 0;
      if (btnNextMobile) btnNextMobile.disabled = mobileIndex === MOBILE_STOPS.length - 1;
      if (mobilePageNum) mobilePageNum.textContent = `${mobileIndex + 1} / ${MOBILE_STOPS.length}`;
      if (mobilePageTitle) mobilePageTitle.textContent = stop.label;
    }

    dotBtns.forEach((btn) => {
      const idx = Number(btn.dataset.goto);
      btn.classList.toggle('active', idx === displayState);
      btn.setAttribute('aria-current', idx === displayState ? 'page' : 'false');
    });
  }

  function goToMobileIndex(targetIdx) {
    const clamped = Math.max(0, Math.min(MOBILE_STOPS.length - 1, targetIdx));
    if (clamped === mobileIndex) return;

    if (gatefoldOpen) setGatefold(false);

    mobileIndex = clamped;
    const stop = MOBILE_STOPS[mobileIndex];
    if (stop.state !== targetState) {
      goToState(stop.state);
    } else {
      updateHUD();
    }
  }

  function stepNext() {
    if (isMobile) goToMobileIndex(mobileIndex + 1);
    else goToState(targetState + 1);
  }

  function stepPrev() {
    if (isMobile) goToMobileIndex(mobileIndex - 1);
    else goToState(targetState - 1);
  }

  function goHome() {
    if (isMobile) goToMobileIndex(0);
    else goToState(0);
  }

  function desiredTurnDuration(remaining) {
    if (remaining >= 3) return 240;
    if (remaining === 2) return 360;
    return BASE_TURN_MS;
  }

  function pumpNextFlip() {
    if (activeTurn) return;
    if (currentState === targetState) {
      isAnimating = false;
      updateStackZ();
      return;
    }

    isAnimating = true;
    const remaining = Math.abs(targetState - currentState);
    const goingForward = targetState > currentState;
    const leafIdx = goingForward ? currentState : currentState - 1;
    const leaf = leaves[leafIdx];

    // Reveal the underlying left page cleanly before lifting the top left leaf backward
    if (!goingForward && leafIdx > 0) {
      leaves[leafIdx - 1].classList.remove('buried-left');
    }
    leaf.classList.remove('buried-left');
    leaf.classList.add('turning');

    const zUnflipped = (TOTAL_LEAVES - leafIdx) * 1.0;
    const zFlipped = (leafIdx + 1) * 1.0;
    const startZ = goingForward ? zUnflipped : zFlipped;
    const endZ = goingForward ? zFlipped : zUnflipped;
    const fromDeg = goingForward ? 0 : -180;
    const toDeg = goingForward ? -180 : 0;

    const turn = {
      leaf,
      leafIdx,
      goingForward,
      startTime: null,
      duration: desiredTurnDuration(remaining),
      swapped: false,
      rafId: 0
    };
    activeTurn = turn;

    // Only slide the book into closed front/back cover position when the cover leaf ITSELF is flipping
    // (keeps the open book steady while inner pages riffle back to cover!)
    const nextPhysicalState = goingForward ? currentState + 1 : currentState - 1;
    syncBookPose(nextPhysicalState, turn.duration);

    function tick(now) {
      if (activeTurn !== turn) return;
      if (turn.startTime === null) turn.startTime = now;
      const raw = Math.max(0, Math.min(1, (now - turn.startTime) / turn.duration));
      // Symmetric cosine ease-in-out: crosses exact 0.5 (-90deg) at raw = 0.5
      const p = 0.5 - 0.5 * Math.cos(raw * Math.PI);
      const deg = fromDeg + (toDeg - fromDeg) * p;
      const lift = Math.sin(p * Math.PI) * 24;
      const z = startZ + (endZ - startZ) * p + lift;

      leaf.style.transform = `translateZ(${z.toFixed(2)}px) rotateY(${deg.toFixed(2)}deg)`;

      // Frame-accurate backface swap on the EXACT same frame the leaf crosses -90deg
      if (!turn.swapped && p >= 0.5) {
        turn.swapped = true;
        leaf.classList.toggle('show-back', goingForward);
      }

      if (raw < 1) {
        turn.rafId = requestAnimationFrame(tick);
        return;
      }

      // Land cleanly on opposite stack
      currentState = goingForward ? currentState + 1 : currentState - 1;
      leaf.style.transform = '';
      leaf.classList.toggle('flipped', goingForward);
      leaf.classList.toggle('show-back', goingForward);
      leaf.classList.remove('turning');

      if (goingForward && leafIdx > 0) {
        leaves[leafIdx - 1].classList.add('buried-left');
      }

      activeTurn = null;
      if (currentState !== targetState) {
        pumpNextFlip();
      } else {
        isAnimating = false;
        updateStackZ();
      }
    }

    turn.rafId = requestAnimationFrame(tick);
  }

  function goToState(target) {
    const clamped = Math.max(0, Math.min(TOTAL_LEAVES, target));
    if (clamped === targetState) return;

    if (gatefoldOpen) setGatefold(false);

    targetState = clamped;
    updateHUD();

    // If a leaf is already flipping, smoothly accelerate it (preserving current progress)
    // so rapid clicks feel snappy while ALWAYS visibly flipping every single leaf!
    if (activeTurn) {
      const nextDur = desiredTurnDuration(Math.abs(targetState - currentState));
      if (nextDur < activeTurn.duration) {
        if (activeTurn.startTime !== null) {
          const now = performance.now();
          const progress = Math.max(0, Math.min(0.95, (now - activeTurn.startTime) / activeTurn.duration));
          activeTurn.duration = nextDur;
          activeTurn.startTime = now - progress * nextDur;
        } else {
          activeTurn.duration = nextDur;
        }
      }
      return;
    }

    pumpNextFlip();
  }

  function showToast(msg) {
    toastText.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label || `Copied: ${text}`);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(label || `Copied: ${text}`);
      } catch {
        showToast(text);
      }
    }
  }

  /* ------------------------------------------------------------------------
     10. EVENT LISTENERS (CLICKS, KEYBOARD, SWIPE, PARALLAX)
     ------------------------------------------------------------------------ */
  btnNext.addEventListener('click', stepNext);
  btnPrev.addEventListener('click', stepPrev);
  if (btnNextMobile) btnNextMobile.addEventListener('click', stepNext);
  if (btnPrevMobile) btnPrevMobile.addEventListener('click', stepPrev);
  btnHome.addEventListener('click', goHome);
  if (btnDownload) {
    btnDownload.addEventListener('click', () => {
      showToast('Downloading TrieuVoCV.pdf...');
    });
  }

  btnShare.addEventListener('click', () => {
    const shareUrl = window.location.protocol === 'file:' ? 'https://trieuvo.com/' : window.location.href;
    copyText(shareUrl, `Link copied: ${shareUrl}`);
  });

  dotBtns.forEach((btn) => {
    btn.addEventListener('click', () => goToState(Number(btn.dataset.goto)));
  });

  if (btnGatefold) {
    btnGatefold.addEventListener('click', (e) => {
      e.stopPropagation();
      setGatefold(!gatefoldOpen);
    });
  }

  if (btnGatefoldClose) {
    btnGatefoldClose.addEventListener('click', (e) => {
      e.stopPropagation();
      setGatefold(false);
    });
  }

  // Click copy chips
  document.querySelectorAll('[data-copy]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      copyText(el.dataset.copy, `Copied ${el.dataset.copy}`);
    });
  });

  // Clicking anywhere on the stage / empty page space turns the passport naturally
  document.querySelector('.stage-viewport').addEventListener('click', (e) => {
    if (e.target.closest('a, button, .gatefold-panel, .qc-chip, .companion-card')) return;
    if (window.getSelection && window.getSelection().toString().length > 0) return;

    if (isMobile) {
      if (mobileIndex === 0) {
        goToMobileIndex(1);
        return;
      }
      const vw = window.innerWidth;
      if (e.clientX > vw * 0.62) stepNext();
      else if (e.clientX < vw * 0.38) stepPrev();
      return;
    }

    if (targetState === 0) {
      goToState(1);
      return;
    }
    if (targetState === TOTAL_LEAVES) {
      if (e.clientX < window.innerWidth * 0.52) {
        goToState(TOTAL_LEAVES - 1);
      }
      return;
    }

    const rect = document.getElementById('passport-book').getBoundingClientRect();
    const spineX = rect.left + rect.width * 0.5;
    if (e.clientX > spineX + 12) {
      stepNext();
    } else if (e.clientX < spineX - 12) {
      stepPrev();
    }
  });

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      stepNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepPrev();
    } else if (e.key === 'Home') {
      goHome();
    } else if (e.key === 'End') {
      if (isMobile) goToMobileIndex(MOBILE_STOPS.length - 1);
      else goToState(TOTAL_LEAVES);
    } else if (e.key === 'Escape' && gatefoldOpen) {
      setGatefold(false);
    } else if (e.key >= '0' && e.key <= '7') {
      const targetSpread = Number(e.key);
      if (isMobile) {
        const idx = MOBILE_STOPS.findIndex((s) => s.state === targetSpread);
        if (idx >= 0) goToMobileIndex(idx);
      } else {
        goToState(targetSpread);
      }
    }
  });

  // Touch swipe navigation (horizontal swipe with vertical scroll tolerance)
  let touchStartX = null;
  let touchStartY = null;
  window.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }
  }, { passive: true });
  window.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    touchStartX = null;
    touchStartY = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) stepNext();
      else stepPrev();
    }
  }, { passive: true });

  // Mouse 3D tilt parallax & metallic cover foil glint (desktop mouse only)
  window.addEventListener('pointermove', (e) => {
    if (isMobile || e.pointerType === 'touch') return;
    pointerX = e.clientX / Math.max(1, window.innerWidth);
    pointerY = e.clientY / Math.max(1, window.innerHeight);

    const tiltY = (pointerX - 0.5) * 4.4;
    const tiltX = (0.5 - pointerY) * 3.6;
    document.documentElement.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
    document.documentElement.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);

    if (currentState === 0 && coverGlint) {
      const gx = (pointerX * 100).toFixed(1);
      const gy = (pointerY * 100).toFixed(1);
      coverGlint.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255, 255, 255, 0.24), transparent 56%)`;
      renderCoverEmblem(pointerX, pointerY);
    }
  }, { passive: true });

  window.addEventListener('resize', () => {
    drawCuttingMat();
    syncViewportMode(false);
  });

  /* ------------------------------------------------------------------------
     INITIALIZE ALL ART & STATE
     ------------------------------------------------------------------------ */
  function initVisuals() {
    drawCuttingMat();
    renderLeatherTexture('leather-front', 7331);
    renderLeatherTexture('leather-back', 4119);
    renderCoverEmblem(0.36, 0.34);
    renderCompanionDots();
    buildSvgDecorations();
  }

  // Initialize book stack & responsive layout immediately (zero FOUC while fonts load)
  updateStackZ();
  syncViewportMode(true);
  initVisuals();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      drawCuttingMat();
      renderCoverEmblem(pointerX, pointerY);
    });
  }
})();
