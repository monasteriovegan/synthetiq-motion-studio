/* ==========================================================================
   SYNTHETIQ MOTION CODE STUDIO — BRAIN HARNESS & CATALOG STORE
   Conecta con el servidor real de SynthetIQ Brain (localhost:3100) cuando
   está activo y mantiene un catálogo ordenado local (localStorage + JSON)
   de series, capítulos, prompts y trabajos renderizados.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'synthetiq_mc_catalog_v2';
  const BRAIN_URL_KEY = 'synthetiq_mc_brain_url';

  const SEED_CATALOG = [
    {
      id: 'ep_seed_grandline_01',
      series: 'Archivo Grand Line',
      episodeNum: 1,
      title: 'El Origen del Sombrero',
      prompt: 'Explicar en formato épico cómo el sombrero de Luffy pasó de Gol D. Roger a Shanks y luego a Luffy.',
      styleId: 'archivo-nautico',
      status: 'ready',
      source: 'local',
      brainJobId: null,
      createdAt: '2026-12-01T15:00:00Z',
      config: {
        badge: 'ARCHIVO GRAND LINE • EP. 01',
        title: 'El Origen del Sombrero',
        subtitle: 'No empezó con Shanks',
        aspect: '9:16',
        accent: '#f5c542',
        secondary: '#38bdf8',
        fpsMode: 'smooth',
        scenes: [
          { text: 'El sombrero de Luffy no empezó con Shanks', dur: 4 },
          { text: 'Gol D. Roger fue el primer portador conocido', dur: 4 },
          { text: 'Antes de partir, se lo confió al joven Shanks', dur: 4 },
          { text: 'Una promesa que cruza generaciones', dur: 4 },
        ],
      },
    },
    {
      id: 'ep_seed_mente_01',
      series: 'Código Oculto de la Mente',
      episodeNum: 1,
      title: 'La Trampa de las 72 Horas',
      prompt: 'Explicar cómo la dopamina inicial se apaga a las 72 horas y por qué posponemos lo importante.',
      styleId: 'codigo-mente',
      status: 'ready',
      source: 'local',
      brainJobId: null,
      createdAt: '2026-12-02T18:00:00Z',
      config: {
        badge: 'CÓDIGO MENTE • EP. 01',
        title: 'La Trampa de las 72 Horas',
        subtitle: 'Por qué tu cerebro pospone lo importante',
        aspect: '9:16',
        accent: '#00f0ff',
        secondary: '#a855f7',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Tu motivación dura menos de 72 horas', dur: 4 },
          { text: 'La dopamina premia la intención, no la acción', dur: 4 },
          { text: 'Crea un micro-paso antes del día tres', dur: 4 },
        ],
      },
    },
    {
      id: 'ep_seed_cosmos_01',
      series: 'Expedientes del Cosmos',
      episodeNum: 1,
      title: 'Horizonte de Eventos',
      prompt: 'Viaje cinematográfico hacia un agujero negro y dilatación temporal cerca del disco de acreción.',
      styleId: 'expedientes-cosmos',
      status: 'ready',
      source: 'local',
      brainJobId: null,
      createdAt: '2026-12-04T20:00:00Z',
      config: {
        badge: 'EXPEDIENTES DEL COSMOS • EP. 01',
        title: 'Horizonte de Eventos',
        subtitle: 'Un viaje solo de ida fuera del tiempo',
        aspect: '9:16',
        accent: '#ff9f1c',
        secondary: '#38bdf8',
        fpsMode: 'smooth',
        scenes: [
          { text: 'Al acercarte al disco, la gravedad dobla la luz', dur: 4 },
          { text: 'Cinco segundos aquí son cien años en la Tierra', dur: 4 },
          { text: 'Más allá del horizonte no hay retorno', dur: 4 },
        ],
      },
    },
    {
      id: 'ep_seed_sabias_01',
      series: '¿Sabías Qué...?',
      episodeNum: 1,
      title: 'Lluvia de Diamantes',
      prompt: 'Curiosidad viral sobre cómo la presión extrema en Neptuno y Urano produce lluvia de diamantes.',
      styleId: 'sabias-que',
      status: 'ready',
      source: 'local',
      brainJobId: null,
      createdAt: '2026-12-06T12:00:00Z',
      config: {
        badge: '¿SABÍAS QUÉ...? • EP. 01',
        title: 'Lluvia de Diamantes',
        subtitle: 'Lo que ocurre dentro de Neptuno y Urano',
        aspect: '9:16',
        accent: '#00f0ff',
        secondary: '#f59e0b',
        fpsMode: 'smooth',
        scenes: [
          { text: 'En Neptuno y Urano llueven diamantes reales', dur: 4 },
          { text: 'El metano se rompe por presión extrema', dur: 4 },
          { text: 'Cristales caen miles de kilómetros hacia el núcleo', dur: 4 },
        ],
      },
    },
    {
      id: 'ep_seed_pancho_01',
      series: 'El Pancho Glow-Up',
      episodeNum: 1,
      title: 'Día 1 — Ordenando Mi Vida',
      prompt: 'Estilo micho.glowup: humor cotidiano con checklist de hábitos, sticker Día 1, barra XP, ducha, cortinas y ordenar la pieza.',
      styleId: 'micho-glowup',
      status: 'ready',
      source: 'local',
      brainJobId: null,
      createdAt: '2026-12-13T01:00:00Z',
      config: {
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
    },
  ];

  function getBrainUrl() {
    try {
      return localStorage.getItem(BRAIN_URL_KEY) || 'http://localhost:3100';
    } catch {
      return 'http://localhost:3100';
    }
  }

  function setBrainUrl(url) {
    const clean = String(url || 'http://localhost:3100').trim().replace(/\/+$/, '');
    try { localStorage.setItem(BRAIN_URL_KEY, clean); } catch {}
    return clean;
  }

  function loadCatalog() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch {}
    saveCatalog(SEED_CATALOG);
    return JSON.parse(JSON.stringify(SEED_CATALOG));
  }

  function saveCatalog(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }

  function upsertEpisode(item) {
    const items = loadCatalog();
    const idx = items.findIndex((x) => x.id === item.id);
    if (idx >= 0) items[idx] = { ...items[idx], ...item };
    else items.unshift(item);
    saveCatalog(items);
    return items;
  }

  function deleteEpisode(id) {
    const items = loadCatalog().filter((x) => x.id !== id);
    saveCatalog(items);
    return items;
  }

  function getNextEpisodeNumber(seriesName) {
    const target = String(seriesName || '').trim().toLowerCase();
    if (!target) return 1;
    const items = loadCatalog().filter((x) => String(x.series || '').trim().toLowerCase() === target);
    const max = items.reduce((m, x) => Math.max(m, Number(x.episodeNum) || 0), 0);
    return max + 1;
  }

  function getSeriesNames() {
    const set = new Set();
    loadCatalog().forEach((x) => {
      if (x.series) set.add(x.series);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }

  /* ========================================================================
     RECETAS DE VIRALIDAD POR ESTILO (HOOK -> PROBLEMA -> GIRO -> PAYOFF -> CTA)
     Automatiza la estructura narrativa, ritmo de cortes y efectos de retención.
     ======================================================================== */
  const VIRAL_BLUEPRINTS = {
    'micho-glowup': {
      name: 'Glow-Up / Día 1 (Estilo Micho)',
      hook: 'Sticker "DÍA X" + contraste brutal del problema en los primeros 2s.',
      problem: 'Muestra el caos cotidiano (pieza, flojera, excusas) con humor directo.',
      fx: 'Pop elástico, barra XP subiendo, checklist que se marca sola, toast tipo WhatsApp y subtítulos amarillos.',
      cta: 'Cierre de avance ("Día X cumplido") + gancho para pedir el Día siguiente.',
      pacing: [2.5, 3.5, 3.5, 3.5, 3.0],
      roles: ['HOOK', 'PROBLEMA', 'ACCIÓN', 'PROGRESO', 'CTA'],
    },
    'ui-thriller': {
      name: 'UI-Thriller / Black Mirror',
      hook: 'Notificación o monto imposible que rompe la calma en 0–2s.',
      problem: 'Pantalla normal que cambia a modo alerta roja con glitch y radar.',
      fx: 'Glitch cromático, escáner horizontal, contador subiendo y llamada entrante.',
      cta: 'Final abierto o advertencia directa que invita a comentar.',
      pacing: [2.5, 4.0, 4.0, 3.5],
      roles: ['HOOK', 'PROBLEMA', 'GIRO', 'CTA'],
    },
    'manga-cinetico': {
      name: 'Manga Cinético (Tinta + Rojo)',
      hook: 'Viñeta diagonal + onomatopeya gigante (¡SLAM! / ¡BOOM!) en 0–2s.',
      problem: 'Líneas de velocidad + cambio brusco blanco/negro para subir la tensión.',
      fx: 'Shake de impacto, trama halftone, sello rojo girado y texto cortado en alto contraste.',
      cta: 'Cliffhanger tipo fin de capítulo ("Continuará...").',
      pacing: [2.5, 3.5, 4.0, 3.0],
      roles: ['HOOK', 'TENSIÓN', 'IMPACTO', 'CLIFFHANGER'],
    },
    'codigo-mente': {
      name: 'Código Mente / Psicología',
      hook: 'Afirmación incómoda o número (72H) que te identifica al instante.',
      problem: 'Nombra el error silencioso que tu cerebro repite todos los días.',
      fx: 'Ondas EEG pulsando, anillo de cuenta regresiva y contraste cyan/violeta.',
      cta: 'Micro-regla aplicable hoy + pregunta para retención en comentarios.',
      pacing: [2.5, 4.0, 4.0, 3.5],
      roles: ['HOOK', 'PROBLEMA', 'MECANISMO', 'SOLUCIÓN / CTA'],
    },
    'sabias-que': {
      name: '¿Sabías Qué? Pop-Ciencia',
      hook: 'Dato absurdo pero real en 1 frase corta antes de los 2.5s.',
      problem: 'Compara lo imposible con algo cotidiano para que el cerebro lo visualice.',
      fx: 'Tarjeta pop elástica, partículas flotantes y badge de Dato #1 / #2 / #3.',
      cta: 'Dato remate + pregunta rápida para comentarios.',
      pacing: [2.5, 3.5, 3.5, 3.0],
      roles: ['HOOK', 'DATO #1', 'EXPLICACIÓN', 'REMATE / CTA'],
    },
    'expedientes-cosmos': {
      name: 'Expedientes del Cosmos (IMAX)',
      hook: 'Escenario extremo ("Si cayeras hacia...") en 0–3s.',
      problem: 'Distorsión física real (tiempo, luz, gravedad) con escala humana.',
      fx: 'Campo de estrellas en parallax, disco de acreción girando y telemetría IMAX.',
      cta: 'Reflexión de escala que deja pensando y fomenta guardados.',
      pacing: [3.0, 4.0, 4.0, 3.5],
      roles: ['HOOK', 'PROBLEMA FÍSICO', 'ESCALA', 'CIERRE'],
    },
    'comparison-vs': {
      name: 'Comparativa Antes / Después',
      hook: 'Contraste numérico inmediato (34% vs 89%) en los primeros 2.5s.',
      problem: 'Barra roja/baja mostrando el costo o lentitud del método antiguo.',
      fx: 'Barras verticales animadas con glow, divisor central y contadores en vivo.',
      cta: 'Resumen del salto de mejora + llamado a probarlo.',
      pacing: [2.5, 3.5, 3.5, 3.0],
      roles: ['HOOK', 'ANTES', 'DESPUÉS', 'CTA'],
    },
    'notification-pop': {
      name: 'Notificaciones / Chat Pop',
      hook: 'Primera alerta urgente que aparece con rebote en 0–2s.',
      problem: 'Escalera de mensajes que suben la tensión uno tras otro.',
      fx: 'Entrada lateral con spring elástico y cambio de color por urgencia.',
      cta: 'Última notificación con giro o pregunta directa.',
      pacing: [2.5, 3.5, 3.5, 3.0],
      roles: ['HOOK', 'ALERTA 2', 'GIRO', 'CTA'],
    },
    'podcast-wave': {
      name: 'Podcast / Onda de Voz',
      hook: 'Frase polémica o revelación con palabra resaltada en amarillo.',
      problem: 'Plantea una verdad incómoda mientras las barras de audio pulsan.',
      fx: 'Onda de 32 barras reactivas + karaoke palabra por palabra.',
      cta: 'Frase corta memorizable para guardar o compartir.',
      pacing: [2.5, 3.5, 3.5, 3.0],
      roles: ['HOOK', 'IDEA CLAVE', 'REMATE', 'CTA'],
    },
    '3d-isometric': {
      name: '3D Isométrico / Bloques',
      hook: 'Muestra el sistema completo en bloques 3D subiendo desde 0.',
      problem: 'Contrasta piezas aisladas vs arquitectura conectada.',
      fx: 'Extrusión isométrica 3D animada y sombreado de 3 caras.',
      cta: 'Resumen de valor técnico + llamado a probarlo.',
      pacing: [2.5, 3.5, 3.5, 3.0],
      roles: ['HOOK', 'BLOQUES', 'SISTEMA', 'CTA'],
    },
    '3d-cyber-core': {
      name: '3D Núcleo Orbital',
      hook: 'Núcleo 3D girando en perspectiva desde el primer frame.',
      problem: 'Explica el corazón del problema con capas orbitales.',
      fx: 'Proyección 3D perspectiva + anillo orbital en profundidad.',
      cta: 'Invitación directa a explorar el siguiente capítulo.',
      pacing: [2.5, 3.5, 3.5, 3.0],
      roles: ['HOOK', 'NÚCLEO', 'ÓRBITA', 'CTA'],
    },
    '3d-tunnel': {
      name: '3D Túnel Infinito / Warp',
      hook: 'Entrada a máxima velocidad hacia el centro en 0–2s.',
      problem: 'Mantiene sensación de urgencia y avance imparable.',
      fx: 'Anillos hexagonales 3D en fuga continua.',
      cta: 'Remate corto de alto impacto.',
      pacing: [2.0, 3.5, 3.5, 3.0],
      roles: ['HOOK', 'IMPULSO', 'CLÍMAX', 'CTA'],
    },
    'toon-cel': {
      name: '2D / 3D Cel-Shading Toon',
      hook: 'Personaje toon rebotando con expresión exagerada en 0–2s.',
      problem: 'Explica el error común de forma divertida y cercana.',
      fx: 'Squash-and-stretch, contorno grueso y globo de diálogo.',
      cta: 'Cierre simpático pidiendo el siguiente episodio.',
      pacing: [2.5, 3.5, 3.5, 3.0],
      roles: ['HOOK', 'ERROR', 'SOLUCIÓN', 'CTA'],
    },
    'comic-pop': {
      name: 'Cómic Americano / Pop-Art',
      hook: 'Estallido ¡POW! + contraste amarillo/magenta inmediato.',
      problem: 'Viñeta de choque que exagera el problema.',
      fx: 'Estrella pop-art rotando, puntos Ben-Day y onomatopeyas.',
      cta: 'Pregunta directa tipo historieta.',
      pacing: [2.0, 3.5, 3.5, 3.0],
      roles: ['HOOK', 'CHOQUE', 'GIRO', 'CTA'],
    },
    'vhs-retro': {
      name: 'Retro VHS / Synthwave 80s',
      hook: 'PLAY ▶ + sol synthwave que despierta nostalgia al segundo 0.',
      problem: 'Compara el antes clásico con el presente.',
      fx: 'Grilla 3D en fuga, sol rayado y tipografía VHS.',
      cta: 'Invitación a guardar el episodio retro.',
      pacing: [2.5, 3.5, 3.5, 3.0],
      roles: ['HOOK', 'FLASHBACK', 'REVELACIÓN', 'CTA'],
    },
    'countdown-hook': {
      name: 'Cuenta Regresiva / Top 5',
      hook: 'Promesa de ranking (#3 → #1) con anillo de tiempo.',
      problem: 'Cada puesto resuelve un dolor concreto en orden creciente.',
      fx: 'Número gigante + arco de cuenta regresiva sincronizado.',
      cta: 'El #1 cierra con llamado a guardar y comentar.',
      pacing: [2.5, 3.5, 3.5, 3.5],
      roles: ['TOP #3', 'TOP #2', 'TOP #1', 'CTA'],
    },
  };

  function getViralBlueprint(styleId) {
    const custom = global.MC_ENGINES && global.MC_ENGINES.getStyleById
      ? global.MC_ENGINES.getStyleById(styleId)
      : null;
    if (custom && custom.blueprint) return custom.blueprint;
    const lookupId = custom && custom.baseEngine ? custom.baseEngine : styleId;
    return VIRAL_BLUEPRINTS[lookupId] || {
      name: 'Estructura Viral Universal',
      hook: 'Gancho visual + frase corta que detiene el scroll en los primeros 2.5s.',
      problem: 'Plantea el conflicto, duda o contraste principal sin rodeos.',
      fx: 'Cambio visual cada 3–4s, subtítulos de alto contraste y barra de progreso.',
      cta: 'Cierre memorizable + invitación al siguiente capítulo.',
      pacing: [2.5, 3.5, 4.0, 3.0],
      roles: ['HOOK', 'PROBLEMA', 'GIRO', 'CTA'],
    };
  }

  function buildScenesFromPrompt({ prompt, title, scenesCount, styleId }) {
    const bp = getViralBlueprint(styleId);
    const count = Math.max(3, Math.min(8, Number(scenesCount) || bp.roles.length || 4));
    const clean = String(prompt || '').trim();
    // Intenta dividir por oraciones o puntos seguidos primero
    let parts = clean
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 6);

    if (parts.length < count) {
      const clauses = clean
        .split(/[,:;]+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 6);
      if (clauses.length >= parts.length) parts = clauses;
    }

    const fallbackByRole = {
      HOOK: `${title || 'Esto'} empieza con un error que casi todos cometen`,
      PROBLEMA: clean ? clean.slice(0, 74) : 'El caos empieza cuando lo dejas pasar un día más',
      ACCIÓN: 'Primer paso rápido: corta la excusa y actúa ahora',
      PROGRESO: 'Cada micro-logro suma XP y cambia la inercia',
      GIRO: 'Pero lo que nadie te contó está justo aquí',
      TENSIÓN: 'Todo se acelera en cuestión de segundos',
      IMPACTO: 'Un solo cambio da vuelta toda la historia',
      MECANISMO: 'Así es como funciona por dentro en tiempo real',
      'SOLUCIÓN / CTA': 'Aplica esto hoy y pide el siguiente capítulo',
      CLIFFHANGER: '¿Qué pasa después? Pide el próximo capítulo',
      CTA: 'Guarda esto y comenta si quieres la Parte 2',
    };

    const scenes = [];
    for (let i = 0; i < count; i++) {
      const role = bp.roles[i] || (i === count - 1 ? 'CTA' : `ESCENA ${i + 1}`);
      const text = parts[i] || fallbackByRole[role] || fallbackByRole.GIRO;
      scenes.push({
        role,
        text: text.length > 86 ? text.slice(0, 83) + '...' : text,
        dur: bp.pacing[i] || 3.5,
      });
    }
    return scenes;
  }

  async function probeBrain(url) {
    const base = (url || getBrainUrl()).replace(/\/+$/, '');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2200);
    try {
      const res = await fetch(`${base}/api/health`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) return { online: false, status: res.status };
      const data = await res.json().catch(() => ({}));
      return { online: true, data, base };
    } catch {
      clearTimeout(timer);
      return { online: false, base };
    }
  }

  async function fetchBrainJobs(url) {
    const base = (url || getBrainUrl()).replace(/\/+$/, '');
    const res = await fetch(`${base}/api/motion/jobs`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return Array.isArray(data.jobs) ? data.jobs : [];
  }

  async function dispatchToBrain(episode, url) {
    const base = (url || getBrainUrl()).replace(/\/+$/, '');
    const dims = global.MC_ENGINES.ASPECT_DIMS[episode.config.aspect] || { w: 720, h: 1280 };
    const totalDur = global.MC_ENGINES.getTotalDuration(episode.config);
    const fps = episode.config.fpsMode === 'twos' ? 12 : episode.config.fpsMode === 'threes' ? 8 : 30;

    const payload = {
      title: `${episode.series} — Ep. ${String(episode.episodeNum).padStart(2, '0')}: ${episode.title}`,
      width: dims.w,
      height: dims.h,
      fps,
      durationInFrames: Math.round(totalDur * fps),
      scenes: episode.config.scenes.map((sc, i) => ({
        id: `scene_${i + 1}`,
        type: 'motion-code',
        source: episode.styleId,
        text: sc.text,
        duration: Math.round(sc.dur * fps),
      })),
      autoRender: false,
    };

    const res = await fetch(`${base}/api/motion/jobs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Brain respondió HTTP ${res.status}`);
    const data = await res.json();
    return data.job;
  }

  async function fetchBrainMeta(url) {
    const base = (url || getBrainUrl()).replace(/\/+$/, '');
    const [providersRes, projectsRes] = await Promise.all([
      fetch(`${base}/api/router/providers`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`${base}/api/projects`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]);
    return {
      providers: Array.isArray(providersRes?.providers) ? providersRes.providers : [],
      projects: Array.isArray(projectsRes?.projects) ? projectsRes.projects : [],
    };
  }

  function extractScenesFromText(text) {
    if (!text) return null;
    const match = String(text).match(/\[\s*\{[\s\S]*?"text"[\s\S]*?\}\s*\]/);
    if (!match) return null;
    try {
      const arr = JSON.parse(match[0]);
      if (Array.isArray(arr) && arr.length) {
        return arr.map((s) => ({
          text: String(s.text || '').trim().slice(0, 120),
          dur: Math.max(1, Math.min(20, Number(s.dur) || 4)),
        })).filter((s) => s.text);
      }
    } catch {}
    return null;
  }

  async function streamChapterFromBrain({ episode, url, provider, model, projectId, onEvent }) {
    const base = (url || getBrainUrl()).replace(/\/+$/, '');
    const style = global.MC_ENGINES.getStyleById(episode.styleId);
    const count = episode.config.scenes.length;

    const bp = getViralBlueprint(episode.styleId);
    const message = [
      `Genera el guion por escenas para un video viral Motion Code de SynthetIQ.`,
      `Serie: ${episode.series} | Capítulo: ${episode.episodeNum} | Título: ${episode.title}`,
      `Estilo: ${style.name} (${style.id}) | Formato: ${episode.config.aspect}`,
      `Idea/Prompt: ${episode.prompt}`,
      `--- RECETA DE VIRALIDAD OBLIGATORIA ---`,
      `HOOK (0–2.5s): ${bp.hook}`,
      `CÓMO MOSTRAR EL PROBLEMA: ${bp.problem}`,
      `EFECTOS DE RETENCIÓN: ${bp.fx}`,
      `CTA / CIERRE: ${bp.cta}`,
      `Roles en orden: ${bp.roles.slice(0, count).join(' -> ')}`,
      `Devuelve ÚNICAMENTE un arreglo JSON válido con exactamente ${count} objetos en formato: [{"role":"HOOK","text":"frase corta e impactante","dur":2.5}]`,
    ].join('\n');

    const res = await fetch(`${base}/api/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectId: projectId || 'default',
        message,
        mode: 'auto',
        provider: provider || 'gemini',
        model: model || undefined,
        maxSteps: 4,
      }),
    });
    if (!res.ok || !res.body) throw new Error(`Brain stream HTTP ${res.status}`);

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let finalText = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split('\n\n');
      buffer = blocks.pop() || '';
      for (const block of blocks) {
        const lines = block.split('\n');
        let evtName = 'message';
        let dataLine = '';
        for (const ln of lines) {
          if (ln.startsWith('event:')) evtName = ln.slice(6).trim();
          else if (ln.startsWith('data:')) dataLine += ln.slice(5).trim();
        }
        if (!dataLine) continue;
        let payload = {};
        try { payload = JSON.parse(dataLine); } catch { payload = { message: dataLine }; }
        if (onEvent) onEvent(evtName, payload);
        if (evtName === 'done') {
          finalText = (payload.outcome && (payload.outcome.summary || payload.outcome.response || payload.outcome.text))
            || (payload.task && payload.task.result)
            || '';
        }
      }
    }

    return {
      finalText,
      scenes: extractScenesFromText(finalText),
    };
  }

  global.MC_FACTORY = {
    getBrainUrl,
    setBrainUrl,
    loadCatalog,
    saveCatalog,
    upsertEpisode,
    deleteEpisode,
    getNextEpisodeNumber,
    getSeriesNames,
    getViralBlueprint,
    buildScenesFromPrompt,
    probeBrain,
    fetchBrainMeta,
    fetchBrainJobs,
    dispatchToBrain,
    streamChapterFromBrain,
  };
})(window);
