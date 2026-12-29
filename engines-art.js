/* ==========================================================================
   SYNTHETIQ MOTION CODE STUDIO — 20 ART, 2.5D, CRAFT & CARTOON ENGINES
   Inspirados en animation-styles & Claude-Mascot-Style-Gallery.
   Cada estilo tiene su propio medio visual (pizarra, papel 2.5D, vitral,
   ukiyo-e, pixel art, plastilina, PCB, bauhaus, etc.) reconocible en 1 frame.
   ========================================================================== */
(function (global) {
  'use strict';

  const E = global.MC_ENGINES;
  if (!E) return;

  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const inv = (a, b, v) => clamp((v - a) / Math.max(0.0001, b - a));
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
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function wrapText(ctx, text, maxWidth) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    if (!words.length) return [''];
    const lines = [];
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = cur + ' ' + words[i];
      if (ctx.measureText(test).width <= maxWidth) cur = test;
      else { lines.push(cur); cur = words[i]; }
    }
    lines.push(cur);
    return lines;
  }

  /* 47. PIZARRA BLANCA / WHITEBOARD */
  function renderWhiteboard(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#fcfcfc';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 10 * s;
    ctx.strokeRect(8 * s, 8 * s, W - 16 * s, H - 16 * s);

    const p = easeOut(inv(0, 1.2, sc.localT));
    // Hand-drawn marker circle & arrow
    ctx.strokeStyle = cfg.accent || '#2563eb';
    ctx.lineWidth = 6 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(W / 2, H * 0.44, 110 * s, -Math.PI / 2, -Math.PI / 2 + TAU * p);
    ctx.stroke();

    // Red marker underline
    ctx.strokeStyle = cfg.secondary || '#ef4444';
    ctx.beginPath();
    ctx.moveTo(W * 0.2, H * 0.25);
    ctx.lineTo(lerp(W * 0.2, W * 0.8, p), H * 0.25);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.font = `800 ${Math.round(32 * s)}px "Comic Sans MS", Inter, sans-serif`;
    ctx.fillText((cfg.title || 'IDEA EN PIZARRA').slice(0, 24), W / 2, H * 0.21);

    ctx.fillStyle = '#1e293b';
    ctx.font = `700 ${Math.round(22 * s)}px "Comic Sans MS", Inter, sans-serif`;
    wrapText(ctx, sc.scene.text || cfg.subtitle, W * 0.8).slice(0, 3).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.7 + i * 30 * s);
    });
  }

  /* 48. PIZARRA TIZA / CHALKBOARD */
  function renderChalkboard(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#163326';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 18 * s;
    ctx.strokeRect(0, 0, W, H);

    // Chalk dust speckles
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let i = 0; i < 60; i++) {
      ctx.fillRect(hash(i * 3.1) * W, hash(i * 7.7) * H, 4 * s, 4 * s);
    }

    const p = easeOut(inv(0, 1.1, sc.localT));
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.88)';
    ctx.lineWidth = 4 * s;
    ctx.setLineDash([8 * s, 6 * s]);
    ctx.strokeRect(W * 0.16, H * 0.34, W * 0.68 * p, 180 * s);
    ctx.setLineDash([]);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8fafc';
    ctx.font = `800 ${Math.round(32 * s)}px Georgia, serif`;
    ctx.fillText((cfg.title || 'CLASE EN TIZA').slice(0, 24), W / 2, H * 0.2);

    ctx.fillStyle = '#fde047';
    ctx.font = `700 ${Math.round(22 * s)}px Georgia, serif`;
    wrapText(ctx, sc.scene.text || cfg.subtitle, W * 0.78).slice(0, 3).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.44 + i * 30 * s);
    });
  }

  /* 49. PLANO TÉCNICO / BLUEPRINT */
  function renderBlueprint(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#0a3d7a';
    ctx.fillRect(0, 0, W, H);

    const step = 36 * s;
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    const cx = W / 2, cy = H * 0.48;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5 * s;
    ctx.strokeRect(cx - 120 * s, cy - 120 * s, 240 * s, 240 * s);
    ctx.beginPath(); ctx.arc(cx, cy, 85 * s, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 150 * s, cy); ctx.lineTo(cx + 150 * s, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - 150 * s); ctx.lineTo(cx, cy + 150 * s); ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#bae6fd';
    ctx.font = `700 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText(`REV 0${sc.index + 1} · SCALE 1:1`, cx, cy + 155 * s);
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.round(30 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.title || 'BLUEPRINT').toUpperCase().slice(0, 22), cx, H * 0.14);
    ctx.font = `600 ${Math.round(18 * s)}px ui-monospace, monospace`;
    wrapText(ctx, sc.scene.text || cfg.subtitle, W * 0.82).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, cx, H * 0.8 + i * 24 * s);
    });
  }

  /* 50. GRABADO JAPONÉS / UKIYO-E */
  function renderUkiyoe(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#efe6d2';
    ctx.fillRect(0, 0, W, H);

    // Vermilion sun
    ctx.fillStyle = '#d1493f';
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.36, 92 * s, 0, TAU); ctx.fill();

    // Stylized mountain
    ctx.fillStyle = '#2b3a4a';
    ctx.beginPath();
    ctx.moveTo(W * 0.12, H * 0.62);
    ctx.lineTo(W * 0.5, H * 0.38);
    ctx.lineTo(W * 0.88, H * 0.62);
    ctx.closePath(); ctx.fill();

    // Stylized waves
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = k % 2 === 0 ? '#1d4e89' : '#2a6f97';
      ctx.beginPath();
      const y0 = H * (0.62 + k * 0.09);
      ctx.moveTo(0, H);
      ctx.lineTo(0, y0);
      for (let x = 0; x <= W; x += 24) {
        ctx.lineTo(x, y0 + Math.sin(x * 0.025 + rawT * 2 + k) * 18 * s);
      }
      ctx.lineTo(W, H);
      ctx.closePath(); ctx.fill();
    }

    // Red hanko seal
    ctx.fillStyle = '#c81e1e';
    ctx.fillRect(W - 74 * s, 40 * s, 38 * s, 68 * s);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#1f2937';
    ctx.font = `900 ${Math.round(30 * s)}px Georgia, serif`;
    ctx.fillText((cfg.title || 'ARTE UKIYO-E').toUpperCase().slice(0, 22), W / 2, H * 0.14);
    ctx.fillStyle = '#fef3c7';
    ctx.font = `700 ${Math.round(20 * s)}px Georgia, serif`;
    wrapText(ctx, sc.scene.text || cfg.subtitle, W * 0.82).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.86 + i * 26 * s);
    });
  }

  /* 51. VITRAL GÓTICO / STAINED GLASS */
  function renderStainedGlass(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const cols = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899'];
    const cw = W / 4, ch = H / 6;
    for (let gx = 0; gx < 4; gx++) {
      for (let gy = 0; gy < 6; gy++) {
        const pulse = 0.72 + 0.28 * Math.sin(rawT * 2 + gx + gy);
        ctx.fillStyle = cols[(gx * 3 + gy + sc.index) % cols.length];
        ctx.globalAlpha = pulse;
        ctx.fillRect(gx * cw, gy * ch, cw, ch);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#111111';
        ctx.lineWidth = 8 * s;
        ctx.strokeRect(gx * cw, gy * ch, cw, ch);
      }
    }
    // Center medallion
    ctx.fillStyle = 'rgba(17,17,17,0.85)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 6 * s;
    rr(ctx, W * 0.1, H * 0.36, W * 0.8, H * 0.24, 24 * s);
    ctx.fill(); ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.round(30 * s)}px Georgia, serif`;
    ctx.fillText((cfg.title || 'VITRAL DE LUZ').toUpperCase().slice(0, 22), W / 2, H * 0.45);
    ctx.fillStyle = '#fde68a';
    ctx.font = `700 ${Math.round(18 * s)}px Georgia, serif`;
    ctx.fillText(String(sc.scene.text || cfg.subtitle).slice(0, 38), W / 2, H * 0.53);
  }

  /* 52. ART DÉCO / GATSBY 1920 */
  function renderArtDeco(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const gold = cfg.accent || '#d4af37';
    ctx.fillStyle = '#0c0c0f';
    ctx.fillRect(0, 0, W, H);

    // Sunburst geometric fan
    ctx.save();
    ctx.translate(W / 2, H * 0.5);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2 * s;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU + rawT * 0.12;
      ctx.globalAlpha = 0.26;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * W, Math.sin(a) * H); ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = gold;
    ctx.lineWidth = 4 * s;
    ctx.strokeRect(28 * s, 28 * s, W - 56 * s, H - 56 * s);
    ctx.strokeRect(42 * s, 42 * s, W - 84 * s, H - 84 * s);

    ctx.textAlign = 'center';
    ctx.fillStyle = gold;
    ctx.font = `900 ${Math.round(36 * s)}px Georgia, serif`;
    wrapText(ctx, (cfg.title || 'ART DÉCO 1920').toUpperCase(), W * 0.78).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.44 + i * 42 * s);
    });
    ctx.fillStyle = '#fef3c7';
    ctx.font = `600 ${Math.round(18 * s)}px Georgia, serif`;
    ctx.fillText(String(sc.scene.text || cfg.subtitle).slice(0, 40), W / 2, H * 0.62);
  }

  /* 53. PIXEL ART 8-BIT / RPG */
  function renderPixelRpg(ctx, W, H, rawT, cfg) {
    const t = Math.floor(rawT * 8) / 8;
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(0, 0, W, H);

    // Pixel grass ground
    const px = Math.round(18 * s);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, H * 0.64, W, px * 2);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, H * 0.64 + px * 2, W, H);

    // Bouncing pixel coin/heart sprite
    const jump = Math.abs(Math.sin(t * 5)) * 28 * s;
    const sx = W / 2, sy = H * 0.5 - jump;
    ctx.fillStyle = '#facc15';
    ctx.fillRect(sx - 2 * px, sy - 2 * px, 4 * px, 4 * px);
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(sx - px, sy - px, 2 * px, 2 * px);

    // RPG Dialogue Box
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6 * s;
    ctx.fillRect(28 * s, H * 0.72, W - 56 * s, 140 * s);
    ctx.strokeRect(28 * s, H * 0.72, W - 56 * s, 140 * s);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#facc15';
    ctx.font = `900 ${Math.round(24 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.title || 'QUEST 8-BIT').toUpperCase().slice(0, 20), W / 2, H * 0.16);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.round(19 * s)}px ui-monospace, monospace`;
    wrapText(ctx, sc.scene.text || cfg.subtitle, W - 100 * s).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.79 + i * 28 * s);
    });
  }

  /* 54. PAPEL RECORTADO 2.5D / DIORAMA */
  function renderPaperCutout(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 0, W, H);

    const layers = [
      { y: 0.48, col: '#fb7185', amp: 24 },
      { y: 0.60, col: '#818cf8', amp: 18 },
      { y: 0.72, col: '#312e81', amp: 12 },
    ];
    layers.forEach((ly, i) => {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 18 * s;
      ctx.shadowOffsetY = -6 * s;
      ctx.fillStyle = ly.col;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 30) {
        const yy = H * ly.y + Math.sin(x * 0.012 + rawT * (0.8 + i * 0.3) + i) * ly.amp * s;
        ctx.lineTo(x, yy);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#1e1b4b';
    ctx.font = `900 ${Math.round(34 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'DIORAMA 2.5D').toUpperCase().slice(0, 22), W / 2, H * 0.22);
    ctx.fillStyle = '#fef3c7';
    ctx.font = `700 ${Math.round(20 * s)}px Inter, sans-serif`;
    ctx.fillText(String(sc.scene.text || cfg.subtitle).slice(0, 38), W / 2, H * 0.85);
  }

  /* 55. PLASTILINA 3D / CLAYMATION */
  function renderClaymation(ctx, W, H, rawT, cfg) {
    const t = Math.floor(rawT * 10) / 10; // Authentic stop-motion 10fps
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(0, 0, W, H);

    const cx = W / 2, cy = H * 0.48 + Math.sin(t * 4) * 14 * s;
    const grad = ctx.createRadialGradient(cx - 30 * s, cy - 35 * s, 12 * s, cx, cy, 125 * s);
    grad.addColorStop(0, '#fb7185');
    grad.addColorStop(1, '#be123c');
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = 24 * s;
    ctx.shadowOffsetY = 16 * s;
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(cx, cy, 108 * s, 0, TAU); ctx.fill();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#451a03';
    ctx.font = `900 ${Math.round(32 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'CLAYMATION 3D').toUpperCase().slice(0, 22), W / 2, H * 0.16);
    ctx.fillStyle = '#78350f';
    ctx.font = `800 ${Math.round(20 * s)}px Inter, sans-serif`;
    ctx.fillText(String(sc.scene.text || cfg.subtitle).slice(0, 38), W / 2, H * 0.78);
  }

  /* 56. BLOQUES TOY / 3D STUDS */
  function renderBrickToy(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(0, 0, W, H);

    const bricks = [
      { y: 0.56, col: '#ef4444' },
      { y: 0.46, col: '#facc15' },
      { y: 0.36, col: '#2563eb' },
    ];
    bricks.forEach((b, i) => {
      const p = easeOutBack(inv(i * 0.25, i * 0.25 + 0.5, sc.localT));
      const bw = 200 * s, bh = 58 * s;
      const bx = W / 2 - bw / 2, by = H * b.y - (1 - p) * 140 * s;
      ctx.fillStyle = b.col;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4 * s;
      ctx.fillRect(bx, by, bw, bh); ctx.strokeRect(bx, by, bw, bh);
      // Top studs
      for (let k = 0; k < 4; k++) {
        ctx.fillRect(bx + (20 + k * 46) * s, by - 14 * s, 26 * s, 14 * s);
        ctx.strokeRect(bx + (20 + k * 46) * s, by - 14 * s, 26 * s, 14 * s);
      }
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.font = `900 ${Math.round(32 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'BLOQUES 3D').toUpperCase().slice(0, 22), W / 2, H * 0.14);
    ctx.font = `800 ${Math.round(20 * s)}px Inter, sans-serif`;
    ctx.fillText(String(sc.scene.text || cfg.subtitle).slice(0, 38), W / 2, H * 0.78);
  }

  /* 57. CINE MUDO 1920 / SEPIA */
  function renderSilentFilm(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const flick = 0.92 + 0.08 * Math.sin(rawT * 37);
    ctx.fillStyle = `rgb(${Math.round(28 * flick)}, ${Math.round(22 * flick)}, ${Math.round(16 * flick)})`;
    ctx.fillRect(0, 0, W, H);

    // Film scratches
    ctx.strokeStyle = 'rgba(245, 222, 179, 0.25)';
    ctx.lineWidth = 1.5 * s;
    const sx = hash(Math.floor(rawT * 12)) * W;
    ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, H); ctx.stroke();

    // Ornate intertitle border
    ctx.strokeStyle = '#f5deb3';
    ctx.lineWidth = 4 * s;
    rr(ctx, 40 * s, 40 * s, W - 80 * s, H - 80 * s, 18 * s);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5deb3';
    ctx.font = `italic 700 ${Math.round(30 * s)}px Georgia, serif`;
    wrapText(ctx, `“${sc.scene.text || cfg.title}”`, W * 0.74).slice(0, 4).forEach((ln, i, arr) => {
      ctx.fillText(ln, W / 2, H * 0.5 + (i - (arr.length - 1) / 2) * 38 * s);
    });
  }

  /* 58. BAUHAUS GEOMÉTRICO */
  function renderBauhaus(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#f4f1ea';
    ctx.fillRect(0, 0, W, H);

    const p = easeOut(inv(0, 0.8, sc.localT));
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(W * 0.35, H * 0.42, 84 * s * p, 0, TAU); ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(W * 0.42, H * 0.35, 160 * s * p, 160 * s * p);
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.moveTo(W * 0.25, H * 0.65); ctx.lineTo(W * 0.55, H * 0.42); ctx.lineTo(W * 0.72, H * 0.65);
    ctx.closePath(); ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#111111';
    ctx.font = `900 ${Math.round(34 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'BAUHAUS 1923').toUpperCase().slice(0, 22), W / 2, H * 0.16);
    ctx.font = `700 ${Math.round(19 * s)}px Inter, sans-serif`;
    ctx.fillText(String(sc.scene.text || cfg.subtitle).slice(0, 38), W / 2, H * 0.82);
  }

  /* 59. OP-ART CINÉTICO / ILUSIÓN */
  function renderOpArt(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    const cx = W / 2, cy = H / 2;
    for (let r = 18; r >= 1; r--) {
      ctx.fillStyle = r % 2 === 0 ? '#111111' : '#ffffff';
      ctx.beginPath();
      ctx.arc(cx + Math.sin(rawT * 3 + r * 0.4) * 8 * s, cy, r * 28 * s, 0, TAU);
      ctx.fill();
    }

    ctx.fillStyle = '#ef4444';
    rr(ctx, W * 0.1, H * 0.43, W * 0.8, 92 * s, 12 * s);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.round(24 * s)}px Inter, sans-serif`;
    ctx.fillText(String(sc.scene.text || cfg.title).toUpperCase().slice(0, 32), W / 2, H * 0.43 + 54 * s);
  }

  /* 60. ACUARELA / PINTURA ORGÁNICA */
  function renderWatercolour(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#faf6ef';
    ctx.fillRect(0, 0, W, H);

    const washes = [
      { x: 0.35, y: 0.4, r: 190, col: 'rgba(244, 114, 182, 0.34)' },
      { x: 0.65, y: 0.48, r: 210, col: 'rgba(56, 189, 248, 0.32)' },
      { x: 0.48, y: 0.62, r: 175, col: 'rgba(250, 204, 21, 0.3)' },
    ];
    washes.forEach((w, i) => {
      ctx.fillStyle = w.col;
      ctx.beginPath();
      ctx.arc(W * w.x + Math.sin(rawT + i) * 20 * s, H * w.y, w.r * s, 0, TAU);
      ctx.fill();
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#1e293b';
    ctx.font = `italic 700 ${Math.round(32 * s)}px Georgia, serif`;
    wrapText(ctx, sc.scene.text || cfg.title, W * 0.78).slice(0, 3).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.46 + i * 38 * s);
    });
  }

  /* 61. PLACA PCB / CIRCUITO ELECTRÓNICO */
  function renderCircuitBoard(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3 * s;
    for (let i = 0; i < 8; i++) {
      const y = H * (0.16 + i * 0.1);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W * 0.35, y); ctx.lineTo(W * 0.45, y + 30 * s); ctx.lineTo(W, y + 30 * s); ctx.stroke();
      const px = ((rawT * 220 * s + i * 95 * s) % W);
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(px, px < W * 0.35 ? y : y + 30 * s, 5 * s, 0, TAU); ctx.fill();
    }

    // Center IC chip
    ctx.fillStyle = '#09090b';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4 * s;
    rr(ctx, W * 0.16, H * 0.38, W * 0.68, 160 * s, 12 * s);
    ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#34d399';
    ctx.font = `900 ${Math.round(24 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.title || 'CIRCUITO PCB').toUpperCase().slice(0, 22), W / 2, H * 0.45);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.round(17 * s)}px ui-monospace, monospace`;
    ctx.fillText(String(sc.scene.text || cfg.subtitle).slice(0, 34), W / 2, H * 0.52);
  }

  /* 62. HOLOGRAMA SCI-FI 2.5D */
  function renderHologramHud(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, W, H);

    // Emitter beam
    const g = ctx.createLinearGradient(0, H * 0.78, 0, H * 0.28);
    g.addColorStop(0, 'rgba(0, 240, 255, 0.45)');
    g.addColorStop(1, 'rgba(0, 240, 255, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(W * 0.35, H * 0.78); ctx.lineTo(W * 0.65, H * 0.78);
    ctx.lineTo(W * 0.9, H * 0.24); ctx.lineTo(W * 0.1, H * 0.24);
    ctx.closePath(); ctx.fill();

    // Floating holographic rings
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2.5 * s;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(W / 2, H * (0.4 + i * 0.08) + Math.sin(rawT * 3 + i) * 5 * s, (130 - i * 16) * s, 26 * s, 0, 0, TAU);
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#a5f3fc';
    ctx.font = `900 ${Math.round(30 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.title || 'HOLOGRAMA 2.5D').toUpperCase().slice(0, 22), W / 2, H * 0.2);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.round(18 * s)}px ui-monospace, monospace`;
    ctx.fillText(String(sc.scene.text || cfg.subtitle).slice(0, 38), W / 2, H * 0.86);
  }

  /* 63. STICKER EXPLAINER / CUTOUT */
  function renderStickerPop(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#a7f3d0';
    ctx.fillRect(0, 0, W, H);

    const pop = easeOutBack(inv(0, 0.5, sc.localT));
    ctx.save();
    ctx.translate(W / 2, H * 0.48);
    ctx.rotate(-0.04);
    ctx.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop);
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = 16 * s;
    ctx.shadowOffsetY = 8 * s;
    ctx.fillStyle = '#ffffff';
    rr(ctx, -W * 0.4, -85 * s, W * 0.8, 170 * s, 26 * s);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ff3b5c';
    rr(ctx, -W * 0.36, -68 * s, W * 0.72, 136 * s, 18 * s);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.round(24 * s)}px Inter, sans-serif`;
    wrapText(ctx, sc.scene.text || cfg.title, W * 0.64).slice(0, 3).forEach((ln, i) => {
      ctx.fillText(ln, 0, -10 * s + i * 28 * s);
    });
    ctx.restore();
  }

  /* 64. TEATRO DE SOMBRAS */
  function renderShadowPuppet(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const g = ctx.createRadialGradient(W / 2, H * 0.45, 20 * s, W / 2, H * 0.45, H * 0.65);
    g.addColorStop(0, '#fde047');
    g.addColorStop(0.5, '#ea580c');
    g.addColorStop(1, '#451a03');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Silhouette puppet
    ctx.fillStyle = '#09090b';
    const sway = Math.sin(rawT * 2.5) * 0.06;
    ctx.save();
    ctx.translate(W / 2, H * 0.56);
    ctx.rotate(sway);
    ctx.beginPath(); ctx.arc(0, -105 * s, 46 * s, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-70 * s, 120 * s); ctx.lineTo(-40 * s, -55 * s); ctx.lineTo(40 * s, -55 * s); ctx.lineTo(70 * s, 120 * s); ctx.closePath(); ctx.fill();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef3c7';
    ctx.font = `900 ${Math.round(24 * s)}px Georgia, serif`;
    ctx.fillText(String(sc.scene.text || cfg.title).slice(0, 36), W / 2, H * 0.85);
  }

  /* 65. XILOGRAFÍA / GRABADO TINTA */
  function renderWoodcut(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#f5ebd6';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 3 * s;
    for (let y = 80 * s; y < H * 0.65; y += 16 * s) {
      ctx.beginPath(); ctx.moveTo(48 * s, y); ctx.lineTo(W - 48 * s, y + Math.sin(y * 0.04) * 14 * s); ctx.stroke();
    }
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(48 * s, H * 0.36, W - 96 * s, 170 * s);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5ebd6';
    ctx.font = `900 ${Math.round(26 * s)}px Georgia, serif`;
    wrapText(ctx, (sc.scene.text || cfg.title).toUpperCase(), W - 140 * s).slice(0, 3).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.44 + i * 34 * s);
    });
  }

  /* 66. MEMPHIS 90S / POP DIORAMA */
  function renderMemphis90s(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    ctx.fillStyle = '#c4b5fd';
    ctx.fillRect(0, 0, W, H);

    const shapes = [
      { x: 0.2, y: 0.25, col: '#facc15' },
      { x: 0.8, y: 0.3, col: '#34d399' },
      { x: 0.25, y: 0.76, col: '#fb7185' },
      { x: 0.78, y: 0.75, col: '#38bdf8' },
    ];
    shapes.forEach((sh, i) => {
      ctx.save();
      ctx.translate(W * sh.x, H * sh.y + Math.sin(rawT * 2 + i) * 14 * s);
      ctx.rotate(rawT * (i % 2 === 0 ? 1 : -1));
      ctx.fillStyle = sh.col;
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 4 * s;
      ctx.fillRect(-26 * s, -26 * s, 52 * s, 52 * s);
      ctx.strokeRect(-26 * s, -26 * s, 52 * s, 52 * s);
      ctx.restore();
    });

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 5 * s;
    ctx.fillRect(W * 0.12 + 8 * s, H * 0.4 + 8 * s, W * 0.76, 130 * s);
    ctx.fillRect(W * 0.12, H * 0.4, W * 0.76, 130 * s);
    ctx.strokeRect(W * 0.12, H * 0.4, W * 0.76, 130 * s);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#111111';
    ctx.font = `900 ${Math.round(24 * s)}px Inter, sans-serif`;
    wrapText(ctx, sc.scene.text || cfg.title, W * 0.68).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.47 + i * 30 * s);
    });
  }

  const ART_STYLES = [
    { id: 'art-whiteboard', name: 'Pizarra Blanca / Whiteboard', code: 'ESTILO 47', category: 'narrativo', categoryLabel: 'Narrativo', desc: 'Marcadores azul y rojo dibujando sobre pizarra blanca limpia.', tags: ['Whiteboard', 'Educativo'], defaultConfig: { badge: 'WHITEBOARD', title: 'Idea en Pizarra', subtitle: 'Explicación visual paso a paso', aspect: '9:16', accent: '#2563eb', secondary: '#ef4444', fpsMode: 'smooth', scenes: [{ text: 'Dibuja tu idea en vivo', dur: 3.5 }, { text: 'Clara y directa al grano', dur: 3.5 }] }, presets: [['#2563eb', '#ef4444']], render: renderWhiteboard },
    { id: 'art-chalkboard', name: 'Pizarra Tiza / Chalkboard', code: 'ESTILO 48', category: 'narrativo', categoryLabel: 'Narrativo', desc: 'Pizarra verde escolar clásica con trazos y polvo de tiza.', tags: ['Tiza', 'Clase'], defaultConfig: { badge: 'CHALKBOARD', title: 'Clase en Tiza', subtitle: 'Estilo académico clásico', aspect: '9:16', accent: '#fde047', secondary: '#ffffff', fpsMode: 'smooth', scenes: [{ text: 'Aprende esto en 15 segundos', dur: 3.5 }, { text: 'Guárdalo para repasar', dur: 3.5 }] }, presets: [['#fde047', '#ffffff']], render: renderChalkboard },
    { id: 'art-blueprint', name: 'Plano Técnico / Blueprint', code: 'ESTILO 49', category: 'tech', categoryLabel: 'Tech / Data', desc: 'Plano arquitectónico azul cobalto con retícula blanca y cotas.', tags: ['Blueprint', 'Ingeniería'], defaultConfig: { badge: 'BLUEPRINT', title: 'Plano Maestro', subtitle: 'Diseño técnico de precisión', aspect: '9:16', accent: '#bae6fd', secondary: '#ffffff', fpsMode: 'smooth', scenes: [{ text: 'Arquitectura diseñada desde cero', dur: 3.5 }, { text: 'Escala real 1:1', dur: 3.5 }] }, presets: [['#bae6fd', '#ffffff']], render: renderBlueprint },
    { id: 'art-ukiyoe', name: 'Grabado Japonés / Ukiyo-e', code: 'ESTILO 50', category: 'comic', categoryLabel: 'Cómic / Toon', desc: 'Papel de arroz cálido, sol bermellón, monte y olas estilo Hokusai.', tags: ['Ukiyo-e', 'Arte Japonés'], defaultConfig: { badge: 'UKIYO-E', title: 'Arte Ukiyo-e', subtitle: 'Tradición japonesa en movimiento', aspect: '9:16', accent: '#d1493f', secondary: '#1d4e89', fpsMode: 'smooth', scenes: [{ text: 'La calma antes de la gran ola', dur: 3.5 }, { text: 'Un estilo imposible de confundir', dur: 3.5 }] }, presets: [['#d1493f', '#1d4e89']], render: renderUkiyoe },
    { id: 'art-stained-glass', name: 'Vitral Gótico / Stained Glass', code: 'ESTILO 51', category: 'comic', categoryLabel: 'Cómic / Toon', desc: 'Mosaico de cristales vibrantes con líneas de plomo negras.', tags: ['Vitral', 'Mosaico'], defaultConfig: { badge: 'VITRAL', title: 'Vitral de Luz', subtitle: 'Colores intensos con marco negro', aspect: '9:16', accent: '#fbbf24', secondary: '#ef4444', fpsMode: 'smooth', scenes: [{ text: 'Luz atravesando el color', dur: 3.5 }, { text: 'Impacto visual inmediato', dur: 3.5 }] }, presets: [['#fbbf24', '#ef4444']], render: renderStainedGlass },
    { id: 'art-art-deco', name: 'Art Déco / Gatsby 1920', code: 'ESTILO 52', category: 'narrativo', categoryLabel: 'Narrativo', desc: 'Abanico dorado geométrico sobre negro elegante estilo años 20.', tags: ['Art Déco', 'Dorado'], defaultConfig: { badge: 'ART DÉCO', title: 'Elegancia 1920', subtitle: 'Lujo geométrico clásico', aspect: '9:16', accent: '#d4af37', secondary: '#fef3c7', fpsMode: 'smooth', scenes: [{ text: 'Un clásico que nunca pasa de moda', dur: 3.5 }, { text: 'Ideal para lujo y eventos', dur: 3.5 }] }, presets: [['#d4af37', '#fef3c7']], render: renderArtDeco },
    { id: 'art-pixel-rpg', name: 'Pixel Art 8-Bit / RPG', code: 'ESTILO 53', category: 'personajes', categoryLabel: 'Personajes / Humor', desc: 'Escenario retro 8-bit con sprite saltando y caja de diálogo RPG.', tags: ['Pixel Art', 'Gaming'], defaultConfig: { badge: 'PIXEL RPG', title: 'Quest 8-Bit', subtitle: 'Videojuego retro vivo', aspect: '9:16', accent: '#facc15', secondary: '#16a34a', fpsMode: 'threes', scenes: [{ text: '¡Nuevo nivel desbloqueado!', dur: 3.5 }, { text: 'Recoge todas las monedas', dur: 3.5 }] }, presets: [['#facc15', '#16a34a']], render: renderPixelRpg },
    { id: 'art-paper-cutout', name: 'Papel Recortado 2.5D', code: 'ESTILO 54', category: '3d', categoryLabel: '3D / Espacial', desc: 'Capas de papel de colores con sombras reales creando profundidad 2.5D.', tags: ['2.5D', 'Papercut'], defaultConfig: { badge: 'PAPERCUT 2.5D', title: 'Diorama 2.5D', subtitle: 'Capas de papel con sombra real', aspect: '9:16', accent: '#fb7185', secondary: '#818cf8', fpsMode: 'smooth', scenes: [{ text: 'Profundidad real capa por capa', dur: 3.5 }, { text: 'Suave, cálido y artesanal', dur: 3.5 }] }, presets: [['#fb7185', '#818cf8']], render: renderPaperCutout },
    { id: 'art-claymation', name: 'Plastilina 3D / Claymation', code: 'ESTILO 55', category: '3d', categoryLabel: '3D / Espacial', desc: 'Estética stop-motion 10fps con volumen suave de plastilina.', tags: ['Claymation', 'Stop-Motion'], defaultConfig: { badge: 'CLAYMATION', title: 'Plastilina 3D', subtitle: 'Animación táctil stop-motion', aspect: '9:16', accent: '#fb7185', secondary: '#fde68a', fpsMode: 'twos', scenes: [{ text: 'Hecho como si fuera plastilina real', dur: 3.5 }, { text: 'Carisma en cada fotograma', dur: 3.5 }] }, presets: [['#fb7185', '#fde68a']], render: renderClaymation },
    { id: 'art-brick-toy', name: 'Bloques Toy / 3D Studs', code: 'ESTILO 56', category: '3d', categoryLabel: '3D / Espacial', desc: 'Bloques de juguete 3D encajando desde arriba con colores primarios.', tags: ['3D Toy', 'Bloques'], defaultConfig: { badge: 'TOY BRICKS', title: 'Bloques 3D', subtitle: 'Construye tu mensaje pieza a pieza', aspect: '9:16', accent: '#ef4444', secondary: '#facc15', fpsMode: 'smooth', scenes: [{ text: 'Pieza 1: la base del sistema', dur: 3.5 }, { text: 'Pieza 2: el resultado final', dur: 3.5 }] }, presets: [['#ef4444', '#facc15']], render: renderBrickToy },
    { id: 'art-silent-film', name: 'Cine Mudo 1920 / Sepia', code: 'ESTILO 57', category: 'narrativo', categoryLabel: 'Narrativo', desc: 'Intertítulos sepia con parpadeo antiguo y rayas de celuloide.', tags: ['Cine Mudo', 'Vintage'], defaultConfig: { badge: 'CINE MUDO 1920', title: 'Época Dorada', subtitle: 'Intertítulo clásico', aspect: '9:16', accent: '#f5deb3', secondary: '#1c1917', fpsMode: 'twos', scenes: [{ text: 'En aquel entonces todo era distinto.', dur: 3.5 }, { text: 'Fin del primer acto.', dur: 3.5 }] }, presets: [['#f5deb3', '#1c1917']], render: renderSilentFilm },
    { id: 'art-bauhaus', name: 'Bauhaus Geométrico', code: 'ESTILO 58', category: 'tech', categoryLabel: 'Tech / Data', desc: 'Círculo rojo, cuadrado amarillo y triángulo azul sobre papel museo.', tags: ['Bauhaus', 'Diseño'], defaultConfig: { badge: 'BAUHAUS', title: 'Bauhaus 1923', subtitle: 'Forma, color y proporción pura', aspect: '9:16', accent: '#dc2626', secondary: '#1d4ed8', fpsMode: 'smooth', scenes: [{ text: 'Geometría pura en movimiento', dur: 3.5 }, { text: 'Menos adorno, más fuerza', dur: 3.5 }] }, presets: [['#dc2626', '#1d4ed8']], render: renderBauhaus },
    { id: 'art-opart', name: 'Op-Art Cinético / Ilusión', code: 'ESTILO 59', category: 'social', categoryLabel: 'Social / Viral', desc: 'Ilusión óptica blanco y negro pulsante que hipnotiza al instante.', tags: ['Op-Art', 'Hipnótico'], defaultConfig: { badge: 'OP-ART', title: 'Ilusión Óptica', subtitle: 'Imposible no mirarlo', aspect: '9:16', accent: '#ef4444', secondary: '#111111', fpsMode: 'smooth', scenes: [{ text: 'No apartes la vista del centro', dur: 3.5 }, { text: 'Retención máxima garantizada', dur: 3.5 }] }, presets: [['#ef4444', '#111111']], render: renderOpArt },
    { id: 'art-watercolour', name: 'Acuarela / Pintura Orgánica', code: 'ESTILO 60', category: 'narrativo', categoryLabel: 'Narrativo', desc: 'Manchas suaves de acuarela translúcida sobre papel cálido.', tags: ['Acuarela', 'Artístico'], defaultConfig: { badge: 'ACUARELA', title: 'Arte en Acuarela', subtitle: 'Suavidad y emoción visual', aspect: '9:16', accent: '#f472b6', secondary: '#38bdf8', fpsMode: 'smooth', scenes: [{ text: 'Historias contadas con calma', dur: 3.5 }, { text: 'Textura pintada a mano', dur: 3.5 }] }, presets: [['#f472b6', '#38bdf8']], render: renderWatercolour },
    { id: 'art-circuit-board', name: 'Placa PCB / Circuito', code: 'ESTILO 61', category: 'tech', categoryLabel: 'Tech / Data', desc: 'Placa electrónica verde esmeralda con pulsos dorados viajando por pistas.', tags: ['Hardware', 'PCB'], defaultConfig: { badge: 'CIRCUITO PCB', title: 'Hardware en Vivo', subtitle: 'Señales eléctricas reales', aspect: '9:16', accent: '#34d399', secondary: '#facc15', fpsMode: 'smooth', scenes: [{ text: 'Procesando señal de entrada', dur: 3.5 }, { text: 'Salida optimizada al 100%', dur: 3.5 }] }, presets: [['#34d399', '#facc15']], render: renderCircuitBoard },
    { id: 'art-hologram-hud', name: 'Holograma Sci-Fi 2.5D', code: 'ESTILO 62', category: '3d', categoryLabel: '3D / Espacial', desc: 'Proyección holográfica cian flotando sobre haz de luz.', tags: ['Holograma', 'Sci-Fi'], defaultConfig: { badge: 'HOLOGRAMA', title: 'Proyección 2.5D', subtitle: 'Futuro holográfico en vivo', aspect: '9:16', accent: '#00f0ff', secondary: '#020617', fpsMode: 'smooth', scenes: [{ text: 'Transmitiendo desde el futuro', dur: 3.5 }, { text: 'Proyección lista para exportar', dur: 3.5 }] }, presets: [['#00f0ff', '#020617']], render: renderHologramHud },
    { id: 'art-sticker-pop', name: 'Sticker Explainer / Cutout', code: 'ESTILO 63', category: 'social', categoryLabel: 'Social / Viral', desc: 'Stickers blancos troquelados sobre fondo menta vibrante.', tags: ['Sticker', 'Pop'], defaultConfig: { badge: 'STICKER POP', title: 'Dato en Sticker', subtitle: 'Fresco, rápido y llamativo', aspect: '9:16', accent: '#ff3b5c', secondary: '#a7f3d0', fpsMode: 'smooth', scenes: [{ text: 'Un dato rápido que sí recuerdas', dur: 3.5 }, { text: 'Compártelo en 1 toque', dur: 3.5 }] }, presets: [['#ff3b5c', '#a7f3d0']], render: renderStickerPop },
    { id: 'art-shadow-puppet', name: 'Teatro de Sombras', code: 'ESTILO 64', category: 'personajes', categoryLabel: 'Personajes / Humor', desc: 'Siluetas negras articuladas sobre linterna ámbar cálida.', tags: ['Sombras', 'Cuento'], defaultConfig: { badge: 'TEATRO SOMBRAS', title: 'Fábula de Luz', subtitle: 'Narración teatral en silueta', aspect: '9:16', accent: '#fde047', secondary: '#ea580c', fpsMode: 'smooth', scenes: [{ text: 'Había una vez detrás de la luz...', dur: 3.5 }, { text: 'Y la sombra cobró vida', dur: 3.5 }] }, presets: [['#fde047', '#ea580c']], render: renderShadowPuppet },
    { id: 'art-woodcut', name: 'Xilografía / Grabado Tinta', code: 'ESTILO 65', category: 'comic', categoryLabel: 'Cómic / Toon', desc: 'Trazos tallados en madera sobre pergamino crema.', tags: ['Xilografía', 'Grabado'], defaultConfig: { badge: 'XILOGRAFÍA', title: 'Grabado en Tinta', subtitle: 'Fuerza editorial clásica', aspect: '9:16', accent: '#1c1917', secondary: '#f5ebd6', fpsMode: 'smooth', scenes: [{ text: 'Tallado como libro antiguo', dur: 3.5 }, { text: 'Contraste brutal en tinta', dur: 3.5 }] }, presets: [['#1c1917', '#f5ebd6']], render: renderWoodcut },
    { id: 'art-memphis-90s', name: 'Memphis 90s / Pop Diorama', code: 'ESTILO 66', category: 'social', categoryLabel: 'Social / Viral', desc: 'Figuras flotantes noventeras sobre lavanda con sombras duras.', tags: ['Memphis 90s', 'Pop'], defaultConfig: { badge: 'MEMPHIS 90S', title: 'Vibe Noventero', subtitle: 'Divertido, colorido y dinámico', aspect: '9:16', accent: '#facc15', secondary: '#fb7185', fpsMode: 'smooth', scenes: [{ text: 'El diseño de los 90 volvió con fuerza', dur: 3.5 }, { text: 'Personaliza colores en 1 clic', dur: 3.5 }] }, presets: [['#facc15', '#fb7185']], render: renderMemphis90s },
  ];

  ART_STYLES.forEach((s) => E.STYLES.push(s));
})(window);
