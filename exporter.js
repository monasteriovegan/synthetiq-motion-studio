/* ==========================================================================
   SYNTHETIQ MOTION CODE STUDIO — EXPORTER
   1. HTML autónomo con window.__renderAt(t) (compatible con Playwright/FFmpeg)
   2. Video WebM grabado directamente en el navegador (MediaRecorder)
   3. Receta JSON + Prompt de capítulo para SynthetIQ Studio
   ========================================================================== */
(function (global) {
  'use strict';

  function slugify(str) {
    return String(str || 'motion-code')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'motion-code';
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function buildRecipe(styleId, cfg) {
    const style = global.MC_ENGINES.getStyleById(styleId);
    const dims = global.MC_ENGINES.ASPECT_DIMS[cfg.aspect] || { w: 720, h: 1280 };
    return {
      generator: 'SynthetIQ Motion Code Studio',
      version: '1.0',
      styleId: style.id,
      styleName: style.name,
      dimensions: dims,
      duration: global.MC_ENGINES.getTotalDuration(cfg),
      config: JSON.parse(JSON.stringify(cfg)),
    };
  }

  function buildChapterPrompt(styleId, cfg) {
    const style = global.MC_ENGINES.getStyleById(styleId);
    const dur = global.MC_ENGINES.getTotalDuration(cfg);
    const scenesTxt = (cfg.scenes || [])
      .map((s, i) => `  - Escena ${i + 1} (${s.dur}s): ${s.text}`)
      .join('\n');
    return [
      `Genera un nuevo capítulo en SynthetIQ Motion Code Library:`,
      `Estilo: ${style.name} (${style.id})`,
      `Formato: ${cfg.aspect} | Duración total: ${dur.toFixed(1)}s | Cadencia: ${cfg.fpsMode}`,
      `Título: ${cfg.title}`,
      `Subtítulo/Hook: ${cfg.subtitle}`,
      `Paleta: acento ${cfg.accent}, secundario ${cfg.secondary}`,
      `Escenas:`,
      scenesTxt,
    ].join('\n');
  }

  function buildStandaloneHtml(styleId, cfg) {
    const style = global.MC_ENGINES.getStyleById(styleId);
    const dims = global.MC_ENGINES.ASPECT_DIMS[cfg.aspect] || { w: 720, h: 1280 };
    const totalDur = global.MC_ENGINES.getTotalDuration(cfg);
    const safeCfg = JSON.stringify(cfg).replace(/</g, '\\u003c');
    const safeTitle = String(cfg.title || style.name).replace(/</g, '&lt;');

    return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} — SynthetIQ Motion Code</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%;
      background: #03050a;
      display: flex; align-items: center; justify-content: center;
      overflow: hidden;
      font-family: Inter, Segoe UI, system-ui, sans-serif;
    }
    canvas {
      max-width: 100vw; max-height: 100vh;
      width: auto; height: auto;
      display: block;
      box-shadow: 0 24px 64px rgba(0,0,0,0.7);
    }
    .hud {
      position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%);
      display: flex; gap: 10px; align-items: center;
      background: rgba(9,13,24,0.82); color: #eef5ff;
      border: 1px solid rgba(148,195,255,0.22); border-radius: 999px;
      padding: 8px 16px; font: 600 12px/1 ui-monospace, monospace;
      backdrop-filter: blur(10px);
    }
    .hud button {
      border: 0; background: #00f0ff; color: #05070d;
      font-weight: 800; padding: 5px 12px; border-radius: 999px; cursor: pointer;
    }
    body.export-mode .hud { display: none; }
  </style>
</head>
<body>
  <canvas id="stage" width="${dims.w}" height="${dims.h}"></canvas>
  <div class="hud">
    <button id="toggle">Pausar</button>
    <span id="tc">0.0 / ${totalDur.toFixed(1)}s</span>
  </div>
  <script>
  (function() {
    const W = ${dims.w}, H = ${dims.h}, DUR = ${totalDur.toFixed(3)};
    const CFG = ${safeCfg};
    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d');
    const TAU = Math.PI * 2;
    const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
    const lerp = (a, b, t) => a + (b - a) * t;
    const inv = (a, b, v) => clamp((v - a) / Math.max(0.0001, b - a));
    const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
    const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; t = clamp(t); return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
    const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };
    function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
    function hexToRgb(hex) {
      const clean = (hex || '#00f0ff').replace('#', '');
      const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
      const n = parseInt(full, 16);
      return Number.isNaN(n) ? [0, 240, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    function rgba(hex, a) { const [r, g, b] = hexToRgb(hex); return 'rgba(' + r + ',' + g + ',' + b + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
    function wrapText(ctx, text, maxWidth) {
      const words = String(text || '').split(/\\s+/).filter(Boolean);
      if (!words.length) return [''];
      const lines = []; let cur = words[0];
      for (let i = 1; i < words.length; i++) {
        const test = cur + ' ' + words[i];
        if (ctx.measureText(test).width <= maxWidth) cur = test;
        else { lines.push(cur); cur = words[i]; }
      }
      lines.push(cur); return lines;
    }
    function getActiveScene(cfg, t) {
      const scenes = cfg.scenes && cfg.scenes.length ? cfg.scenes : [{ text: cfg.title || '', dur: 4 }];
      let acc = 0;
      for (let i = 0; i < scenes.length; i++) {
        const d = Math.max(1, Number(scenes[i].dur) || 3);
        if (t < acc + d || i === scenes.length - 1) {
          const localT = clamp(t - acc, 0, d);
          return { index: i, count: scenes.length, scene: scenes[i], localT, dur: d, progress: clamp(localT / d, 0, 1) };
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
    function drawBottomCaption(ctx, W, H, s, text, accent, bg) {
      if (!text) return;
      ctx.save();
      ctx.font = '700 ' + Math.round(15 * s) + 'px Inter, sans-serif';
      const tw = Math.min(W * 0.86, ctx.measureText(text).width + 34 * s);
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

    const renderStyle = ${style.render.toString()};

    window.__renderAt = function(t) {
      ctx.save();
      renderStyle(ctx, W, H, t, CFG);
      ctx.restore();
    };

    const isExport = location.search.includes('export=1');
    if (isExport) {
      document.body.classList.add('export-mode');
      window.__renderAt(0);
      return;
    }

    let playing = true, start = performance.now(), pausedAt = 0;
    const tcEl = document.getElementById('tc');
    const btn = document.getElementById('toggle');
    btn.addEventListener('click', () => {
      playing = !playing;
      btn.textContent = playing ? 'Pausar' : 'Reproducir';
      if (playing) start = performance.now() - pausedAt * 1000;
    });

    function tick(now) {
      const t = playing ? ((now - start) / 1000) % DUR : pausedAt;
      if (playing) pausedAt = t;
      window.__renderAt(t);
      tcEl.textContent = t.toFixed(1) + ' / ' + DUR.toFixed(1) + 's';
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();
  </script>
</body>
</html>`;
  }

  function exportStandaloneHtml(styleId, cfg) {
    const html = buildStandaloneHtml(styleId, cfg);
    const filename = `${slugify(cfg.title || styleId)}-${styleId}.html`;
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), filename);
    return filename;
  }

  function exportJson(styleId, cfg) {
    const recipe = buildRecipe(styleId, cfg);
    const filename = `${slugify(cfg.title || styleId)}-recipe.json`;
    downloadBlob(new Blob([JSON.stringify(recipe, null, 2)], { type: 'application/json' }), filename);
    return filename;
  }

  function exportCanvasWebm({ canvas, styleId, cfg, audioEl, fps = 30, onProgress }) {
    return new Promise((resolve, reject) => {
      if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
        reject(new Error('Tu navegador no soporta grabación WebM directa. Usa "Descargar .html".'));
        return;
      }

      const targetFps = Math.max(24, Math.min(60, Number(fps) || 30));
      const dur = global.MC_ENGINES.getTotalDuration(cfg);
      const videoStream = canvas.captureStream(targetFps);
      const tracks = [...videoStream.getVideoTracks()];

      let cleanupAudio = () => {};
      if (audioEl && audioEl.src) {
        try {
          if (typeof audioEl.captureStream === 'function') {
            const aStream = audioEl.captureStream();
            aStream.getAudioTracks().forEach((tr) => tracks.push(tr));
          } else if (typeof audioEl.mozCaptureStream === 'function') {
            const aStream = audioEl.mozCaptureStream();
            aStream.getAudioTracks().forEach((tr) => tracks.push(tr));
          }
          audioEl.currentTime = 0;
          audioEl.play().catch(() => {});
          cleanupAudio = () => {
            try { audioEl.pause(); audioEl.currentTime = 0; } catch {}
          };
        } catch {
          // Si el navegador bloquea captureStream del audio, exportamos solo video sin fallar.
        }
      }

      const stream = new MediaStream(tracks);
      const mimeTypes = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ];
      const mimeType = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';

      let recorder;
      try {
        recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_500_000 });
      } catch (err) {
        cleanupAudio();
        reject(err);
        return;
      }

      const chunks = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      recorder.onerror = (e) => {
        cleanupAudio();
        reject(e.error || new Error('Error grabando video'));
      };
      recorder.onstop = () => {
        cleanupAudio();
        const blob = new Blob(chunks, { type: mimeType });
        const filename = `${slugify(cfg.title || styleId)}-${styleId}.webm`;
        downloadBlob(blob, filename);
        resolve(filename);
      };

      const ctx = canvas.getContext('2d');
      const W = canvas.width;
      const H = canvas.height;
      const startTime = performance.now();

      recorder.start();

      function step(now) {
        const elapsed = (now - startTime) / 1000;
        const t = Math.min(elapsed, dur);
        global.MC_ENGINES.renderFrame(ctx, W, H, t, styleId, cfg);
        if (onProgress) onProgress(Math.min(1, elapsed / dur));

        if (elapsed < dur) {
          requestAnimationFrame(step);
        } else {
          setTimeout(() => recorder.stop(), 120);
        }
      }

      requestAnimationFrame(step);
    });
  }

  async function exportCanvasMp4({ canvas, styleId, cfg, audioEl, fps = 30, onProgress }) {
    if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined' || typeof global.Mp4Muxer === 'undefined') {
      throw new Error('Tu navegador no soporta WebCodecs MP4. Usa "Exportar WebM" o "Descargar .html".');
    }

    const targetFps = Math.max(24, Math.min(60, Number(fps) || 30));
    const dur = global.MC_ENGINES.getTotalDuration(cfg);
    const totalFrames = Math.max(1, Math.round(dur * targetFps));
    const W = canvas.width % 2 === 0 ? canvas.width : canvas.width - 1;
    const H = canvas.height % 2 === 0 ? canvas.height : canvas.height - 1;

    // Decode optional audio track for AAC muxing
    let audioBuffer = null;
    const hasAudioEncoder = typeof AudioEncoder !== 'undefined' && typeof AudioData !== 'undefined';
    if (audioEl && audioEl.src && hasAudioEncoder) {
      try {
        const resp = await fetch(audioEl.src);
        const arrBuf = await resp.arrayBuffer();
        const actx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 44100 });
        audioBuffer = await actx.decodeAudioData(arrBuf);
        await actx.close();
      } catch {
        audioBuffer = null;
      }
    }

    const { Muxer, ArrayBufferTarget } = global.Mp4Muxer;
    const target = new ArrayBufferTarget();
    const muxerOpts = {
      target,
      video: { codec: 'avc', width: W, height: H },
      fastStart: 'in-memory',
    };
    if (audioBuffer) {
      muxerOpts.audio = {
        codec: 'aac',
        numberOfChannels: Math.min(2, audioBuffer.numberOfChannels),
        sampleRate: audioBuffer.sampleRate,
      };
    }

    const muxer = new Muxer(muxerOpts);

    const videoEncoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (e) => { throw e; },
    });

    const codecCandidates = ['avc1.4d002a', 'avc1.42001f', 'avc1.42E01E'];
    let chosenCodec = null;
    for (const c of codecCandidates) {
      const sup = await VideoEncoder.isConfigSupported({
        codec: c,
        width: W,
        height: H,
        bitrate: 4_500_000,
        framerate: targetFps,
      });
      if (sup.supported) { chosenCodec = c; break; }
    }
    if (!chosenCodec) {
      throw new Error('Codificador H.264 no disponible en este navegador. Usa WebM.');
    }

    videoEncoder.configure({
      codec: chosenCodec,
      width: W,
      height: H,
      bitrate: 4_500_000,
      framerate: targetFps,
    });

    // Encode audio if present
    if (audioBuffer) {
      const ch = Math.min(2, audioBuffer.numberOfChannels);
      const sr = audioBuffer.sampleRate;
      const audioEncoder = new AudioEncoder({
        output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
        error: () => {},
      });
      audioEncoder.configure({
        codec: 'mp4a.40.2',
        numberOfChannels: ch,
        sampleRate: sr,
        bitrate: 128_000,
      });

      const totalSamples = Math.min(audioBuffer.length, Math.round(dur * sr));
      const chunkLen = sr; // 1s chunks
      for (let offset = 0; offset < totalSamples; offset += chunkLen) {
        const frames = Math.min(chunkLen, totalSamples - offset);
        const planar = new Float32Array(frames * ch);
        for (let c = 0; c < ch; c++) {
          const src = audioBuffer.getChannelData(c);
          planar.set(src.subarray(offset, offset + frames), c * frames);
        }
        const ad = new AudioData({
          format: 'f32-planar',
          sampleRate: sr,
          numberOfFrames: frames,
          numberOfChannels: ch,
          timestamp: Math.round((offset / sr) * 1_000_000),
          data: planar,
        });
        audioEncoder.encode(ad);
        ad.close();
      }
      await audioEncoder.flush();
      audioEncoder.close();
    }

    const ctx = canvas.getContext('2d');
    for (let f = 0; f < totalFrames; f++) {
      const t = f / targetFps;
      global.MC_ENGINES.renderFrame(ctx, canvas.width, canvas.height, t, styleId, cfg);
      const frame = new VideoFrame(canvas, { timestamp: Math.round((f / targetFps) * 1_000_000) });
      videoEncoder.encode(frame, { keyFrame: f % 60 === 0 });
      frame.close();

      if (onProgress && f % 4 === 0) {
        onProgress((f + 1) / totalFrames);
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    await videoEncoder.flush();
    videoEncoder.close();
    muxer.finalize();

    const filename = `${slugify(cfg.title || styleId)}-${styleId}.mp4`;
    downloadBlob(new Blob([target.buffer], { type: 'video/mp4' }), filename);
    if (onProgress) onProgress(1);
    return filename;
  }

  global.MC_EXPORTER = {
    buildRecipe,
    buildChapterPrompt,
    exportStandaloneHtml,
    exportJson,
    exportCanvasWebm,
    exportCanvasMp4,
  };
})(window);
