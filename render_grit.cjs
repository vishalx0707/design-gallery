// Batch-render selected raw photographs through the local GRIT Studio renderer.
// This only prepares visual ingredients; final poster composition happens in compose.py.
const fs = require('fs');
const path = require('path');
const esbuild = require('C:/dev/dither-lab/node_modules/esbuild');
const { chromium } = require('C:/dev/dither-lab/node_modules/@playwright/test');

const root = __dirname;
const entries = [
  ['cloud-soft', 'halftone', '#164d9a', '#f4f0e7', 5, .72],
  ['horses', 'mixed', '#e9eead', '#122118', 9, .76],
  ['orange-lily', 'risograph', '#ed421b', '#f4eccc', 7, .72],
  ['portrait', 'ascii', '#f1e6cf', '#151c36', 10, .75],
  ['white-lily-red', 'photocopy', '#f6e9dc', '#460b20', 6, .58],
  ['green-portal', 'crosshatch', '#e5f49c', '#0b2418', 7, .62],
  ['blue-butterfly', 'cyanotype', '#d6e8f3', '#102e7e', 7, .65],
  ['pink-stem', 'halftone', '#d93672', '#f5e9d8', 6, .7],
  ['garden-arch', 'engraving', '#193c2e', '#e4e1cb', 7, .68],
  ['road-car', 'vhs', '#e5e8f5', '#152d72', 8, .55],
  ['silver-flowers', 'dots', '#284e43', '#e9e5d7', 6, .7],
  ['night-figure', 'ghost', '#e3fa80', '#1c1528', 8, .6],
];

const bundle = esbuild.buildSync({
  stdin: { contents: "export {renderStudio,releaseStudioCanvas} from './src/lib/dither/studio-render'; export {sanitizeConfig} from './src/lib/dither/types'; export {STYLES} from './src/lib/dither/styles';", resolveDir: 'C:/dev/dither-lab' },
  bundle: true, write: false, format: 'iife', globalName: 'GritBatch',
}).outputFiles[0].text;

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/');
  await page.setContent('<canvas id="out"></canvas>');
  await page.addScriptTag({ content: bundle });
  const outDir = path.join(root, 'assets', 'grit');
  fs.mkdirSync(outDir, { recursive: true });
  for (const [name, effect, ink, paper, cell, intensity] of entries) {
    const sourcePath = fs.readdirSync(path.join(root, 'assets', 'sources')).find(f => f.startsWith(name + '.'));
    if (!sourcePath) throw Error(`Missing ${name}`);
    const file = fs.readFileSync(path.join(root, 'assets', 'sources', sourcePath));
    const uri = `data:image/${sourcePath.endsWith('.png') ? 'png' : 'jpeg'};base64,${file.toString('base64')}`;
    const base64 = await page.evaluate(async ({ uri, effect, ink, paper, cell, intensity }) => {
      const { renderStudio, releaseStudioCanvas, sanitizeConfig, STYLES } = GritBatch;
      const img = new Image(); img.src = uri; await img.decode();
      const maxEdge = 1350; const ratio = Math.min(1, maxEdge / Math.max(img.width, img.height));
      const w = Math.round(img.width * ratio), h = Math.round(img.height * ratio);
      const source = document.createElement('canvas'); source.width = w; source.height = h;
      const sc = source.getContext('2d', { willReadFrequently: true }); sc.drawImage(img, 0, 0, w, h);
      const pixels = sc.getImageData(0, 0, w, h).data;
      const sample = (x, y) => {
        const ix = Math.max(0, Math.min(w - 1, Math.round(x))), iy = Math.max(0, Math.min(h - 1, Math.round(y)));
        const n = (iy * w + ix) * 4; return { r: pixels[n], g: pixels[n + 1], b: pixels[n + 2] };
      };
      const canvas = document.querySelector('#out'); canvas.width = w; canvas.height = h;
      const cfg = sanitizeConfig({ ...STYLES[effect].defaults, effect, ink, paper, cell, intensity, drift: 0, motionEnabled: false, interactionEnabled: false, texture: 'none', textVisible: false, palette: 'duotone' });
      renderStudio(canvas, sample, cfg, 0, 1, undefined, img);
      const result = canvas.toDataURL('image/png').split(',')[1];
      releaseStudioCanvas(canvas); return result;
    }, { uri, effect, ink, paper, cell, intensity });
    fs.writeFileSync(path.join(outDir, `${name}-${effect}.png`), Buffer.from(base64, 'base64'));
    console.log(`${name}: ${effect}`);
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
