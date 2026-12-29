/* SynthetIQ original motion works recovered from the user's archive.
 * Media status is explicit: a source label is not a playable video asset.
 */
(function(global){
 'use strict';
 const E=global.MC_ENGINES;if(!E)return;
 const records=[
  {id:'archive-origen-motion',name:'ORIGEN — Cinematic Motion 30s',category:'narrativo',desc:'Motion cinematográfico original de 30 s, 900 frames a 30 fps; ritmo visual, profundidad y continuidad de cámara.',tags:['SynthetIQ Archive','ORIGEN','30s · 30fps'],video:'ORIGEN · 900 frames · 30fps',mediaStatus:'source-reference',editableSource:'code reference pending attachment',base:['cine-hibrido','ui-thriller']},
  {id:'archive-tuko-cinematic',name:'Tuko — Cinematic Motion V7',category:'personajes',desc:'Universo Tuko y Rulo con actuación, humor, VFX y cámara cinematográfica; referencia del Día 01.',tags:['SynthetIQ Archive','Tuko','Character Motion'],video:'Tuko — Día 01 Cinematic V7 (MP4)',mediaStatus:'source-reference',editableSource:'MotionCode ZIP / MP4 pending attachment',base:['spiderverse-25d','manga-cinetico']},
  {id:'archive-tuko-framebyframe',name:'Tuko — Frame by Frame V3',category:'comic',desc:'Animación dibujada cuadro a cuadro con personajes consistentes y narrativa visual; referencia de storyboard recuperada.',tags:['SynthetIQ Archive','Tuko','Frame-by-frame'],video:'Tuko_E01_FrameByFrame_V3_Preview.jpg',mediaStatus:'preview-reference',editableSource:'storyboard reference',base:['manga-cinetico','art-woodcut']},
  {id:'archive-frutichilenas-3d',name:'Frutichilenas — Telenovela 3D',category:'personajes',desc:'Telenovela chilena de frutas antropomórficas, personajes 3D consistentes, drama, humor y fábrica cinematográfica.',tags:['SynthetIQ Archive','Frutichilenas','3D Character'],video:'Frutichilenas a la novela · Capítulos y clips',mediaStatus:'media-library',editableSource:'factory project / manifests',base:['spiderverse-25d','cine-hibrido']},
  {id:'archive-frutichilenas-factory',name:'La Fábrica de los Desaparecidos',category:'3d',desc:'Mundo industrial 3D con luces de emergencia, personajes frutales y continuidad espacial de thriller.',tags:['SynthetIQ Archive','Frutichilenas','3D Environment'],video:'Frutichilenas_Feria_T01_A01 · manifest de clips',mediaStatus:'media-library',editableSource:'episode manifest',base:['art-hologram-hud','cine-hibrido']},
  {id:'archive-merengue-3d',name:'Merengue Vegano — 3D Explainer',category:'3d',desc:'Explicación educativa 3D con geometría procedural VTK, iluminación, materiales y composición vertical.',tags:['SynthetIQ Archive','VTK','3D Explainer'],video:'merengue_3d_codigo.mp4 · 8,4 s · 720×1280 · 20 fps',mediaStatus:'source-reference',editableSource:'VTK project pending attachment',base:['keynote-data','art-hologram-hud']},
  {id:'archive-gpu-3d',name:'GPU — 3D Explainer',category:'tech',desc:'Visualización conceptual de GPU, núcleos y VRAM mediante geometría procedural, iluminación y motion explicativo.',tags:['SynthetIQ Archive','VTK','Tech Explainer'],video:'gpu_3d_codigo.mp4 · 8,4 s · 720×1280 · 20 fps',mediaStatus:'source-reference',editableSource:'VTK project pending attachment',base:['keynote-data','art-circuit-board']},
  {id:'archive-merengue-gpu-split',name:'Merengue × GPU — Split Showcase',category:'tech',desc:'Comparativa lado a lado de dos demos 3D, compuesta en 1440×1280 a 20 fps.',tags:['SynthetIQ Archive','Split-screen','Comparison'],video:'comparativa_merengue_vs_gpu_3d.mp4 · 8,4 s',mediaStatus:'source-reference',editableSource:'comparison project pending attachment',base:['bento-grid-ui','brainrot-split']}
 ];
 const hash=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)};
 records.forEach(r=>{
  const baseIds=r.base||[];const base=baseIds.map(id=>E.STYLES.find(s=>s.id===id)).find(Boolean)||E.STYLES[0];
  const renderer=(ctx,W,H,t,cfg)=>{
   const phase=(t%4)/4,accent=cfg.accent||base.defaultConfig.accent,secondary=cfg.secondary||base.defaultConfig.secondary;
   ctx.save();base.render(ctx,W,H,t,cfg);
   const cx=W*.5,y=H*(.16+Math.sin(t*1.1+hash(r.id)%7)*.012);
   ctx.globalAlpha=.82;ctx.strokeStyle=secondary;ctx.lineWidth=Math.max(2,W*.004);
   ctx.beginPath();ctx.arc(cx,y,Math.min(W,H)*(.08+phase*.018),0,Math.PI*2);ctx.stroke();
   ctx.fillStyle=accent;ctx.globalAlpha=.72;
   for(let i=0;i<5;i++){const a=t*.55+i*Math.PI*2/5;ctx.beginPath();ctx.arc(cx+Math.cos(a)*W*.19,y+Math.sin(a)*H*.07,Math.min(W,H)*.009,0,Math.PI*2);ctx.fill();}
   ctx.globalAlpha=1;ctx.restore();
  };
  E.STYLES.push({id:r.id,name:r.name,code:'ARCHIVE',category:r.category,categoryLabel:'SynthetIQ Originals',desc:r.desc,tags:r.tags,source:'SynthetIQ archive',isSynthetIQOriginal:true,archiveVideo:r.video,defaultConfig:{...JSON.parse(JSON.stringify(base.defaultConfig)),badge:'SYNTHETIQ ARCHIVE',title:r.name,subtitle:r.desc,aspect:'9:16'},presets:base.presets,render:renderer});
 });
 E.SYNTHETIQ_ARCHIVE_STYLES=records;
})(window);