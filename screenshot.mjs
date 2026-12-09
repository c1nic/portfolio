import puppeteer from 'puppeteer';
import { mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const url = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] || '';
const width = Number(process.argv[4] || 1440);
const height = Number(process.argv[5] || 900);

const dir = join(process.cwd(), 'temporary screenshots');
await mkdir(dir, { recursive: true });

const existing = (await readdir(dir)).filter((f) => /^screenshot-\d+/.test(f));
const next = existing.reduce((max, f) => Math.max(max, Number(f.match(/^screenshot-(\d+)/)[1])), 0) + 1;
const name = `screenshot-${next}${label ? '-' + label : ''}.png`;

const browser = await puppeteer.launch({ headless: 'new', protocolTimeout: 180000 });
const page = await browser.newPage();
await page.setViewport({ width, height, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => {
  document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
});

// Scroll through the page so lazy-loaded images below the fold actually load.
await page.evaluate(async () => {
  const step = window.innerHeight * 0.8;
  for (let y = 0; y < document.body.scrollHeight; y += step) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 120));
  }
  window.scrollTo(0, 0);
});

// Wait for every image to finish decoding, but never hang on a stuck one.
await page.evaluate(() => {
  const pending = Array.from(document.images)
    .filter((img) => !img.complete)
    .map(
      (img) =>
        new Promise((r) => {
          img.addEventListener('load', r, { once: true });
          img.addEventListener('error', r, { once: true });
        })
    );
  return Promise.race([
    Promise.all(pending),
    new Promise((r) => setTimeout(r, 15000)),
  ]);
});

// Sticky headers render at the scroll offset in fullPage captures — pin it for the shot.
await page.addStyleTag({ content: '.site-header{position:static !important;}' });
await new Promise((r) => setTimeout(r, 400));
await page.screenshot({ path: join(dir, name), fullPage: true });
await browser.close();
console.log(join(dir, name));
