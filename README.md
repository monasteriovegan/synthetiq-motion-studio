# SynthetIQ Motion Code Studio

Aplicación web visual (**zero-build, 100% local y fácil de compartir**) para explorar, personalizar y exportar animaciones **Motion Code** creadas sobre los estilos reales de **SynthetIQ Studio**.

## ¿Qué incluye?

1. **Librería Visual de Estilos (`LIVE`)**:
   - **UI-Thriller / Black Mirror** (`ui-thriller`)
   - **Manga Cinético (Tinta + Rojo)** (`manga-cinetico`)
   - **Spider-Verse 2.5D** (`spiderverse-25d`)
   - **Cyber-HUD Showcase** (`cyber-hud`)
   - **Keynote Data / Dark-Tech** (`keynote-data`)
   - **Cine Híbrido + Motion Code** (`cine-hibrido`)
   Cada tarjeta corre su animación real en vivo y permite filtrar por categoría o buscar por palabra clave.

2. **Editor Visual sin código**:
   - Edita etiqueta superior, título, subtítulo/hook, paleta de color (con presets) y cadencia visual (`60/30fps`, `12fps On Twos`, `8fps On Threes`).
   - Agrega, edita o elimina **Escenas (Cues)** con su duración en segundos.
   - Cambia al instante entre **9:16**, **1:1** y **16:9**.
   - Reproductor determinista con **Play/Pausa**, **Reiniciar** y **línea de tiempo con marcadores de escena**.

3. **Exportación para cualquier usuario**:
   - **Video WebM directo**: grabado desde el navegador (`MediaRecorder`), sin instalar Python, Node ni FFmpeg.
   - **HTML autónomo**: un único archivo `.html` con `window.__renderAt(t)` listo para abrir en cualquier navegador o renderizar con Playwright + FFmpeg.
   - **Receta JSON**: guarda o importa proyectos completos.
   - **Prompt de capítulo**: genera el texto listo para pedir el siguiente capítulo en SynthetIQ Studio.

## Cómo abrirla

Simplemente abre [index.html](index.html) en tu navegador (Chrome, Edge o Firefox). No requiere instalación ni servidor.

Para compartirla públicamente, puedes subir esta carpeta directamente a **Vercel**, **Netlify** o **GitHub Pages** sin configurar ningún comando de build.

## Cómo agregar un nuevo estilo

En `engines.js`, agrega una función `renderMiEstilo(ctx, W, H, rawT, cfg)` y añádela al arreglo `STYLES` con su `id`, `name`, `code`, `category`, `desc`, `tags`, `defaultConfig` y `presets`. Automáticamente aparecerá en la librería con vista previa animada y exportación lista.


## Motion Style Library expansion

- Preserves the existing native SynthetIQ engines and custom-style flow.
- Adds a descriptive catalogue of 161 public ReelStyles visual references, implemented as original local Canvas render recipes; it does not redistribute ReelStyles' paid kits, code, assets or templates.
- Adds a SynthetIQ archive collection for ORIGEN, Tuko, Frutichilenas, the 2.5Dwow / Organic Game3D references and the VTK educational demos.
- Archive records identify the source video/reference in each card. A reference filename is not a bundled MP4; source media must be added to the repository/media library before in-app playback can be offered.
- The historical 2.5D-animate reference (39034.mp4) remains explicitly marked as pending and is not reconstructed by guesswork.
