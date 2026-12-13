import puppeteer from 'puppeteer';
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, basename, extname, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const QUALITY = 80;
const targets = [
  ...readdirSync('assets/img/setly').filter(f => f.endsWith('.png')).map(f => join('assets/img/setly', f)),
  ...readdirSync('assets/img/cynical').filter(f => /\.(jpe?g)$/i.test(f)).map(f => join('assets/img/cynical', f)),
];
mkdirSync('assets/img/setly', { recursive: true });

const browser = await puppeteer.launch({ headless: 'new' });
const page = await browser.newPage();

// One conversion per image via canvas (WebP supported in Chromium)
async function toWebP(filePath) {
  const buf = readFileSync(filePath);
  const b64 = buf.toString('base64');
  const mime = extname(filePath).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg';
  const outB64 = await page.evaluate(async ({ b64, mime, quality }) => {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const blob = new Blob([bytes], { type: mime });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
    return c.toDataURL('image/webp', quality).split(',')[1];
  }, { b64, mime, quality: QUALITY });
  return Buffer.from(outB64, 'base64');
}

let totalBefore = 0, totalAfter = 0;
const results = [];
for (const src of targets) {
  const name = basename(src, extname(src)) + '.webp';
  const dst = join(dirname(src), name);
  const webp = await toWebP(src);
  writeFileSync(dst, webp);
  const before = readFileSync(src).length;
  totalBefore += before; totalAfter += webp.length;
  results.push({ src, dst, before, after: webp.length, w: null });
  console.log(`${src} ${before} -> ${webp.length} (${Math.round(100 * (1 - webp.length / before))}% smaller)`);
}
await browser.close();
console.log(`\nTOTAL ${totalBefore} -> ${totalAfter} (${Math.round(100 * (1 - totalAfter / totalBefore))}% smaller)`);

// Rewrite <img src> .png/.jpg -> .webp (relative only; og: absolute untouched)
const pages = ['index.html','about.html','work.html','experience.html','contact.html','404.html',
  'work/setly.html','work/lms.html','work/railway.html','work/cynical.html'];
for (const f of pages) {
  if (!existsSync(f)) continue;
  let h = readFileSync(f, 'utf8');
  const orig = h;
  h = h.replace(/(<img[^>]+src=")([^"]+?)"/g, (m, pre, src) => {
    if (/^https?:/i.test(src)) return m;
    const swapped = src.replace(/\.(png|jpe?g)$/i, '.webp');
    return pre + swapped + '"';
  });
  // hero preload on home
  h = h.replace(/(<link rel="preload"[^>]+href=")([^"]+?)\.(png|jpe?g)(")/i, (m, a, b, ext, q) => `${a}${b}.webp${q}`);
  if (h !== orig) { writeFileSync(f, h); console.log('rewrote', f); }
}
console.log('done');
