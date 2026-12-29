/* ==========================================================================
   SYNTHETIQ MOTION CODE STUDIO — APP CONTROLLER
   ========================================================================== */
(function () {
  'use strict';

  const { STYLES, ASPECT_DIMS, getAllStyles, registerCustomStyle, getStyleById, getTotalDuration, renderFrame } = window.MC_ENGINES;
  const { buildRecipe, buildChapterPrompt, exportStandaloneHtml, exportJson, exportCanvasWebm, exportCanvasMp4 } = window.MC_EXPORTER;
  const F = window.MC_FACTORY;
  const AI = window.MC_AI;

  const state = {
    view: 'library',
    category: 'all',
    search: '',
    libraryPage: 0,
    catalogStatus: 'all',
    catalogSearch: '',
    activeStyleId: STYLES[0].id,
    activeEpisodeId: null,
    brainOnline: false,
    config: clone(STYLES[0].defaultConfig),
    playing: true,
    currentTime: 0,
    lastTick: performance.now(),
    exporting: false,
  };

  const els = {
    tabLibrary: document.getElementById('tabLibrary'),
    tabFactory: document.getElementById('tabFactory'),
    tabStudio: document.getElementById('tabStudio'),
    tabCatalog: document.getElementById('tabCatalog'),
    btnLangToggle: document.getElementById('btnLangToggle'),
    btnOpenAiModal: document.getElementById('btnOpenAiModal'),
    modalAi: document.getElementById('modalAi'),
    btnCloseAiModal: document.getElementById('btnCloseAiModal'),
    btnOpenRouterOAuth: document.getElementById('btnOpenRouterOAuth'),
    aiModeSelect: document.getElementById('aiModeSelect'),
    aiModelInput: document.getElementById('aiModelInput'),
    aiApiKeyInput: document.getElementById('aiApiKeyInput'),
    aiAuthStatusText: document.getElementById('aiAuthStatusText'),
    btnClearAiAuth: document.getElementById('btnClearAiAuth'),
    btnSaveAiAuth: document.getElementById('btnSaveAiAuth'),
    btnOpenCloneModal: document.getElementById('btnOpenCloneModal'),
    modalClone: document.getElementById('modalClone'),
    btnCloseCloneModal: document.getElementById('btnCloseCloneModal'),
    cloneName: document.getElementById('cloneName'),
    cloneDesc: document.getElementById('cloneDesc'),
    cloneCategory: document.getElementById('cloneCategory'),
    cloneBaseEngine: document.getElementById('cloneBaseEngine'),
    btnClonePickFrames: document.getElementById('btnClonePickFrames'),
    cloneFramesInput: document.getElementById('cloneFramesInput'),
    cloneFramesInfo: document.getElementById('cloneFramesInfo'),
    cloneStatusMsg: document.getElementById('cloneStatusMsg'),
    btnCloneManual: document.getElementById('btnCloneManual'),
    btnCloneWithAi: document.getElementById('btnCloneWithAi'),
    catalogCountBadge: document.getElementById('catalogCountBadge'),
    brainStatusPill: document.getElementById('brainStatusPill'),
    brainStatusText: document.getElementById('brainStatusText'),
    viewLibrary: document.getElementById('viewLibrary'),
    viewFactory: document.getElementById('viewFactory'),
    viewStudio: document.getElementById('viewStudio'),
    viewCatalog: document.getElementById('viewCatalog'),
    // Factory
    inputBrainUrl: document.getElementById('inputBrainUrl'),
    facProvider: document.getElementById('facProvider'),
    facModel: document.getElementById('facModel'),
    facProjectId: document.getElementById('facProjectId'),
    btnProbeBrain: document.getElementById('btnProbeBrain'),
    brainHint: document.getElementById('brainHint'),
    facSeries: document.getElementById('facSeries'),
    seriesSuggestions: document.getElementById('seriesSuggestions'),
    facEpisodeNum: document.getElementById('facEpisodeNum'),
    facTitle: document.getElementById('facTitle'),
    facPrompt: document.getElementById('facPrompt'),
    facStyle: document.getElementById('facStyle'),
    facAspect: document.getElementById('facAspect'),
    facScenesCount: document.getElementById('facScenesCount'),
    btnGenerateEpisode: document.getElementById('btnGenerateEpisode'),
    btnSendToBrain: document.getElementById('btnSendToBrain'),
    factoryLastResult: document.getElementById('factoryLastResult'),
    bpTitle: document.getElementById('bpTitle'),
    bpHook: document.getElementById('bpHook'),
    bpProblem: document.getElementById('bpProblem'),
    bpFx: document.getElementById('bpFx'),
    bpCta: document.getElementById('bpCta'),
    // Catalog
    btnSyncBrainJobs: document.getElementById('btnSyncBrainJobs'),
    btnExportCatalog: document.getElementById('btnExportCatalog'),
    btnCatalogNew: document.getElementById('btnCatalogNew'),
    catalogSearch: document.getElementById('catalogSearch'),
    catalogStatusChips: document.getElementById('catalogStatusChips'),
    catalogStats: document.getElementById('catalogStats'),
    catalogList: document.getElementById('catalogList'),
    btnImportMediaV4: document.getElementById('btnImportMediaV4'),
    mediaV4FileInput: document.getElementById('mediaV4FileInput'),
    mediaArchiveSearch: document.getElementById('mediaArchiveSearch'),
    mediaArchiveStats: document.getElementById('mediaArchiveStats'),
    mediaArchiveGrid: document.getElementById('mediaArchiveGrid'),
    goHomeBtn: document.getElementById('goHomeBtn'),
    btnQuickCreate: document.getElementById('btnQuickCreate'),
    btnImportJson: document.getElementById('btnImportJson'),
    importFileInput: document.getElementById('importFileInput'),
    statStyles: document.getElementById('statStyles'),
    styleSearch: document.getElementById('styleSearch'),
    filterChips: document.getElementById('filterChips'),
    gridSizeGroup: document.getElementById('gridSizeGroup'),
    stylesGrid: document.getElementById('stylesGrid'),
    btnLoadMoreStyles: document.getElementById('btnLoadMoreStyles'),
    modalPreview: document.getElementById('modalPreview'),
    previewModalCat: document.getElementById('previewModalCat'),
    previewModalTitle: document.getElementById('previewModalTitle'),
    previewModalCanvas: document.getElementById('previewModalCanvas'),
    btnClosePreviewModal: document.getElementById('btnClosePreviewModal'),
    btnPreviewHtml: document.getElementById('btnPreviewHtml'),
    btnPreviewUse: document.getElementById('btnPreviewUse'),
    // Studio
    activeStyleTitle: document.getElementById('activeStyleTitle'),
    btnSwitchStyle: document.getElementById('btnSwitchStyle'),
    inputBadge: document.getElementById('inputBadge'),
    inputTitle: document.getElementById('inputTitle'),
    inputSubtitle: document.getElementById('inputSubtitle'),
    formatSelector: document.getElementById('formatSelector'),
    inputAccent: document.getElementById('inputAccent'),
    inputSecondary: document.getElementById('inputSecondary'),
    accentHex: document.getElementById('accentHex'),
    secondaryHex: document.getElementById('secondaryHex'),
    palettePresets: document.getElementById('palettePresets'),
    inputFpsMode: document.getElementById('inputFpsMode'),
    btnUploadAudio: document.getElementById('btnUploadAudio'),
    audioFileInput: document.getElementById('audioFileInput'),
    btnClearAudio: document.getElementById('btnClearAudio'),
    audioBadge: document.getElementById('audioBadge'),
    audioFileName: document.getElementById('audioFileName'),
    btnMuteAudio: document.getElementById('btnMuteAudio'),
    studioAudio: document.getElementById('studioAudio'),
    scenesList: document.getElementById('scenesList'),
    btnAddScene: document.getElementById('btnAddScene'),
    stageAspectPill: document.getElementById('stageAspectPill'),
    stageDurPill: document.getElementById('stageDurPill'),
    studioCanvas: document.getElementById('studioCanvas'),
    btnRestart: document.getElementById('btnRestart'),
    btnPlayPause: document.getElementById('btnPlayPause'),
    timelineScrubber: document.getElementById('timelineScrubber'),
    sceneMarkers: document.getElementById('sceneMarkers'),
    drawerTabs: document.getElementById('drawerTabs'),
    tlTracks: document.getElementById('tlTracks'),
    tlRuler: document.getElementById('tlRuler'),
    tlSceneLane: document.getElementById('tlSceneLane'),
    tlAudioLane: document.getElementById('tlAudioLane'),
    tlAudioEmpty: document.getElementById('tlAudioEmpty'),
    tlPlayhead: document.getElementById('tlPlayhead'),
    timeCurrent: document.getElementById('timeCurrent'),
    timeTotal: document.getElementById('timeTotal'),
    // Export
    exportFpsSelect: document.getElementById('exportFpsSelect'),
    btnSaveToCatalog: document.getElementById('btnSaveToCatalog'),
    btnStudioNextChapter: document.getElementById('btnStudioNextChapter'),
    btnExportMp4: document.getElementById('btnExportMp4'),
    btnExportVideo: document.getElementById('btnExportVideo'),
    exportProgress: document.getElementById('exportProgress'),
    exportProgressFill: document.getElementById('exportProgressFill'),
    exportProgressText: document.getElementById('exportProgressText'),
    btnExportHtml: document.getElementById('btnExportHtml'),
    btnCopyJson: document.getElementById('btnCopyJson'),
    btnDownloadJson: document.getElementById('btnDownloadJson'),
    promptPreview: document.getElementById('promptPreview'),
    btnCopyPrompt: document.getElementById('btnCopyPrompt'),
    toast: document.getElementById('toast'),
  };

  const studioCtx = els.studioCanvas.getContext('2d');
  let libraryPreviews = [];

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  let toastTimer = null;
  let audioObjectUrl = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2600);
  }

  function switchView(view) {
    state.view = view;
    els.tabLibrary.classList.toggle('active', view === 'library');
    els.tabFactory.classList.toggle('active', view === 'factory');
    els.tabStudio.classList.toggle('active', view === 'studio');
    els.tabCatalog.classList.toggle('active', view === 'catalog');
    els.viewLibrary.classList.toggle('active', view === 'library');
    els.viewFactory.classList.toggle('active', view === 'factory');
    els.viewStudio.classList.toggle('active', view === 'studio');
    els.viewCatalog.classList.toggle('active', view === 'catalog');
    if (view === 'studio') {
      syncStudioControls();
      resizeStudioCanvas();
      state.lastTick = performance.now();
    } else if (view === 'factory') {
      populateFactoryOptions();
    } else if (view === 'catalog') {
      renderCatalog();
      renderMediaArchive();
    }
  }

  function openStyleInStudio(styleId, customConfig = null) {
    const style = getStyleById(styleId);
    state.activeStyleId = style.id;
    state.config = customConfig ? clone(customConfig) : clone(style.defaultConfig);
    state.currentTime = 0;
    state.playing = true;
    els.btnPlayPause.textContent = '⏸';
    switchView('studio');
    showToast(`Estilo cargado: ${style.name}`);
  }

  /* ------------------------------------------------------------------------
     LIBRARY VIEW
     ------------------------------------------------------------------------ */
  function renderLibrary() {
    const allStyles = getAllStyles();
    els.statStyles.textContent = String(allStyles.length);
    const q = state.search.trim().toLowerCase();
    const filtered = allStyles.filter((s) => {
      const catOk = state.category === 'all' || s.category === state.category;
      const hay = `${s.name} ${s.desc} ${s.tags.join(' ')} ${s.categoryLabel}`.toLowerCase();
      return catOk && (!q || hay.includes(q));
    });

    libraryPreviews = [];
    els.stylesGrid.innerHTML = '';

    if (!filtered.length) {
      els.stylesGrid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:48px;color:#8ea0be;">No encontramos estilos con "${q}". Prueba otra palabra clave.</div>`;
      return;
    }

    const pageSize = 48;
    const visibleStyles = filtered.slice(0, (state.libraryPage + 1) * pageSize);
    visibleStyles.forEach((style, idx) => {
      const card = document.createElement('article');
      card.className = 'style-card';
      card.dataset.source = style.isSynthetIQOriginal ? 'original' : style.isReferenceStyle ? 'reference' : 'native';

      const preview = document.createElement('div');
      preview.className = 'card-preview';

      const cv = document.createElement('canvas');
      cv.width = 270;
      cv.height = 480;
      preview.appendChild(cv);

      const catBadge = document.createElement('span');
      catBadge.className = 'card-badge-cat';
      catBadge.textContent = style.categoryLabel;
      preview.appendChild(catBadge);

      const liveBadge = document.createElement('span');
      liveBadge.className = 'card-live-dot';
      liveBadge.textContent = '● LIVE';
      preview.appendChild(liveBadge);

      const zoomBtn = document.createElement('button');
      zoomBtn.className = 'card-zoom-btn';
      zoomBtn.type = 'button';
      zoomBtn.title = 'Agrandar vista previa';
      zoomBtn.textContent = '⤢';
      zoomBtn.dataset.zoom = style.id;
      preview.appendChild(zoomBtn);

      const body = document.createElement('div');
      body.className = 'card-body';
      body.innerHTML = `
        <div class="card-title-row">
          <h3>${style.name}</h3>
          <span class="card-code">${style.code}</span>
        </div>
        <p class="card-desc">${style.desc}</p>
        <div class="card-tags">
          ${style.tags.map((t) => `<span class="tag">${t}</span>`).join('')}
        </div>
        <div class="card-source-pill">${style.archiveVideo ? "Archivo: " + style.archiveVideo : style.isSynthetIQOriginal ? "SynthetIQ Original" : style.isReferenceStyle ? "Diseño de catálogo público · motor Canvas propio" : "Motor nativo SynthetIQ"}</div>
        <div class="card-footer">
          <button class="btn btn-primary btn-sm flex1" data-use="${style.id}">Usar este estilo</button>
          <button class="btn btn-ghost btn-sm" data-quick-html="${style.id}" title="Descargar ejemplo HTML autónomo">HTML</button>
        </div>
      `;

      card.appendChild(preview);
      card.appendChild(body);
      els.stylesGrid.appendChild(card);

      libraryPreviews.push({
        canvas: cv,
        ctx: cv.getContext('2d'),
        styleId: style.id,
        cfg: { ...style.defaultConfig, aspect: '9:16' },
        offset: 1.5 + idx * 1.15,
      });
    });

    if (els.btnLoadMoreStyles) {
      const remaining = filtered.length - visibleStyles.length;
      els.btnLoadMoreStyles.hidden = remaining <= 0;
      els.btnLoadMoreStyles.textContent = remaining > 0 ? 'Mostrar más estilos (' + remaining + ' restantes)' : '';
    }

    els.stylesGrid.querySelectorAll('[data-use]').forEach((btn) => {
      btn.addEventListener('click', () => openStyleInStudio(btn.dataset.use));
    });
    els.stylesGrid.querySelectorAll('[data-zoom]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openPreviewLightbox(btn.dataset.zoom);
      });
    });
    els.stylesGrid.querySelectorAll('[data-quick-html]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = getStyleById(btn.dataset.quickHtml);
        const file = exportStandaloneHtml(s.id, s.defaultConfig);
        showToast(`Ejemplo descargado: ${file}`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     STUDIO EDITOR
     ------------------------------------------------------------------------ */
  function resizeStudioCanvas() {
    const dims = ASPECT_DIMS[state.config.aspect] || { w: 720, h: 1280 };
    if (els.studioCanvas.width !== dims.w || els.studioCanvas.height !== dims.h) {
      els.studioCanvas.width = dims.w;
      els.studioCanvas.height = dims.h;
    }
    els.stageAspectPill.textContent = `${dims.w} × ${dims.h} · ${state.config.aspect}`;
  }

  function syncStudioControls() {
    const style = getStyleById(state.activeStyleId);
    els.activeStyleTitle.textContent = style.name;
    els.inputBadge.value = state.config.badge || '';
    els.inputTitle.value = state.config.title || '';
    els.inputSubtitle.value = state.config.subtitle || '';
    els.inputAccent.value = state.config.accent || '#00f0ff';
    els.inputSecondary.value = state.config.secondary || '#7c3aed';
    els.accentHex.textContent = (state.config.accent || '#00f0ff').toUpperCase();
    els.secondaryHex.textContent = (state.config.secondary || '#7c3aed').toUpperCase();
    els.inputFpsMode.value = state.config.fpsMode || 'smooth';

    els.formatSelector.querySelectorAll('.seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.aspect === state.config.aspect);
    });

    // Palette presets
    els.palettePresets.innerHTML = '';
    (style.presets || []).forEach(([a, b]) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'preset-dot';
      dot.title = `${a} / ${b}`;
      dot.style.background = `linear-gradient(135deg, ${a} 50%, ${b} 50%)`;
      dot.addEventListener('click', () => {
        state.config.accent = a;
        state.config.secondary = b;
        syncStudioControls();
      });
      els.palettePresets.appendChild(dot);
    });

    renderScenesEditor();
    updateTimelineMeta();
  }

  function renderScenesEditor() {
    els.scenesList.innerHTML = '';
    const scenes = state.config.scenes || [];
    scenes.forEach((sc, i) => {
      const item = document.createElement('div');
      item.className = 'scene-item';
      item.innerHTML = `
        <div class="scene-head">
          <span>ESCENA 0${i + 1}${sc.role ? ` · ${escapeAttr(sc.role)}` : ''}</span>
          ${scenes.length > 1 ? `<button type="button" data-del="${i}" title="Eliminar escena">✕</button>` : ''}
        </div>
        <input class="field-input" type="text" data-text="${i}" value="${escapeAttr(sc.text)}" placeholder="Texto de la escena..." />
        <div class="scene-dur-row">
          <span>Duración (seg)</span>
          <input class="field-input" type="number" min="1" max="20" step="0.5" data-dur="${i}" value="${sc.dur}" />
          <button class="btn btn-ghost btn-xs" type="button" data-img-pick="${i}" title="Subir imagen de fondo para esta escena">${sc.image ? '🖼 Cambiar' : '+ Imagen'}</button>
          ${sc.image ? `<button class="btn btn-ghost btn-xs" type="button" data-img-del="${i}" title="Quitar imagen">✕</button>` : ''}
          <input type="file" accept="image/*" data-img-file="${i}" hidden />
        </div>
      `;
      els.scenesList.appendChild(item);
    });

    els.scenesList.querySelectorAll('[data-text]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const idx = Number(inp.dataset.text);
        state.config.scenes[idx].text = inp.value;
        updatePromptPreview();
      });
    });
    els.scenesList.querySelectorAll('[data-dur]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const idx = Number(inp.dataset.dur);
        state.config.scenes[idx].dur = Math.max(1, Number(inp.value) || 2);
        updateTimelineMeta();
      });
    });
    els.scenesList.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.del);
        state.config.scenes.splice(idx, 1);
        renderScenesEditor();
        updateTimelineMeta();
      });
    });
    els.scenesList.querySelectorAll('[data-img-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const inp = els.scenesList.querySelector(`[data-img-file="${btn.dataset.imgPick}"]`);
        if (inp) inp.click();
      });
    });
    els.scenesList.querySelectorAll('[data-img-file]').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const idx = Number(inp.dataset.imgFile);
        const reader = new FileReader();
        reader.onload = () => {
          state.config.scenes[idx].image = String(reader.result || '');
          renderScenesEditor();
          showToast(`Imagen cargada en Escena 0${idx + 1}`);
        };
        reader.readAsDataURL(file);
      });
    });
    els.scenesList.querySelectorAll('[data-img-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.imgDel);
        delete state.config.scenes[idx].image;
        renderScenesEditor();
        showToast('Imagen removida');
      });
    });
  }

  function escapeAttr(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  function updateTimelineMeta() {
    const dur = getTotalDuration(state.config);
    els.timelineScrubber.max = String(dur);
    els.timeTotal.textContent = dur.toFixed(1);
    els.stageDurPill.textContent = `${dur.toFixed(1)}s`;
    if (state.currentTime > dur) state.currentTime = 0;

    // Draw scene markers along timeline
    els.sceneMarkers.innerHTML = '';
    let acc = 0;
    const scenes = state.config.scenes || [];
    scenes.forEach((sc, i) => {
      if (i > 0) {
        const m = document.createElement('span');
        m.className = 'scene-marker';
        m.style.left = `${(acc / dur) * 100}%`;
        els.sceneMarkers.appendChild(m);
      }
      acc += Math.max(1, Number(sc.dur) || 3);
    });

    // Render Pro Multi-Track Timeline (Ruler + V1 Scene Blocks + A1 Audio)
    renderProTimeline(dur, scenes);
    updatePromptPreview();
  }

  function setDrawerTab(tabName) {
    if (!els.drawerTabs) return;
    els.drawerTabs.querySelectorAll('.dtab').forEach((b) => {
      b.classList.toggle('active', b.dataset.dtab === tabName);
    });
    document.querySelectorAll('.dtab-pane').forEach((p) => {
      p.classList.toggle('active', p.dataset.dpane === tabName);
    });
  }

  function renderProTimeline(dur, scenes) {
    if (!els.tlRuler || !els.tlSceneLane) return;

    // Ruler ticks every 2 seconds
    els.tlRuler.innerHTML = '';
    const step = dur > 24 ? 4 : 2;
    for (let sec = 0; sec <= dur; sec += step) {
      const tick = document.createElement('span');
      tick.className = 'tl-tick';
      tick.style.left = `${(sec / dur) * 100}%`;
      tick.textContent = `${sec}s`;
      els.tlRuler.appendChild(tick);
    }

    // Scene blocks proportional to duration
    els.tlSceneLane.innerHTML = '';
    let acc = 0;
    scenes.forEach((sc, i) => {
      const sd = Math.max(1, Number(sc.dur) || 3);
      const startAt = acc;
      acc += sd;
      const clip = document.createElement('div');
      clip.className = 'tl-clip';
      clip.style.width = `${(sd / dur) * 100}%`;
      clip.dataset.start = String(startAt);
      clip.dataset.end = String(acc);
      clip.innerHTML = `
        <span class="tl-clip-role">${escapeAttr(sc.role || `E${i + 1}`)}</span>
        <span class="tl-clip-text">${escapeAttr(sc.text || '')}</span>
      `;
      clip.addEventListener('click', (ev) => {
        ev.stopPropagation();
        state.currentTime = startAt + 0.05;
        if (els.studioAudio.src) {
          els.studioAudio.currentTime = Math.min(state.currentTime, els.studioAudio.duration || state.currentTime);
        }
        setDrawerTab('scenes');
      });
      els.tlSceneLane.appendChild(clip);
    });

    renderAudioLane();
  }

  function renderAudioLane() {
    if (!els.tlAudioLane) return;
    if (els.studioAudio && els.studioAudio.src) {
      const name = els.audioFileName.textContent || 'Pista de audio';
      els.tlAudioLane.innerHTML = `<div class="tl-audio-clip"><span>♪ ${escapeAttr(name)}</span><span>ACTIVO</span></div>`;
    } else {
      els.tlAudioLane.innerHTML = `<div class="tl-audio-empty">+ Haz clic aquí para cargar audio o voz en off</div>`;
      els.tlAudioLane.querySelector('.tl-audio-empty').addEventListener('click', () => {
        setDrawerTab('audio');
        els.btnUploadAudio.click();
      });
    }
  }

  function updatePromptPreview() {
    els.promptPreview.value = buildChapterPrompt(state.activeStyleId, state.config);
  }

  /* ------------------------------------------------------------------------
     MAIN ANIMATION LOOP (Library live cards + Studio deterministic stage)
     ------------------------------------------------------------------------ */
  function loop(now) {
    const dt = Math.min(0.1, Math.max(0, (now - state.lastTick) / 1000));
    state.lastTick = now;

    if (state.view === 'library') {
      const tSec = now / 1000;
      if (lightboxStyleId && els.previewModalCanvas) {
        const st = getStyleById(lightboxStyleId);
        const lctx = els.previewModalCanvas.getContext('2d');
        const lcfg = { ...st.defaultConfig, aspect: '9:16' };
        const ldur = getTotalDuration(lcfg);
        renderFrame(lctx, els.previewModalCanvas.width, els.previewModalCanvas.height, tSec % ldur, st.id, lcfg);
      }
      libraryPreviews.forEach((p) => {
        const dur = getTotalDuration(p.cfg);
        renderFrame(p.ctx, p.canvas.width, p.canvas.height, (tSec + p.offset) % dur, p.styleId, p.cfg);
      });
    } else if (!state.exporting) {
      const dur = getTotalDuration(state.config);
      if (state.playing) {
        const prev = state.currentTime;
        state.currentTime = (state.currentTime + dt) % dur;
        if (els.studioAudio.src && els.studioAudio.paused) {
          syncAudioPlayback();
        } else if (els.studioAudio.src && state.currentTime < prev) {
          els.studioAudio.currentTime = 0;
        }
      }
      renderFrame(
        studioCtx,
        els.studioCanvas.width,
        els.studioCanvas.height,
        state.currentTime,
        state.activeStyleId,
        state.config
      );
      els.timelineScrubber.value = state.currentTime.toFixed(2);
      els.timeCurrent.textContent = state.currentTime.toFixed(1).padStart(4, '0');
      if (els.tlPlayhead) {
        els.tlPlayhead.style.left = `${(state.currentTime / dur) * 100}%`;
      }
      if (els.tlSceneLane) {
        els.tlSceneLane.querySelectorAll('.tl-clip').forEach((clip) => {
          const s0 = Number(clip.dataset.start);
          const s1 = Number(clip.dataset.end);
          clip.classList.toggle('active', state.currentTime >= s0 && state.currentTime < s1);
        });
      }
    }

    requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------------
     BRAIN HARNESS, FACTORY & CATALOG
     ------------------------------------------------------------------------ */
  function populateFactoryOptions() {
    const allStyles = getAllStyles();
    els.facStyle.innerHTML = '';
    allStyles.forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = `${s.code} · ${s.name}`;
      els.facStyle.appendChild(opt);
    });
    const series = F.getSeriesNames();
    els.seriesSuggestions.innerHTML = series.map((s) => `<option value="${escapeAttr(s)}"></option>`).join('');
    els.inputBrainUrl.value = F.getBrainUrl();
    updateBlueprintCard();
  }

  function updateBlueprintCard() {
    const styleId = els.facStyle.value || STYLES[0].id;
    const bp = F.getViralBlueprint(styleId);
    if (els.bpTitle) els.bpTitle.textContent = bp.name;
    if (els.bpHook) els.bpHook.textContent = bp.hook;
    if (els.bpProblem) els.bpProblem.textContent = bp.problem;
    if (els.bpFx) els.bpFx.textContent = bp.fx;
    if (els.bpCta) els.bpCta.textContent = bp.cta;
  }

  function updateCatalogBadge() {
    els.catalogCountBadge.textContent = String(F.loadCatalog().length);
  }

  async function checkBrainStatus(notify = false) {
    const url = F.setBrainUrl(els.inputBrainUrl.value || F.getBrainUrl());
    const res = await F.probeBrain(url);
    state.brainOnline = res.online;
    els.brainStatusPill.classList.toggle('online', res.online);
    els.brainStatusPill.classList.toggle('offline', !res.online);
    els.brainStatusText.textContent = res.online ? 'Brain: Conectado' : 'Brain: Local';
    els.brainHint.textContent = res.online
      ? `Conectado a ${url} — elige el proveedor LLM y envía episodios directo al Harness.`
      : 'Brain no detectado en ese puerto. Modo local activo: todo se guarda ordenado en tu catálogo igual.';
    if (res.online) {
      F.fetchBrainMeta(url).then(({ providers, projects }) => {
        if (projects.length) {
          els.facProjectId.innerHTML = `<option value="">Auto-detectar</option>` +
            projects.map((p) => `<option value="${escapeAttr(p.id)}">${escapeAttr(p.name || p.id)}</option>`).join('');
        }
        if (providers.length && !els.facModel.value) {
          const active = providers.find((p) => p.name === els.facProvider.value && p.defaultModel);
          if (active) els.facModel.placeholder = active.defaultModel;
        }
      }).catch(() => {});
    }
    if (notify) {
      showToast(res.online ? 'Conectado a SynthetIQ Brain Harness' : 'Brain offline: trabajando en modo local');
    }
  }

  function createEpisodeFromFactory(sendToBrainAfter = false) {
    const series = (els.facSeries.value || 'Serie Original').trim();
    const episodeNum = Math.max(1, Number(els.facEpisodeNum.value) || F.getNextEpisodeNumber(series));
    const title = (els.facTitle.value || `Capítulo ${episodeNum}`).trim();
    const prompt = (els.facPrompt.value || title).trim();
    const styleId = els.facStyle.value || STYLES[0].id;
    const style = getStyleById(styleId);
    const aspect = els.facAspect.value || style.defaultConfig.aspect || '9:16';
    const scenesCount = Number(els.facScenesCount.value) || 4;

    const scenes = F.buildScenesFromPrompt({ prompt, title, scenesCount, styleId });
    const ep = {
      id: `ep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      series,
      episodeNum,
      title,
      prompt,
      styleId,
      status: 'draft',
      source: 'factory',
      brainJobId: null,
      createdAt: new Date().toISOString(),
      config: {
        ...clone(style.defaultConfig),
        badge: `${series.toUpperCase()} • EP. ${String(episodeNum).padStart(2, '0')}`,
        title,
        subtitle: prompt.slice(0, 68),
        aspect,
        scenes,
      },
    };

    F.upsertEpisode(ep);
    updateCatalogBadge();

    els.factoryLastResult.classList.remove('muted');
    els.factoryLastResult.innerHTML = `
      <strong>${escapeAttr(series)} · Ep. ${String(episodeNum).padStart(2, '0')} — ${escapeAttr(title)}</strong><br/>
      ${scenes.length} escenas creadas con estilo <em>${style.name}</em>.<br/><br/>
      <div class="btn-row">
        <button class="btn btn-primary btn-xs" id="btnOpenLastEp">Abrir en Editor</button>
        <button class="btn btn-ghost btn-xs" id="btnViewLastCat">Ver en Catálogo</button>
      </div>
    `;
    document.getElementById('btnOpenLastEp').onclick = () => {
      state.activeEpisodeId = ep.id;
      openStyleInStudio(ep.styleId, ep.config);
    };
    document.getElementById('btnViewLastCat').onclick = () => switchView('catalog');

    if (sendToBrainAfter) {
      if (AI.hasDirectClientAI()) {
        const auth = AI.getAuth();
        const bp = F.getViralBlueprint(styleId);
        const promptForAi = [
          `Genera el guion por escenas para un video viral Motion Code.`,
          `Serie: ${series} | Capítulo: ${episodeNum} | Título: ${title}`,
          `Estilo: ${style.name} | Formato: ${aspect}`,
          `Idea: ${prompt}`,
          `HOOK (0-2.5s): ${bp.hook}`,
          `PROBLEMA: ${bp.problem}`,
          `EFECTOS: ${bp.fx}`,
          `CTA: ${bp.cta}`,
          `Devuelve SOLO un JSON array con exactamente ${scenesCount} objetos: [{"role":"HOOK","text":"frase corta","dur":3.5}]`,
        ].join('\\n');

        els.brainHint.textContent = `⏳ Generando guion con tu cuota (${auth.mode})...`;
        AI.completeWithClientAI({ prompt: promptForAi })
          .then((txt) => {
            const m = String(txt).match(/\[\s*\{[\s\S]*?"text"[\s\S]*?\}\s*\]/);
            if (m) {
              const parsed = JSON.parse(m[0]);
              if (Array.isArray(parsed) && parsed.length) {
                ep.config.scenes = parsed.map((s) => ({
                  role: s.role || '',
                  text: String(s.text || '').slice(0, 120),
                  dur: Math.max(1, Math.min(20, Number(s.dur) || 3.5)),
                }));
                ep.status = 'ready';
                F.upsertEpisode(ep);
                updateCatalogBadge();
                els.brainHint.textContent = `✅ Guion generado con tu cuenta (${auth.mode}) y guardado en catálogo.`;
                showToast(`Guion generado (${ep.config.scenes.length} escenas)`);
                return;
              }
            }
            showToast('Guardado en catálogo (no se pudo parsear JSON de respuesta)');
          })
          .catch((err) => {
            els.brainHint.textContent = `⚠ Error en tu proveedor (${err.message}). Guardado localmente.`;
            showToast(`Error IA: ${err.message}`);
          });
        return;
      }

      const brainUrl = els.inputBrainUrl.value;
      const provider = els.facProvider.value;
      const model = els.facModel.value.trim();
      const projectId = els.facProjectId.value || '';

      els.brainHint.textContent = `⏳ Generando escenas con ${provider}${model ? ' · ' + model : ''} vía Brain...`;
      F.streamChapterFromBrain({
        episode: ep,
        url: brainUrl,
        provider,
        model,
        projectId,
        onEvent: (evtName, payload) => {
          if (evtName === 'status' && payload && payload.message) {
            els.brainHint.textContent = payload.message;
          }
        },
      })
        .then(async ({ scenes: llmScenes }) => {
          if (llmScenes && llmScenes.length) {
            ep.config.scenes = llmScenes;
            ep.status = 'ready';
            showToast(`Guion generado por Brain (${llmScenes.length} escenas)`);
          }
          try {
            const job = await F.dispatchToBrain(ep, brainUrl);
            ep.status = 'brain';
            ep.brainJobId = job.id;
          } catch {}
          F.upsertEpisode(ep);
          updateCatalogBadge();
          els.brainHint.textContent = '✅ Episodio procesado por Brain Harness y guardado en catálogo.';
        })
        .catch(() => {
          F.dispatchToBrain(ep, brainUrl)
            .then((job) => {
              ep.status = 'brain';
              ep.brainJobId = job.id;
              F.upsertEpisode(ep);
              updateCatalogBadge();
              showToast(`Enviado a Brain Harness (${job.id})`);
            })
            .catch(() => {
              showToast('Guardado en catálogo local (inicia Brain en :3100 para usar LLM)');
            });
        });
    } else {
      showToast(`Episodio guardado: ${series} Ep. ${String(episodeNum).padStart(2, '0')}`);
    }
  }

  function openNextChapterInFactory(ep) {
    populateFactoryOptions();
    els.facSeries.value = ep.series || '';
    els.facEpisodeNum.value = String(F.getNextEpisodeNumber(ep.series));
    els.facStyle.value = ep.styleId || STYLES[0].id;
    els.facAspect.value = (ep.config && ep.config.aspect) || '9:16';
    els.facTitle.value = '';
    els.facPrompt.value = `Continuación de "${ep.title}" en la serie ${ep.series}. `;
    switchView('factory');
    els.facTitle.focus();
  }

  function renderCatalog() {
    const all = F.loadCatalog();
    updateCatalogBadge();

    const seriesSet = new Set(all.map((x) => x.series || 'Sin serie'));
    const inBrain = all.filter((x) => x.status === 'brain').length;
    const ready = all.filter((x) => x.status === 'ready').length;
    els.catalogStats.innerHTML = `
      <div class="stat-pill"><strong>${all.length}</strong><span>Trabajos totales</span></div>
      <div class="stat-pill"><strong>${seriesSet.size}</strong><span>Series organizadas</span></div>
      <div class="stat-pill"><strong>${inBrain}</strong><span>En Brain Harness</span></div>
      <div class="stat-pill"><strong>${ready}</strong><span>Listos</span></div>
    `;

    const q = state.catalogSearch.trim().toLowerCase();
    const filtered = all.filter((ep) => {
      const stOk = state.catalogStatus === 'all' || ep.status === state.catalogStatus;
      const hay = `${ep.series} ${ep.title} ${ep.prompt} ${ep.styleId}`.toLowerCase();
      return stOk && (!q || hay.includes(q));
    });

    if (!filtered.length) {
      els.catalogList.innerHTML = `<div class="factory-card" style="text-align:center;color:#8ea0be;">No hay episodios que coincidan. Usa <strong>+ Nuevo Capítulo</strong> para crear uno.</div>`;
      return;
    }

    const groups = new Map();
    filtered.forEach((ep) => {
      const key = ep.series || 'Sin serie';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(ep);
    });

    els.catalogList.innerHTML = '';
    groups.forEach((eps, seriesName) => {
      eps.sort((a, b) => (Number(a.episodeNum) || 0) - (Number(b.episodeNum) || 0));
      const wrap = document.createElement('section');
      wrap.className = 'series-group';
      wrap.innerHTML = `
        <div class="series-head">
          <div>
            <h3>${escapeAttr(seriesName)}</h3>
            <span class="series-meta">${eps.length} episodio(s) · Próximo: Ep. ${String(F.getNextEpisodeNumber(seriesName)).padStart(2, '0')}</span>
          </div>
          <button class="btn btn-secondary btn-xs" data-next-series="${escapeAttr(seriesName)}">+ Siguiente capítulo</button>
        </div>
        <div class="episode-rows"></div>
      `;
      const rows = wrap.querySelector('.episode-rows');
      eps.forEach((ep) => {
        const st = getStyleById(ep.styleId);
        const dur = getTotalDuration(ep.config || st.defaultConfig);
        const label = ep.status === 'brain' ? 'En Brain' : ep.status === 'ready' ? 'Listo' : 'Borrador';
        const row = document.createElement('div');
        row.className = 'episode-row';
        row.innerHTML = `
          <span class="ep-num">EP. ${String(ep.episodeNum || 1).padStart(2, '0')}</span>
          <div class="ep-title">
            <strong>${escapeAttr(ep.title)}</strong>
            <span>${escapeAttr((ep.prompt || '').slice(0, 74))}</span>
          </div>
          <span class="ep-style">${st.name}</span>
          <span class="ep-dur">${dur.toFixed(1)}s · ${(ep.config && ep.config.aspect) || '9:16'}</span>
          <span class="status-badge ${ep.status}">${label}</span>
          <div class="ep-actions">
            <button class="btn btn-primary btn-xs" data-open="${ep.id}">Abrir</button>
            <button class="btn btn-ghost btn-xs" data-del-ep="${ep.id}" title="Eliminar">✕</button>
          </div>
        `;
        rows.appendChild(row);
      });

      wrap.querySelector('[data-next-series]').addEventListener('click', () => {
        openNextChapterInFactory(eps[eps.length - 1]);
      });
      wrap.querySelectorAll('[data-open]').forEach((b) => {
        b.addEventListener('click', () => {
          const ep = all.find((x) => x.id === b.dataset.open);
          if (!ep) return;
          state.activeEpisodeId = ep.id;
          openStyleInStudio(ep.styleId, ep.config);
        });
      });
      wrap.querySelectorAll('[data-del-ep]').forEach((b) => {
        b.addEventListener('click', () => {
          F.deleteEpisode(b.dataset.delEp);
          renderCatalog();
          showToast('Episodio eliminado del catálogo');
        });
      });
      els.catalogList.appendChild(wrap);
    });
  }

  /* ------------------------------------------------------------------------
     PRIVATE MEDIA LIBRARY V4 IMPORT
     Imported source URLs remain in this browser's localStorage only.
     ------------------------------------------------------------------------ */
  const MEDIA_ARCHIVE_KEY = 'synthetiq_mc_media_archive_v1';

  function loadMediaArchive() {
    try {
      const parsed = JSON.parse(localStorage.getItem(MEDIA_ARCHIVE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  }

  function renderMediaArchive() {
    if (!els.mediaArchiveGrid) return;
    const items = loadMediaArchive();
    const q = (els.mediaArchiveSearch?.value || '').trim().toLowerCase();
    const completed = items.filter((x) => x.source_status === 'completed').length;
    const unavailable = items.length - completed;
    els.mediaArchiveStats.innerHTML = `
      <div class="stat-pill"><strong>${items.length}</strong><span>Registros importados</span></div>
      <div class="stat-pill"><strong>${completed}</strong><span>Marcados completados</span></div>
      <div class="stat-pill"><strong>${unavailable}</strong><span>Restringidos / no disponibles</span></div>
      <div class="stat-pill"><strong>LOCAL</strong><span>Datos privados en este navegador</span></div>
    `;
    const filtered = items.filter((x) => `${x.title} ${x.series} ${x.provider} ${x.model}`.toLowerCase().includes(q));
    els.mediaArchiveGrid.innerHTML = '';
    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'factory-card';
      empty.textContent = items.length ? 'No hay vídeos que coincidan con la búsqueda.' : 'Aún no has importado tu Media Library V4. Usa “Importar respaldo V4” y selecciona el JSON de respaldo.';
      els.mediaArchiveGrid.appendChild(empty);
      return;
    }
    filtered.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'media-archive-card';
      const title = document.createElement('h3');
      title.textContent = item.title || 'Vídeo sin título';
      const meta = document.createElement('p');
      meta.className = 'media-archive-meta';
      meta.textContent = [item.series, item.provider, item.model].filter(Boolean).join(' · ') || 'Sin metadatos';
      const status = document.createElement('span');
      status.className = 'status-badge ' + (item.source_status === 'completed' ? 'ready' : 'draft');
      status.textContent = item.source_status === 'completed' ? 'Completado · original remoto' : (item.source_status || 'Estado desconocido');
      const privacy = document.createElement('p');
      privacy.className = 'media-archive-note';
      privacy.textContent = item.storage_status === 'remote_only' ? 'Original alojado remotamente; el enlace puede caducar.' : (item.storage_status || 'Estado de almacenamiento no indicado');
      card.append(title, meta, status, privacy);
      if (item.source_status === 'completed' && item.source_url) {
        const play = document.createElement('button');
        play.type = 'button';
        play.className = 'btn btn-primary btn-sm';
        play.textContent = 'Reproducir original';
        play.addEventListener('click', () => {
          let video = card.querySelector('video');
          if (!video) {
            video = document.createElement('video');
            video.controls = true;
            video.playsInline = true;
            video.preload = 'metadata';
            video.className = 'media-archive-player';
            video.addEventListener('error', () => {
              const msg = card.querySelector('.media-archive-error');
              if (msg) msg.textContent = 'No se pudo cargar el original. El enlace remoto podría haber expirado.';
            });
            card.appendChild(video);
          }
          video.src = item.source_url;
          video.load();
          video.play().catch(() => {});
        });
        card.appendChild(play);
        const error = document.createElement('p');
        error.className = 'media-archive-error';
        card.appendChild(error);
      } else {
        const note = document.createElement('p');
        note.className = 'media-archive-note';
        note.textContent = 'Sin reproducción: este registro no está marcado como completado o no tiene un original disponible.';
        card.appendChild(note);
      }
      els.mediaArchiveGrid.appendChild(card);
    });
  }

  function importMediaLibraryV4(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(String(reader.result || '{}'));
        let source = [];
        if (payload.schema_version === 'media-library-v4-backup') {
          source = payload.catalog?.items || payload.catalog?.catalog || [];
        } else if (payload.schema_version === 'media-library-v4') {
          source = Array.isArray(payload.catalog) ? payload.catalog : (payload.catalog?.items || []);
        }
        if (!Array.isArray(source) || !source.length || source.some((x) => !x || typeof x.id !== 'string' || typeof x.title !== 'string' || typeof x.source_status !== 'string')) {
          throw new Error('El archivo no contiene un respaldo válido de Media Library V4.');
        }
        const safe = source.map((x) => ({
          id: x.id,
          title: x.title,
          series: x.series || '',
          provider: x.provider || '',
          model: x.model || '',
          source_status: x.source_status,
          storage_status: x.storage_status || '',
          source_url: x.source_status === 'completed' && /^https?:\/\//i.test(x.source_url || '') ? x.source_url : ''
        }));
        localStorage.setItem(MEDIA_ARCHIVE_KEY, JSON.stringify(safe));
        renderMediaArchive();
        showToast(`Media Library importada: ${safe.length} registros. Los enlaces permanecen privados en este navegador.`);
      } catch (err) {
        showToast(err.message || 'No se pudo importar el respaldo V4.');
      } finally {
        els.mediaV4FileInput.value = '';
      }
    };
    reader.onerror = () => showToast('No se pudo leer el archivo seleccionado.');
    reader.readAsText(file);
  }

  /* ------------------------------------------------------------------------
     EVENTS
     ------------------------------------------------------------------------ */
  els.tabLibrary.addEventListener('click', () => switchView('library'));
  els.tabFactory.addEventListener('click', () => switchView('factory'));
  els.tabStudio.addEventListener('click', () => switchView('studio'));
  els.tabCatalog.addEventListener('click', () => switchView('catalog'));
  els.goHomeBtn.addEventListener('click', () => switchView('library'));
  els.btnSwitchStyle.addEventListener('click', () => switchView('library'));
  els.btnQuickCreate.addEventListener('click', () => switchView('factory'));
  els.btnCatalogNew.addEventListener('click', () => switchView('factory'));

  els.btnProbeBrain.addEventListener('click', () => checkBrainStatus(true));
  els.facSeries.addEventListener('blur', () => {
    if (els.facSeries.value.trim()) {
      els.facEpisodeNum.value = String(F.getNextEpisodeNumber(els.facSeries.value));
    }
  });
  els.btnGenerateEpisode.addEventListener('click', () => createEpisodeFromFactory(false));
  els.btnSendToBrain.addEventListener('click', () => createEpisodeFromFactory(true));
  els.facStyle.addEventListener('change', updateBlueprintCard);

  els.catalogSearch.addEventListener('input', () => {
    state.catalogSearch = els.catalogSearch.value;
    renderCatalog();
  });
  els.catalogStatusChips.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      els.catalogStatusChips.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.catalogStatus = chip.dataset.status;
      renderCatalog();
    });
  });
  if (els.btnImportMediaV4 && els.mediaV4FileInput) {
    els.btnImportMediaV4.addEventListener('click', () => els.mediaV4FileInput.click());
    els.mediaV4FileInput.addEventListener('change', () => {
      const file = els.mediaV4FileInput.files && els.mediaV4FileInput.files[0];
      if (file) importMediaLibraryV4(file);
    });
    els.mediaArchiveSearch.addEventListener('input', renderMediaArchive);
  }

  els.btnExportCatalog.addEventListener('click', () => {
    const items = F.loadCatalog();
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), items }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'synthetiq-motion-catalog.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Respaldo del catálogo descargado');
  });
  els.btnSyncBrainJobs.addEventListener('click', async () => {
    try {
      const jobs = await F.fetchBrainJobs(els.inputBrainUrl.value);
      jobs.forEach((j) => {
        F.upsertEpisode({
          id: `brain_${j.id}`,
          series: 'Brain Harness Jobs',
          episodeNum: 1,
          title: j.title || j.id,
          prompt: `Trabajo sincronizado desde SynthetIQ Brain (${j.status})`,
          styleId: (j.scenes && j.scenes[0] && j.scenes[0].source && STYLES.some((s) => s.id === j.scenes[0].source))
            ? j.scenes[0].source
            : 'cyber-hud',
          status: j.status === 'completed' ? 'ready' : 'brain',
          source: 'brain',
          brainJobId: j.id,
          createdAt: j.createdAt || new Date().toISOString(),
          config: clone(STYLES[0].defaultConfig),
        });
      });
      renderCatalog();
      showToast(`Sincronizados ${jobs.length} trabajo(s) de Brain`);
    } catch {
      showToast('No se pudo conectar a Brain (http://localhost:3100)');
    }
  });

  els.styleSearch.addEventListener('input', () => {
    state.search = els.styleSearch.value;
    state.libraryPage = 0;
    renderLibrary();
  });
  els.filterChips.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      els.filterChips.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.category = chip.dataset.cat;
      state.libraryPage = 0;
      renderLibrary();
    });
  });

  if (els.btnLoadMoreStyles) {
    els.btnLoadMoreStyles.addEventListener('click', () => { state.libraryPage += 1; renderLibrary(); });
  }

  // Left drawer tabs & timeline ruler scrubbing
  if (els.drawerTabs) {
    els.drawerTabs.querySelectorAll('.dtab').forEach((btn) => {
      btn.addEventListener('click', () => setDrawerTab(btn.dataset.dtab));
    });
  }
  if (els.tlTracks) {
    let draggingTl = false;
    const scrubAtEvent = (e) => {
      const rect = els.tlTracks.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const dur = getTotalDuration(state.config);
      state.currentTime = ratio * dur;
      if (els.studioAudio.src) {
        els.studioAudio.currentTime = Math.min(state.currentTime, els.studioAudio.duration || state.currentTime);
      }
    };
    els.tlTracks.addEventListener('mousedown', (e) => { draggingTl = true; scrubAtEvent(e); });
    window.addEventListener('mousemove', (e) => { if (draggingTl) scrubAtEvent(e); });
    window.addEventListener('mouseup', () => { draggingTl = false; });
  }

  // Studio bindings
  els.inputBadge.addEventListener('input', () => { state.config.badge = els.inputBadge.value; updatePromptPreview(); });
  els.inputTitle.addEventListener('input', () => { state.config.title = els.inputTitle.value; updatePromptPreview(); });
  els.inputSubtitle.addEventListener('input', () => { state.config.subtitle = els.inputSubtitle.value; updatePromptPreview(); });
  els.inputAccent.addEventListener('input', () => {
    state.config.accent = els.inputAccent.value;
    els.accentHex.textContent = els.inputAccent.value.toUpperCase();
    updatePromptPreview();
  });
  els.inputSecondary.addEventListener('input', () => {
    state.config.secondary = els.inputSecondary.value;
    els.secondaryHex.textContent = els.inputSecondary.value.toUpperCase();
    updatePromptPreview();
  });
  els.inputFpsMode.addEventListener('change', () => { state.config.fpsMode = els.inputFpsMode.value; updatePromptPreview(); });

  els.formatSelector.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.config.aspect = btn.dataset.aspect;
      els.formatSelector.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      resizeStudioCanvas();
      updatePromptPreview();
    });
  });

  els.btnAddScene.addEventListener('click', () => {
    state.config.scenes.push({ text: `Nueva escena ${state.config.scenes.length + 1}`, dur: 3.5 });
    renderScenesEditor();
    updateTimelineMeta();
  });

  function syncAudioPlayback() {
    const a = els.studioAudio;
    if (!a || !a.src) return;
    if (state.view === 'studio' && state.playing && !state.exporting) {
      if (Math.abs(a.currentTime - state.currentTime) > 0.25) {
        a.currentTime = Math.min(state.currentTime, a.duration || state.currentTime);
      }
      if (a.paused) a.play().catch(() => {});
    } else if (!a.paused && !state.exporting) {
      a.pause();
    }
  }

  // Player controls
  els.btnPlayPause.addEventListener('click', () => {
    state.playing = !state.playing;
    els.btnPlayPause.textContent = state.playing ? '⏸' : '▶';
    syncAudioPlayback();
  });
  els.btnRestart.addEventListener('click', () => {
    state.currentTime = 0;
    if (els.studioAudio.src) els.studioAudio.currentTime = 0;
  });
  els.timelineScrubber.addEventListener('input', () => {
    state.currentTime = Number(els.timelineScrubber.value) || 0;
    if (els.studioAudio.src) {
      els.studioAudio.currentTime = Math.min(state.currentTime, els.studioAudio.duration || state.currentTime);
    }
  });

  // Audio upload / clear / mute
  els.btnUploadAudio.addEventListener('click', () => els.audioFileInput.click());
  els.audioFileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (audioObjectUrl) URL.revokeObjectURL(audioObjectUrl);
    audioObjectUrl = URL.createObjectURL(file);
    els.studioAudio.src = audioObjectUrl;
    els.studioAudio.loop = true;
    els.audioFileName.textContent = file.name;
    els.audioBadge.classList.remove('hidden');
    els.btnClearAudio.classList.remove('hidden');
    els.studioAudio.onloadedmetadata = () => {
      const dur = els.studioAudio.duration;
      if (Number.isFinite(dur) && dur >= 2 && dur <= 120) {
        showToast(`Audio cargado (${dur.toFixed(1)}s): ${file.name}`);
      } else {
        showToast(`Audio cargado: ${file.name}`);
      }
      syncAudioPlayback();
      renderAudioLane();
    };
    e.target.value = '';
  });
  els.btnClearAudio.addEventListener('click', () => {
    els.studioAudio.pause();
    els.studioAudio.removeAttribute('src');
    els.studioAudio.load();
    if (audioObjectUrl) { URL.revokeObjectURL(audioObjectUrl); audioObjectUrl = null; }
    els.audioBadge.classList.add('hidden');
    els.btnClearAudio.classList.add('hidden');
    renderAudioLane();
    showToast('Audio eliminado');
  });
  els.btnMuteAudio.addEventListener('click', () => {
    els.studioAudio.muted = !els.studioAudio.muted;
    els.btnMuteAudio.textContent = els.studioAudio.muted ? '🔇' : '🔊';
  });

  // Exporters
  els.btnExportHtml.addEventListener('click', () => {
    const file = exportStandaloneHtml(state.activeStyleId, state.config);
    showToast(`HTML autónomo descargado: ${file}`);
  });

  els.btnDownloadJson.addEventListener('click', () => {
    const file = exportJson(state.activeStyleId, state.config);
    showToast(`Receta guardada: ${file}`);
  });

  els.btnCopyJson.addEventListener('click', async () => {
    const txt = JSON.stringify(buildRecipe(state.activeStyleId, state.config), null, 2);
    await copyText(txt, 'JSON copiado al portapapeles');
  });

  els.btnCopyPrompt.addEventListener('click', async () => {
    await copyText(els.promptPreview.value, 'Prompt de capítulo copiado');
  });

  function saveCurrentStudioToCatalog() {
    const style = getStyleById(state.activeStyleId);
    const all = F.loadCatalog();
    const existing = state.activeEpisodeId ? all.find((x) => x.id === state.activeEpisodeId) : null;
    const ep = existing ? {
      ...existing,
      title: state.config.title || existing.title,
      styleId: state.activeStyleId,
      status: 'ready',
      config: clone(state.config),
    } : {
      id: `ep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      series: style.name,
      episodeNum: F.getNextEpisodeNumber(style.name),
      title: state.config.title || style.name,
      prompt: state.config.subtitle || style.desc,
      styleId: state.activeStyleId,
      status: 'ready',
      source: 'studio',
      brainJobId: null,
      createdAt: new Date().toISOString(),
      config: clone(state.config),
    };
    state.activeEpisodeId = ep.id;
    F.upsertEpisode(ep);
    updateCatalogBadge();
    showToast(`Guardado en Catálogo: ${ep.series} · Ep. ${String(ep.episodeNum).padStart(2, '0')}`);
  }

  if (els.btnSaveToCatalog) {
    els.btnSaveToCatalog.addEventListener('click', saveCurrentStudioToCatalog);
  }
  if (els.btnStudioNextChapter) {
    els.btnStudioNextChapter.addEventListener('click', () => {
      const saved = saveCurrentStudioToCatalog();
      const all = F.loadCatalog();
      const ep = all.find((x) => x.id === state.activeEpisodeId) || {
        series: getStyleById(state.activeStyleId).name,
        episodeNum: 1,
        title: state.config.title || 'Capítulo 1',
        styleId: state.activeStyleId,
        config: state.config,
      };
      openNextChapterInFactory(ep);
      showToast(`Continuando historia de "${ep.series}"`);
    });
  }

  els.btnExportMp4.addEventListener('click', async () => {
    if (state.exporting) return;
    state.exporting = true;
    els.btnExportMp4.disabled = true;
    els.btnExportVideo.disabled = true;
    els.exportProgress.classList.remove('hidden');
    els.exportProgressFill.style.width = '0%';
    els.exportProgressText.textContent = 'Codificando MP4... 0%';

    try {
      const file = await exportCanvasMp4({
        canvas: els.studioCanvas,
        styleId: state.activeStyleId,
        cfg: state.config,
        audioEl: els.studioAudio.src ? els.studioAudio : null,
        fps: els.exportFpsSelect ? Number(els.exportFpsSelect.value) : 30,
        onProgress: (p) => {
          const pct = Math.round(p * 100);
          els.exportProgressFill.style.width = `${pct}%`;
          els.exportProgressText.textContent = `Codificando MP4... ${pct}%`;
        },
      });
      showToast(`Video MP4 exportado: ${file}`);
    } catch (err) {
      showToast(err.message || 'No se pudo exportar MP4, prueba WebM');
    } finally {
      state.exporting = false;
      els.btnExportMp4.disabled = false;
      els.btnExportVideo.disabled = false;
      setTimeout(() => els.exportProgress.classList.add('hidden'), 1200);
      state.lastTick = performance.now();
    }
  });

  els.btnExportVideo.addEventListener('click', async () => {
    if (state.exporting) return;
    state.exporting = true;
    els.btnExportVideo.disabled = true;
    els.exportProgress.classList.remove('hidden');
    els.exportProgressFill.style.width = '0%';
    els.exportProgressText.textContent = 'Grabando... 0%';

    try {
      const file = await exportCanvasWebm({
        canvas: els.studioCanvas,
        styleId: state.activeStyleId,
        cfg: state.config,
        audioEl: els.studioAudio.src ? els.studioAudio : null,
        fps: els.exportFpsSelect ? Number(els.exportFpsSelect.value) : 30,
        onProgress: (p) => {
          const pct = Math.round(p * 100);
          els.exportProgressFill.style.width = `${pct}%`;
          els.exportProgressText.textContent = `Grabando video... ${pct}%`;
        },
      });
      showToast(`Video WebM exportado: ${file}`);
    } catch (err) {
      showToast(err.message || 'Error al exportar video');
    } finally {
      state.exporting = false;
      els.btnExportVideo.disabled = false;
      setTimeout(() => els.exportProgress.classList.add('hidden'), 1200);
      state.lastTick = performance.now();
    }
  });

  // Import JSON
  els.btnImportJson.addEventListener('click', () => els.importFileInput.click());
  els.importFileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.styleId || !parsed.config) throw new Error('Formato inválido');
        openStyleInStudio(parsed.styleId, parsed.config);
      } catch {
        showToast('No se pudo leer el archivo JSON');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(successMsg);
    }
  }

  // Keyboard shortcuts inside Studio (Spacebar play/pause, Ctrl+S save to catalog)
  window.addEventListener('keydown', (e) => {
    if (state.view !== 'studio') return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveCurrentStudioToCatalog();
      return;
    }
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    if (e.code === 'Space') {
      e.preventDefault();
      state.playing = !state.playing;
      els.btnPlayPause.textContent = state.playing ? '⏸' : '▶';
    }
  });

  // ========================================================================
  // MODAL 1: CONECTAR IA (OPENROUTER OAUTH PKCE + BYOK)
  // ========================================================================
  function syncAiModalUI() {
    const auth = AI.getAuth();
    els.aiModeSelect.value = auth.mode || 'brain';
    els.aiModelInput.value = auth.model || '';
    els.aiModelInput.placeholder = AI.PROVIDER_DEFAULTS[auth.mode]?.defaultModel || 'Auto';
    els.aiApiKeyInput.value = auth.apiKey || '';

    if (AI.hasDirectClientAI()) {
      els.btnOpenAiModal.textContent = `⚡ IA: ${auth.mode.toUpperCase()}`;
      els.aiAuthStatusText.textContent = `Conectado con tu propia cuota (${auth.mode} · ${auth.model || 'default'}).`;
    } else {
      els.btnOpenAiModal.textContent = '⚡ Conectar IA';
      els.aiAuthStatusText.textContent = 'Modo actual: SynthetIQ Brain Harness (o modo local sin IA).';
    }
  }

  els.btnOpenAiModal.addEventListener('click', () => {
    syncAiModalUI();
    els.modalAi.classList.remove('hidden');
  });
  els.btnCloseAiModal.addEventListener('click', () => els.modalAi.classList.add('hidden'));
  els.aiModeSelect.addEventListener('change', () => {
    const def = AI.PROVIDER_DEFAULTS[els.aiModeSelect.value];
    els.aiModelInput.placeholder = def?.defaultModel || 'Auto';
  });
  els.btnOpenRouterOAuth.addEventListener('click', async () => {
    try {
      await AI.startOpenRouterOAuth();
    } catch (err) {
      showToast(err.message || 'No se pudo iniciar OpenRouter OAuth');
    }
  });
  els.btnSaveAiAuth.addEventListener('click', () => {
    AI.setAuth({
      mode: els.aiModeSelect.value,
      model: els.aiModelInput.value.trim(),
      apiKey: els.aiApiKeyInput.value.trim(),
    });
    syncAiModalUI();
    els.modalAi.classList.add('hidden');
    showToast('Conexión de IA guardada en tu navegador');
  });
  els.btnClearAiAuth.addEventListener('click', () => {
    AI.clearAuth();
    syncAiModalUI();
    showToast('API Key desconectada');
  });

  // ========================================================================
  // MODAL 2: CLONAR ESTILO DESDE VIDEO / CAPTURAS
  // ========================================================================
  let cloneFrameDataUrls = [];

  function openCloneModal() {
    els.cloneBaseEngine.innerHTML = '';
    STYLES.forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = `${s.code} · ${s.name}`;
      els.cloneBaseEngine.appendChild(opt);
    });
    cloneFrameDataUrls = [];
    els.cloneFramesInfo.textContent = '0 imágenes seleccionadas';
    els.cloneStatusMsg.textContent = AI.hasDirectClientAI()
      ? `Listo para analizar con tu cuenta (${AI.getAuth().mode}).`
      : 'Sin clave directa conectada: puedes crearlo manual o conectar tu IA en "⚡ Conectar IA".';
    els.modalClone.classList.remove('hidden');
  }

  els.btnOpenCloneModal.addEventListener('click', openCloneModal);
  els.btnCloseCloneModal.addEventListener('click', () => els.modalClone.classList.add('hidden'));
  els.btnClonePickFrames.addEventListener('click', () => els.cloneFramesInput.click());
  els.cloneFramesInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 3);
    cloneFrameDataUrls = await Promise.all(
      files.map(
        (f) =>
          new Promise((res) => {
            const r = new FileReader();
            r.onload = () => res(String(r.result || ''));
            r.readAsDataURL(f);
          })
      )
    );
    els.cloneFramesInfo.textContent = `${cloneFrameDataUrls.length} imagen(es) lista(s)`;
    e.target.value = '';
  });

  function finalizeClonedStyle(spec) {
    const created = registerCustomStyle(spec);
    renderLibrary();
    populateFactoryOptions();
    els.modalClone.classList.add('hidden');
    openStyleInStudio(created.id);
    showToast(`Estilo clonado y agregado: ${created.name}`);
  }

  els.btnCloneManual.addEventListener('click', () => {
    const name = els.cloneName.value.trim() || 'Mi Estilo Clonado';
    const desc = els.cloneDesc.value.trim() || 'Estilo personalizado creado en Motion Code Studio.';
    finalizeClonedStyle({
      name,
      desc,
      category: els.cloneCategory.value,
      baseEngine: els.cloneBaseEngine.value,
    });
  });

  els.btnCloneWithAi.addEventListener('click', async () => {
    const name = els.cloneName.value.trim() || 'Estilo Clonado IA';
    const desc = els.cloneDesc.value.trim();
    if (!desc && !cloneFrameDataUrls.length) {
      showToast('Describe el estilo o sube al menos 1 captura');
      return;
    }

    const baseIds = STYLES.map((s) => `${s.id} (${s.name})`).join(', ');
    const prompt = [
      `Analiza esta referencia de video/estilo para agregarla al catálogo de Motion Code Studio.`,
      `Nombre deseado: ${name}`,
      `Descripción/Link: ${desc || '(ver capturas adjuntas)'}`,
      `Motores base disponibles: ${baseIds}`,
      `Devuelve SOLO un objeto JSON válido con esta estructura exacta:`,
      `{"name":"...","desc":"...","category":"personajes|narrativo|tech|comic","baseEngine":"id-del-motor","accent":"#hex","secondary":"#hex","fpsMode":"smooth|twos|threes","title":"Título ejemplo","subtitle":"Hook ejemplo","scenes":[{"role":"HOOK","text":"...","dur":2.5},{"role":"PROBLEMA","text":"...","dur":3.5},{"role":"ACCIÓN","text":"...","dur":3.5},{"role":"CTA","text":"...","dur":3.0}],"blueprint":{"name":"...","hook":"...","problem":"...","fx":"...","cta":"...","pacing":[2.5,3.5,3.5,3.0],"roles":["HOOK","PROBLEMA","ACCIÓN","CTA"]}}`,
    ].join('\\n');

    els.btnCloneWithAi.disabled = true;
    els.cloneStatusMsg.textContent = '⏳ Analizando estilo y extrayendo receta viral...';
    try {
      let rawText = '';
      if (AI.hasDirectClientAI()) {
        rawText = await AI.completeWithClientAI({ prompt, images: cloneFrameDataUrls });
      } else if (state.brainOnline) {
        const res = await F.streamChapterFromBrain({
          episode: {
            series: 'Clonado',
            episodeNum: 1,
            title: name,
            prompt,
            styleId: els.cloneBaseEngine.value,
            config: { aspect: '9:16', scenes: [{ text: desc, dur: 4 }] },
          },
          url: els.inputBrainUrl.value,
          provider: els.facProvider.value,
          model: els.facModel.value.trim(),
        });
        rawText = res.finalText || '';
      } else {
        throw new Error('Conecta tu IA en "⚡ Conectar IA" (OpenRouter / BYOK) o enciende Brain.');
      }

      const match = String(rawText).match(/\{[\s\S]*"baseEngine"[\s\S]*\}/);
      if (!match) throw new Error('La IA no devolvió un JSON válido de estilo.');
      const parsed = JSON.parse(match[0]);
      finalizeClonedStyle(parsed);
    } catch (err) {
      els.cloneStatusMsg.textContent = `⚠ ${err.message}`;
      showToast(err.message);
    } finally {
      els.btnCloneWithAi.disabled = false;
    }
  });

  // Grid Size (S / M / L) & Quick Preview Lightbox
  let lightboxStyleId = null;
  function openPreviewLightbox(styleId) {
    const st = getStyleById(styleId);
    lightboxStyleId = st.id;
    els.previewModalCat.textContent = `${st.code} · ${st.categoryLabel}`;
    els.previewModalTitle.textContent = st.name;
    els.modalPreview.classList.remove('hidden');
  }
  if (els.btnClosePreviewModal) {
    els.btnClosePreviewModal.addEventListener('click', () => {
      lightboxStyleId = null;
      els.modalPreview.classList.add('hidden');
    });
  }
  if (els.btnPreviewUse) {
    els.btnPreviewUse.addEventListener('click', () => {
      const id = lightboxStyleId;
      lightboxStyleId = null;
      els.modalPreview.classList.add('hidden');
      if (id) openStyleInStudio(id);
    });
  }
  if (els.btnPreviewHtml) {
    els.btnPreviewHtml.addEventListener('click', () => {
      if (!lightboxStyleId) return;
      const st = getStyleById(lightboxStyleId);
      const file = exportStandaloneHtml(st.id, st.defaultConfig);
      showToast(`HTML descargado: ${file}`);
    });
  }
  if (els.gridSizeGroup) {
    els.gridSizeGroup.querySelectorAll('.size-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        els.gridSizeGroup.querySelectorAll('.size-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        els.stylesGrid.classList.remove('size-md', 'size-lg');
        if (btn.dataset.size === 'md') els.stylesGrid.classList.add('size-md');
        if (btn.dataset.size === 'lg') els.stylesGrid.classList.add('size-lg');
      });
    });
  }

  // Global ES / EN UI language toggle
  let uiLang = 'es';
  if (els.btnLangToggle) {
    els.btnLangToggle.addEventListener('click', () => {
      uiLang = uiLang === 'es' ? 'en' : 'es';
      els.btnLangToggle.textContent = uiLang.toUpperCase();
      const map = uiLang === 'en' ? {
        tabLibrary: 'Style Library',
        tabFactory: 'Factory (Prompt)',
        tabStudio: 'Studio Editor',
        btnOpenCloneModal: '+ Clone Style',
        btnQuickCreate: '+ New Chapter',
        btnExportMp4: 'Export MP4',
      } : {
        tabLibrary: 'Librería de Estilos',
        tabFactory: 'Fábrica (Prompt)',
        tabStudio: 'Editor',
        btnOpenCloneModal: '+ Clonar Estilo',
        btnQuickCreate: '+ Nuevo Capítulo',
        btnExportMp4: 'Exportar MP4',
      };
      Object.entries(map).forEach(([k, v]) => {
        if (els[k]) els[k].textContent = v;
      });
      showToast(uiLang === 'en' ? 'Language: English' : 'Idioma: Español');
    });
  }

  // Init
  renderLibrary();
  populateFactoryOptions();
  updateCatalogBadge();
  syncStudioControls();
  syncAiModalUI();
  checkBrainStatus(false);
  AI.handleOpenRouterCallbackIfPresent()
    .then((res) => {
      if (res) {
        syncAiModalUI();
        showToast('¡OpenRouter conectado con tu cuenta!');
      }
    })
    .catch((err) => showToast(err.message));
  requestAnimationFrame(loop);
})();
