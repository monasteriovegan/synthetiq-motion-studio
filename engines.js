/* ==========================================================================
   SYNTHETIQ MOTION CODE STUDIO — ENGINES
   6 motores Canvas 2D deterministas basados en la librería real de SynthetIQ.
   Cada motor recibe (ctx, W, H, t, cfg) y dibuja exactamente el fotograma t.
   ========================================================================== */
(function (global) {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const inv = (a, b, v) => clamp((v - a) / (Math.max(0.0001, b - a)));
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const easeOutBack = (t) => {
    const c1 = 1.70158, c3 = c1 + 1;
    t = clamp(t);
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };
  const hash = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  };

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.rect(x, y, w, h);
    }
  }

  function hexToRgb(hex) {
    const clean = (hex || '#00f0ff').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [0, 240, 255];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgba(hex, a) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r},${g},${b},${clamp(a, 0, 1).toFixed(3)})`;
  }

  function wrapText(ctx, text, maxWidth) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    if (!words.length) return [''];
    const lines = [];
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = current + ' ' + words[i];
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    return lines;
  }

  function getTotalDuration(cfg) {
    const scenes = cfg.scenes && cfg.scenes.length ? cfg.scenes : [{ text: cfg.title || '', dur: 4 }];
    return scenes.reduce((acc, s) => acc + Math.max(1, Number(s.dur) || 3), 0);
  }

  function getActiveScene(cfg, t) {
    const scenes = cfg.scenes && cfg.scenes.length ? cfg.scenes : [{ text: cfg.title || '', dur: 4 }];
    let acc = 0;
    for (let i = 0; i < scenes.length; i++) {
      const d = Math.max(1, Number(scenes[i].dur) || 3);
      if (t < acc + d || i === scenes.length - 1) {
        const localT = clamp(t - acc, 0, d);
        return {
          index: i,
          count: scenes.length,
          scene: scenes[i],
          localT,
          dur: d,
          progress: clamp(localT / d, 0, 1),
        };
      }
      acc += d;
    }
    return { index: 0, count: 1, scene: scenes[0], localT: 0, dur: 4, progress: 0 };
  }

  function stepTime(t, fpsMode) {
    if (fpsMode === 'twos') return Math.floor(t * 12) / 12;
    if (fpsMode === 'threes') return Math.floor(t * 8) / 8;
    return t;
  }

  const _imgCache = new Map();
  function getLoadedImage(src) {
    if (!src) return null;
    if (_imgCache.has(src)) {
      const im = _imgCache.get(src);
      return im.complete && im.naturalWidth > 0 ? im : null;
    }
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.src = src;
    _imgCache.set(src, im);
    return im.complete && im.naturalWidth > 0 ? im : null;
  }

  function drawSceneImageLayer(ctx, W, H, sc, alpha = 0.62) {
    const src = sc && sc.scene && sc.scene.image;
    const im = getLoadedImage(src);
    if (!im) return false;
    const zoom = lerp(1.0, 1.12, sc.progress || 0);
    const ir = im.naturalWidth / im.naturalHeight;
    const tr = W / H;
    let dw = W, dh = H;
    if (ir > tr) { dh = H; dw = H * ir; }
    else { dw = W; dh = W / ir; }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(W / 2, H / 2);
    ctx.scale(zoom, zoom);
    ctx.drawImage(im, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
    // Subtle readability vignette
    const vg = ctx.createLinearGradient(0, 0, 0, H);
    vg.addColorStop(0, 'rgba(8,10,16,0.45)');
    vg.addColorStop(0.5, 'rgba(8,10,16,0.22)');
    vg.addColorStop(1, 'rgba(8,10,16,0.68)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
    return true;
  }

  /* ========================================================================
     1. UI-THRILLER / BLACK MIRROR
     ======================================================================== */
  function renderUiThriller(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const isAlert = sc.index >= 1 && sc.index % 2 === 1;
    const accent = isAlert ? cfg.secondary : cfg.accent;
    const s = Math.min(W, H) / 720;

    // Background radar gradient
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 20 * s, W * 0.5, H * 0.45, Math.max(W, H) * 0.7);
    bg.addColorStop(0, isAlert ? rgba(cfg.secondary, 0.24) : rgba(cfg.accent, 0.17));
    bg.addColorStop(0.55, '#070b14');
    bg.addColorStop(1, '#020408');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.72);

    // Radar grid
    const gridStep = Math.round(44 * s);
    ctx.strokeStyle = rgba(accent, 0.06);
    ctx.lineWidth = Math.max(1, 1 * s);
    for (let x = 0; x <= W; x += gridStep) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += gridStep) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Scanning bar
    const scanY = ((t * 140 * s) % (H + 120 * s)) - 60 * s;
    const scanGrad = ctx.createLinearGradient(0, scanY - 50 * s, 0, scanY + 10 * s);
    scanGrad.addColorStop(0, 'rgba(0,0,0,0)');
    scanGrad.addColorStop(1, rgba(accent, 0.16));
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, scanY - 50 * s, W, 60 * s);

    // Header
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = `800 ${Math.round(16 * s)}px ui-monospace, Consolas, monospace`;
    ctx.fillText((cfg.badge || 'UI-THRILLER // BLACK MIRROR').toUpperCase(), W / 2, H * 0.09);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(34 * s)}px Inter, Segoe UI, sans-serif`;
    const titleLines = wrapText(ctx, (cfg.title || 'LA TRANSFERENCIA FANTASMA').toUpperCase(), W * 0.86);
    titleLines.slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.145 + i * 38 * s);
    });

    // Floating smartphone / terminal
    const phoneW = Math.min(W * 0.62, 390 * s);
    const phoneH = Math.min(H * 0.56, 560 * s);
    const glitch = sc.localT < 0.28 || (sc.progress > 0.82 && sc.progress < 0.9) ? Math.sin(t * 95) * 8 * s : 0;
    const tilt = Math.sin(t * 1.4) * 0.025;

    ctx.save();
    ctx.translate(W / 2 + glitch, H * 0.55 + Math.sin(t * 2.1) * 6 * s);
    ctx.rotate(tilt);

    ctx.shadowColor = accent;
    ctx.shadowBlur = 34 * s;
    ctx.fillStyle = '#090e19';
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(2, 3 * s);
    rr(ctx, -phoneW / 2, -phoneH / 2, phoneW, phoneH, 30 * s);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Notch
    ctx.fillStyle = '#03050a';
    rr(ctx, -phoneW * 0.16, -phoneH / 2 + 12 * s, phoneW * 0.32, 16 * s, 8 * s);
    ctx.fill();

    // Inner status card
    const pad = phoneW * 0.08;
    const cardW = phoneW - pad * 2;
    ctx.fillStyle = isAlert ? rgba(cfg.secondary, 0.12) : rgba(cfg.accent, 0.09);
    ctx.strokeStyle = rgba(accent, 0.35);
    ctx.lineWidth = 1.5 * s;
    rr(ctx, -cardW / 2, -phoneH * 0.36, cardW, phoneH * 0.34, 16 * s);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = accent;
    ctx.font = `700 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText(isAlert ? '⚠ ALERTA ACTIVA' : `ESCENA 0${sc.index + 1} • EN LÍNEA`, -cardW / 2 + 16 * s, -phoneH * 0.28);

    // Animated counter / scene metric
    const numVal = Math.round(lerp(4200, 12500000 * (sc.index + 1) * 0.35, easeOut(inv(0, 1.4, sc.localT))));
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(32 * s)}px Inter, sans-serif`;
    ctx.fillText(isAlert ? 'RASTREANDO...' : `$${numVal.toLocaleString('es-CL')}`, -cardW / 2 + 16 * s, -phoneH * 0.18);

    // Signal pulse bar
    const bw = (cardW - 32 * s) * sc.progress;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    rr(ctx, -cardW / 2 + 16 * s, -phoneH * 0.10, cardW - 32 * s, 6 * s, 3 * s);
    ctx.fill();
    ctx.fillStyle = accent;
    rr(ctx, -cardW / 2 + 16 * s, -phoneH * 0.10, Math.max(8 * s, bw), 6 * s, 3 * s);
    ctx.fill();

    // Radar circle inside lower half of phone
    const ry = phoneH * 0.16;
    const rad = Math.min(cardW * 0.30, phoneH * 0.18);
    ctx.strokeStyle = rgba(accent, 0.28);
    ctx.lineWidth = 1.5 * s;
    [0.35, 0.68, 1].forEach((m) => {
      ctx.beginPath(); ctx.arc(0, ry, rad * m, 0, TAU); ctx.stroke();
    });
    const sweep = t * 2.8;
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.arc(0, ry, rad, sweep - 0.55, sweep);
    ctx.closePath();
    ctx.fillStyle = rgba(accent, 0.25);
    ctx.fill();

    // Scene text inside bottom strip
    ctx.textAlign = 'center';
    ctx.fillStyle = '#E8F2FF';
    ctx.font = `700 ${Math.round(16 * s)}px Inter, sans-serif`;
    const bodyLines = wrapText(ctx, sc.scene.text || cfg.subtitle, cardW * 0.94);
    bodyLines.slice(0, 3).forEach((ln, i) => {
      ctx.fillText(ln, 0, phoneH * 0.38 + i * 20 * s);
    });
    ctx.restore();

    // Bottom subtitle pill
    drawBottomCaption(ctx, W, H, s, cfg.subtitle || '', accent, '#070b14');
  }

  /* ========================================================================
     2. MANGA CINÉTICO (TINTA + ROJO — PAPEL BLANCO + VIÑETAS)
     ======================================================================== */
  function renderMangaCinetico(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const ink = '#0D0D0D';
    const paper = '#F4EFE4';
    const accent = cfg.accent || '#FF1E38';

    // Bright manga paper (dramatically different from dark styles)
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, W, H);

    // Bold halftone dot pattern
    ctx.fillStyle = 'rgba(13,13,13,0.09)';
    const step = Math.max(12, Math.round(16 * s));
    for (let x = 0; x < W; x += step) {
      for (let y = 0; y < H; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 2.3 * s, 0, TAU);
        ctx.fill();
      }
    }

    // Top black ink banner
    const hdrH = H * 0.14;
    ctx.fillStyle = ink;
    ctx.fillRect(0, 0, W, hdrH);
    ctx.fillStyle = accent;
    ctx.fillRect(0, hdrH - 7 * s, W, 7 * s);

    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = `900 ${Math.round(14 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.badge || 'MANGA CINÉTICO • TINTA + ROJO').toUpperCase(), W / 2, hdrH * 0.36);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(34 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'EL PISO 14').toUpperCase().slice(0, 24), W / 2, hdrH * 0.78);

    // 3-panel slanted manga layout
    const m = 24 * s;
    const p1 = easeOutBack(inv(0, 0.5, sc.localT));
    const p1Top = hdrH + 18 * s;
    const p1Bot = H * 0.54;

    // Panel 1: Radial speed lines + red stamp
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(m, p1Top); ctx.lineTo(W - m, p1Top);
    ctx.lineTo(W - m, p1Bot - 26 * s); ctx.lineTo(m, p1Bot + 16 * s);
    ctx.closePath();
    ctx.fillStyle = sc.index % 2 === 0 ? '#FFFFFF' : '#141414';
    ctx.fill();
    ctx.lineWidth = 6 * s; ctx.strokeStyle = ink; ctx.stroke();
    ctx.clip();

    const cx = W / 2, cy = (p1Top + p1Bot) / 2;
    for (let i = 0; i < 36; i++) {
      const ang = (i / 36) * TAU + t * 0.35;
      ctx.strokeStyle = sc.index % 2 === 0 ? 'rgba(13,13,13,0.16)' : 'rgba(255,255,255,0.2)';
      ctx.lineWidth = (i % 3 === 0 ? 4 : 2) * s;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * 65 * s, cy + Math.sin(ang) * 65 * s);
      ctx.lineTo(cx + Math.cos(ang) * Math.max(W, H), cy + Math.sin(ang) * Math.max(W, H));
      ctx.stroke();
    }

    // Giant slanted red seal
    ctx.save();
    ctx.translate(cx + (sc.localT < 0.25 ? Math.sin(t * 75) * 7 * s : 0), cy + (1 - p1) * -80 * s);
    ctx.rotate(-0.09);
    const bw = Math.min(W * 0.52, 330 * s), bh = 122 * s;
    ctx.fillStyle = accent; ctx.strokeStyle = ink; ctx.lineWidth = 6 * s;
    ctx.fillRect(-bw / 2, -bh / 2, bw, bh); ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
    ctx.fillStyle = ink; ctx.fillRect(-bw * 0.36, -22 * s, bw * 0.72, 44 * s);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(22 * s)}px Inter, sans-serif`;
    ctx.fillText(`CAP. 0${sc.index + 1}`, 0, 8 * s);
    ctx.restore();

    const ono = ['¡SLAM!', '¡BOOM!', '¡FLASH!', '¡CRACK!'][sc.index % 4];
    ctx.fillStyle = sc.index % 2 === 0 ? ink : '#FFFFFF';
    ctx.font = `italic 900 ${Math.round(46 * s)}px Inter, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(ono, m + 22 * s, p1Top + 62 * s);
    ctx.restore();

    // Panel 2: Bold crimson diagonal narrative block
    const lowTop = p1Bot + 28 * s;
    const lowBot = H * 0.87;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(m, lowTop + 14 * s); ctx.lineTo(W - m, lowTop - 22 * s);
    ctx.lineTo(W - m, lowBot); ctx.lineTo(m, lowBot);
    ctx.closePath();
    ctx.fillStyle = accent; ctx.fill();
    ctx.lineWidth = 6 * s; ctx.strokeStyle = ink; ctx.stroke();
    ctx.clip();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(25 * s)}px Inter, sans-serif`;
    const lines = wrapText(ctx, (sc.scene.text || cfg.subtitle).toUpperCase(), W - m * 3.5);
    const startY = (lowTop + lowBot) / 2 - ((lines.length - 1) * 16 * s);
    lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, W / 2, startY + i * 32 * s));
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = ink;
    ctx.font = `900 ${Math.round(14 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.subtitle || 'SYNTHETIQ MOTION CODE').toUpperCase(), W / 2, H * 0.94);
  }

  /* ========================================================================
     3. SPIDER-VERSE 2.5D (CROMÁTICA + ON TWOS)
     ======================================================================== */
  function renderSpiderverse(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode === 'smooth' ? 'twos' : cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const cyan = cfg.accent || '#00F0FF';
    const magenta = cfg.secondary || '#FF007F';

    // Deep comic night background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0c0420');
    bg.addColorStop(0.55, '#190830');
    bg.addColorStop(1, '#06030e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.72);

    // Chromatic diagonal rays
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = i % 2 === 0 ? cyan : magenta;
      const x = ((i * W) / 5 + t * 28 * s) % (W + 180 * s) - 90 * s;
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x + 65 * s, 0);
      ctx.lineTo(x - 120 * s, H); ctx.lineTo(x - 185 * s, H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Stylized rain
    ctx.lineWidth = Math.max(1.5, 2 * s);
    for (let i = 0; i < 55; i++) {
      const rx = hash(i * 3.1) * W;
      const ry = ((hash(i * 7.3) * H) + t * (480 + hash(i * 11.7) * 320) * s) % (H + 80 * s) - 40 * s;
      const len = (24 + hash(i * 5.9) * 34) * s;
      ctx.strokeStyle = i % 3 === 0 ? rgba(magenta, 0.45) : rgba(cyan, 0.42);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 10 * s, ry + len);
      ctx.stroke();
    }

    // Silhouette figure with chromatic aberration (Cyan / Magenta / Ink)
    const bob = Math.sin(t * 5) * 6 * s;
    const cx = W / 2, cy = H * 0.56;
    [
      { dx: -9 * s, dy: 0, col: cyan },
      { dx: 9 * s, dy: 0, col: magenta },
      { dx: 0, dy: 0, col: '#090414' },
    ].forEach((layer) => {
      ctx.save();
      ctx.translate(cx + layer.dx, cy + bob + layer.dy);
      ctx.fillStyle = layer.col;
      ctx.beginPath();
      ctx.moveTo(-98 * s, 190 * s);
      ctx.lineTo(-84 * s, 18 * s);
      ctx.lineTo(-50 * s, -22 * s);
      ctx.lineTo(-58 * s, -96 * s);
      ctx.quadraticCurveTo(0, -158 * s, 58 * s, -96 * s);
      ctx.lineTo(50 * s, -22 * s);
      ctx.lineTo(84 * s, 18 * s);
      ctx.lineTo(98 * s, 190 * s);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // Glowing comic eyes
    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.shadowColor = cyan;
    ctx.shadowBlur = 18 * s;
    ctx.fillStyle = '#FFFFFF';
    [-20 * s, 20 * s].forEach((ex, idx) => {
      ctx.beginPath();
      ctx.moveTo(ex - 14 * s, -80 * s);
      ctx.lineTo(ex + 14 * s, -80 * s + (idx === 0 ? 5 * s : -5 * s));
      ctx.lineTo(ex + 10 * s, -68 * s);
      ctx.lineTo(ex - 10 * s, -68 * s);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    // Chromatic glitch headline
    ctx.textAlign = 'center';
    ctx.font = `900 ${Math.round(14 * s)}px ui-monospace, monospace`;
    ctx.fillStyle = cyan;
    ctx.fillText((cfg.badge || 'SPIDER-VERSE 2.5D // ON TWOS').toUpperCase(), W / 2, H * 0.085);

    const ttl = (cfg.title || 'SALTO DIMENSIONAL').toUpperCase();
    ctx.font = `italic 900 ${Math.round(38 * s)}px Inter, sans-serif`;
    const tLines = wrapText(ctx, ttl, W * 0.88).slice(0, 2);
    tLines.forEach((ln, i) => {
      const ty = H * 0.145 + i * 42 * s;
      ctx.fillStyle = cyan;
      ctx.fillText(ln, W / 2 - 4 * s, ty);
      ctx.fillStyle = magenta;
      ctx.fillText(ln, W / 2 + 4 * s, ty + 2 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(ln, W / 2, ty);
    });

    // Comic speech box for active scene
    const boxW = Math.min(W * 0.82, 540 * s);
    const boxH = 88 * s;
    ctx.save();
    ctx.translate(W / 2, H * 0.84);
    ctx.rotate(-0.02);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#090414';
    ctx.lineWidth = 4 * s;
    ctx.shadowColor = magenta;
    ctx.shadowBlur = 0;
    ctx.fillRect(-boxW / 2 + 6 * s, -boxH / 2 + 6 * s, boxW, boxH);
    ctx.fillStyle = '#090414';
    ctx.fillRect(-boxW / 2 + 5 * s, -boxH / 2 + 5 * s, boxW, boxH);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-boxW / 2, -boxH / 2, boxW, boxH);
    ctx.strokeRect(-boxW / 2, -boxH / 2, boxW, boxH);

    ctx.fillStyle = '#090414';
    ctx.font = `900 ${Math.round(20 * s)}px Inter, sans-serif`;
    const sl = wrapText(ctx, sc.scene.text || cfg.subtitle, boxW - 34 * s).slice(0, 2);
    sl.forEach((ln, i) => ctx.fillText(ln, 0, (i - (sl.length - 1) / 2) * 24 * s + 7 * s));
    ctx.restore();
  }

  /* ========================================================================
     4. CYBER-HUD SHOWCASE (BRAIN × AGY)
     ======================================================================== */
  function renderCyberHud(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const cyan = cfg.accent || '#00F0FF';
    const violet = cfg.secondary || '#7C3AED';

    ctx.fillStyle = '#05070d';
    ctx.fillRect(0, 0, W, H);

    // Kinetic background marquee
    ctx.save();
    ctx.font = `900 ${Math.round(92 * s)}px Inter, sans-serif`;
    ctx.textBaseline = 'middle';
    const word = ((cfg.title || 'SYNTHETIQ') + '  ·  ').toUpperCase();
    for (let row = 0; row < 4; row++) {
      const y = H * (0.2 + row * 0.2);
      const dir = row % 2 === 0 ? -1 : 1;
      const offset = ((t * 55 * dir * s) % (W * 0.9));
      ctx.globalAlpha = 0.065;
      ctx.fillStyle = row % 2 === 0 ? cyan : violet;
      ctx.fillText(word.repeat(4), offset - W * 0.5, y);
    }
    ctx.restore();

    // Neural node network
    const count = 24;
    const pts = [];
    for (let i = 0; i < count; i++) {
      const px = W * (0.12 + 0.76 * hash(i * 4.3)) + Math.sin(t * 0.9 + i) * 24 * s;
      const py = H * (0.18 + 0.62 * hash(i * 9.7)) + Math.cos(t * 0.75 + i * 1.3) * 20 * s;
      pts.push([px, py]);
    }
    ctx.lineWidth = Math.max(1, 1.4 * s);
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const dx = pts[i][0] - pts[j][0];
        const dy = pts[i][1] - pts[j][1];
        const d = Math.hypot(dx, dy);
        if (d < 165 * s) {
          ctx.strokeStyle = rgba(cyan, (1 - d / (165 * s)) * 0.35);
          ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke();
        }
      }
    }
    pts.forEach(([px, py], i) => {
      ctx.fillStyle = i % 3 === 0 ? violet : cyan;
      ctx.beginPath(); ctx.arc(px, py, (2.5 + (i % 2) * 2) * s, 0, TAU); ctx.fill();
    });

    // Corner HUD brackets
    const pad = 24 * s, bl = 26 * s;
    ctx.strokeStyle = rgba(cyan, 0.7);
    ctx.lineWidth = 2 * s;
    [
      [pad, pad, 1, 1],
      [W - pad, pad, -1, 1],
      [pad, H - pad, 1, -1],
      [W - pad, H - pad, -1, -1],
    ].forEach(([x, y, sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo(x + bl * sx, y); ctx.lineTo(x, y); ctx.lineTo(x, y + bl * sy);
      ctx.stroke();
    });

    // Center rotating orbital ring
    const cx = W / 2, cy = H * 0.46;
    const rad = Math.min(W, H) * 0.21;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.5);
    ctx.strokeStyle = rgba(cyan, 0.55);
    ctx.lineWidth = 2 * s;
    ctx.setLineDash([16 * s, 10 * s]);
    ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    ctx.rotate(-t * 1.1);
    ctx.strokeStyle = rgba(violet, 0.65);
    ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.arc(0, 0, rad * 0.76, 0, Math.PI * 1.25); ctx.stroke();
    ctx.restore();

    // Scene index inside ring
    ctx.textAlign = 'center';
    ctx.fillStyle = cyan;
    ctx.font = `700 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText(`0${sc.index + 1} / 0${sc.count}`, cx, cy - 12 * s);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(36 * s)}px ui-monospace, monospace`;
    ctx.fillText('60 FPS', cx, cy + 26 * s);

    // Kinetic Title & Badge
    ctx.fillStyle = cyan;
    ctx.font = `700 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText(`● ${(cfg.badge || 'SYNTHETIQ BRAIN × AGY').toUpperCase()}`, W / 2, H * 0.09);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(38 * s)}px Inter, sans-serif`;
    wrapText(ctx, (cfg.title || 'MOTOR MOTION CODE').toUpperCase(), W * 0.86).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.72 + i * 40 * s);
    });

    // Active scene caption bar
    ctx.fillStyle = rgba('#0b1020', 0.85);
    ctx.strokeStyle = rgba(cyan, 0.35);
    ctx.lineWidth = 1.5 * s;
    const barW = W * 0.82, barH = 58 * s;
    rr(ctx, W / 2 - barW / 2, H * 0.84, barW, barH, 12 * s);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#E6F4FF';
    ctx.font = `600 ${Math.round(17 * s)}px Inter, sans-serif`;
    ctx.fillText((sc.scene.text || cfg.subtitle || '').slice(0, 48), W / 2, H * 0.84 + barH * 0.56);
  }

  /* ========================================================================
     5. KEYNOTE DATA / DARK-TECH (NVIDIA / APPLE)
     ======================================================================== */
  function renderKeynoteData(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const green = cfg.accent || '#76B900';
    const cyan = cfg.secondary || '#3FF0FF';

    ctx.fillStyle = '#050807';
    ctx.fillRect(0, 0, W, H);

    // Radial keynote glow
    const glow = ctx.createRadialGradient(W / 2, H * 0.45, 20 * s, W / 2, H * 0.45, Math.max(W, H) * 0.65);
    glow.addColorStop(0, rgba(green, 0.24));
    glow.addColorStop(0.55, rgba(green, 0.05));
    glow.addColorStop(1, 'rgba(5,8,7,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Subtle grid
    const g = Math.round(54 * s);
    ctx.strokeStyle = rgba(green, 0.07);
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += g) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += g) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Top badge pill
    const pillText = (cfg.badge || 'KEYNOTE DATA // DARK-TECH').toUpperCase();
    ctx.font = `700 ${Math.round(13 * s)}px ui-monospace, monospace`;
    const pw = Math.min(W * 0.85, ctx.measureText(pillText).width + 36 * s);
    ctx.fillStyle = rgba(green, 0.14);
    ctx.strokeStyle = rgba(green, 0.55);
    ctx.lineWidth = 1.5 * s;
    rr(ctx, W / 2 - pw / 2, H * 0.08, pw, 34 * s, 999);
    ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = green;
    ctx.fillText(pillText, W / 2, H * 0.08 + 22 * s);

    // Animated KPI counter
    const p = easeOut(inv(0, 1.3, sc.localT));
    const metricValue = Math.round(lerp(0, [550, 5, 100, 1200][sc.index % 4], p));
    const metricUnit = ['B', 'X', '%', '+'][sc.index % 4];
    const metricLabel = ['PARÁMETROS ACTIVOS', 'VELOCIDAD DE INFERENCIA', 'CONTROL LOCAL', 'NODOS EN PARALELO'][sc.index % 4];

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(108 * s)}px Inter, sans-serif`;
    ctx.fillText(`${metricValue}${metricUnit}`, W / 2, H * 0.36);

    ctx.fillStyle = cyan;
    ctx.font = `700 ${Math.round(16 * s)}px ui-monospace, monospace`;
    ctx.fillText(metricLabel, W / 2, H * 0.42);

    // Animated data bars
    const bars = 8;
    const chartW = Math.min(W * 0.78, 520 * s);
    const barGap = 12 * s;
    const barW = (chartW - barGap * (bars - 1)) / bars;
    const baseY = H * 0.65;
    const maxH = H * 0.16;
    for (let i = 0; i < bars; i++) {
      const target = 0.25 + 0.75 * hash(i * 5.7 + sc.index * 3.1);
      const wave = 0.06 * Math.sin(t * 3 + i * 0.7);
      const h = Math.max(8 * s, maxH * clamp(target * p + wave));
      const x = W / 2 - chartW / 2 + i * (barW + barGap);
      const grad = ctx.createLinearGradient(0, baseY - h, 0, baseY);
      grad.addColorStop(0, i === bars - 1 ? cyan : green);
      grad.addColorStop(1, rgba(green, 0.22));
      ctx.fillStyle = grad;
      rr(ctx, x, baseY - h, barW, h, 6 * s);
      ctx.fill();
    }

    // Headline + scene line
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(30 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'LA GUERRA DE LOS CHIPS').slice(0, 30), W / 2, H * 0.75);

    ctx.fillStyle = '#b9d6c4';
    ctx.font = `600 ${Math.round(18 * s)}px Inter, sans-serif`;
    wrapText(ctx, sc.scene.text || cfg.subtitle, W * 0.84).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.82 + i * 24 * s);
    });

    // Progress rule
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(W * 0.12, H * 0.91, W * 0.76, 4 * s);
    ctx.fillStyle = green;
    ctx.fillRect(W * 0.12, H * 0.91, W * 0.76 * sc.progress, 4 * s);
  }

  /* ========================================================================
     6. CINE HÍBRIDO + MOTION CODE
     ======================================================================== */
  function renderCineHibrido(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const accent = cfg.accent || '#FFB021';
    const cool = cfg.secondary || '#3FF0FF';

    // Atmospheric cinema backdrop with simulated Ken Burns zoom
    const zoom = lerp(1.0, 1.18, sc.progress);
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-W / 2, -H / 2);

    const sky = ctx.createRadialGradient(W * 0.5, H * 0.34, 20 * s, W * 0.5, H * 0.48, Math.max(W, H) * 0.75);
    sky.addColorStop(0, sc.index % 2 === 0 ? rgba(accent, 0.32) : rgba(cool, 0.28));
    sky.addColorStop(0.45, '#121826');
    sky.addColorStop(1, '#04060b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.72);

    // Horizon monoliths (depth parallax layers)
    ctx.fillStyle = 'rgba(6, 10, 18, 0.85)';
    const shift = Math.sin(t * 0.6) * 20 * s;
    for (let i = 0; i < 7; i++) {
      const bw = W * (0.11 + hash(i * 3.9) * 0.08);
      const bh = H * (0.18 + hash(i * 7.1) * 0.22);
      const bx = i * (W / 6) - bw / 2 + shift * (i % 2 === 0 ? 1 : -0.5);
      ctx.fillRect(bx, H * 0.68 - bh, bw, bh + H * 0.4);
    }

    // Light bloom orb
    const orb = ctx.createRadialGradient(W * 0.5, H * 0.42, 4 * s, W * 0.5, H * 0.42, 130 * s);
    orb.addColorStop(0, 'rgba(255,255,255,0.85)');
    orb.addColorStop(0.25, rgba(sc.index % 2 === 0 ? accent : cool, 0.55));
    orb.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = orb;
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.42, 130 * s, 0, TAU); ctx.fill();
    ctx.restore();

    // Cinema letterbox bars
    const barH = H * 0.075;
    ctx.fillStyle = '#020306';
    ctx.fillRect(0, 0, W, barH);
    ctx.fillRect(0, H - barH, W, barH);

    // Top metadata HUD
    ctx.textAlign = 'left';
    ctx.fillStyle = accent;
    ctx.font = `700 ${Math.round(12 * s)}px ui-monospace, monospace`;
    ctx.fillText(`REC ● ${(cfg.badge || 'CINE HÍBRIDO + MOTION CODE').toUpperCase()}`, 26 * s, barH * 0.62);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#c9d7ee';
    ctx.fillText(`TC 00:${String(Math.floor(rawT)).padStart(2, '0')}:${String(Math.floor((rawT % 1) * 24)).padStart(2, '0')}`, W - 26 * s, barH * 0.62);

    // Floating editorial title
    ctx.textAlign = 'center';
    const enter = easeOut(inv(0, 0.6, sc.localT));
    ctx.save();
    ctx.globalAlpha = enter;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(38 * s)}px Inter, sans-serif`;
    wrapText(ctx, (cfg.title || 'ARQUITECTURA DEL FUTURO').toUpperCase(), W * 0.84).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.62 + (1 - enter) * 18 * s + i * 42 * s);
    });

    // Cinema subtitle
    ctx.fillStyle = accent;
    ctx.font = `700 ${Math.round(19 * s)}px Inter, sans-serif`;
    wrapText(ctx, sc.scene.text || cfg.subtitle, W * 0.82).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.78 + i * 24 * s);
    });
    ctx.restore();
  }

  /* ========================================================================
     7. ARCHIVO NÁUTICO / ANIME LORE (GRAND LINE)
     ======================================================================== */
  function renderArchivoNautico(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const gold = cfg.accent || '#f5c542';
    const sea = cfg.secondary || '#38bdf8';

    // Deep nautical gradient
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#071118');
    g.addColorStop(0.5, '#0c1f2b');
    g.addColorStop(1, '#060e14');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Rotating cartographic compass rings
    const cx = W / 2, cy = H * 0.45;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.08);
    ctx.strokeStyle = rgba(gold, 0.14);
    ctx.lineWidth = 1.5 * s;
    [120, 185, 250, 320].forEach((r, i) => {
      ctx.beginPath();
      if (i === 2) ctx.setLineDash([10 * s, 8 * s]);
      else ctx.setLineDash([]);
      ctx.arc(0, 0, r * s, 0, TAU);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 105 * s, Math.sin(a) * 105 * s);
      ctx.lineTo(Math.cos(a) * 335 * s, Math.sin(a) * 335 * s);
      ctx.strokeStyle = i % 3 === 0 ? rgba(gold, 0.25) : rgba(sea, 0.09);
      ctx.stroke();
    }
    ctx.restore();

    // Stylized emblem/hat silhouette center
    ctx.save();
    ctx.translate(cx, cy + Math.sin(t * 1.6) * 5 * s);
    ctx.fillStyle = rgba(gold, 0.16);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.ellipse(0, 16 * s, 118 * s, 28 * s, 0, 0, TAU);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 8 * s, 68 * s, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = rgba(gold, 0.9);
    ctx.fill();
    ctx.fillStyle = '#c81e3a';
    ctx.fillRect(-66 * s, -12 * s, 132 * s, 16 * s);
    ctx.restore();

    // Badge & Title
    ctx.textAlign = 'center';
    ctx.fillStyle = gold;
    ctx.font = `800 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText(`✦ ${(cfg.badge || 'ARCHIVO GRAND LINE • LORE').toUpperCase()} ✦`, W / 2, H * 0.09);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(38 * s)}px Inter, sans-serif`;
    wrapText(ctx, (cfg.title || 'EL LEGADO OCULTO').toUpperCase(), W * 0.86).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.155 + i * 40 * s);
    });

    // Scene banner
    const bw = W * 0.84, bh = 74 * s;
    ctx.fillStyle = rgba('#061018', 0.82);
    ctx.strokeStyle = rgba(gold, 0.55);
    ctx.lineWidth = 2 * s;
    rr(ctx, W / 2 - bw / 2, H * 0.77, bw, bh, 12 * s);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = `700 ${Math.round(20 * s)}px Inter, sans-serif`;
    wrapText(ctx, sc.scene.text || cfg.subtitle, bw - 36 * s).slice(0, 2).forEach((ln, i, arr) => {
      ctx.fillText(ln, W / 2, H * 0.77 + bh / 2 + (i - (arr.length - 1) / 2) * 24 * s + 7 * s);
    });

    drawBottomCaption(ctx, W, H, s, cfg.subtitle || '', gold, '#061018');
  }

  /* ========================================================================
     8. CÓDIGO MENTE / PSICOLOGÍA OSCURA
     ======================================================================== */
  function renderCodigoMente(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const cyan = cfg.accent || '#00f0ff';
    const violet = cfg.secondary || '#a855f7';

    ctx.fillStyle = '#04060d';
    ctx.fillRect(0, 0, W, H);

    // Subtle radial pulse
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    const rg = ctx.createRadialGradient(W / 2, H * 0.44, 15 * s, W / 2, H * 0.44, Math.max(W, H) * 0.6);
    rg.addColorStop(0, rgba(violet, 0.16 + pulse * 0.08));
    rg.addColorStop(0.5, rgba(cyan, 0.06));
    rg.addColorStop(1, 'rgba(4,6,13,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);

    // Dual EEG / synaptic wave lines
    [
      { col: cyan, amp: 28 * s, freq: 0.022, speed: 3.1, oy: H * 0.44, w: 3 * s },
      { col: violet, amp: 18 * s, freq: 0.036, speed: -2.2, oy: H * 0.44, w: 2 * s },
    ].forEach((wv) => {
      ctx.beginPath();
      ctx.strokeStyle = wv.col;
      ctx.lineWidth = wv.w;
      for (let x = 0; x <= W; x += 6) {
        const env = Math.sin((x / W) * Math.PI);
        const y = wv.oy + Math.sin(x * wv.freq + t * wv.speed) * wv.amp * env + Math.sin(x * 0.07 - t * 4.5) * 9 * s * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });

    // Progress clock ring
    const cx = W / 2, cy = H * 0.44, r = Math.min(W, H) * 0.22;
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = cyan;
    ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + sc.progress * TAU); ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(52 * s)}px ui-monospace, monospace`;
    const hrs = Math.round(lerp(0, 72, sc.progress));
    ctx.fillText(`${String(hrs).padStart(2, '0')}H`, cx, cy + 16 * s);
    ctx.fillStyle = cyan;
    ctx.font = `700 ${Math.round(12 * s)}px ui-monospace, monospace`;
    ctx.fillText(`ACTO 0${sc.index + 1} / 0${sc.count}`, cx, cy - 34 * s);

    // Header & scene copy
    ctx.fillStyle = cyan;
    ctx.font = `700 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.badge || 'CÓDIGO OCULTO DE LA MENTE').toUpperCase(), W / 2, H * 0.09);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(34 * s)}px Inter, sans-serif`;
    wrapText(ctx, (cfg.title || 'LA TRAMPA DE LAS 72 HORAS').toUpperCase(), W * 0.86).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.72 + i * 38 * s);
    });

    ctx.fillStyle = '#cfeaff';
    ctx.font = `600 ${Math.round(19 * s)}px Inter, sans-serif`;
    wrapText(ctx, sc.scene.text || cfg.subtitle, W * 0.84).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.84 + i * 24 * s);
    });
  }

  /* ========================================================================
     9. EXPEDIENTES DEL COSMOS (IMAX)
     ======================================================================== */
  function renderExpedientesCosmos(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const amber = cfg.accent || '#ff9f1c';
    const starCol = cfg.secondary || '#38bdf8';

    ctx.fillStyle = '#02040a';
    ctx.fillRect(0, 0, W, H);

    // Deep starfield
    for (let i = 0; i < 85; i++) {
      const sx = (hash(i * 5.1) * W + t * 4 * (i % 3)) % W;
      const sy = hash(i * 8.3) * H;
      const tw = 0.35 + 0.65 * Math.sin(t * 2 + i * 3.1);
      ctx.fillStyle = i % 5 === 0 ? rgba(starCol, tw) : rgba('#ffffff', tw * 0.8);
      ctx.beginPath();
      ctx.arc(sx, sy, (0.8 + (i % 3) * 0.7) * s, 0, TAU);
      ctx.fill();
    }

    // Black hole & glowing accretion disk
    const cx = W / 2, cy = H * 0.45;
    const diskR = Math.min(W, H) * 0.31;

    ctx.save();
    ctx.translate(cx, cy);
    // Outer halo
    const halo = ctx.createRadialGradient(0, 0, diskR * 0.3, 0, 0, diskR * 1.3);
    halo.addColorStop(0, rgba(amber, 0.55));
    halo.addColorStop(0.45, rgba(amber, 0.16));
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, 0, diskR * 1.3, 0, TAU); ctx.fill();

    // Tilted accretion ring
    ctx.save();
    ctx.rotate(-0.16 + Math.sin(t * 0.3) * 0.04);
    ctx.scale(1, 0.28);
    for (let i = 0; i < 4; i++) {
      const r = diskR * (0.62 + i * 0.12);
      ctx.strokeStyle = i % 2 === 0 ? rgba(amber, 0.85 - i * 0.15) : rgba('#ffe8a3', 0.55);
      ctx.lineWidth = (10 - i * 1.8) * s;
      ctx.beginPath();
      ctx.arc(0, 0, r, t * (0.7 + i * 0.2), t * (0.7 + i * 0.2) + Math.PI * 1.65);
      ctx.stroke();
    }
    ctx.restore();

    // Event horizon
    ctx.fillStyle = '#000000';
    ctx.strokeStyle = rgba('#ffd580', 0.75);
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.arc(0, 0, diskR * 0.36, 0, TAU);
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // Telemetry header
    ctx.textAlign = 'center';
    ctx.fillStyle = amber;
    ctx.font = `700 ${Math.round(12 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.badge || 'EXPEDIENTES DEL COSMOS • IMAX').toUpperCase(), W / 2, H * 0.085);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(36 * s)}px Inter, sans-serif`;
    wrapText(ctx, (cfg.title || 'HORIZONTE DE EVENTOS').toUpperCase(), W * 0.86).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.74 + i * 38 * s);
    });

    ctx.fillStyle = '#d9e7ff';
    ctx.font = `600 ${Math.round(19 * s)}px Inter, sans-serif`;
    wrapText(ctx, sc.scene.text || cfg.subtitle, W * 0.82).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.845 + i * 24 * s);
    });
  }

  /* ========================================================================
     10. ¿SABÍAS QUÉ? POP-CIENCIA
     ======================================================================== */
  function renderSabiasQue(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const cyan = cfg.accent || '#00f0ff';
    const amber = cfg.secondary || '#f59e0b';

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#1d4ed8');
    bg.addColorStop(0.55, '#1e3a8a');
    bg.addColorStop(1, '#312e81');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.72);

    // Giant watermark "?"
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.font = `900 ${Math.round(420 * s)}px Inter, sans-serif`;
    ctx.fillText('?', W / 2, H * 0.68);
    ctx.restore();

    // Falling faceted diamonds / crystals
    for (let i = 0; i < 20; i++) {
      const dx = hash(i * 4.7) * W;
      const dy = ((hash(i * 9.1) * H) + t * (120 + hash(i * 6.3) * 140) * s) % (H + 90 * s) - 45 * s;
      const sz = (10 + hash(i * 3.3) * 16) * s;
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(t * (i % 2 === 0 ? 1.2 : -1.2) + i);
      ctx.fillStyle = i % 3 === 0 ? rgba(amber, 0.35) : rgba(cyan, 0.32);
      ctx.strokeStyle = i % 3 === 0 ? amber : cyan;
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(0, -sz); ctx.lineTo(sz * 0.72, 0); ctx.lineTo(0, sz); ctx.lineTo(-sz * 0.72, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Top curiosity badge
    ctx.textAlign = 'center';
    const bTxt = (cfg.badge || '¿SABÍAS QUÉ...? • CIENCIA').toUpperCase();
    ctx.font = `800 ${Math.round(14 * s)}px ui-monospace, monospace`;
    const bw = Math.min(W * 0.86, ctx.measureText(bTxt).width + 40 * s);
    ctx.fillStyle = rgba(amber, 0.16);
    ctx.strokeStyle = amber;
    ctx.lineWidth = 2 * s;
    rr(ctx, W / 2 - bw / 2, H * 0.1, bw, 38 * s, 999);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = amber;
    ctx.fillText(bTxt, W / 2, H * 0.1 + 24 * s);

    // Pop kinetic hero card
    const pop = easeOutBack(inv(0, 0.45, sc.localT));
    ctx.save();
    ctx.translate(W / 2, H * 0.48);
    ctx.scale(0.88 + 0.12 * pop, 0.88 + 0.12 * pop);
    const cw = W * 0.82, ch = H * 0.32;
    ctx.fillStyle = rgba('#0b1328', 0.88);
    ctx.strokeStyle = cyan;
    ctx.lineWidth = 2.5 * s;
    ctx.shadowColor = cyan;
    ctx.shadowBlur = 26 * s;
    rr(ctx, -cw / 2, -ch / 2, cw, ch, 22 * s);
    ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = amber;
    ctx.font = `900 ${Math.round(16 * s)}px ui-monospace, monospace`;
    ctx.fillText(`DATO #0${sc.index + 1}`, 0, -ch * 0.25);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(28 * s)}px Inter, sans-serif`;
    const lines = wrapText(ctx, sc.scene.text || cfg.subtitle, cw - 48 * s).slice(0, 3);
    lines.forEach((ln, i) => ctx.fillText(ln, 0, (i - (lines.length - 1) / 2) * 34 * s + 18 * s));
    ctx.restore();

    // Footer title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(30 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'LLUVIA DE DIAMANTES').slice(0, 28), W / 2, H * 0.82);
    drawBottomCaption(ctx, W, H, s, cfg.subtitle || '', cyan, '#04060c');
  }

  /* ========================================================================
     11. GLOW-UP / DÍA 1 (ESTILO MICHO — DÍA LUMINOSO + CÓMIC)
     ======================================================================== */
  function renderMichoGlowup(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const yellow = cfg.accent || '#ffe042';
    const green = cfg.secondary || '#25d366';
    const dark = '#121418';
    const blue = '#3882f6';
    const cream = '#fff8e8';

    // Bright morning daylight gradient (distinct from all dark-tech styles!)
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#fef3c7');
    bg.addColorStop(0.45, '#fde68a');
    bg.addColorStop(1, '#334155');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.72);

    // Sunbeam window diagonal glow
    ctx.save();
    const beam = ctx.createLinearGradient(0, 0, W * 0.75, H * 0.65);
    beam.addColorStop(0, rgba(yellow, 0.22));
    beam.addColorStop(0.6, rgba(cream, 0.08));
    beam.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(W * 0.08, 0);
    ctx.lineTo(W * 0.56, 0);
    ctx.lineTo(W * 0.94, H * 0.75);
    ctx.lineTo(W * 0.22, H * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Floating dust sparkles & coins
    for (let i = 0; i < 24; i++) {
      const px = (hash(i * 4.1) * W + Math.sin(t * 0.9 + i) * 18 * s);
      const py = (hash(i * 7.7) * H * 0.8 + t * 24 * (i % 2 === 0 ? 1 : -1) * s + H) % H;
      const isCoin = i % 5 === 0;
      ctx.save();
      if (isCoin) {
        ctx.translate(px, py);
        ctx.scale(Math.cos(t * 3 + i), 1);
        ctx.fillStyle = yellow;
        ctx.strokeStyle = dark;
        ctx.lineWidth = 2 * s;
        ctx.beginPath(); ctx.arc(0, 0, 9 * s, 0, TAU); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = rgba(cream, 0.25 + 0.3 * Math.sin(t * 2 + i));
        ctx.beginPath(); ctx.arc(px, py, (2 + (i % 3)) * s, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }

    // Top "DÍA X" comic sticker badge
    const pop = easeOutBack(inv(0, 0.4, sc.localT));
    ctx.save();
    ctx.translate(W / 2, H * 0.1);
    ctx.rotate(-0.03);
    ctx.scale(0.92 + 0.08 * pop, 0.92 + 0.08 * pop);
    const bTxt = (cfg.badge || 'DÍA 01 • GLOW-UP').toUpperCase();
    ctx.font = `900 ${Math.round(18 * s)}px Inter, Arial Black, sans-serif`;
    const bw = Math.min(W * 0.84, ctx.measureText(bTxt).width + 44 * s);
    ctx.fillStyle = dark;
    rr(ctx, -bw / 2 + 5 * s, -22 * s + 5 * s, bw, 46 * s, 14 * s);
    ctx.fill();
    ctx.fillStyle = yellow;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 3.5 * s;
    rr(ctx, -bw / 2, -22 * s, bw, 46 * s, 14 * s);
    ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = dark;
    ctx.fillText(bTxt, 0, 8 * s);
    ctx.restore();

    // Main title
    ctx.textAlign = 'center';
    ctx.font = `900 ${Math.round(32 * s)}px Inter, Arial Black, sans-serif`;
    ctx.lineWidth = 6 * s;
    ctx.strokeStyle = dark;
    const tLines = wrapText(ctx, (cfg.title || 'ORDENANDO MI VIDA').toUpperCase(), W * 0.86).slice(0, 2);
    tLines.forEach((ln, i) => {
      const ty = H * 0.195 + i * 36 * s;
      ctx.strokeText(ln, W / 2, ty);
      ctx.fillStyle = cream;
      ctx.fillText(ln, W / 2, ty);
    });

    // Gamified HUD card: Glow-Up progress + Habit Checklist
    const cardW = Math.min(W * 0.84, 540 * s);
    const cardH = Math.min(H * 0.36, 320 * s);
    const cardY = H * 0.46;
    ctx.save();
    ctx.translate(W / 2, cardY);
    ctx.fillStyle = rgba('#121418', 0.88);
    ctx.strokeStyle = blue;
    ctx.lineWidth = 3 * s;
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 24 * s;
    rr(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 20 * s);
    ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;

    // XP Bar
    const pad = 24 * s;
    const barW = cardW - pad * 2;
    const overall = clamp((sc.index + sc.progress) / Math.max(1, sc.count));
    ctx.textAlign = 'left';
    ctx.fillStyle = yellow;
    ctx.font = `800 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText(`PROGRESO GLOW-UP`, -cardW / 2 + pad, -cardH / 2 + 34 * s);
    ctx.textAlign = 'right';
    ctx.fillStyle = green;
    ctx.fillText(`+${Math.round(overall * 100)} XP`, cardW / 2 - pad, -cardH / 2 + 34 * s);

    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    rr(ctx, -cardW / 2 + pad, -cardH / 2 + 46 * s, barW, 14 * s, 999);
    ctx.fill();
    ctx.fillStyle = green;
    rr(ctx, -cardW / 2 + pad, -cardH / 2 + 46 * s, Math.max(14 * s, barW * overall), 14 * s, 999);
    ctx.fill();

    // Checklist rows matching scenes
    const scenes = cfg.scenes && cfg.scenes.length ? cfg.scenes : [{ text: 'Primer hábito del día' }];
    const visible = scenes.slice(0, 4);
    const startRowY = -cardH / 2 + 96 * s;
    const rowGap = 48 * s;
    visible.forEach((item, idx) => {
      const done = idx < sc.index || (idx === sc.index && sc.progress > 0.45);
      const isCurrent = idx === sc.index;
      const ry = startRowY + idx * rowGap;

      ctx.fillStyle = isCurrent ? rgba(blue, 0.22) : 'rgba(255,255,255,0.04)';
      rr(ctx, -cardW / 2 + pad, ry - 18 * s, barW, 38 * s, 10 * s);
      ctx.fill();

      // Check circle
      ctx.fillStyle = done ? green : 'rgba(255,255,255,0.15)';
      ctx.beginPath();
      ctx.arc(-cardW / 2 + pad + 20 * s, ry + 1 * s, 11 * s, 0, TAU);
      ctx.fill();
      if (done) {
        ctx.fillStyle = dark;
        ctx.font = `900 ${Math.round(14 * s)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('✓', -cardW / 2 + pad + 20 * s, ry + 6 * s);
      }

      ctx.textAlign = 'left';
      ctx.fillStyle = done ? '#b7f5cf' : '#ffffff';
      ctx.font = `700 ${Math.round(14 * s)}px Inter, sans-serif`;
      const label = String(item.text || '').slice(0, 44);
      ctx.fillText(label, -cardW / 2 + pad + 42 * s, ry + 6 * s);
    });
    ctx.restore();

    // WhatsApp-style floating toast notification
    const toastW = Math.min(W * 0.82, 460 * s);
    const slide = easeOutBack(inv(0.15, 0.65, sc.localT));
    ctx.save();
    ctx.translate(W / 2, H * 0.725 + (1 - slide) * 28 * s);
    ctx.globalAlpha = clamp(inv(0, 0.3, sc.localT));
    ctx.fillStyle = green;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 3 * s;
    rr(ctx, -toastW / 2, -26 * s, toastW, 52 * s, 14 * s);
    ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = dark;
    ctx.font = `800 ${Math.round(15 * s)}px Inter, sans-serif`;
    ctx.fillText(`💬 ${(sc.scene.text || cfg.subtitle || '').slice(0, 40)}`, 0, 5 * s);
    ctx.restore();

    // Bold comic subtitle at bottom (yellow with black stroke)
    ctx.textAlign = 'center';
    ctx.font = `900 ${Math.round(28 * s)}px Inter, Arial Black, sans-serif`;
    ctx.lineWidth = 7 * s;
    ctx.strokeStyle = dark;
    const subLines = wrapText(ctx, (cfg.subtitle || '').toUpperCase(), W * 0.88).slice(0, 2);
    subLines.forEach((ln, i) => {
      const sy = H * 0.855 + i * 32 * s;
      ctx.strokeText(ln, W / 2, sy);
      ctx.fillStyle = yellow;
      ctx.fillText(ln, W / 2, sy);
    });
  }

  /* ========================================================================
     12. COMPARATIVA ANTES / DESPUÉS (SPLIT SCREEN 50/50 REAL)
     ======================================================================== */
  function renderComparisonVs(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const beforeCol = cfg.secondary || '#ef4444';
    const afterCol = cfg.accent || '#10b981';

    // True 50/50 split screen background
    ctx.fillStyle = '#1f0b12';
    ctx.fillRect(0, 0, W / 2, H);
    ctx.fillStyle = '#071d18';
    ctx.fillRect(W / 2, 0, W / 2, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.35);

    // Center split divider + VS badge
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(W / 2 - 2 * s, 0, 4 * s, H);

    // Header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(30 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'ANTES VS DESPUÉS').toUpperCase().slice(0, 26), W / 2, H * 0.11);

    const pBefore = easeOut(inv(0.15, 1.1, sc.localT));
    const pAfter = easeOut(inv(0.35, 1.35, sc.localT));
    const vBefore = Math.round(lerp(0, [34, 28, 19, 41][sc.index % 4], pBefore));
    const vAfter = Math.round(lerp(0, [89, 94, 96, 92][sc.index % 4], pAfter));
    const maxBH = H * 0.34;
    const barW = Math.min(115 * s, W * 0.22);
    const baseY = H * 0.7;

    // Left (Before)
    const bh1 = Math.max(12 * s, (vBefore / 100) * maxBH);
    ctx.fillStyle = beforeCol;
    rr(ctx, W * 0.25 - barW / 2, baseY - bh1, barW, bh1, 12 * s);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(42 * s)}px Inter, sans-serif`;
    ctx.fillText(`${vBefore}%`, W * 0.25, baseY - bh1 - 16 * s);
    ctx.fillStyle = '#fca5a5';
    ctx.font = `800 ${Math.round(15 * s)}px ui-monospace, monospace`;
    ctx.fillText('ANTES', W * 0.25, baseY + 28 * s);

    // Right (After)
    const bh2 = Math.max(12 * s, (vAfter / 100) * maxBH);
    ctx.shadowColor = afterCol;
    ctx.shadowBlur = 24 * s;
    ctx.fillStyle = afterCol;
    rr(ctx, W * 0.75 - barW / 2, baseY - bh2, barW, bh2, 12 * s);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(42 * s)}px Inter, sans-serif`;
    ctx.fillText(`${vAfter}%`, W * 0.75, baseY - bh2 - 16 * s);
    ctx.fillStyle = afterCol;
    ctx.font = `800 ${Math.round(15 * s)}px ui-monospace, monospace`;
    ctx.fillText('DESPUÉS', W * 0.75, baseY + 28 * s);

    // VS badge in center
    ctx.fillStyle = '#0b1020';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.arc(W / 2, H * 0.48, 30 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.round(20 * s)}px Inter, sans-serif`;
    ctx.fillText('VS', W / 2, H * 0.48 + 7 * s);

    // Scene takeaway pill
    drawBottomCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', afterCol, '#0b1020');
  }

  /* ========================================================================
     13. NOTIFICACIONES / CHAT POP (BASADO EN NOTIFICATION-POP)
     ======================================================================== */
  function renderNotificationPop(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const accent = cfg.accent || '#3b82f6';
    const alt = cfg.secondary || '#a855f7';

    // Warm iOS Lockscreen gradient + giant 09:41 clock
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#1e3a8a');
    bg.addColorStop(0.5, '#312e81');
    bg.addColorStop(1, '#0f172a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.72);

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = `200 ${Math.round(74 * s)}px Inter, sans-serif`;
    ctx.fillText('09:41', W / 2, H * 0.16);
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = `600 ${Math.round(15 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || '3 AVISOS QUE NO IGNORAS').toUpperCase(), W / 2, H * 0.215);

    const scenes = cfg.scenes && cfg.scenes.length ? cfg.scenes : [{ text: 'Nuevo mensaje entrante' }];
    const visible = scenes.slice(0, 4);
    const cardW = Math.min(W * 0.86, 540 * s);
    const cardH = 88 * s;
    const gap = 16 * s;
    const startY = H * 0.31;

    visible.forEach((item, idx) => {
      const appeared = idx <= sc.index;
      if (!appeared) return;
      const anim = idx === sc.index ? easeOutBack(inv(0, 0.55, sc.localT)) : 1;
      const slideX = (1 - anim) * 180 * s;
      const y = startY + idx * (cardH + gap);
      const col = idx % 2 === 0 ? accent : alt;

      ctx.save();
      ctx.translate(W / 2 + slideX, y);
      ctx.globalAlpha = clamp(anim);
      ctx.fillStyle = idx === sc.index ? 'rgba(30, 41, 59, 0.96)' : 'rgba(17, 24, 39, 0.82)';
      ctx.strokeStyle = idx === sc.index ? col : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = idx === sc.index ? 2.5 * s : 1.5 * s;
      rr(ctx, -cardW / 2, 0, cardW, cardH, 16 * s);
      ctx.fill(); ctx.stroke();

      // Notification dot
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(-cardW / 2 + 28 * s, cardH / 2, 10 * s, 0, TAU);
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = col;
      ctx.font = `800 ${Math.round(12 * s)}px ui-monospace, monospace`;
      ctx.fillText(item.role ? `NOTIFICACIÓN · ${item.role}` : `MENSAJE 0${idx + 1}`, -cardW / 2 + 52 * s, 28 * s);

      ctx.fillStyle = '#f8fafc';
      ctx.font = `700 ${Math.round(17 * s)}px Inter, sans-serif`;
      ctx.fillText(String(item.text || '').slice(0, 42), -cardW / 2 + 52 * s, 58 * s);
      ctx.restore();
    });

    drawBottomCaption(ctx, W, H, s, cfg.subtitle || '', accent, '#0b1120');
  }

  /* ========================================================================
     14. PODCAST / ONDA DE VOZ (BASADO EN SOUND-WAVE + TEXT-HIGHLIGHT)
     ======================================================================== */
  function renderPodcastWave(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const accent = cfg.accent || '#3b82f6';
    const pop = cfg.secondary || '#facc15';

    const bg = ctx.createRadialGradient(W / 2, H * 0.45, 20 * s, W / 2, H * 0.45, Math.max(W, H) * 0.7);
    bg.addColorStop(0, rgba(accent, 0.24));
    bg.addColorStop(0.55, '#070b16');
    bg.addColorStop(1, '#02040a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.72);

    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = `800 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText(`🎙 ${(cfg.badge || 'PODCAST • ONDA DE VOZ').toUpperCase()}`, W / 2, H * 0.1);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(32 * s)}px Inter, sans-serif`;
    wrapText(ctx, (cfg.title || 'CLIP VIRAL DE AUDIO').toUpperCase(), W * 0.86).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.16 + i * 36 * s);
    });

    // Sound wave visualizer (32 glowing bars)
    const bars = 32;
    const waveW = Math.min(W * 0.84, 560 * s);
    const gap = 6 * s;
    const barW = (waveW - gap * (bars - 1)) / bars;
    const cy = H * 0.42;

    for (let i = 0; i < bars; i++) {
      const amp = Math.abs(Math.sin(t * 5.2 + i * 0.48)) * 0.72 + hash(i * 11.3) * 0.28;
      const bh = Math.max(12 * s, 140 * s * amp);
      const x = W / 2 - waveW / 2 + i * (barW + gap);
      ctx.shadowColor = accent;
      ctx.shadowBlur = 12 * s;
      ctx.fillStyle = i % 4 === 0 ? pop : '#ffffff';
      rr(ctx, x, cy - bh / 2, barW, bh, barW / 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // Highlighted kinetic subtitle box (Hormozi / Podcast style)
    const words = String(sc.scene.text || cfg.subtitle || '').split(/\s+/).filter(Boolean);
    const activeWordIdx = Math.min(words.length - 1, Math.floor(sc.progress * words.length));
    const lines = wrapText(ctx, words.join(' '), W * 0.82).slice(0, 3);

    ctx.font = `900 ${Math.round(32 * s)}px Inter, Arial Black, sans-serif`;
    let wordCursor = 0;
    lines.forEach((ln, li) => {
      const lWords = ln.split(' ');
      const totalW = ctx.measureText(ln).width;
      let curX = W / 2 - totalW / 2;
      const ly = H * 0.68 + li * 44 * s;
      lWords.forEach((w) => {
        const ww = ctx.measureText(w).width;
        const isHot = wordCursor === activeWordIdx;
        if (isHot) {
          ctx.fillStyle = pop;
          rr(ctx, curX - 8 * s, ly - 28 * s, ww + 16 * s, 38 * s, 8 * s);
          ctx.fill();
          ctx.fillStyle = '#070b16';
        } else {
          ctx.fillStyle = '#ffffff';
        }
        ctx.textAlign = 'left';
        ctx.fillText(w, curX, ly);
        curX += ww + ctx.measureText(' ').width;
        wordCursor++;
      });
    });

    drawBottomCaption(ctx, W, H, s, cfg.subtitle || '', accent, '#070b16');
  }

  /* ========================================================================
     15. 3D ISOMÉTRICO / BLOQUES EXTRUIDOS
     ======================================================================== */
  function render3dIsometric(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#38bdf8';
    const c2 = cfg.secondary || '#818cf8';

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#070b18');
    bg.addColorStop(1, '#111936');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.45);

    const cx = W / 2, cy = H * 0.56;
    const tile = 44 * s;
    const iso = (gx, gy, gz) => [
      cx + (gx - gy) * tile,
      cy + (gx + gy) * tile * 0.5 - gz * tile,
    ];

    function drawIsoBlock(gx, gy, h) {
      const top = [iso(gx, gy, h), iso(gx + 1, gy, h), iso(gx + 1, gy + 1, h), iso(gx, gy + 1, h)];
      const left = [iso(gx, gy + 1, h), iso(gx + 1, gy + 1, h), iso(gx + 1, gy + 1, 0), iso(gx, gy + 1, 0)];
      const right = [iso(gx + 1, gy, h), iso(gx + 1, gy + 1, h), iso(gx + 1, gy + 1, 0), iso(gx + 1, gy, 0)];

      [
        { pts: left, col: rgba(c2, 0.85) },
        { pts: right, col: rgba(c1, 0.55) },
        { pts: top, col: c1 },
      ].forEach(({ pts, col }) => {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1.4 * s;
        ctx.stroke();
      });
    }

    const enter = easeOut(inv(0, 0.9, sc.localT));
    for (let gx = -2; gx <= 1; gx++) {
      for (let gy = -2; gy <= 1; gy++) {
        const wave = 1.1 + 1.8 * (0.5 + 0.5 * Math.sin(t * 2.2 + gx * 0.9 + gy * 1.1 + sc.index));
        drawIsoBlock(gx, gy, wave * enter);
      }
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = c1;
    ctx.font = `800 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.badge || '3D ISOMÉTRICO • DATA').toUpperCase(), W / 2, H * 0.09);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(34 * s)}px Inter, sans-serif`;
    wrapText(ctx, (cfg.title || 'ARQUITECTURA 3D').toUpperCase(), W * 0.86).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.15 + i * 38 * s);
    });

    drawBottomCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', c1, '#070b18');
  }

  /* ========================================================================
     16. 3D NÚCLEO ORBITAL (PROYECCIÓN PERSPECTIVA REAL)
     ======================================================================== */
  function render3dCyberCore(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#00f0ff';
    const c2 = cfg.secondary || '#a855f7';

    ctx.fillStyle = '#03050c';
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.45);

    const cx = W / 2, cy = H * 0.48;
    const fov = 420 * s;
    const rotY = t * 0.85, rotX = t * 0.55;
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

    function project(x, y, z) {
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;
      const scale = fov / (fov + z2 + 240 * s);
      return [cx + x1 * scale, cy + y2 * scale, z2, scale];
    }

    // Cube + inner octahedron vertices
    const R = 115 * s;
    const verts = [
      [-R, -R, -R], [R, -R, -R], [R, R, -R], [-R, R, -R],
      [-R, -R, R],  [R, -R, R],  [R, R, R],  [-R, R, R],
    ].map(([x, y, z]) => project(x, y, z));

    const edges = [
      [0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]
    ];

    ctx.strokeStyle = rgba(c1, 0.82);
    ctx.lineWidth = 2.4 * s;
    edges.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(verts[a][0], verts[a][1]);
      ctx.lineTo(verts[b][0], verts[b][1]);
      ctx.stroke();
    });

    // Orbiting 3D ring
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * TAU;
      const [px, py] = project(Math.cos(a) * 185 * s, Math.sin(a) * 45 * s, Math.sin(a) * 185 * s);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = rgba(c2, 0.85);
    ctx.lineWidth = 2.5 * s;
    ctx.stroke();

    verts.forEach(([px, py, , scv]) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(px, py, 4.5 * scv * s, 0, TAU); ctx.fill();
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = c1;
    ctx.font = `800 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.badge || '3D WEBGL LOOK • NÚCLEO').toUpperCase(), W / 2, H * 0.09);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(34 * s)}px Inter, sans-serif`;
    wrapText(ctx, (cfg.title || 'MOTOR 3D EN TIEMPO REAL').toUpperCase(), W * 0.86).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.77 + i * 38 * s);
    });
    drawBottomCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', c2, '#03050c');
  }

  /* ========================================================================
     17. 3D TÚNEL INFINITO / WARP
     ======================================================================== */
  function render3dTunnel(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#00f0ff';
    const c2 = cfg.secondary || '#ff007f';

    ctx.fillStyle = '#04020a';
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.45);

    const cx = W / 2, cy = H * 0.48;
    const rings = 14;
    for (let i = rings; i >= 1; i--) {
      const z = ((i - ((t * 3.2) % 1)) / rings);
      const rad = (1 / Math.max(0.08, z)) * 46 * s;
      const rot = t * 0.4 + i * 0.14;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.strokeStyle = i % 2 === 0 ? rgba(c1, clamp(1 - z) * 0.9) : rgba(c2, clamp(1 - z) * 0.9);
      ctx.lineWidth = (1.5 + (1 - z) * 3) * s;
      const sides = 6;
      ctx.beginPath();
      for (let k = 0; k <= sides; k++) {
        const a = (k / sides) * TAU;
        const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = c1;
    ctx.font = `800 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.badge || '3D WARP • TÚNEL').toUpperCase(), W / 2, H * 0.09);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(38 * s)}px Inter, sans-serif`;
    wrapText(ctx, (cfg.title || 'VELOCIDAD HIPERESPACIAL').toUpperCase(), W * 0.86).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.46 + i * 42 * s);
    });
    drawBottomCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', c2, '#04020a');
  }

  /* ========================================================================
     18. 2D / 3D CEL-SHADING TOON
     ======================================================================== */
  function renderToonCel(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#ffca3a';
    const c2 = cfg.secondary || '#ff595e';
    const ink = '#141414';

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1982c4');
    bg.addColorStop(1, '#0f4c81');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.55);

    // Squash & stretch cel-shaded sphere/character blob
    const bounce = Math.abs(Math.sin(t * 4.2));
    const sx = lerp(1.16, 0.9, bounce);
    const sy = lerp(0.84, 1.12, bounce);
    const cy = H * 0.5 - bounce * 55 * s;

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(W / 2, H * 0.56, 95 * s * (1 - bounce * 0.25), 18 * s, 0, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.translate(W / 2, cy);
    ctx.scale(sx, sy);
    ctx.fillStyle = c1;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7 * s;
    ctx.beginPath();
    ctx.arc(0, 0, 96 * s, 0, TAU);
    ctx.fill();
    // Cel-shadow crescent
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(14 * s, 14 * s, 82 * s, 0.2, Math.PI * 1.1);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 96 * s, 0, TAU);
    ctx.stroke();

    // Expressive toon eyes
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4 * s;
    [-26 * s, 26 * s].forEach((ex) => {
      ctx.beginPath(); ctx.ellipse(ex, -12 * s, 16 * s, 22 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(ex + 3 * s, -10 * s, 7 * s, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff';
    });
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.font = `900 ${Math.round(34 * s)}px Inter, Arial Black, sans-serif`;
    ctx.lineWidth = 8 * s;
    ctx.strokeStyle = ink;
    wrapText(ctx, (cfg.title || 'ESTILO TOON CEL-SHADING').toUpperCase(), W * 0.86).slice(0, 2).forEach((ln, i) => {
      const ty = H * 0.16 + i * 38 * s;
      ctx.strokeText(ln, W / 2, ty);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(ln, W / 2, ty);
    });

    // Comic speech card
    const bw = W * 0.84, bh = 86 * s;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5 * s;
    rr(ctx, W / 2 - bw / 2, H * 0.72, bw, bh, 18 * s);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = ink;
    ctx.font = `900 ${Math.round(20 * s)}px Inter, sans-serif`;
    wrapText(ctx, sc.scene.text || cfg.subtitle, bw - 36 * s).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.72 + 36 * s + i * 24 * s);
    });
  }

  /* ========================================================================
     19. CÓMIC AMERICANO / POP-ART
     ======================================================================== */
  function renderComicPop(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const yellow = cfg.accent || '#ffe600';
    const magenta = cfg.secondary || '#ff2e93';
    const ink = '#111111';

    ctx.fillStyle = yellow;
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.5);

    // Pop-art Ben-Day dots
    ctx.fillStyle = rgba(magenta, 0.22);
    const sp = Math.max(14, Math.round(20 * s));
    for (let x = 0; x < W; x += sp) {
      for (let y = 0; y < H; y += sp) {
        ctx.beginPath(); ctx.arc(x, y, 4 * s, 0, TAU); ctx.fill();
      }
    }

    // Starburst explosion behind title
    const cx = W / 2, cy = H * 0.44;
    const pop = easeOutBack(inv(0, 0.45, sc.localT));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.15);
    ctx.scale(0.85 + 0.2 * pop, 0.85 + 0.2 * pop);
    ctx.beginPath();
    const spikes = 16;
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * TAU;
      const r = (i % 2 === 0 ? 210 : 145) * s;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = magenta;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6 * s;
    ctx.fill(); ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.font = `italic 900 ${Math.round(44 * s)}px Inter, Arial Black, sans-serif`;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 8 * s;
    const burst = ['¡POW!', '¡BOOM!', '¡ZAP!', '¡WOW!'][sc.index % 4];
    ctx.strokeText(burst, cx, cy + 14 * s);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(burst, cx, cy + 14 * s);

    // Top comic header
    ctx.fillStyle = ink;
    ctx.fillRect(0, 0, W, H * 0.12);
    ctx.fillStyle = yellow;
    ctx.font = `900 ${Math.round(24 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'CÓMIC POP-ART').toUpperCase().slice(0, 26), W / 2, H * 0.075);

    // Speech box bottom
    const bw = W * 0.84, bh = 96 * s;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6 * s;
    ctx.fillRect(W / 2 - bw / 2 + 8 * s, H * 0.74 + 8 * s, bw, bh);
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(W / 2 - bw / 2, H * 0.74, bw, bh);
    ctx.strokeRect(W / 2 - bw / 2, H * 0.74, bw, bh);
    ctx.fillStyle = ink;
    ctx.font = `900 ${Math.round(21 * s)}px Inter, sans-serif`;
    wrapText(ctx, (sc.scene.text || cfg.subtitle).toUpperCase(), bw - 34 * s).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.74 + 40 * s + i * 26 * s);
    });
  }

  /* ========================================================================
     20. RETRO VHS / SYNTHWAVE 80s
     ======================================================================== */
  function renderVhsRetro(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const pink = cfg.accent || '#ff007f';
    const cyan = cfg.secondary || '#00f0ff';

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#120428');
    bg.addColorStop(0.55, '#3b0764');
    bg.addColorStop(1, '#07020f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.45);

    // Synthwave striped sun
    const cx = W / 2, hy = H * 0.56;
    const sunR = 135 * s;
    const sunG = ctx.createLinearGradient(0, hy - sunR, 0, hy + 20 * s);
    sunG.addColorStop(0, '#fde047');
    sunG.addColorStop(1, pink);
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, hy - 40 * s, sunR, 0, TAU); ctx.clip();
    ctx.fillStyle = sunG;
    ctx.fillRect(cx - sunR, hy - sunR - 40 * s, sunR * 2, sunR * 2);
    ctx.fillStyle = '#260644';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(cx - sunR, hy - 55 * s + i * 18 * s, sunR * 2, (3 + i * 1.6) * s);
    }
    ctx.restore();

    // Perspective horizon grid
    ctx.fillStyle = '#090314';
    ctx.fillRect(0, hy, W, H - hy);
    ctx.strokeStyle = rgba(cyan, 0.55);
    ctx.lineWidth = 1.5 * s;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 24 * s, hy);
      ctx.lineTo(cx + i * 140 * s, H);
      ctx.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const p = ((i + (t * 2.5) % 1) / 8);
      const y = hy + p * p * (H - hy);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // VHS OSD overlay
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.round(16 * s)}px ui-monospace, monospace`;
    ctx.fillText('PLAY ▶  SP', 28 * s, 46 * s);
    ctx.textAlign = 'right';
    ctx.fillText(`DEC 1986`, W - 28 * s, 46 * s);

    ctx.textAlign = 'center';
    ctx.fillStyle = cyan;
    ctx.font = `italic 900 ${Math.round(36 * s)}px Inter, sans-serif`;
    wrapText(ctx, (cfg.title || 'RETRO SYNTHWAVE').toUpperCase(), W * 0.86).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.16 + i * 40 * s);
    });
    drawBottomCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', pink, '#090314');
  }

  /* ========================================================================
     21. APPLE GLASSMORPHISM / LÍQUIDO
     ======================================================================== */
  function renderLiquidGlass(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#60a5fa';
    const c2 = cfg.secondary || '#c084fc';

    ctx.fillStyle = '#0b1021';
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.45);

    // Floating soft organic aurora orbs
    [
      { x: W * 0.3 + Math.sin(t * 0.8) * 60 * s, y: H * 0.32 + Math.cos(t * 0.6) * 40 * s, r: 210 * s, col: c1 },
      { x: W * 0.72 + Math.cos(t * 0.7) * 50 * s, y: H * 0.62 + Math.sin(t * 0.9) * 50 * s, r: 230 * s, col: c2 },
    ].forEach((o) => {
      const g = ctx.createRadialGradient(o.x, o.y, 10 * s, o.x, o.y, o.r);
      g.addColorStop(0, rgba(o.col, 0.65));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, TAU); ctx.fill();
    });

    // Frosted glass card
    const cw = W * 0.82, ch = H * 0.42;
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2 * s;
    rr(ctx, W / 2 - cw / 2, H * 0.5 - ch / 2, cw, ch, 28 * s);
    ctx.fill(); ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = `600 ${Math.round(14 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.badge || 'DISEÑO GLASS • LÍQUIDO').toUpperCase(), W / 2, H * 0.36);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.round(34 * s)}px Inter, sans-serif`;
    wrapText(ctx, cfg.title || 'Estética Minimalista', cw - 48 * s).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.45 + i * 38 * s);
    });

    ctx.fillStyle = '#dbeafe';
    ctx.font = `500 ${Math.round(19 * s)}px Inter, sans-serif`;
    wrapText(ctx, sc.scene.text || cfg.subtitle, cw - 48 * s).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.59 + i * 24 * s);
    });
  }

  /* ========================================================================
     22. TERMINAL HACKER / MATRIX
     ======================================================================== */
  function renderMatrixTerminal(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const green = cfg.accent || '#22c55e';

    ctx.fillStyle = '#020804';
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.35);

    // Matrix falling binary rain
    ctx.font = `700 ${Math.round(14 * s)}px ui-monospace, monospace`;
    const cols = Math.floor(W / (22 * s));
    for (let c = 0; c < cols; c++) {
      const yHead = ((hash(c * 9.3) * H) + t * (160 + hash(c * 3.7) * 180) * s) % (H + 160 * s);
      for (let k = 0; k < 7; k++) {
        ctx.fillStyle = rgba(green, k === 0 ? 0.85 : (7 - k) * 0.08);
        const ch = hash(c * 13 + k + Math.floor(t * 6)) > 0.5 ? '1' : '0';
        ctx.fillText(ch, c * 22 * s + 6 * s, yHead - k * 18 * s);
      }
    }

    // Terminal window
    const tw = W * 0.86, th = H * 0.44;
    ctx.fillStyle = 'rgba(2, 10, 5, 0.9)';
    ctx.strokeStyle = green;
    ctx.lineWidth = 2 * s;
    rr(ctx, W / 2 - tw / 2, H * 0.5 - th / 2, tw, th, 12 * s);
    ctx.fill(); ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = green;
    ctx.font = `700 ${Math.round(15 * s)}px ui-monospace, monospace`;
    ctx.fillText(`root@synthetiq:~# ./run ${(cfg.title || 'exploit').toLowerCase().slice(0, 16)}`, W / 2 - tw / 2 + 22 * s, H * 0.36);

    const full = String(sc.scene.text || cfg.subtitle || '');
    const typed = full.slice(0, Math.max(1, Math.floor(full.length * clamp(sc.progress * 1.4))));
    const cursor = Math.floor(t * 3) % 2 === 0 ? '█' : ' ';
    ctx.fillStyle = '#dcfce7';
    ctx.font = `700 ${Math.round(22 * s)}px ui-monospace, monospace`;
    wrapText(ctx, `> ${typed}${cursor}`, tw - 44 * s).slice(0, 4).forEach((ln, i) => {
      ctx.fillText(ln, W / 2 - tw / 2 + 22 * s, H * 0.45 + i * 30 * s);
    });
  }

  /* ========================================================================
     23. CUENTA REGRESIVA / TOP 5 RANKING
     ======================================================================== */
  function renderCountdownHook(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#f59e0b';
    const c2 = cfg.secondary || '#ef4444';

    ctx.fillStyle = '#0c0a09';
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.45);

    const num = Math.max(1, sc.count - sc.index);
    const cx = W / 2, cy = H * 0.42, r = 115 * s;

    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 10 * s;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = c1;
    ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (1 - sc.progress) * TAU); ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = c1;
    ctx.font = `900 ${Math.round(92 * s)}px Inter, sans-serif`;
    ctx.fillText(`#${num}`, cx, cy + 32 * s);

    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.round(30 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'TOP CLAVES VIRALES').toUpperCase().slice(0, 26), W / 2, H * 0.14);

    ctx.fillStyle = '#fef3c7';
    ctx.font = `800 ${Math.round(24 * s)}px Inter, sans-serif`;
    wrapText(ctx, sc.scene.text || cfg.subtitle, W * 0.84).slice(0, 3).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.7 + i * 32 * s);
    });
    drawBottomCaption(ctx, W, H, s, cfg.subtitle || '', c2, '#0c0a09');
  }

  /* ========================================================================
     24. CITA EDITORIAL / MINIMAL LUXURY
     ======================================================================== */
  function renderEditorialQuote(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const gold = cfg.accent || '#d4af37';

    ctx.fillStyle = '#f6f2ea';
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.25);

    ctx.textAlign = 'center';
    ctx.fillStyle = rgba(gold, 0.26);
    ctx.font = `900 ${Math.round(200 * s)}px Georgia, serif`;
    ctx.fillText('“', W / 2, H * 0.32);

    const enter = easeOut(inv(0, 0.65, sc.localT));
    ctx.save();
    ctx.globalAlpha = enter;
    ctx.fillStyle = '#18181b';
    ctx.font = `700 ${Math.round(30 * s)}px Georgia, serif`;
    wrapText(ctx, sc.scene.text || cfg.subtitle, W * 0.78).slice(0, 4).forEach((ln, i, arr) => {
      ctx.fillText(ln, W / 2, H * 0.48 + (i - (arr.length - 1) / 2) * 40 * s);
    });
    ctx.restore();

    ctx.fillStyle = gold;
    ctx.fillRect(W / 2 - 45 * s, H * 0.72, 90 * s, 3 * s);
    ctx.fillStyle = '#52525b';
    ctx.font = `700 ${Math.round(14 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.title || 'SYNTHETIQ EDITORIAL').toUpperCase(), W / 2, H * 0.77);
  }

  /* ========================================================================
     25. 3D GLOBO TERRÁQUEO / RED GLOBAL
     ======================================================================== */
  function render3dGlobe(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#00e5ff';
    const c2 = cfg.secondary || '#6366f1';

    ctx.fillStyle = '#040814';
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.4);

    const cx = W / 2, cy = H * 0.49, R = 148 * s;
    // Outer atmosphere glow
    const glow = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.45);
    glow.addColorStop(0, rgba(c1, 0.25));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.45, 0, TAU); ctx.fill();

    // 3D sphere dots (Fibonacci lattice rotated around Y)
    const pts = 180;
    const rot = t * 0.65;
    for (let i = 0; i < pts; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / pts);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i + rot;
      const x = Math.sin(phi) * Math.cos(theta);
      const y = Math.cos(phi);
      const z = Math.sin(phi) * Math.sin(theta);
      if (z > -0.25) {
        const alpha = clamp((z + 0.25) / 1.25);
        ctx.fillStyle = i % 7 === 0 ? rgba(c2, alpha) : rgba(c1, alpha * 0.9);
        ctx.beginPath();
        ctx.arc(cx + x * R, cy + y * R, (1.8 + alpha * 2.2) * s, 0, TAU);
        ctx.fill();
      }
    }

    // Orbiting satellite arc
    ctx.strokeStyle = rgba(c1, 0.5);
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.ellipse(cx, cy, R * 1.24, R * 0.36, -0.25, 0, TAU);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = c1;
    ctx.font = `800 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.badge || '3D GLOBAL • ESCALA MUNDIAL').toUpperCase(), W / 2, H * 0.09);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(34 * s)}px Inter, sans-serif`;
    wrapText(ctx, (cfg.title || 'RED GLOBAL EN VIVO').toUpperCase(), W * 0.86).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.16 + i * 38 * s);
    });
    drawBottomCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', c1, '#040814');
  }

  /* ========================================================================
     26. 3D RANKING / BARRAS EN PERSPECTIVA
     ======================================================================== */
  function render3dBarRace(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#10b981';
    const c2 = cfg.secondary || '#38bdf8';

    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.4);

    const bars = [
      { label: 'Q1', val: 0.38, col: c2 },
      { label: 'Q2', val: 0.56, col: c2 },
      { label: 'Q3', val: 0.74, col: c1 },
      { label: 'Q4', val: 0.96, col: c1 },
    ];
    const p = easeOut(inv(0, 1.1, sc.localT));
    const baseY = H * 0.68;
    const startX = W * 0.18;
    const stepX = (W * 0.64) / 4;
    const bw = 54 * s;
    const d = 16 * s;

    bars.forEach((b, i) => {
      const h = Math.max(18 * s, 260 * s * b.val * p * (1 + 0.03 * Math.sin(t * 3 + i)));
      const x = startX + i * stepX;
      const y = baseY - h;

      // Front face
      ctx.fillStyle = b.col;
      ctx.fillRect(x, y, bw, h);
      // Top 3D face
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x + d, y - d);
      ctx.lineTo(x + bw + d, y - d); ctx.lineTo(x + bw, y);
      ctx.closePath(); ctx.fill();
      // Right 3D face
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.moveTo(x + bw, y); ctx.lineTo(x + bw + d, y - d);
      ctx.lineTo(x + bw + d, baseY - d); ctx.lineTo(x + bw, baseY);
      ctx.closePath(); ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${Math.round(14 * s)}px ui-monospace, monospace`;
      ctx.fillText(b.label, x + bw / 2, baseY + 26 * s);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = c1;
    ctx.font = `800 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.badge || '3D ANALÍTICA • CRECIMIENTO').toUpperCase(), W / 2, H * 0.09);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(34 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'CRECIMIENTO 3D').toUpperCase().slice(0, 24), W / 2, H * 0.16);
    drawBottomCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', c1, '#070b14');
  }

  /* ========================================================================
     27. 3D TARJETA PRODUCTO / TILTED MOCKUP
     ======================================================================== */
  function render3dCardShowcase(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#6366f1';
    const c2 = cfg.secondary || '#00e5ff';

    const bg = ctx.createRadialGradient(W / 2, H * 0.45, 20 * s, W / 2, H * 0.45, Math.max(W, H) * 0.7);
    bg.addColorStop(0, rgba(c1, 0.25));
    bg.addColorStop(1, '#05070e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.45);

    const tilt = Math.sin(t * 1.6) * 0.08;
    const cw = 360 * s, ch = 220 * s;
    ctx.save();
    ctx.translate(W / 2, H * 0.48 + Math.sin(t * 2.2) * 8 * s);
    ctx.transform(1, tilt, -tilt * 0.6, 0.96, 0, 0);

    const grad = ctx.createLinearGradient(-cw / 2, -ch / 2, cw / 2, ch / 2);
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    ctx.shadowColor = c2;
    ctx.shadowBlur = 32 * s;
    ctx.fillStyle = grad;
    rr(ctx, -cw / 2, -ch / 2, cw, ch, 22 * s);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Specular shine sweep
    const sx = ((t * 180 * s) % (cw * 1.6)) - cw * 0.8;
    ctx.save();
    ctx.beginPath(); rr(ctx, -cw / 2, -ch / 2, cw, ch, 22 * s); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(sx, -ch); ctx.lineTo(sx + 50 * s, -ch);
    ctx.lineTo(sx - 20 * s, ch); ctx.lineTo(sx - 70 * s, ch);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = `900 ${Math.round(22 * s)}px Inter, sans-serif`;
    ctx.fillText('SYNTHETIQ PRO', -cw / 2 + 26 * s, -ch / 2 + 44 * s);
    ctx.font = `700 ${Math.round(14 * s)}px ui-monospace, monospace`;
    ctx.fillText('EDITION · 3D PASS', -cw / 2 + 26 * s, ch / 2 - 26 * s);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(34 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'LANZAMIENTO PRO').toUpperCase().slice(0, 24), W / 2, H * 0.16);
    drawBottomCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', c2, '#05070e');
  }

  /* ========================================================================
     28. ANIME SHONEN / AURA DE ENERGÍA
     ======================================================================== */
  function renderAnimeShonen(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const aura = cfg.accent || '#38bdf8';
    const bolt = cfg.secondary || '#facc15';

    ctx.fillStyle = '#080514';
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.55);

    // Rising ki aura particles
    for (let i = 0; i < 32; i++) {
      const px = W * (0.1 + 0.8 * hash(i * 4.9));
      const py = H - ((t * (220 + hash(i * 8.1) * 260) * s + hash(i * 3.3) * H) % H);
      ctx.fillStyle = i % 3 === 0 ? bolt : rgba(aura, 0.75);
      ctx.fillRect(px, py, 4 * s, (16 + hash(i * 2.1) * 28) * s);
    }

    // Electric lightning arcs
    ctx.strokeStyle = bolt;
    ctx.lineWidth = 3 * s;
    for (let b = 0; b < 3; b++) {
      ctx.beginPath();
      let lx = W * (0.25 + b * 0.25), ly = H * 0.25;
      ctx.moveTo(lx, ly);
      for (let k = 0; k < 5; k++) {
        lx += (hash(k * 7 + Math.floor(t * 14) + b) - 0.5) * 70 * s;
        ly += 52 * s;
        ctx.lineTo(lx, ly);
      }
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.font = `italic 900 ${Math.round(40 * s)}px Inter, Arial Black, sans-serif`;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 8 * s;
    wrapText(ctx, (cfg.title || 'PODER DESATADO').toUpperCase(), W * 0.86).slice(0, 2).forEach((ln, i) => {
      ctx.strokeText(ln, W / 2, H * 0.48 + i * 44 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(ln, W / 2, H * 0.48 + i * 44 * s);
    });
    drawBottomCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', bolt, '#080514');
  }

  /* ========================================================================
     29. BREAKING NEWS / NOTICIERO TV
     ======================================================================== */
  function renderNewsBreaking(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const red = cfg.accent || '#dc2626';

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(1, '#1e293b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.72);

    // LIVE badge top-left
    ctx.fillStyle = red;
    rr(ctx, 28 * s, 32 * s, 112 * s, 36 * s, 6 * s);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.round(15 * s)}px Inter, sans-serif`;
    ctx.fillText('● EN VIVO', 84 * s, 56 * s);

    // Breaking News Lower Third
    const boxY = H * 0.68;
    ctx.fillStyle = red;
    ctx.fillRect(0, boxY, W, 42 * s);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.round(18 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.badge || 'ÚLTIMA HORA • FLASH INFORMATIVO').toUpperCase(), 28 * s, boxY + 27 * s);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, boxY + 42 * s, W, 130 * s);
    ctx.fillStyle = '#0f172a';
    ctx.font = `900 ${Math.round(28 * s)}px Inter, sans-serif`;
    wrapText(ctx, (sc.scene.text || cfg.title || 'NOTICIA EN DESARROLLO').toUpperCase(), W - 56 * s).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, 28 * s, boxY + 86 * s + i * 34 * s);
    });

    // Scrolling bottom ticker
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, H - 46 * s, W, 46 * s);
    ctx.fillStyle = '#facc15';
    ctx.font = `700 ${Math.round(15 * s)}px ui-monospace, monospace`;
    const ticker = `  ///  ${(cfg.subtitle || cfg.title || 'ACTUALIZACIÓN EN TIEMPO REAL').toUpperCase()}  ///  `;
    const off = -((t * 110 * s) % (W * 0.9));
    ctx.fillText(ticker.repeat(4), off, H - 17 * s);
  }

  /* ========================================================================
     30. SAAS LAUNCH / PRODUCT HUNT REEL
     ======================================================================== */
  function renderSaasLaunch(ctx, W, H, rawT, cfg) {
    const t = stepTime(rawT, cfg.fpsMode);
    const sc = getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#6366f1';
    const c2 = cfg.secondary || '#10b981';

    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, W, H);
    drawSceneImageLayer(ctx, W, H, sc, 0.35);

    // Mock browser window
    const mw = W * 0.84, mh = H * 0.44;
    const mx = W / 2 - mw / 2, my = H * 0.28;
    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2 * s;
    rr(ctx, mx, my, mw, mh, 16 * s);
    ctx.fill(); ctx.stroke();

    // Traffic lights
    ['#ef4444', '#f59e0b', '#10b981'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(mx + (22 + i * 18) * s, my + 20 * s, 5 * s, 0, TAU); ctx.fill();
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.round(30 * s)}px Inter, sans-serif`;
    wrapText(ctx, cfg.title || 'Tu App en Producción', mw - 44 * s).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, my + 110 * s + i * 36 * s);
    });

    // Animated CTA button + moving cursor
    const bw = 220 * s, bh = 52 * s;
    ctx.fillStyle = c1;
    rr(ctx, W / 2 - bw / 2, my + mh - 96 * s, bw, bh, 12 * s);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${Math.round(16 * s)}px Inter, sans-serif`;
    ctx.fillText('EMPEZAR GRATIS →', W / 2, my + mh - 64 * s);

    // Floating cursor
    const cx = W / 2 + Math.sin(t * 2.2) * 70 * s;
    const cy = my + mh - 66 * s + Math.cos(t * 2.2) * 18 * s;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(cx + 16 * s, cy + 12 * s); ctx.lineTo(cx + 6 * s, cy + 20 * s);
    ctx.closePath(); ctx.fill();

    drawBottomCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', c2, '#09090b');
  }

  function drawBottomCaption(ctx, W, H, s, text, accent, bg) {
    if (!text) return;
    ctx.save();
    ctx.font = `700 ${Math.round(15 * s)}px Inter, sans-serif`;
    const maxW = W * 0.86;
    const tw = Math.min(maxW, ctx.measureText(text).width + 34 * s);
    ctx.fillStyle = rgba(bg, 0.84);
    ctx.strokeStyle = rgba(accent, 0.4);
    ctx.lineWidth = 1.5 * s;
    rr(ctx, W / 2 - tw / 2, H * 0.915, tw, 36 * s, 999);
    ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#EAF3FF';
    ctx.fillText(text.slice(0, 52), W / 2, H * 0.915 + 23 * s);
    ctx.restore();
  }

  /* ========================================================================
     CATÁLOGO OFICIAL DE ESTILOS
     ======================================================================== */
  const STYLES = [
    {
      id: 'ui-thriller',
      name: 'UI-Thriller / Black Mirror',
      code: 'ESTILO 01',
      category: 'narrativo',
      categoryLabel: 'Narrativo',
      desc: 'Smartphone 3D flotante, terminal de alertas, radar GPS y glitches cromáticos. Ideal para misterios, noticias y suspenso digital.',
      tags: ['Suspenso', 'Tecnología', 'Radar HUD'],
      defaultConfig: {
        badge: 'UI-THRILLER • BLACK MIRROR',
        title: 'La Transferencia Fantasma',
        subtitle: 'Tu cuenta recibió un pago que no deberías ver',
        aspect: '9:16',
        accent: '#00f5d4',
        secondary: '#ff3b5c',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Saldo detectado sin respaldo bancario', dur: 4 },
          { text: 'Llamada oculta: no respondas al número', dur: 4 },
          { text: 'Señal rastreada en tiempo real', dur: 4 },
        ],
      },
      presets: [
        ['#00f5d4', '#ff3b5c'],
        ['#38bdf8', '#f59e0b'],
        ['#a78bfa', '#ec4899'],
      ],
      render: renderUiThriller,
    },
    {
      id: 'manga-cinetico',
      name: 'Manga Cinético (Tinta + Rojo)',
      code: 'ESTILO 02',
      category: 'comic',
      categoryLabel: 'Cómic / Cine',
      desc: 'Papel off-white, trama halftone, viñetas diagonales, líneas de velocidad y onomatopeyas gigantes de alto impacto.',
      tags: ['Alto impacto', 'Cómic', 'Storytelling'],
      defaultConfig: {
        badge: 'MANGA CINÉTICO • TINTA + ROJO',
        title: 'El Piso 14',
        subtitle: 'Nadie sube después de medianoche',
        aspect: '9:16',
        accent: '#ff1e38',
        secondary: '#0d0d0d',
        fpsMode: 'twos',
        scenes: [
          { text: 'Una carpeta roja cayó del ascensor', dur: 4 },
          { text: 'Las líneas de velocidad lo cambiaron todo', dur: 4 },
          { text: 'La verdad estaba detrás de la puerta', dur: 4 },
        ],
      },
      presets: [
        ['#ff1e38', '#0d0d0d'],
        ['#f97316', '#0d0d0d'],
        ['#2563eb', '#0d0d0d'],
      ],
      render: renderMangaCinetico,
    },
    {
      id: 'spiderverse-25d',
      name: 'Spider-Verse 2.5D',
      code: 'ESTILO 03',
      category: 'comic',
      categoryLabel: 'Cómic / Cine',
      desc: 'Aberración cromática Cyan + Magenta, lluvia estilizada y animación a 12 fps ("on twos") con estética de película animada.',
      tags: ['On Twos', 'Aberración', 'Neón'],
      defaultConfig: {
        badge: 'SPIDER-VERSE 2.5D • ON TWOS',
        title: 'Salto Dimensional',
        subtitle: 'Animación con alma de cómic urbano',
        aspect: '9:16',
        accent: '#00f0ff',
        secondary: '#ff007f',
        fpsMode: 'twos',
        scenes: [
          { text: 'No era un fallo en la matriz...', dur: 4 },
          { text: 'Eran dos mundos chocando al mismo ritmo', dur: 4 },
          { text: 'Prepárate para dar el salto', dur: 4 },
        ],
      },
      presets: [
        ['#00f0ff', '#ff007f'],
        ['#facc15', '#ec4899'],
        ['#4ade80', '#7c3aed'],
      ],
      render: renderSpiderverse,
    },
    {
      id: 'cyber-hud',
      name: 'Cyber-HUD Showcase',
      code: 'ESTILO 04',
      category: 'tech',
      categoryLabel: 'Tech / Data',
      desc: 'Red neuronal interactiva, marquee kinética de fondo, anillos orbitales y HUD técnico estilo Brain × AGY.',
      tags: ['HUD', 'IA / Agentes', 'Loop 60fps'],
      defaultConfig: {
        badge: 'SYNTHETIQ BRAIN × AGY',
        title: 'Motion Code Engine',
        subtitle: 'Diseño procedimental en tiempo real',
        aspect: '9:16',
        accent: '#00f0ff',
        secondary: '#7c3aed',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Red de nodos sincronizada en vivo', dur: 4 },
          { text: 'Render determinista listo para exportar', dur: 4 },
          { text: 'Reutilizable en cualquier capítulo', dur: 4 },
        ],
      },
      presets: [
        ['#00f0ff', '#7c3aed'],
        ['#10b981', '#3b82f6'],
        ['#f43f5e', '#8b5cf6'],
      ],
      render: renderCyberHud,
    },
    {
      id: 'keynote-data',
      name: 'Keynote Data / Dark-Tech',
      code: 'ESTILO 05',
      category: 'tech',
      categoryLabel: 'Tech / Data',
      desc: 'Estética keynote oscura inspirada en NVIDIA y Apple: glow radial, contadores gigantes y gráficos de barras animados.',
      tags: ['Datos', 'Negocios', 'Keynote'],
      defaultConfig: {
        badge: 'KEYNOTE DATA • DARK-TECH',
        title: 'La Guerra de los Chips',
        subtitle: 'Los números que están cambiando la IA',
        aspect: '9:16',
        accent: '#76b900',
        secondary: '#3ff0ff',
        fpsMode: 'smooth',
        scenes: [
          { text: '550B parámetros corriendo en un nuevo ciclo', dur: 4 },
          { text: 'Hasta 5x más velocidad en inferencia real', dur: 4 },
          { text: 'El futuro ya se ejecuta en local', dur: 4 },
        ],
      },
      presets: [
        ['#76b900', '#3ff0ff'],
        ['#38bdf8', '#818cf8'],
        ['#f59e0b', '#ef4444'],
      ],
      render: renderKeynoteData,
    },
    {
      id: 'cine-hibrido',
      name: 'Cine Híbrido + Motion Code',
      code: 'ESTILO 06',
      category: 'narrativo',
      categoryLabel: 'Narrativo',
      desc: 'Atmósfera cinematográfica con zoom Ken Burns, barras anamórficas, timecode REC y tipografía editorial elegante.',
      tags: ['Cinemático', 'Documental', 'Editorial'],
      defaultConfig: {
        badge: 'CINE HÍBRIDO • REC MASTER',
        title: 'Arquitectura del Futuro',
        subtitle: 'Cuando el código se vuelve dirección de arte',
        aspect: '16:9',
        accent: '#ffb021',
        secondary: '#3ff0ff',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Cada escena respira con cámara en movimiento', dur: 4 },
          { text: 'Capas de profundidad + tipografía editorial', dur: 4 },
          { text: 'Listo para mezclar con voz y banda sonora', dur: 4 },
        ],
      },
      presets: [
        ['#ffb021', '#3ff0ff'],
        ['#ff4d78', '#7c3aed'],
        ['#e2e8f0', '#00f0ff'],
      ],
      render: renderCineHibrido,
    },
    {
      id: 'archivo-nautico',
      name: 'Archivo Náutico / Anime Lore',
      code: 'ESTILO 07',
      category: 'narrativo',
      categoryLabel: 'Narrativo',
      desc: 'Anillos cartográficos y brújula en rotación sobre azul marino profundo con acento dorado. Ideal para teorías, anime y lore épico.',
      tags: ['Anime Lore', 'Cartografía', 'Dorado'],
      defaultConfig: {
        badge: 'ARCHIVO GRAND LINE • LORE',
        title: 'El Legado Oculto',
        subtitle: 'Una promesa que cruza eras',
        aspect: '9:16',
        accent: '#f5c542',
        secondary: '#38bdf8',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Todo empezó antes de lo que imaginabas', dur: 4 },
          { text: 'Un objeto heredado entre leyendas', dur: 4 },
          { text: '¿Quién será el próximo portador?', dur: 4 },
        ],
      },
      presets: [
        ['#f5c542', '#38bdf8'],
        ['#fb7185', '#f5c542'],
        ['#34d399', '#38bdf8'],
      ],
      render: renderArchivoNautico,
    },
    {
      id: 'codigo-mente',
      name: 'Código Mente / Psicología',
      code: 'ESTILO 08',
      category: 'tech',
      categoryLabel: 'Tech / Data',
      desc: 'Ondas EEG sinápticas, anillo de cuenta regresiva de 72 horas y paleta cyan/violeta para psicología, hábitos y mente humana.',
      tags: ['Psicología', 'EEG', 'Reloj 72H'],
      defaultConfig: {
        badge: 'CÓDIGO OCULTO DE LA MENTE',
        title: 'La Trampa de las 72 Horas',
        subtitle: 'Por qué tu cerebro pospone lo importante',
        aspect: '9:16',
        accent: '#00f0ff',
        secondary: '#a855f7',
        fpsMode: 'smooth',
        scenes: [
          { text: 'La dopamina te engaña en las primeras horas', dur: 4 },
          { text: 'Tu mente confunde urgencia con progreso', dur: 4 },
          { text: 'Rompe el ciclo antes de las 72 horas', dur: 4 },
        ],
      },
      presets: [
        ['#00f0ff', '#a855f7'],
        ['#22d3ee', '#f43f5e'],
        ['#4ade80', '#6366f1'],
      ],
      render: renderCodigoMente,
    },
    {
      id: 'expedientes-cosmos',
      name: 'Expedientes del Cosmos (IMAX)',
      code: 'ESTILO 09',
      category: 'comic',
      categoryLabel: 'Cómic / Cine',
      desc: 'Agujero negro con disco de acreción giratorio, campo de estrellas y atmósfera IMAX para ciencia, espacio y misterios cósmicos.',
      tags: ['Espacio', 'IMAX', 'Ciencia'],
      defaultConfig: {
        badge: 'EXPEDIENTES DEL COSMOS • IMAX',
        title: 'Horizonte de Eventos',
        subtitle: 'Un viaje solo de ida fuera del tiempo',
        aspect: '9:16',
        accent: '#ff9f1c',
        secondary: '#38bdf8',
        fpsMode: 'smooth',
        scenes: [
          { text: 'La gravedad dobla la luz y frena tu reloj', dur: 4 },
          { text: '5 segundos aquí son 100 años en la Tierra', dur: 4 },
          { text: 'Más allá del horizonte no existe retorno', dur: 4 },
        ],
      },
      presets: [
        ['#ff9f1c', '#38bdf8'],
        ['#a78bfa', '#00f0ff'],
        ['#fb7185', '#fbbf24'],
      ],
      render: renderExpedientesCosmos,
    },
    {
      id: 'sabias-que',
      name: '¿Sabías Qué? Pop-Ciencia',
      code: 'ESTILO 10',
      category: 'narrativo',
      categoryLabel: 'Narrativo',
      desc: 'Tarjetas dinámicas con efecto pop, partículas cristalinas y badges de datos curiosos diseñados para contenido educativo viral.',
      tags: ['Viral', 'Educativo', 'Datos Pop'],
      defaultConfig: {
        badge: '¿SABÍAS QUÉ...? • CIENCIA',
        title: 'Lluvia de Diamantes',
        subtitle: 'Lo que pasa dentro de Neptuno y Urano',
        aspect: '9:16',
        accent: '#00f0ff',
        secondary: '#f59e0b',
        fpsMode: 'smooth',
        scenes: [
          { text: 'En Neptuno y Urano llueven diamantes reales', dur: 4 },
          { text: 'La presión extrema comprime el carbono puro', dur: 4 },
          { text: 'Cristales gigantes caen miles de kilómetros', dur: 4 },
        ],
      },
      presets: [
        ['#00f0ff', '#f59e0b'],
        ['#a855f7', '#00f0ff'],
        ['#10b981', '#facc15'],
      ],
      render: renderSabiasQue,
    },
    {
      id: 'micho-glowup',
      name: 'Glow-Up / Día 1 (Estilo Micho)',
      code: 'ESTILO 11',
      category: 'personajes',
      categoryLabel: 'Personajes / Humor',
      desc: 'Formato diario de transformación y humor con sticker "DÍA 1", barra de XP, checklist de hábitos, toast tipo WhatsApp y subtítulos amarillos.',
      tags: ['Glow-Up', 'Día 1', 'Personaje', 'Viral'],
      defaultConfig: {
        badge: 'DÍA 01 • GLOW-UP',
        title: 'Ordenando Mi Vida',
        subtitle: 'Hoy sí empezamos en serio',
        aspect: '9:16',
        accent: '#ffe042',
        secondary: '#25d366',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Abrir las cortinas y despertar', dur: 3.5 },
          { text: 'Ducha helada + cambio de actitud', dur: 3.5 },
          { text: 'Ordenar la pieza y lavar la ropa', dur: 3.5 },
          { text: 'Meta cumplida · Vamos por el Día 2', dur: 3.5 },
        ],
      },
      presets: [
        ['#ffe042', '#25d366'],
        ['#f48fb1', '#3882f6'],
        ['#fb923c', '#10b981'],
      ],
      render: renderMichoGlowup,
    },
    {
      id: 'comparison-vs',
      name: 'Comparativa Antes / Después',
      code: 'ESTILO 12',
      category: 'tech',
      categoryLabel: 'Tech / Data',
      desc: 'Gráfico de barras comparativo Antes vs Después con contadores animados y contraste directo (inspirado en reactvideoeditor/remotion-templates).',
      tags: ['Comparativa', 'Datos', 'Antes/Después'],
      defaultConfig: {
        badge: 'COMPARATIVA • ANTES VS DESPUÉS',
        title: 'El Cambio en Números',
        subtitle: 'Resultados reales en 30 días',
        aspect: '9:16',
        accent: '#00f0ff',
        secondary: '#f43f5e',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Así estabas antes de automatizar', dur: 3.5 },
          { text: 'Así cambia tu velocidad con código', dur: 3.5 },
          { text: '3x más producción sin subir costos', dur: 3.5 },
        ],
      },
      presets: [
        ['#00f0ff', '#f43f5e'],
        ['#22c55e', '#ef4444'],
        ['#f59e0b', '#6366f1'],
      ],
      render: renderComparisonVs,
    },
    {
      id: 'notification-pop',
      name: 'Notificaciones / Chat Pop',
      code: 'ESTILO 13',
      category: 'narrativo',
      categoryLabel: 'Narrativo',
      desc: 'Tarjetas de notificación que entran en cascada con rebote elástico y alertas de color (inspirado en notification-pop).',
      tags: ['Alertas', 'Storytelling', 'Pop'],
      defaultConfig: {
        badge: 'ALERTAS • CHAT EN VIVO',
        title: '3 Avisos Que No Ignoras',
        subtitle: 'Historia contada en notificaciones',
        aspect: '9:16',
        accent: '#3b82f6',
        secondary: '#a855f7',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Nuevo mensaje: "Revisa tu cuenta ahora"', dur: 3.5 },
          { text: 'Alerta: Alguien entró desde otro país', dur: 3.5 },
          { text: 'Último aviso: Tienes 60 segundos', dur: 3.5 },
        ],
      },
      presets: [
        ['#3b82f6', '#a855f7'],
        ['#10b981', '#06b6d4'],
        ['#f43f5e', '#f59e0b'],
      ],
      render: renderNotificationPop,
    },
    {
      id: 'podcast-wave',
      name: 'Podcast / Onda de Voz',
      code: 'ESTILO 14',
      category: 'personajes',
      categoryLabel: 'Personajes / Humor',
      desc: 'Visualizador de ondas de audio en vivo + subtítulos palabra por palabra resaltados (inspirado en sound-wave + text-highlight).',
      tags: ['Podcast', 'Subtítulos', 'Audio'],
      defaultConfig: {
        badge: 'PODCAST • ONDA DE VOZ',
        title: 'La Frase Que Se Hizo Viral',
        subtitle: 'Ideal para clips de voz o entrevistas',
        aspect: '9:16',
        accent: '#3b82f6',
        secondary: '#facc15',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Nadie te dice esto cuando partes desde cero', dur: 3.5 },
          { text: 'La consistencia le gana al talento dormido', dur: 3.5 },
          { text: 'Guarda este clip y aplícalo hoy mismo', dur: 3.5 },
        ],
      },
      presets: [
        ['#3b82f6', '#facc15'],
        ['#00f0ff', '#ff3b5c'],
        ['#a855f7', '#4ade80'],
      ],
      render: renderPodcastWave,
    },
    {
      id: '3d-isometric',
      name: '3D Isométrico / Bloques',
      code: 'ESTILO 15',
      category: '3d',
      categoryLabel: '3D / Espacial',
      desc: 'Torres y cubos 3D isométricos con extrusión en tiempo real y sombreado de 3 caras. Ideal para arquitectura, sistemas y datos.',
      tags: ['3D Real', 'Isométrico', 'Datos'],
      defaultConfig: {
        badge: '3D ISOMÉTRICO • DATA',
        title: 'Arquitectura 3D',
        subtitle: 'Capas escalables en movimiento',
        aspect: '9:16',
        accent: '#38bdf8',
        secondary: '#818cf8',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Cada bloque representa un módulo en vivo', dur: 3.5 },
          { text: 'Extrusión 3D calculada frame a frame', dur: 3.5 },
          { text: 'Listo para exportar a MP4 nativo', dur: 3.5 },
        ],
      },
      presets: [['#38bdf8', '#818cf8'], ['#00f0ff', '#10b981'], ['#f59e0b', '#ec4899']],
      render: render3dIsometric,
    },
    {
      id: '3d-cyber-core',
      name: '3D Núcleo Orbital',
      code: 'ESTILO 16',
      category: '3d',
      categoryLabel: '3D / Espacial',
      desc: 'Proyección 3D en perspectiva real con cubo wireframe giratorio y anillos orbitales en profundidad.',
      tags: ['3D Perspectiva', 'Wireframe', 'IA'],
      defaultConfig: {
        badge: '3D WEBGL LOOK • NÚCLEO',
        title: 'Motor 3D en Tiempo Real',
        subtitle: 'Geometría espacial sin plugins',
        aspect: '9:16',
        accent: '#00f0ff',
        secondary: '#a855f7',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Proyección 3D pura en Canvas', dur: 3.5 },
          { text: 'Órbitas sincronizadas a la voz', dur: 3.5 },
          { text: 'Cambia colores y texto al instante', dur: 3.5 },
        ],
      },
      presets: [['#00f0ff', '#a855f7'], ['#22c55e', '#38bdf8'], ['#f43f5e', '#facc15']],
      render: render3dCyberCore,
    },
    {
      id: '3d-tunnel',
      name: '3D Túnel Infinito / Warp',
      code: 'ESTILO 17',
      category: '3d',
      categoryLabel: '3D / Espacial',
      desc: 'Túnel hexagonal 3D en perspectiva que vuela hacia la cámara con ritmo acelerado.',
      tags: ['3D Túnel', 'Velocidad', 'Hook'],
      defaultConfig: {
        badge: '3D WARP • TÚNEL',
        title: 'Velocidad Hiperespacial',
        subtitle: 'Retención visual desde el segundo 0',
        aspect: '9:16',
        accent: '#00f0ff',
        secondary: '#ff007f',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Entra directo al tema sin rodeos', dur: 3 },
          { text: 'Profundidad 3D continua en loop', dur: 3.5 },
          { text: 'Remata con tu llamada a la acción', dur: 3.5 },
        ],
      },
      presets: [['#00f0ff', '#ff007f'], ['#facc15', '#7c3aed'], ['#4ade80', '#06b6d4']],
      render: render3dTunnel,
    },
    {
      id: 'toon-cel',
      name: '2D / 3D Cel-Shading Toon',
      code: 'ESTILO 18',
      category: 'comic',
      categoryLabel: 'Cómic / Toon',
      desc: 'Personaje toon con contorno grueso, sombreado cel-shading y animación squash-and-stretch expresiva.',
      tags: ['Toon', 'Cel-Shading', 'Cartoon'],
      defaultConfig: {
        badge: 'TOON • CEL-SHADING',
        title: 'Estilo Toon Expresivo',
        subtitle: 'Animación cartoon con rebote vivo',
        aspect: '9:16',
        accent: '#ffca3a',
        secondary: '#ff595e',
        fpsMode: 'smooth',
        scenes: [
          { text: '¡Hola! Así se cuenta una historia con carisma', dur: 3.5 },
          { text: 'Colores vibrantes y contorno tipo serie', dur: 3.5 },
          { text: 'Ideal para explicar ideas difíciles fácil', dur: 3.5 },
        ],
      },
      presets: [['#ffca3a', '#ff595e'], ['#4ade80', '#38bdf8'], ['#f472b6', '#818cf8']],
      render: renderToonCel,
    },
    {
      id: 'comic-pop',
      name: 'Cómic Americano / Pop-Art',
      code: 'ESTILO 19',
      category: 'comic',
      categoryLabel: 'Cómic / Toon',
      desc: 'Estética pop-art amarillo y magenta con puntos Ben-Day, explosiones ¡POW! y viñetas de impacto.',
      tags: ['Pop-Art', 'Cómic', 'Explosivo'],
      defaultConfig: {
        badge: 'CÓMIC • POP-ART',
        title: 'Impacto Total',
        subtitle: 'Cada corte golpea como historieta',
        aspect: '9:16',
        accent: '#ffe600',
        secondary: '#ff2e93',
        fpsMode: 'twos',
        scenes: [
          { text: 'Esto detiene el scroll al instante', dur: 3 },
          { text: 'Explosión visual + onomatopeya', dur: 3.5 },
          { text: 'Comenta cuál fue tu parte favorita', dur: 3.5 },
        ],
      },
      presets: [['#ffe600', '#ff2e93'], ['#00e5ff', '#ff3b5c'], ['#a3e635', '#7c3aed']],
      render: renderComicPop,
    },
    {
      id: 'vhs-retro',
      name: 'Retro VHS / Synthwave 80s',
      code: 'ESTILO 20',
      category: 'narrativo',
      categoryLabel: 'Narrativo',
      desc: 'Atardecer synthwave con grilla 3D en perspectiva, sol rayado de los 80 y HUD de cinta VHS PLAY.',
      tags: ['VHS', 'Synthwave', 'Retro 80s'],
      defaultConfig: {
        badge: 'VHS • SYNTHWAVE 80S',
        title: 'Crónicas Retro',
        subtitle: 'Nostalgia ochentera con grilla infinita',
        aspect: '9:16',
        accent: '#ff007f',
        secondary: '#00f0ff',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Volvamos al año donde todo empezó', dur: 3.5 },
          { text: 'Estética analog-digital lista para Reels', dur: 3.5 },
          { text: 'Guarda este episodio retro', dur: 3.5 },
        ],
      },
      presets: [['#ff007f', '#00f0ff'], ['#f59e0b', '#ec4899'], ['#a855f7', '#38bdf8']],
      render: renderVhsRetro,
    },
    {
      id: 'liquid-glass',
      name: 'Apple Glassmorphism / Líquido',
      code: 'ESTILO 21',
      category: 'tech',
      categoryLabel: 'Tech / Data',
      desc: 'Orbes aurora suaves y tarjetas de vidrio esmerilado con tipografía limpia estilo lanzamiento Apple.',
      tags: ['Glass', 'Minimal', 'Producto'],
      defaultConfig: {
        badge: 'DISEÑO GLASS • LÍQUIDO',
        title: 'Presentación Premium',
        subtitle: 'Limpio, moderno y elegante',
        aspect: '9:16',
        accent: '#60a5fa',
        secondary: '#c084fc',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Menos ruido visual, más claridad', dur: 3.5 },
          { text: 'Perfecto para SaaS, apps y marcas', dur: 3.5 },
          { text: 'Pruébalo gratis hoy mismo', dur: 3.5 },
        ],
      },
      presets: [['#60a5fa', '#c084fc'], ['#34d399', '#38bdf8'], ['#f472b6', '#fbbf24']],
      render: renderLiquidGlass,
    },
    {
      id: 'matrix-terminal',
      name: 'Terminal Hacker / Matrix',
      code: 'ESTILO 22',
      category: 'tech',
      categoryLabel: 'Tech / Data',
      desc: 'Lluvia binaria verde fósforo y ventana de consola escribiendo comandos en vivo con cursor parpadeante.',
      tags: ['Hacker', 'Código', 'Terminal'],
      defaultConfig: {
        badge: 'TERMINAL • MATRIX',
        title: 'Modo Código Puro',
        subtitle: 'Para tutoriales, devs y ciberseguridad',
        aspect: '9:16',
        accent: '#22c55e',
        secondary: '#00f0ff',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Iniciando secuencia automatizada...', dur: 3.5 },
          { text: 'Así ejecutas el flujo en 3 segundos', dur: 3.5 },
          { text: 'Acceso concedido · Siguiente nivel', dur: 3.5 },
        ],
      },
      presets: [['#22c55e', '#00f0ff'], ['#00f0ff', '#a855f7'], ['#f59e0b', '#ef4444']],
      render: renderMatrixTerminal,
    },
    {
      id: 'countdown-hook',
      name: 'Cuenta Regresiva / Top 5',
      code: 'ESTILO 23',
      category: 'social',
      categoryLabel: 'Social / Viral',
      desc: 'Ranking dinámico (#3, #2, #1) con anillo de tiempo urgente para listas virales, tips y tops.',
      tags: ['Top 5', 'Ranking', 'Retención'],
      defaultConfig: {
        badge: 'RANKING • TOP VIRAL',
        title: 'Top 3 Claves Que Funcionan',
        subtitle: 'El #1 es el que más cambia todo',
        aspect: '9:16',
        accent: '#f59e0b',
        secondary: '#ef4444',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Empieza con un hook visual claro en 2s', dur: 3.5 },
          { text: 'Cambia de escena antes que baje la atención', dur: 3.5 },
          { text: 'Cierra pidiendo el siguiente capítulo', dur: 3.5 },
        ],
      },
      presets: [['#f59e0b', '#ef4444'], ['#00f0ff', '#7c3aed'], ['#10b981', '#facc15']],
      render: renderCountdownHook,
    },
    {
      id: 'editorial-quote',
      name: 'Cita Editorial / Minimal',
      code: 'ESTILO 24',
      category: 'social',
      categoryLabel: 'Social / Viral',
      desc: 'Papel crema de revista de lujo, tipografía serif editorial y acentos dorados para frases, libros y marca personal.',
      tags: ['Editorial', 'Frases', 'Lujo'],
      defaultConfig: {
        badge: 'EDITORIAL • SERIF',
        title: 'Ideas Que Perduran',
        subtitle: 'Estética limpia de alto valor',
        aspect: '9:16',
        accent: '#d4af37',
        secondary: '#18181b',
        fpsMode: 'smooth',
        scenes: [
          { text: 'La claridad siempre vence a la complejidad.', dur: 4 },
          { text: 'Construye sistemas que trabajen por ti.', dur: 4 },
          { text: 'Guarda esta idea para tu próximo proyecto.', dur: 4 },
        ],
      },
      presets: [['#d4af37', '#18181b'], ['#e11d48', '#18181b'], ['#2563eb', '#18181b']],
      render: renderEditorialQuote,
    },
    {
      id: '3d-globe',
      name: '3D Globo Terráqueo / Red Global',
      code: 'ESTILO 25',
      category: '3d',
      categoryLabel: '3D / Espacial',
      desc: 'Esfera 3D de puntos Fibonacci en rotación continua con órbita satelital. Ideal para escala mundial y SaaS.',
      tags: ['3D Globo', 'Global', 'Tech'],
      defaultConfig: {
        badge: '3D GLOBAL • ESCALA MUNDIAL',
        title: 'Red Global en Vivo',
        subtitle: 'Listo para usuarios en todo el mundo',
        aspect: '9:16',
        accent: '#00e5ff',
        secondary: '#6366f1',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Conecta audiencias en cualquier idioma', dur: 3.5 },
          { text: 'Render nativo en el navegador', dur: 3.5 },
          { text: 'Escala global sin servidores caros', dur: 3.5 },
        ],
      },
      presets: [['#00e5ff', '#6366f1'], ['#10b981', '#38bdf8'], ['#f59e0b', '#ec4899']],
      render: render3dGlobe,
    },
    {
      id: '3d-bar-race',
      name: '3D Ranking / Barras Perspectiva',
      code: 'ESTILO 26',
      category: '3d',
      categoryLabel: '3D / Espacial',
      desc: 'Gráfico de barras 3D extruidas en perspectiva con sombreado de caras para mostrar crecimiento.',
      tags: ['3D Barras', 'Ranking', 'KPIs'],
      defaultConfig: {
        badge: '3D ANALÍTICA • CRECIMIENTO',
        title: 'Crecimiento 3D',
        subtitle: 'Tus métricas con impacto visual',
        aspect: '9:16',
        accent: '#10b981',
        secondary: '#38bdf8',
        fpsMode: 'smooth',
        scenes: [
          { text: 'De cero a escala comercial en 4 pasos', dur: 3.5 },
          { text: 'Visualización 3D calculada en vivo', dur: 3.5 },
          { text: 'Exporta tu reporte en MP4 al instante', dur: 3.5 },
        ],
      },
      presets: [['#10b981', '#38bdf8'], ['#f59e0b', '#ef4444'], ['#a855f7', '#00e5ff']],
      render: render3dBarRace,
    },
    {
      id: '3d-card-showcase',
      name: '3D Tarjeta Producto / Mockup',
      code: 'ESTILO 27',
      category: '3d',
      categoryLabel: '3D / Espacial',
      desc: 'Tarjeta 3D flotante inclinada en perspectiva con destello especular metálico para lanzamientos.',
      tags: ['3D Mockup', 'Producto', 'Lanzamiento'],
      defaultConfig: {
        badge: '3D MOCKUP • LANZAMIENTO',
        title: 'Lanzamiento Pro',
        subtitle: 'Presenta tu producto como marca global',
        aspect: '9:16',
        accent: '#6366f1',
        secondary: '#00e5ff',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Diseño comercial de alto impacto', dur: 3.5 },
          { text: 'Brillo especular y perspectiva 3D', dur: 3.5 },
          { text: 'Pruébalo en tu propio negocio', dur: 3.5 },
        ],
      },
      presets: [['#6366f1', '#00e5ff'], ['#f43f5e', '#f59e0b'], ['#10b981', '#06b6d4']],
      render: render3dCardShowcase,
    },
    {
      id: 'anime-shonen',
      name: 'Anime Shonen / Aura Energía',
      code: 'ESTILO 28',
      category: 'comic',
      categoryLabel: 'Cómic / Toon',
      desc: 'Partículas de ki subiendo, rayos eléctricos animados y tipografía shonen de alto voltaje.',
      tags: ['Anime', 'Shonen', 'Energía'],
      defaultConfig: {
        badge: 'ANIME SHONEN • POWER UP',
        title: 'Poder Desatado',
        subtitle: 'Aura, rayos y ritmo explosivo',
        aspect: '9:16',
        accent: '#38bdf8',
        secondary: '#facc15',
        fpsMode: 'smooth',
        scenes: [
          { text: 'El nivel acaba de superar el límite', dur: 3.5 },
          { text: 'Rayos y aura generados por código', dur: 3.5 },
          { text: '¿Listo para el próximo episodio?', dur: 3.5 },
        ],
      },
      presets: [['#38bdf8', '#facc15'], ['#ef4444', '#f59e0b'], ['#a855f7', '#00f0ff']],
      render: renderAnimeShonen,
    },
    {
      id: 'news-breaking',
      name: 'Breaking News / Noticiero TV',
      code: 'ESTILO 29',
      category: 'social',
      categoryLabel: 'Social / Viral',
      desc: 'Lower-third de noticiero EN VIVO con cinta inferior en movimiento y titular de última hora.',
      tags: ['Noticias', 'En Vivo', 'Ticker'],
      defaultConfig: {
        badge: 'ÚLTIMA HORA • FLASH INFORMATIVO',
        title: 'Noticia en Desarrollo',
        subtitle: 'Actualización de último minuto',
        aspect: '9:16',
        accent: '#dc2626',
        secondary: '#facc15',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Esto acaba de cambiar las reglas del juego', dur: 3.5 },
          { text: 'Los datos confirman el impacto global', dur: 3.5 },
          { text: 'Sigue atento al próximo reporte', dur: 3.5 },
        ],
      },
      presets: [['#dc2626', '#facc15'], ['#2563eb', '#00f0ff'], ['#ea580c', '#ffffff']],
      render: renderNewsBreaking,
    },
    {
      id: 'saas-launch',
      name: 'SaaS Launch / Product Hunt',
      code: 'ESTILO 30',
      category: 'tech',
      categoryLabel: 'Tech / Data',
      desc: 'Ventana de app moderna con cursor animado, botón CTA y estética limpia de lanzamiento global.',
      tags: ['SaaS', 'Product Hunt', 'Startup'],
      defaultConfig: {
        badge: 'SAAS LAUNCH • DEMO',
        title: 'Tu App en Producción',
        subtitle: 'Convierte visitantes en clientes',
        aspect: '9:16',
        accent: '#6366f1',
        secondary: '#10b981',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Crea videos pro sin editar a mano', dur: 3.5 },
          { text: 'Conecta tu propia IA o Brain Harness', dur: 3.5 },
          { text: 'Empieza gratis en segundos', dur: 3.5 },
        ],
      },
      presets: [['#6366f1', '#10b981'], ['#00e5ff', '#7c3aed'], ['#f43f5e', '#6366f1']],
      render: renderSaasLaunch,
    },
  ];

  const ASPECT_DIMS = {
    '9:16': { w: 720, h: 1280 },
    '1:1': { w: 900, h: 900 },
    '16:9': { w: 1280, h: 720 },
  };

  const CUSTOM_STYLES_KEY = 'synthetiq_mc_custom_styles_v1';

  function loadCustomStyles() {
    try {
      const raw = localStorage.getItem(CUSTOM_STYLES_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveCustomStyles(arr) {
    try {
      localStorage.setItem(CUSTOM_STYLES_KEY, JSON.stringify(arr));
    } catch {}
  }

  function getAllStyles() {
    const customs = loadCustomStyles().map((c) => {
      const base = STYLES.find((s) => s.id === c.baseEngine) || STYLES[0];
      return {
        ...c,
        isCustom: true,
        presets: c.presets || [[c.defaultConfig.accent, c.defaultConfig.secondary], ...base.presets.slice(0, 2)],
        render: base.render,
      };
    });
    return [...STYLES, ...customs];
  }

  function registerCustomStyle(spec) {
    const base = STYLES.find((s) => s.id === spec.baseEngine) || STYLES[0];
    const id = spec.id || `custom-${Date.now().toString(36)}`;
    const catMap = {
      narrativo: 'Narrativo',
      tech: 'Tech / Data',
      comic: 'Cómic / Cine',
      personajes: 'Personajes / Humor',
    };
    const category = catMap[spec.category] ? spec.category : base.category;
    const entry = {
      id,
      name: String(spec.name || 'Estilo Clonado').slice(0, 40),
      code: 'CLONADO',
      category,
      categoryLabel: catMap[category] || 'Personalizado',
      desc: String(spec.desc || `Estilo clonado usando motor ${base.name}.`).slice(0, 140),
      tags: Array.isArray(spec.tags) && spec.tags.length ? spec.tags.slice(0, 3) : ['Clonado', 'IA'],
      baseEngine: base.id,
      blueprint: spec.blueprint || null,
      defaultConfig: {
        ...JSON.parse(JSON.stringify(base.defaultConfig)),
        badge: String(spec.badge || spec.name || 'ESTILO CLONADO').toUpperCase(),
        title: String(spec.title || 'Mi Nuevo Estilo'),
        subtitle: String(spec.subtitle || 'Creado con IA en Motion Code Studio'),
        aspect: spec.aspect || '9:16',
        accent: spec.accent || base.defaultConfig.accent,
        secondary: spec.secondary || base.defaultConfig.secondary,
        fpsMode: spec.fpsMode || base.defaultConfig.fpsMode || 'smooth',
        scenes: Array.isArray(spec.scenes) && spec.scenes.length ? spec.scenes : base.defaultConfig.scenes,
      },
    };

    const existing = loadCustomStyles().filter((x) => x.id !== entry.id);
    existing.unshift(entry);
    saveCustomStyles(existing);
    return getStyleById(entry.id);
  }

  function getStyleById(id) {
    const all = getAllStyles();
    return all.find((s) => s.id === id) || STYLES[0];
  }

  function renderFrame(ctx, W, H, t, styleId, cfg) {
    const style = getStyleById(styleId);
    ctx.save();
    style.render(ctx, W, H, t, cfg);
    ctx.restore();
  }

  global.MC_ENGINES = {
    STYLES,
    ASPECT_DIMS,
    getAllStyles,
    registerCustomStyle,
    getStyleById,
    getTotalDuration,
    getActiveScene,
    renderFrame,
  };
})(window);
