import path from 'node:path';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/usuario/.gemini/antigravity/scratch/synthetiq-brain/node_modules/playwright/index.js');

const DIR = 'C:/Users/usuario/.gemini/antigravity/scratch/motion-code-studio';
const HTML = path.join(DIR, 'demo_micho_glowup_dia1.html');
const VO = path.join(DIR, 'demo_micho_vo.mp3');
const OUT = path.join(DIR, 'demo_micho_glowup_dia1.mp4');
const SNAP_DIR = 'C:/Users/usuario/.gemini/antigravity/brain/acd8298b-e95e-4f0f-9a3e-141547fb5209';

const W = 720, H = 1280, FPS = 24, DURATION = 17.0;
const TOTAL_FRAMES = Math.round(DURATION * FPS);

async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.goto(`file:///${HTML}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);

  const hasVo = fs.existsSync(VO);
  const ffmpegArgs = [
    '-y',
    '-f', 'image2pipe', '-vcodec', 'png', '-r', String(FPS), '-i', 'pipe:0',
  ];

  if (hasVo) {
    ffmpegArgs.push(
      '-i', VO,
      '-f', 'lavfi', '-i', `sine=frequency=110:duration=${DURATION}`,
      '-filter_complex',
      `[1:a]loudnorm=I=-14:TP=-1.5:LRA=7,volume=1.15[vo];[2:a]volume=0.04,afade=t=in:st=0:d=0.4,afade=t=out:st=${DURATION - 1.2}:d=1.2[bed];[vo][bed]amix=inputs=2:duration=longest:normalize=0[aout]`,
      '-map', '0:v', '-map', '[aout]'
    );
  } else {
    ffmpegArgs.push(
      '-f', 'lavfi', '-i', `sine=frequency=110:duration=${DURATION}`,
      '-map', '0:v', '-map', '1:a'
    );
  }

  ffmpegArgs.push(
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '19', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-t', String(DURATION),
    OUT
  );

  const ffmpeg = spawn('ffmpeg', ffmpegArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
  let stderr = '';
  ffmpeg.stderr.on('data', (d) => { stderr += d.toString(); });
  const exit = new Promise((res, rej) =>
    ffmpeg.on('close', (c) => (c === 0 ? res() : rej(new Error(`FFmpeg exit ${c}: ${stderr.slice(-400)}`))))
  );

  const snapFrames = new Map([
    [Math.round(1.4 * FPS), 'snap_micho_hook.png'],
    [Math.round(8.2 * FPS), 'snap_micho_accion.png'],
    [Math.round(15.2 * FPS), 'snap_micho_cta.png'],
  ]);

  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const t = f / FPS;
    const dataUrl = await page.evaluate((time) => {
      window.__renderAt(time);
      return document.getElementById('stage').toDataURL('image/png');
    }, t);
    const buf = Buffer.from(dataUrl.slice(22), 'base64');
    const snapName = snapFrames.get(f);
    if (snapName) fs.writeFileSync(path.join(SNAP_DIR, snapName), buf);
    if (!ffmpeg.stdin.write(buf)) await new Promise((r) => ffmpeg.stdin.once('drain', r));
  }

  ffmpeg.stdin.end();
  await exit;
  await browser.close();
  console.log('RENDER_OK', OUT, fs.statSync(OUT).size);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
