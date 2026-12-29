/* ==========================================================================
   SYNTHETIQ MOTION CODE STUDIO — PRO ENGINES (THREE.JS WEBGL + GSAP + 12 NEW)
   Extiende MC_ENGINES.STYLES con 12 estilos avanzados (31 al 42) incluyendo
   3D WebGL real con Three.js r128, Tipografía Cinética, Gráficos y Chat.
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

  function hexToRgb(hex) {
    const clean = (hex || '#00e5ff').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    const n = parseInt(full, 16);
    return Number.isNaN(n) ? [0, 229, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgba(hex, a) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r},${g},${b},${clamp(a, 0, 1).toFixed(3)})`;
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

  function drawCaption(ctx, W, H, s, text, accent, bg) {
    if (!text) return;
    ctx.save();
    ctx.font = `700 ${Math.round(15 * s)}px Inter, sans-serif`;
    const tw = Math.min(W * 0.86, ctx.measureText(text).width + 34 * s);
    ctx.fillStyle = rgba(bg, 0.86);
    ctx.strokeStyle = rgba(accent, 0.45);
    ctx.lineWidth = 1.5 * s;
    rr(ctx, W / 2 - tw / 2, H * 0.91, tw, 36 * s, 999);
    ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#EAF3FF';
    ctx.fillText(text.slice(0, 52), W / 2, H * 0.91 + 23 * s);
    ctx.restore();
  }

  /* ========================================================================
     SHARED THREE.JS WEBGL OFFSCREEN RENDERER (1 CONTEXT REUSED SAFELY)
     ======================================================================== */
  let _threeState = null;
  function getThreeRenderer(W, H) {
    if (!global.THREE) return null;
    if (!_threeState) {
      try {
        const renderer = new global.THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          preserveDrawingBuffer: true,
        });
        renderer.setPixelRatio(1);
        _threeState = { renderer, scenes: new Map() };
      } catch {
        return null;
      }
    }
    const r = _threeState.renderer;
    const rw = Math.min(W, 720);
    const rh = Math.round((rw / W) * H);
    if (r.domElement.width !== rw || r.domElement.height !== rh) {
      r.setSize(rw, rh, false);
    }
    return _threeState;
  }

  function compositeThree(ctx, W, H, key, setupFn, updateFn) {
    const st = getThreeRenderer(W, H);
    if (!st) return false;
    let entry = st.scenes.get(key);
    if (!entry) {
      entry = setupFn(global.THREE);
      st.scenes.set(key, entry);
    }
    entry.camera.aspect = W / H;
    entry.camera.updateProjectionMatrix();
    updateFn(entry, global.THREE);
    st.renderer.render(entry.scene, entry.camera);
    ctx.drawImage(st.renderer.domElement, 0, 0, W, H);
    return true;
  }

  /* ========================================================================
     31. THREE.JS 3D TORUS KNOT CROMADO
     ======================================================================== */
  function render3dWebglTorus(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#00e5ff';
    const c2 = cfg.secondary || '#a855f7';

    ctx.fillStyle = '#04060e';
    ctx.fillRect(0, 0, W, H);

    const ok = compositeThree(
      ctx, W, H, 'torus',
      (THREE) => {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
        camera.position.z = 5.2;
        const geo = new THREE.TorusKnotGeometry(1.15, 0.36, 120, 20);
        const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.78, roughness: 0.22 });
        const mesh = new THREE.Mesh(geo, mat);
        scene.add(mesh);
        const l1 = new THREE.PointLight(0x00e5ff, 3.2, 20); l1.position.set(3, 3, 4);
        const l2 = new THREE.PointLight(0xa855f7, 3.2, 20); l2.position.set(-3, -3, 3);
        const amb = new THREE.AmbientLight(0xffffff, 0.45);
        scene.add(l1, l2, amb);
        return { scene, camera, mesh, l1, l2 };
      },
      (entry, THREE) => {
        entry.mesh.rotation.x = rawT * 0.7;
        entry.mesh.rotation.y = rawT * 1.05;
        entry.l1.color = new THREE.Color(c1);
        entry.l2.color = new THREE.Color(c2);
      }
    );
    if (!ok) {
      ctx.strokeStyle = c1; ctx.lineWidth = 4 * s;
      ctx.beginPath(); ctx.arc(W / 2, H * 0.48, 120 * s, 0, TAU); ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = c1;
    ctx.font = `800 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.badge || 'THREE.JS WEBGL • 3D CROMO').toUpperCase(), W / 2, H * 0.09);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(34 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'ESCULTURA 3D WEBGL').toUpperCase().slice(0, 24), W / 2, H * 0.16);
    drawCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', c1, '#04060e');
  }

  /* ========================================================================
     32. THREE.JS 3D MALLA TOPOGRÁFICA
     ======================================================================== */
  function render3dWebglTerrain(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#38bdf8';

    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, W, H);

    compositeThree(
      ctx, W, H, 'terrain',
      (THREE) => {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
        camera.position.set(0, 2.2, 4.6);
        camera.lookAt(0, -0.3, 0);
        const geo = new THREE.PlaneGeometry(10, 10, 26, 26);
        geo.rotateX(-Math.PI / 2.2);
        const pos = geo.attributes.position;
        const baseZ = new Float32Array(pos.count);
        for (let i = 0; i < pos.count; i++) baseZ[i] = pos.getY(i);
        const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true });
        const mesh = new THREE.Mesh(geo, mat);
        scene.add(mesh);
        return { scene, camera, mesh, geo, mat, baseZ };
      },
      (entry, THREE) => {
        entry.mat.color = new THREE.Color(c1);
        const pos = entry.geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const z = pos.getZ(i);
          const h = Math.sin(x * 0.9 + rawT * 2.1) * 0.45 + Math.cos(z * 0.9 - rawT * 1.7) * 0.45;
          pos.setY(i, entry.baseZ[i] + h);
        }
        pos.needsUpdate = true;
      }
    );

    ctx.textAlign = 'center';
    ctx.fillStyle = c1;
    ctx.font = `800 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.badge || 'THREE.JS • TERRENO 3D').toUpperCase(), W / 2, H * 0.09);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(34 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'MALLA TOPOGRÁFICA 3D').toUpperCase().slice(0, 24), W / 2, H * 0.16);
    drawCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', c1, '#030712');
  }

  /* ========================================================================
     33. THREE.JS 3D CRISTAL / LOW-POLY
     ======================================================================== */
  function render3dWebglCrystal(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#22d3ee';
    const c2 = cfg.secondary || '#f43f5e';

    ctx.fillStyle = '#070410';
    ctx.fillRect(0, 0, W, H);

    compositeThree(
      ctx, W, H, 'crystal',
      (THREE) => {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
        camera.position.z = 5;
        const geo = new THREE.IcosahedronGeometry(1.45, 0);
        const mat = new THREE.MeshStandardMaterial({
          color: 0xffffff, flatShading: true, metalness: 0.4, roughness: 0.25,
        });
        const mesh = new THREE.Mesh(geo, mat);
        const wire = new THREE.Mesh(
          new THREE.IcosahedronGeometry(1.62, 0),
          new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true })
        );
        scene.add(mesh, wire);
        const l1 = new THREE.PointLight(0x22d3ee, 3.5, 20); l1.position.set(3, 2, 4);
        const l2 = new THREE.PointLight(0xf43f5e, 3.5, 20); l2.position.set(-3, -2, 3);
        scene.add(l1, l2, new THREE.AmbientLight(0xffffff, 0.4));
        return { scene, camera, mesh, wire, l1, l2 };
      },
      (entry, THREE) => {
        entry.mesh.rotation.y = rawT * 0.9;
        entry.mesh.rotation.x = rawT * 0.45;
        entry.wire.rotation.y = -rawT * 0.6;
        entry.wire.material.color = new THREE.Color(c1);
        entry.l1.color = new THREE.Color(c1);
        entry.l2.color = new THREE.Color(c2);
      }
    );

    ctx.textAlign = 'center';
    ctx.fillStyle = c1;
    ctx.font = `800 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.badge || 'THREE.JS • LOW-POLY 3D').toUpperCase(), W / 2, H * 0.09);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(34 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'CRISTAL GEOMÉTRICO').toUpperCase().slice(0, 24), W / 2, H * 0.16);
    drawCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', c2, '#070410');
  }

  /* ========================================================================
     34. 3D DOBLE HÉLICE / BIOTECH
     ======================================================================== */
  function render3dDnaHelix(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#10b981';
    const c2 = cfg.secondary || '#38bdf8';

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#e0f2fe');
    bg.addColorStop(1, '#f8fafc');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const cx = W / 2, startY = H * 0.26, endY = H * 0.78;
    const rungs = 18;
    for (let i = 0; i < rungs; i++) {
      const p = i / (rungs - 1);
      const y = lerp(startY, endY, p);
      const a = p * TAU * 1.6 + rawT * 2.4;
      const x1 = cx + Math.sin(a) * 115 * s;
      const x2 = cx - Math.sin(a) * 115 * s;
      const z = Math.cos(a);

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2.5 * s;
      ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();

      ctx.fillStyle = c1;
      ctx.beginPath(); ctx.arc(x1, y, (6 + z * 3) * s, 0, TAU); ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.arc(x2, y, (6 - z * 3) * s, 0, TAU); ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#0284c7';
    ctx.font = `800 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.badge || '3D BIOTECH • HÉLICE').toUpperCase(), W / 2, H * 0.09);
    ctx.fillStyle = '#0f172a';
    ctx.font = `900 ${Math.round(32 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'ADN DEL SISTEMA').toUpperCase().slice(0, 24), W / 2, H * 0.16);
    drawCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', '#0284c7', '#0f172a');
  }

  /* ========================================================================
     35. SHADER PLASMA / AURORA IRIDESCENTE
     ======================================================================== */
  function renderShaderPlasma(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#ec4899';
    const c2 = cfg.secondary || '#06b6d4';

    ctx.fillStyle = '#070312';
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 4; i++) {
      const ox = W * (0.5 + 0.32 * Math.sin(rawT * (0.6 + i * 0.2) + i * 1.7));
      const oy = H * (0.45 + 0.26 * Math.cos(rawT * (0.5 + i * 0.15) + i * 2.1));
      const rad = (210 + i * 35) * s;
      const g = ctx.createRadialGradient(ox, oy, 10 * s, ox, oy, rad);
      g.addColorStop(0, rgba(i % 2 === 0 ? c1 : c2, 0.55));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(ox, oy, rad, 0, TAU); ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(38 * s)}px Inter, sans-serif`;
    wrapText(ctx, (cfg.title || 'AURORA IRIDESCENTE').toUpperCase(), W * 0.84).slice(0, 3).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.44 + i * 44 * s);
    });
    drawCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', c1, '#070312');
  }

  /* ========================================================================
     36. TIPOGRAFÍA CINÉTICA BRUTALISTA (PALABRAS GIGANTES)
     ======================================================================== */
  function renderKineticTypeSlam(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#facc15';
    const bgCol = sc.index % 2 === 0 ? '#09090b' : '#18181b';

    ctx.fillStyle = bgCol;
    ctx.fillRect(0, 0, W, H);

    const words = String(sc.scene.text || cfg.title || 'ESTO LO CAMBIA TODO').toUpperCase().split(/\s+/).slice(0, 5);
    ctx.textAlign = 'center';
    ctx.font = `900 ${Math.round(64 * s)}px Inter, Arial Black, sans-serif`;
    words.forEach((w, i) => {
      const delay = i * 0.16;
      const p = easeOutBack(inv(delay, delay + 0.35, sc.localT));
      if (p <= 0.01) return;
      ctx.save();
      ctx.translate(W / 2, H * 0.32 + i * 74 * s);
      ctx.scale(0.7 + 0.3 * p, 0.7 + 0.3 * p);
      ctx.globalAlpha = clamp(p * 1.4);
      ctx.fillStyle = i === words.length - 1 ? c1 : '#ffffff';
      ctx.fillText(w, 0, 0);
      ctx.restore();
    });
  }

  /* ========================================================================
     37. CINTA INFINITA / STREETWEAR MARQUEE
     ======================================================================== */
  function renderKineticMarquee(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#a3e635';

    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, W, H);

    const txt = ((cfg.title || 'SYNTHETIQ') + '  //  ').toUpperCase();
    ctx.font = `900 ${Math.round(64 * s)}px Inter, Arial Black, sans-serif`;
    for (let r = 0; r < 6; r++) {
      const y = H * (0.14 + r * 0.145);
      const dir = r % 2 === 0 ? -1 : 1;
      const off = ((rawT * 90 * dir * s) % (W * 0.8));
      if (r % 2 === 0) {
        ctx.fillStyle = r === 2 ? c1 : 'rgba(255,255,255,0.14)';
        ctx.fillText(txt.repeat(4), off - W * 0.5, y);
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 2 * s;
        ctx.strokeText(txt.repeat(4), off - W * 0.5, y);
      }
    }
    drawCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', c1, '#09090b');
  }

  /* ========================================================================
     38. LOWER-THIRD / ENTREVISTA PRO
     ======================================================================== */
  function renderLowerThirdPro(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#3b82f6';

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(1, '#020617');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const p = easeOut(inv(0, 0.5, sc.localT));
    const bx = 36 * s - (1 - p) * 260 * s;
    const by = H * 0.72;
    const bw = W - 72 * s;

    ctx.fillStyle = c1;
    ctx.fillRect(bx, by, 8 * s, 96 * s);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fillRect(bx + 8 * s, by, bw - 8 * s, 96 * s);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.round(24 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'NOMBRE DEL INVITADO').slice(0, 26), bx + 26 * s, by + 40 * s);
    ctx.fillStyle = '#93c5fd';
    ctx.font = `600 ${Math.round(16 * s)}px Inter, sans-serif`;
    ctx.fillText((sc.scene.text || cfg.subtitle || 'Founder & Director Creativo').slice(0, 42), bx + 26 * s, by + 72 * s);
  }

  /* ========================================================================
     39. MÁQUINA DE ESCRIBIR / STORYTELLING
     ======================================================================== */
  function renderTypewriterMinimal(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#f59e0b';

    ctx.fillStyle = '#111317';
    ctx.fillRect(0, 0, W, H);

    const full = String(sc.scene.text || cfg.subtitle || 'Todo empieza con una sola línea...');
    const chars = Math.max(1, Math.floor(full.length * clamp(sc.progress * 1.35)));
    const shown = full.slice(0, chars) + (Math.floor(rawT * 3) % 2 === 0 ? '|' : '');

    ctx.textAlign = 'left';
    ctx.fillStyle = c1;
    ctx.font = `700 ${Math.round(13 * s)}px ui-monospace, monospace`;
    ctx.fillText(`CAP. 0${sc.index + 1} · ${(cfg.title || 'HISTORIA').toUpperCase()}`, 48 * s, H * 0.36);

    ctx.fillStyle = '#f8fafc';
    ctx.font = `700 ${Math.round(26 * s)}px ui-monospace, Consolas, monospace`;
    wrapText(ctx, shown, W - 96 * s).slice(0, 5).forEach((ln, i) => {
      ctx.fillText(ln, 48 * s, H * 0.44 + i * 38 * s);
    });
  }

  /* ========================================================================
     40. GRÁFICO DONUT / PORCENTAJE 360°
     ======================================================================== */
  function renderDonutKpi(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#00e5ff';
    const c2 = cfg.secondary || '#a855f7';

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, W, H);

    const p = easeOut(inv(0, 1.1, sc.localT));
    const pct = [78, 86, 94, 99][sc.index % 4];
    const cx = W / 2, cy = H * 0.47, r = 135 * s;

    ctx.lineWidth = 28 * s;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#e2e8f0';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();

    ctx.strokeStyle = '#2563eb';
    ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (pct / 100) * p * TAU); ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.font = `900 ${Math.round(64 * s)}px Inter, sans-serif`;
    ctx.fillText(`${Math.round(pct * p)}%`, cx, cy + 20 * s);

    ctx.fillStyle = '#7c3aed';
    ctx.font = `800 ${Math.round(14 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.title || 'MÉTRICA CLAVE').toUpperCase().slice(0, 24), cx, H * 0.14);
    drawCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', '#2563eb', '#0f172a');
  }

  /* ========================================================================
     41. GRÁFICO BOLSA / CRYPTO EN VIVO
     ======================================================================== */
  function renderLineStockChart(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const green = cfg.accent || '#10b981';

    ctx.fillStyle = '#050a08';
    ctx.fillRect(0, 0, W, H);

    const p = easeOut(inv(0, 1.4, sc.localT));
    const pts = 20;
    const lx = W * 0.1, rx = W * 0.9, by = H * 0.65, ty = H * 0.3;
    const coords = [];
    for (let i = 0; i < pts; i++) {
      const k = i / (pts - 1);
      const val = 0.2 + 0.65 * k + Math.sin(i * 1.4 + sc.index) * 0.12;
      coords.push([lerp(lx, rx, k), lerp(by, ty, clamp(val))]);
    }
    const maxIdx = Math.max(2, Math.floor(pts * p));

    ctx.beginPath();
    ctx.moveTo(coords[0][0], coords[0][1]);
    for (let i = 1; i < maxIdx; i++) ctx.lineTo(coords[i][0], coords[i][1]);
    ctx.strokeStyle = green;
    ctx.lineWidth = 5 * s;
    ctx.stroke();

    const last = coords[maxIdx - 1];
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(last[0], last[1], 7 * s, 0, TAU); ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = green;
    ctx.font = `900 ${Math.round(42 * s)}px ui-monospace, monospace`;
    ctx.fillText(`+${Math.round(lerp(12, 248, p))}%`, W / 2, H * 0.22);
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${Math.round(22 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'TENDENCIA EN ALZA').toUpperCase().slice(0, 26), W / 2, H * 0.13);
    drawCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', green, '#050a08');
  }

  /* ========================================================================
     42. HISTORIA CHAT / WHATSAPP REAL
     ======================================================================== */
  function renderChatWhatsappStory(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const green = cfg.accent || '#25d366';

    ctx.fillStyle = '#0b141a';
    ctx.fillRect(0, 0, W, H);

    // Header bar
    ctx.fillStyle = '#202c33';
    ctx.fillRect(0, 0, W, 86 * s);
    ctx.fillStyle = green;
    ctx.beginPath(); ctx.arc(48 * s, 44 * s, 20 * s, 0, TAU); ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e9edef';
    ctx.font = `700 ${Math.round(18 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'Chat en Vivo').slice(0, 22), 82 * s, 42 * s);
    ctx.fillStyle = green;
    ctx.font = `500 ${Math.round(13 * s)}px Inter, sans-serif`;
    ctx.fillText('en línea', 82 * s, 64 * s);

    const scenes = cfg.scenes && cfg.scenes.length ? cfg.scenes : [{ text: 'Hola!' }];
    scenes.slice(0, 4).forEach((item, idx) => {
      if (idx > sc.index) return;
      const isRight = idx % 2 === 1;
      const y = 130 * s + idx * 110 * s;
      const bw = W * 0.72, bh = 78 * s;
      const bx = isRight ? W - bw - 26 * s : 26 * s;

      ctx.fillStyle = isRight ? '#005c4b' : '#202c33';
      rr(ctx, bx, y, bw, bh, 14 * s);
      ctx.fill();

      ctx.fillStyle = '#e9edef';
      ctx.font = `600 ${Math.round(16 * s)}px Inter, sans-serif`;
      wrapText(ctx, item.text, bw - 28 * s).slice(0, 2).forEach((ln, li) => {
        ctx.fillText(ln, bx + 14 * s, y + 32 * s + li * 22 * s);
      });
    });
  }

  /* ========================================================================
     43. BARRIO NOVELA / DRAMA TELENOVELA VIRAL
     ======================================================================== */
  function renderBarrioNovela(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const gold = cfg.accent || '#fbbf24';
    const crimson = cfg.secondary || '#dc2626';

    // Warm sunset/telenovela drama gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#450a0a');
    bg.addColorStop(0.5, '#7f1d1d');
    bg.addColorStop(1, '#1c1917');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Dramatic diagonal spotlight
    ctx.fillStyle = rgba(gold, 0.14);
    ctx.beginPath();
    ctx.moveTo(W * 0.1, 0); ctx.lineTo(W * 0.9, 0);
    ctx.lineTo(W * 0.65, H); ctx.lineTo(W * 0.35, H);
    ctx.closePath(); ctx.fill();

    // Telenovela top banner
    ctx.fillStyle = gold;
    rr(ctx, W * 0.16, H * 0.08, W * 0.68, 42 * s, 10 * s);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#450a0a';
    ctx.font = `900 ${Math.round(16 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.badge || 'BARRIO NOVELA • CAPÍTULO DE HOY').toUpperCase(), W / 2, H * 0.08 + 27 * s);

    // Dramatic chapter title
    ctx.fillStyle = '#fef3c7';
    ctx.font = `italic 900 ${Math.round(36 * s)}px Georgia, serif`;
    wrapText(ctx, (cfg.title || '¡TRAICIÓN EN EL PASAJE!').toUpperCase(), W * 0.86).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.21 + i * 40 * s);
    });

    // Two opposing character silhouettes in drama tension
    const bob = Math.sin(rawT * 3) * 4 * s;
    [
      { x: W * 0.32, col: '#1c1917', flip: 1 },
      { x: W * 0.68, col: crimson, flip: -1 },
    ].forEach((ch, idx) => {
      ctx.save();
      ctx.translate(ch.x, H * 0.54 + (idx === sc.index % 2 ? bob : 0));
      ctx.fillStyle = ch.col;
      ctx.strokeStyle = gold;
      ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.arc(0, -68 * s, 44 * s, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-64 * s, 90 * s); ctx.quadraticCurveTo(0, -25 * s, 64 * s, 90 * s);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    // Dramatic dialogue box
    const bw = W * 0.84, bh = 104 * s;
    ctx.fillStyle = '#fffbeb';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 5 * s;
    rr(ctx, W / 2 - bw / 2, H * 0.72, bw, bh, 16 * s);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7f1d1d';
    ctx.font = `900 ${Math.round(21 * s)}px Inter, sans-serif`;
    wrapText(ctx, `“${sc.scene.text || cfg.subtitle}”`, bw - 36 * s).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.72 + 42 * s + i * 28 * s);
    });
  }

  /* ========================================================================
     44. REDDIT / CONFESIÓN VIRAL
     ======================================================================== */
  function renderRedditStory(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const orange = cfg.accent || '#ff4500';

    ctx.fillStyle = '#0b0e11';
    ctx.fillRect(0, 0, W, H);

    // Reddit post card
    const cw = W * 0.86, ch = H * 0.48;
    const cx = W / 2, cy = H * 0.48;
    ctx.fillStyle = '#1a1a1b';
    ctx.strokeStyle = '#343536';
    ctx.lineWidth = 2 * s;
    rr(ctx, cx - cw / 2, cy - ch / 2, cw, ch, 16 * s);
    ctx.fill(); ctx.stroke();

    // Subreddit & upvote pill
    ctx.textAlign = 'left';
    ctx.fillStyle = orange;
    ctx.beginPath(); ctx.arc(cx - cw / 2 + 34 * s, cy - ch / 2 + 36 * s, 14 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d7dadc';
    ctx.font = `700 ${Math.round(14 * s)}px Inter, sans-serif`;
    ctx.fillText(`r/historias_virales · ▲ ${12 + sc.index * 4}.${4 + sc.index}k`, cx - cw / 2 + 58 * s, cy - ch / 2 + 41 * s);

    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${Math.round(24 * s)}px Inter, sans-serif`;
    wrapText(ctx, cfg.title || 'La historia que nadie creyó...', cw - 48 * s).slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, cx - cw / 2 + 24 * s, cy - ch / 2 + 94 * s + i * 30 * s);
    });

    ctx.fillStyle = '#d7dadc';
    ctx.font = `500 ${Math.round(20 * s)}px Inter, sans-serif`;
    wrapText(ctx, sc.scene.text || cfg.subtitle, cw - 48 * s).slice(0, 4).forEach((ln, i) => {
      ctx.fillText(ln, cx - cw / 2 + 24 * s, cy - ch / 2 + 185 * s + i * 28 * s);
    });
  }

  /* ========================================================================
     45. SPLIT-SCREEN RETENCIÓN 50/50
     ======================================================================== */
  function renderBrainrotSplit(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#facc15';
    const c2 = cfg.secondary || '#38bdf8';

    // Top half: Clean bright story card
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H * 0.5);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ef4444';
    ctx.font = `900 ${Math.round(14 * s)}px ui-monospace, monospace`;
    ctx.fillText((cfg.badge || 'HISTORIA VIRAL • PARTE 1').toUpperCase(), W / 2, H * 0.12);
    ctx.fillStyle = '#0f172a';
    ctx.font = `900 ${Math.round(28 * s)}px Inter, sans-serif`;
    wrapText(ctx, sc.scene.text || cfg.title || '¿Sabías este secreto?', W * 0.84).slice(0, 3).forEach((ln, i) => {
      ctx.fillText(ln, W / 2, H * 0.25 + i * 36 * s);
    });

    // Bottom half: Hypnotic colorful arcade wave
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, H * 0.5, W, H * 0.5);
    for (let i = 0; i < 12; i++) {
      const y = H * 0.54 + i * 34 * s;
      const x = W / 2 + Math.sin(rawT * 4 + i * 0.6) * 140 * s;
      ctx.fillStyle = i % 2 === 0 ? c1 : c2;
      rr(ctx, x - 65 * s, y, 130 * s, 20 * s, 10 * s);
      ctx.fill();
    }
  }

  /* ========================================================================
     46. BENTO GRID / APPLE SHOWCASE
     ======================================================================== */
  function renderBentoGridUi(ctx, W, H, rawT, cfg) {
    const sc = E.getActiveScene(cfg, rawT);
    const s = Math.min(W, H) / 720;
    const c1 = cfg.accent || '#6366f1';
    const c2 = cfg.secondary || '#00e5ff';

    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.round(30 * s)}px Inter, sans-serif`;
    ctx.fillText((cfg.title || 'BENTO SHOWCASE').toUpperCase().slice(0, 24), W / 2, H * 0.14);

    const pad = 32 * s, gap = 14 * s;
    const bw = (W - pad * 2 - gap) / 2;
    const bh = 165 * s;
    const tiles = [
      { title: '46+', sub: 'Estilos', col: c1 },
      { title: '4K / MP4', sub: 'Nativo', col: c2 },
      { title: '3D', sub: 'WebGL', col: '#10b981' },
      { title: 'IA', sub: 'BYOK / Brain', col: '#f59e0b' },
    ];
    tiles.forEach((tl, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = pad + col * (bw + gap);
      const y = H * 0.25 + row * (bh + gap);
      const active = i === sc.index % 4;
      ctx.fillStyle = active ? rgba(tl.col, 0.22) : '#18181b';
      ctx.strokeStyle = active ? tl.col : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2.5 * s;
      rr(ctx, x, y, bw, bh, 18 * s);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = tl.col;
      ctx.font = `900 ${Math.round(32 * s)}px Inter, sans-serif`;
      ctx.fillText(tl.title, x + bw / 2, y + 84 * s);
      ctx.fillStyle = '#a1a1aa';
      ctx.font = `600 ${Math.round(14 * s)}px Inter, sans-serif`;
      ctx.fillText(tl.sub, x + bw / 2, y + 118 * s);
    });

    drawCaption(ctx, W, H, s, sc.scene.text || cfg.subtitle || '', c1, '#09090b');
  }

  /* ========================================================================
     REGISTRO DE LOS 12 ESTILOS PRO (TOTAL: 42 ESTILOS VIVOS)
     ======================================================================== */
  const EXTRA_STYLES = [
    {
      id: '3d-webgl-torus',
      name: 'Three.js 3D Torus Cromado',
      code: 'ESTILO 31',
      category: '3d',
      categoryLabel: '3D / Espacial',
      desc: 'Escultura 3D WebGL real con Three.js, material metálico y luces puntuales en tiempo real.',
      tags: ['Three.js', 'WebGL', '3D Real'],
      defaultConfig: { badge: 'THREE.JS WEBGL • 3D CROMO', title: 'Escultura 3D WebGL', subtitle: 'Iluminación 3D real en tu navegador', aspect: '9:16', accent: '#00e5ff', secondary: '#a855f7', fpsMode: 'smooth', scenes: [{ text: 'Motor Three.js integrado', dur: 3.5 }, { text: 'Luces metálicas en vivo', dur: 3.5 }, { text: 'Exporta directo a MP4', dur: 3.5 }] },
      presets: [['#00e5ff', '#a855f7'], ['#f59e0b', '#ef4444'], ['#10b981', '#38bdf8']],
      render: render3dWebglTorus,
    },
    {
      id: '3d-webgl-terrain',
      name: 'Three.js 3D Malla Topográfica',
      code: 'ESTILO 32',
      category: '3d',
      categoryLabel: '3D / Espacial',
      desc: 'Terreno 3D wireframe ondulante en WebGL real ideal para música, tecnología y paisajes digitales.',
      tags: ['Three.js', 'Terrain', 'Wireframe'],
      defaultConfig: { badge: 'THREE.JS • TERRENO 3D', title: 'Malla Topográfica 3D', subtitle: 'Ondas 3D calculadas en GPU', aspect: '9:16', accent: '#38bdf8', secondary: '#818cf8', fpsMode: 'smooth', scenes: [{ text: 'Superficie 3D en movimiento', dur: 3.5 }, { text: 'Sincronizada a tu voz', dur: 3.5 }, { text: 'Cero servidores externos', dur: 3.5 }] },
      presets: [['#38bdf8', '#818cf8'], ['#22c55e', '#00e5ff'], ['#ff007f', '#7c3aed']],
      render: render3dWebglTerrain,
    },
    {
      id: '3d-webgl-crystal',
      name: 'Three.js 3D Cristal Low-Poly',
      code: 'ESTILO 33',
      category: '3d',
      categoryLabel: '3D / Espacial',
      desc: 'Cristal icosaédrico 3D facetado en Three.js con doble jaula wireframe giratoria.',
      tags: ['Three.js', 'Low-Poly', '3D'],
      defaultConfig: { badge: 'THREE.JS • LOW-POLY 3D', title: 'Cristal Geométrico', subtitle: 'Diseño 3D listo para marca', aspect: '9:16', accent: '#22d3ee', secondary: '#f43f5e', fpsMode: 'smooth', scenes: [{ text: 'Geometría facetada en 3D', dur: 3.5 }, { text: 'Doble rotación orbital', dur: 3.5 }, { text: 'Guarda y exporta en MP4', dur: 3.5 }] },
      presets: [['#22d3ee', '#f43f5e'], ['#facc15', '#6366f1'], ['#10b981', '#00f0ff']],
      render: render3dWebglCrystal,
    },
    {
      id: '3d-dna-helix',
      name: '3D Doble Hélice / Biotech',
      code: 'ESTILO 34',
      category: '3d',
      categoryLabel: '3D / Espacial',
      desc: 'Cadena 3D giratoria con profundidad para ciencia, medicina, biotecnología y sistemas.',
      tags: ['3D', 'Ciencia', 'Biotech'],
      defaultConfig: { badge: '3D BIOTECH • HÉLICE', title: 'ADN del Sistema', subtitle: 'Ciencia explicada visualmente', aspect: '9:16', accent: '#10b981', secondary: '#38bdf8', fpsMode: 'smooth', scenes: [{ text: 'La estructura detrás del cambio', dur: 3.5 }, { text: 'Cada enlace importa', dur: 3.5 }, { text: 'Comparte este episodio', dur: 3.5 }] },
      presets: [['#10b981', '#38bdf8'], ['#00f0ff', '#a855f7'], ['#f59e0b', '#ef4444']],
      render: render3dDnaHelix,
    },
    {
      id: 'shader-plasma',
      name: 'Aurora / Plasma Iridescente',
      code: 'ESTILO 35',
      category: 'narrativo',
      categoryLabel: 'Narrativo',
      desc: 'Campos de color orgánicos fluidos con tipografía limpia para intros y branding.',
      tags: ['Aurora', 'Fluido', 'Estético'],
      defaultConfig: { badge: 'AURORA • PLASMA', title: 'Aurora Iridescente', subtitle: 'Estética fluida moderna', aspect: '9:16', accent: '#ec4899', secondary: '#06b6d4', fpsMode: 'smooth', scenes: [{ text: 'Fluidez visual en cada frame', dur: 3.5 }, { text: 'Ideal para intros y marcas', dur: 3.5 }, { text: 'Exporta en 60fps', dur: 3.5 }] },
      presets: [['#ec4899', '#06b6d4'], ['#8b5cf6', '#38bdf8'], ['#f59e0b', '#ec4899']],
      render: renderShaderPlasma,
    },
    {
      id: 'kinetic-type-slam',
      name: 'Tipografía Cinética Brutalista',
      code: 'ESTILO 36',
      category: 'social',
      categoryLabel: 'Social / Viral',
      desc: 'Palabras gigantes entrando con golpe rítmico estilo comercial Nike/Apple.',
      tags: ['Kinetic Type', 'Anuncio', 'Alto Ritmo'],
      defaultConfig: { badge: 'KINETIC TYPE • SLAM', title: 'Esto Lo Cambia Todo', subtitle: 'Ritmo puro en texto gigante', aspect: '9:16', accent: '#facc15', secondary: '#ffffff', fpsMode: 'smooth', scenes: [{ text: 'MENOS EXCUSAS MÁS ACCIÓN', dur: 3 }, { text: 'CREA TU VIDEO HOY', dur: 3 }, { text: 'EMPIEZA EN SEGUNDOS', dur: 3 }] },
      presets: [['#facc15', '#ffffff'], ['#00e5ff', '#ffffff'], ['#ff3b5c', '#ffffff']],
      render: renderKineticTypeSlam,
    },
    {
      id: 'kinetic-marquee',
      name: 'Cinta Infinita / Streetwear',
      code: 'ESTILO 37',
      category: 'social',
      categoryLabel: 'Social / Viral',
      desc: 'Bandas tipográficas opuestas en movimiento continuo con texto sólido y outline.',
      tags: ['Streetwear', 'Marquee', 'Moda'],
      defaultConfig: { badge: 'MARQUEE • STREETWEAR', title: 'SYNTHETIQ', subtitle: 'Diseño urbano en movimiento', aspect: '9:16', accent: '#a3e635', secondary: '#ffffff', fpsMode: 'smooth', scenes: [{ text: 'Nueva colección disponible', dur: 3.5 }, { text: 'Edición limitada por tiempo', dur: 3.5 }, { text: 'Consíguelo ahora', dur: 3.5 }] },
      presets: [['#a3e635', '#ffffff'], ['#ff2e93', '#ffffff'], ['#00e5ff', '#ffffff']],
      render: renderKineticMarquee,
    },
    {
      id: 'lower-third-pro',
      name: 'Lower-Third / Entrevista Pro',
      code: 'ESTILO 38',
      category: 'narrativo',
      categoryLabel: 'Narrativo',
      desc: 'Pleca profesional de entrevista o podcast con barra animada de entrada limpia.',
      tags: ['Broadcast', 'Entrevista', 'TV'],
      defaultConfig: { badge: 'BROADCAST • LOWER THIRD', title: 'Carlos Mendoza', subtitle: 'Director Creativo · SynthetIQ', aspect: '9:16', accent: '#3b82f6', secondary: '#93c5fd', fpsMode: 'smooth', scenes: [{ text: 'Founder & Director Creativo', dur: 4 }, { text: 'Automatizando video con código', dur: 4 }] },
      presets: [['#3b82f6', '#93c5fd'], ['#10b981', '#a7f3d0'], ['#ef4444', '#fca5a5']],
      render: renderLowerThirdPro,
    },
    {
      id: 'typewriter-minimal',
      name: 'Máquina de Escribir / Historia',
      code: 'ESTILO 39',
      category: 'narrativo',
      categoryLabel: 'Narrativo',
      desc: 'Texto monoespaciado escribiéndose letra a letra con cursor parpadeante para storytelling.',
      tags: ['Storytelling', 'Minimal', 'Lectura'],
      defaultConfig: { badge: 'TYPEWRITER • HISTORIA', title: 'El Principio', subtitle: 'Todo empieza con una idea', aspect: '9:16', accent: '#f59e0b', secondary: '#ffffff', fpsMode: 'smooth', scenes: [{ text: 'Nadie creía que funcionaría al primer intento...', dur: 4 }, { text: 'Hasta que la primera línea corrió sin errores.', dur: 4 }] },
      presets: [['#f59e0b', '#ffffff'], ['#00e5ff', '#ffffff'], ['#22c55e', '#ffffff']],
      render: renderTypewriterMinimal,
    },
    {
      id: 'donut-kpi',
      name: 'Gráfico Donut / Porcentaje 360°',
      code: 'ESTILO 40',
      category: 'tech',
      categoryLabel: 'Tech / Data',
      desc: 'Anillo de progreso 360° animado con porcentaje gigante central para reportes y ventas.',
      tags: ['Donut Chart', 'KPI', 'Negocios'],
      defaultConfig: { badge: 'DONUT KPI • ANALÍTICA', title: 'Tasa de Conversión', subtitle: 'Resultados del último trimestre', aspect: '9:16', accent: '#00e5ff', secondary: '#a855f7', fpsMode: 'smooth', scenes: [{ text: '78% de retención en los primeros 3s', dur: 3.5 }, { text: '94% de videos exportados sin errores', dur: 3.5 }] },
      presets: [['#00e5ff', '#a855f7'], ['#10b981', '#38bdf8'], ['#f59e0b', '#ef4444']],
      render: renderDonutKpi,
    },
    {
      id: 'line-stock-chart',
      name: 'Gráfico Bolsa / Crypto en Vivo',
      code: 'ESTILO 41',
      category: 'tech',
      categoryLabel: 'Tech / Data',
      desc: 'Curva de tendencia dibujándose en vivo con contador de crecimiento porcentual.',
      tags: ['Finanzas', 'Crypto', 'Gráfico'],
      defaultConfig: { badge: 'MERCADOS • TENDENCIA', title: 'Tendencia en Alza', subtitle: 'Visualiza métricas financieras', aspect: '9:16', accent: '#10b981', secondary: '#38bdf8', fpsMode: 'smooth', scenes: [{ text: 'El crecimiento se acelera esta semana', dur: 3.5 }, { text: 'Datos claros en segundos', dur: 3.5 }] },
      presets: [['#10b981', '#38bdf8'], ['#ef4444', '#f59e0b'], ['#00e5ff', '#6366f1']],
      render: renderLineStockChart,
    },
    {
      id: 'chat-whatsapp-story',
      name: 'Historia Chat / WhatsApp Real',
      code: 'ESTILO 42',
      category: 'personajes',
      categoryLabel: 'Personajes / Humor',
      desc: 'Conversación realista con burbujas alternadas izquierda/derecha para historias y diálogos.',
      tags: ['WhatsApp', 'Chat', 'Diálogo'],
      defaultConfig: { badge: 'CHAT • HISTORIA REAL', title: 'Conversación Filtrada', subtitle: 'Historia en formato chat', aspect: '9:16', accent: '#25d366', secondary: '#005c4b', fpsMode: 'smooth', scenes: [{ text: 'Oye, ¿ya viste lo que acaban de lanzar?', dur: 3 }, { text: 'No, ¿qué pasó ahora?', dur: 3 }, { text: 'Ahora cualquiera crea Motion Graphics en 1 clic', dur: 3.5 }, { text: 'Mándame el link ya mismo!', dur: 3 }] },
      presets: [['#25d366', '#005c4b'], ['#3b82f6', '#1e40af'], ['#a855f7', '#581c87']],
      render: renderChatWhatsappStory,
    },
    {
      id: 'barrio-novela',
      name: 'Barrio Novela / Drama Viral',
      code: 'ESTILO 43',
      category: 'personajes',
      categoryLabel: 'Personajes / Humor',
      desc: 'Formato telenovela chilena viral con título dramático, personajes enfrentados y diálogo de capítulo.',
      tags: ['Barrio Novela', 'Drama', 'Humor'],
      defaultConfig: { badge: 'BARRIO NOVELA • CAPÍTULO DE HOY', title: '¡Traición en el Pasaje!', subtitle: 'Nadie esperaba este giro', aspect: '9:16', accent: '#fbbf24', secondary: '#dc2626', fpsMode: 'smooth', scenes: [{ text: '¿Cómo te atreviste a volver al barrio?', dur: 3.5 }, { text: 'Yo nunca olvidé lo que pasó esa noche', dur: 3.5 }, { text: 'Comenta PARTE 2 para el desenlace', dur: 3.5 }] },
      presets: [['#fbbf24', '#dc2626'], ['#f472b6', '#7c3aed'], ['#38bdf8', '#dc2626']],
      render: renderBarrioNovela,
    },
    {
      id: 'reddit-story',
      name: 'Reddit / Confesión Viral',
      code: 'ESTILO 44',
      category: 'social',
      categoryLabel: 'Social / Viral',
      desc: 'Tarjeta oscura de post estilo Reddit con upvotes en vivo para historias, hilos y confesiones.',
      tags: ['Reddit', 'Storytime', 'Viral'],
      defaultConfig: { badge: 'REDDIT • HILO VIRAL', title: 'La historia que nadie creyó...', subtitle: 'Hilo completo aquí', aspect: '9:16', accent: '#ff4500', secondary: '#ffffff', fpsMode: 'smooth', scenes: [{ text: 'Pensé que era un error del sistema hasta que abrí la puerta.', dur: 4 }, { text: 'Ahí entendí por qué todos guardaban silencio.', dur: 4 }] },
      presets: [['#ff4500', '#ffffff'], ['#38bdf8', '#ffffff'], ['#10b981', '#ffffff']],
      render: renderRedditStory,
    },
    {
      id: 'brainrot-split',
      name: 'Split-Screen Retención 50/50',
      code: 'ESTILO 45',
      category: 'social',
      categoryLabel: 'Social / Viral',
      desc: 'Pantalla dividida 50/50: historia arriba + animación hipnótica abajo para máxima retención en Reels.',
      tags: ['Split 50/50', 'Retención', 'TikTok'],
      defaultConfig: { badge: 'HISTORIA VIRAL • PARTE 1', title: '¿Sabías este secreto?', subtitle: 'Quédate hasta el final', aspect: '9:16', accent: '#facc15', secondary: '#38bdf8', fpsMode: 'smooth', scenes: [{ text: 'El 90% no nota este detalle hasta que es tarde', dur: 3.5 }, { text: 'Mira lo que pasa cuando cambias el orden', dur: 3.5 }] },
      presets: [['#facc15', '#38bdf8'], ['#f43f5e', '#10b981'], ['#a855f7', '#00f0ff']],
      render: renderBrainrotSplit,
    },
    {
      id: 'bento-grid-ui',
      name: 'Bento Grid / Apple Showcase',
      code: 'ESTILO 46',
      category: 'tech',
      categoryLabel: 'Tech / Data',
      desc: 'Cuadrícula Bento moderna con 4 tarjetas interactivas iluminándose en secuencia estilo keynote.',
      tags: ['Bento Grid', 'SaaS', 'Apple UI'],
      defaultConfig: { badge: 'BENTO GRID • UI', title: 'Bento Showcase', subtitle: 'Presenta funciones clave en 10s', aspect: '9:16', accent: '#6366f1', secondary: '#00e5ff', fpsMode: 'smooth', scenes: [{ text: '46+ estilos listos para usar', dur: 3 }, { text: 'Exporta MP4 nativo en segundos', dur: 3 }, { text: '3D WebGL + IA integrada', dur: 3 }] },
      presets: [['#6366f1', '#00e5ff'], ['#10b981', '#38bdf8'], ['#f59e0b', '#ec4899']],
      render: renderBentoGridUi,
    },
  ];

  EXTRA_STYLES.forEach((s) => E.STYLES.push(s));
})(window);
