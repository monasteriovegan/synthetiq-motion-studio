/* ==========================================================================
   SYNTHETIQ MOTION STUDIO — REEL-INSPIRED STYLE LIBRARY
   Original Canvas implementations based on publicly described visual genres.
   This file does not copy ReelStyles' paid source kits, assets or templates.
   ========================================================================== */
(function (global) {
  'use strict';
  const E = global.MC_ENGINES;
  if (!E) return;

  const groups = [
    ['Paper & Print','narrativo',[
      'Cut-paper documentary','Ukiyo-e','Red paper-cut','Stained glass','Gilt','Vox collage','Halftone dossier','Risograph','Shadow puppet','Woodcut','Paper pop-up','Pop comic panels','Paper-cut lightbox','Fantasy atlas journey','Celestial atlas','Art nouveau poster','Illuminated manuscript','Evidence board','Tarot Deck','Bauhaus Poster','Line-art village'
    ]],
    ['Cartoon','comic',[
      'Primal toon','Round-head toon','Mid-century cartoon','Sci-fi sitcom toon','Cel anime 80s','Handdraw story','Doodle film','Rubber hose','Stick-figure metaphor Short','Crude line-face life story','Illustrated true-horror story','Legend Flip','Everyday-object money explainer','Black-and-white manga','Flat big-limb illustration','Round pseudo-3D toy','Stick fight','ASMR care cartoon','Infinite zoom','Puppet stage','Ink Caricature','kawaii-pastel','Window Types','Ink Cinema'
    ]],
    ['Motion Graphics','tech',[
      'Copper Boards','Editorial serif explainer','Whiteboard explainer','Isometric infographic','Data storytelling','Blueprint','Sketch Explainer','Corporate Premium','Slide Explainer','Swiss Motion','Chalk Board','Vector Explainer','Pictogram Motion','Motion Cards','Arch diagram','Countdown guessing quiz','IQ quiz reels','Flat Cosmic Explainer','Ranking Race','Territory Map','Chat text story','Tier list ranking','Would you rather','Money growth chart','Evolution timeline','Chalkboard','Sketch diagram','Ballpoint notebook','Transit map','UI Morph','Motion Showreel','code-flow','neural-matrix','Strait Map'
    ]],
    ['3D & Cutaway','3d',[
      'Isometric machine cutaway','Toy studio','Brand World 3D','Tilt-shift town','Arena Zero','Low-poly island','3D size comparison','Oddly satisfying 3D loops','Voxel diorama','Blocky avatar game','Glowing globe arcs','Voxel Duo','Thermal X-ray','black-hole','Agent Swarm','Cell 3D','Crime Room 3D'
    ]],
    ['Painterly','narrativo',[
      '1920s silent film','Chinese ink wash','Urban sketch, pen and wash','Impasto palette knife','Watercolour brush','Painted animation','Animated legend movie','Painted anime sky','Bioluminescent deep sea','Charcoal drawing','Pointillist dots','Cozy room loop','Sketch to Color','sand-art','Era Shift'
    ]],
    ['Launch & Product','tech',[
      'Dark Keynote','Kinetic type','Neon Deck','Product Cinematic','Device Demo','Hollow Light','Spy Titles','App Screencast'
    ]],
    ['Code Art','tech',[
      'Hologram HUD','Ember Cart pixel RPG','Phosphor Terminal','Shader art','Particle type','HD-2D','Marble race simulation','Isometric pixel city','Flow-field particles','Physics typography','Pen-plotter drawing','Living Turing patterns','Paper marbling','Topographic contours','Domino run'
    ]],
    ['Music & Lyric','social',[
      'Beat Plates','Lyric karaoke'
    ]],
    ['Retro & Internet','social',[
      'Neon synthwave drive','Vaporwave dream','Liminal camcorder tape','Neon sign night','Y2K glossy chrome','90s TV infomercial','Glitch datamosh','Retro desktop story','Microgame frenzy','Demoscene intro','Oscilloscope vector','Crime City','Handheld Pixel','PS2 low-poly'
    ]],
    ['Craft','narrativo',[
      'Origami fold','Felt and stitches','Scrapbook stickers','Cross-stitch embroidery','Papercraft mat'
    ]],
    ['Satisfying','social',[
      'Ball ring'
    ]],
    ['Intros & Logo Reveals','social',[
      'Storybook curtain intro','Logo Reveal Light','Pastel Intro & Outro','Gaming Logo Sting','Podcast Opener'
    ]]
  ];

  const palettes = [
    ['#f43f5e','#facc15','#fff7ed'],['#00e5ff','#7c3aed','#090b1b'],
    ['#34d399','#fbbf24','#071b18'],['#f472b6','#a78bfa','#180d25'],
    ['#f97316','#fde68a','#21130b'],['#60a5fa','#22d3ee','#07152a'],
    ['#d6b36a','#f5e9ce','#201a16'],['#a3e635','#14b8a6','#071b1b'],
    ['#fb7185','#f8fafc','#25101a'],['#c4b5fd','#818cf8','#100e27']
  ];
  const hash = (s) => { let h=2166136261; for(let i=0;i<s.length;i++) h=Math.imul(h^s.charCodeAt(i),16777619); return h>>>0; };
  const roundRect = (ctx,x,y,w,h,r) => { ctx.beginPath(); ctx.roundRect(x,y,w,h,r); };
  function draw(ctx,W,H,t,cfg,meta) {
    const seed=hash(meta.id), p=palettes[seed%palettes.length], accent=cfg.accent||p[0], secondary=cfg.secondary||p[1], bg=p[2];
    const n=seed%8, pulse=.5+.5*Math.sin(t*1.6+n), scale=Math.min(W,H)/420;
    ctx.save(); ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
    // Atmospheric field and style-specific motion language.
    const grad=ctx.createLinearGradient(0,0,W,H); grad.addColorStop(0,accent+'33'); grad.addColorStop(1,secondary+'08');
    ctx.fillStyle=grad; ctx.fillRect(0,0,W,H);
    ctx.globalAlpha=.22;
    for(let i=0;i<9;i++){const x=((i*83+seed%97)%W), y=((i*137+seed%71+t*18)%H);ctx.fillStyle=i%2?accent:secondary;ctx.beginPath();ctx.arc(x,y,3+((i+n)%4)*scale,0,Math.PI*2);ctx.fill();}
    ctx.globalAlpha=1;
    const cx=W*.5, cy=H*.43, unit=Math.min(W,H);
    if(meta.group==='3D & Cutaway'||/3D|voxel|toy|isometric|globe|black-hole|cell|arena|low-poly/i.test(meta.name)){
      ctx.save();ctx.translate(cx,cy);ctx.rotate(Math.sin(t*.35+n)*.08);
      for(let k=5;k>=0;k--){ctx.fillStyle=k%2?secondary:accent;ctx.globalAlpha=.09+k*.035;ctx.beginPath();ctx.ellipse(0,0,unit*(.12+k*.025),unit*(.09+k*.022),0,0,Math.PI*2);ctx.fill();}
      ctx.globalAlpha=1;ctx.strokeStyle=accent;ctx.lineWidth=2*scale;ctx.beginPath();ctx.ellipse(0,0,unit*.22,unit*.13,Math.sin(t*.25)*.3,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle=secondary;ctx.beginPath();ctx.arc(Math.cos(t*.7)*unit*.12,Math.sin(t*.7)*unit*.07,unit*.075,0,Math.PI*2);ctx.fill();ctx.restore();
    } else if(meta.group==='Paper & Print'||meta.group==='Craft'||/paper|origami|woodcut|ukiyo|tarot|stained|print|scrapbook|felt|cross-stitch/i.test(meta.name)){
      for(let k=0;k<5;k++){const x=W*(.16+k*.14)+Math.sin(t*.6+k)*8*scale,y=H*(.25+(k%2)*.18);ctx.save();ctx.translate(x,y);ctx.rotate((k-2)*.08);ctx.fillStyle=k%2?secondary:accent;ctx.shadowColor='#000';ctx.shadowBlur=12*scale;ctx.fillRect(-unit*.12,-unit*.08,unit*.24,unit*.16);ctx.restore();}
      ctx.strokeStyle=secondary;ctx.lineWidth=3*scale;for(let k=0;k<6;k++){ctx.beginPath();ctx.moveTo(W*.12,H*(.18+k*.08));ctx.lineTo(W*.88,H*(.18+k*.08));ctx.stroke();}
    } else if(meta.group==='Cartoon'||/toon|anime|manga|doodle|puppet|stick|kawaii|caricature|rubber/i.test(meta.name)){
      ctx.fillStyle=secondary;ctx.beginPath();ctx.arc(cx,cy,unit*.16,0,Math.PI*2);ctx.fill();ctx.fillStyle=accent;ctx.beginPath();ctx.arc(cx-unit*.055,cy-unit*.02,unit*.018,0,Math.PI*2);ctx.arc(cx+unit*.055,cy-unit*.02,unit*.018,0,Math.PI*2);ctx.fill();ctx.strokeStyle=accent;ctx.lineWidth=5*scale;ctx.beginPath();ctx.arc(cx,cy+unit*.02,unit*.08,.15,Math.PI-.15);ctx.stroke();
      ctx.fillStyle=accent;ctx.fillRect(cx-unit*.2,cy+unit*.18,unit*.4,unit*.12);
    } else if(/paint|water|ink|brush|charcoal|impasto|bioluminescent|sand-art|pointill/i.test(meta.name)||meta.group==='Painterly'){
      for(let k=0;k<18;k++){ctx.strokeStyle=k%2?accent:secondary;ctx.globalAlpha=.25;ctx.lineWidth=(3+(k%5)*2)*scale;ctx.beginPath();const y=H*(.18+k*.035);ctx.moveTo(W*.08,y);ctx.bezierCurveTo(W*.3,y+Math.sin(t+k)*35,W*.7,y-Math.cos(t+k)*45,W*.92,y+Math.sin(t*.8+k)*24);ctx.stroke();}ctx.globalAlpha=1;
    } else if(/retro|neon|vapor|synthwave|glitch|pixel|terminal|oscilloscope|demoscene|phosphor/i.test(meta.name)||meta.group==='Retro & Internet'){
      ctx.strokeStyle=accent;ctx.lineWidth=2*scale;for(let k=0;k<9;k++){const y=H*.2+k*unit*.035+Math.sin(t*2+k)*5;ctx.beginPath();ctx.moveTo(W*.08,y);ctx.lineTo(W*.92,y);ctx.stroke();}
      ctx.strokeStyle=secondary;ctx.beginPath();ctx.arc(cx,cy,unit*(.12+pulse*.05),0,Math.PI*2);ctx.stroke();ctx.fillStyle=accent;ctx.fillRect(W*.1,H*.16,W*.8,3*scale);
    } else if(/kinetic|type|serif|typography|title|logo|intro|lyric/i.test(meta.name)||meta.group==='Launch & Product'||meta.group==='Intros & Logo Reveals'){
      ctx.save();ctx.translate(cx,cy);ctx.rotate(Math.sin(t*1.1)*.035);ctx.fillStyle=accent;ctx.font='900 '+Math.round(unit*.12)+'px system-ui';ctx.textAlign='center';ctx.fillText((cfg.title||meta.name).toUpperCase().slice(0,18),0,0);ctx.strokeStyle=secondary;ctx.lineWidth=4*scale;ctx.beginPath();ctx.moveTo(-unit*.3,unit*.09+Math.sin(t*2)*5);ctx.lineTo(unit*.3,unit*.09+Math.sin(t*2)*5);ctx.stroke();ctx.restore();
    } else {
      ctx.strokeStyle=accent;ctx.lineWidth=2*scale;
      for(let k=0;k<5;k++){const x=W*(.18+k*.16),y=H*.38+Math.sin(t*1.2+k)*unit*.06;roundRect(ctx,x-unit*.055,y-unit*.055,unit*.11,unit*.11,8*scale);ctx.fillStyle=k%2?secondary:accent;ctx.globalAlpha=.24;ctx.fill();ctx.globalAlpha=1;ctx.stroke();}
      ctx.beginPath();ctx.moveTo(W*.12,H*.62);ctx.bezierCurveTo(W*.3,H*.5+Math.sin(t)*20,W*.7,H*.72,W*.88,H*.55);ctx.stroke();
    }
    // Shared editorial hierarchy; titles stay editable through the existing config.
    ctx.textAlign='center';ctx.fillStyle='#ffffff';ctx.font='700 '+Math.round(unit*.045)+'px system-ui';ctx.fillText((cfg.badge||meta.group.toUpperCase()).toUpperCase().slice(0,30),cx,H*.76);
    ctx.font='900 '+Math.round(unit*.075)+'px system-ui';ctx.fillStyle=accent;ctx.fillText((cfg.title||meta.name).slice(0,22),cx,H*.84);
    ctx.font='500 '+Math.round(unit*.032)+'px system-ui';ctx.fillStyle='#dbe4f0';ctx.fillText((cfg.subtitle||meta.desc).slice(0,40),cx,H*.9);
    ctx.restore();
  }

  const defs=[];
  groups.forEach(([group,category,names])=>names.forEach((name,i)=>{
    const id='reel-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    const seed=hash(id), p=palettes[seed%palettes.length];
    const desc='Diseño '+group.toLowerCase()+' con composición animada, profundidad y ritmo visual propio.';
    const meta={id,name,group};
    defs.push({id,name,code:'STYLE KIT',category,categoryLabel:group,desc,tags:[group,'Reel-inspired','Canvas'],source:'ReelStyles public catalogue',isReferenceStyle:true,
      defaultConfig:{badge:group.toUpperCase(),title:name,subtitle:desc,aspect:'9:16',accent:p[0],secondary:p[1],fpsMode:'smooth',scenes:[{text:'Presentación visual',dur:3.5},{text:'Desarrollo del concepto',dur:3.5}]},
      presets:[[p[0],p[1]], [palettes[(seed+3)%palettes.length][0],palettes[(seed+3)%palettes.length][1]]],
      render:(ctx,W,H,t,cfg)=>draw(ctx,W,H,t,cfg,meta)
    });
  }));

  const originals=[
    {id:'synthetiq-illustrated-original',name:'SynthetIQ Illustrated Motion — Original',category:'narrativo',categoryLabel:'SynthetIQ Originals',desc:'Ilustración editorial 2D con encanto, personajes, capas y movimiento narrativo; basado en el frappuccino original.',tags:['SynthetIQ Original','Illustrated','2D'],base:'art-paper-cut'},
    {id:'synthetiq-infographic-storytelling',name:'Infographic Storytelling',category:'tech',categoryLabel:'SynthetIQ Originals',desc:'Narrativa explicativa con diagramas, datos, escalas y transiciones visuales.',tags:['SynthetIQ Original','Infografía','Storytelling'],base:'keynote-data'},
    {id:'synthetiq-cinematic-motion',name:'Cinematic Motion',category:'narrativo',categoryLabel:'SynthetIQ Originals',desc:'Composición cinematográfica, títulos, cámara guiada y transiciones de alto impacto.',tags:['SynthetIQ Original','Cinematic','Camera'],base:'cine-hibrido'},
    {id:'synthetiq-25dwow',name:'2.5Dwow — Tierra Hueca MotionCode V2',category:'3d',categoryLabel:'SynthetIQ Originals',desc:'Infografía científica 2.5D con planeta texturizado, capas, cámara guiada y narrativa visual; referencia original de 120 s.',tags:['SynthetIQ Original','2.5D','Ciencia'],base:'art-hologram-hud'},
    {id:'synthetiq-organic-game3d',name:'Organic Game3D — Cu Chi V4',category:'3d',categoryLabel:'SynthetIQ Originals',desc:'Mundos volumétricos, terreno con espesor, materiales detallados y cámara de descubrimiento.',tags:['SynthetIQ Original','3D','Worldbuilding'],base:'spiderverse-25d'},
    {id:'synthetiq-25d-animate',name:'2.5D-animate — Referencia pendiente',category:'3d',categoryLabel:'SynthetIQ Originals',desc:'Estilo aprobado previamente; referencia 39034.mp4 aún no recuperada. No se reconstruye por aproximación.',tags:['SynthetIQ Original','2.5D','Pendiente referencia'],base:'art-hologram-hud'}
  ];
  originals.forEach((o)=>{
    const base=E.STYLES.find(s=>s.id===o.base)||E.STYLES[0], meta={id:o.id,name:o.name,group:'SynthetIQ Originals'};
    defs.push({id:o.id,name:o.name,code:'ORIGINAL',category:o.category,categoryLabel:o.categoryLabel,desc:o.desc,tags:o.tags,source:'SynthetIQ archive',isSynthetIQOriginal:true,referencePending:o.id==='synthetiq-25d-animate',
      defaultConfig:{...JSON.parse(JSON.stringify(base.defaultConfig)),badge:'SYNTHETIQ ORIGINAL',title:o.name,subtitle:o.desc,aspect:'9:16'},
      presets:base.presets,render:(ctx,W,H,t,cfg)=>draw(ctx,W,H,t,cfg,meta)});
  });
  defs.forEach(s=>{if(!E.STYLES.some(x=>x.id===s.id))E.STYLES.push(s);});
  E.REEL_STYLE_CATALOG={version:'1.0.0',source:'ReelStyles public catalogue (descriptive inspiration only)',styles:defs,originals};
  global.SYNTHETIQ_REEL_STYLE_CATALOG=E.REEL_STYLE_CATALOG;
})(window);
