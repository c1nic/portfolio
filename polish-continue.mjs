import { readFileSync, writeFileSync } from 'node:fs';
const R = (f) => readFileSync(f, 'utf8');
const W = (f, s) => writeFileSync(f, s);

// 1. Remove fake phone block (contact.html)
let c = R('contact.html');
c = c.replace(/<div class="contact-item" data-reveal>\s*<p class="contact-item__label">Phone<\/p>[\s\S]*?<\/div>\s*/m, '');
W('contact.html', c);

// 2. Remove "to be added" org/date/education blocks (experience, index, about)
let e = R('experience.html');
e = e.replace(/<p class="role__org"><span>Employer to be added<\/span><\/p>\n/g, '');
e = e.replace(/<p class="role__date"><span>Dates to be added<\/span><\/p>\n/g, '');
W('experience.html', e);

let i = R('index.html');
i = i.replace(/<p class="exp-row__org"><span>Employer to be added<\/span><\/p>\n?/g, '');
i = i.replace(/<p class="exp-row__date"><span>Dates to be added<\/span><\/p>\n?/g, '');
i = i.replaceAll('Concept screens to be supplied', 'Concept study — screens available on request');
W('index.html', i);

let a = R('about.html');
a = a.replace(/<div class="about-aside__block">\s*<h3>Education<\/h3>[\s\S]*?<\/div>\s*/m, '');
W('about.html', a);

// 3. Railway copy
for (const f of ['work.html', 'work/railway.html']) {
  let h = R(f);
  h = h.replaceAll('Concept screens to be supplied', 'Concept study — screens available on request');
  h = h.replaceAll('Case study available on request — screens withheld to respect client confidentiality.', 'Screens available on request.');
  W(f, h);
}

// 4. Favicon link on every page
const pages = ['index.html','about.html','work.html','experience.html','contact.html','work/setly.html','work/lms.html','work/railway.html','work/cynical.html'];
for (const f of pages) {
  let h = R(f);
  if (h.includes('rel="icon"')) continue;
  const depth = f.includes('/') ? '../' : '';
  h = h.replace(/(<link rel="stylesheet"[^>]*>\n)/, `$1<link rel="icon" href="${depth}assets/favicon.svg" type="image/svg+xml">\n`);
  W(f, h);
}

// 5. serve.mjs: serve branded 404.html in catch
let s = R('serve.mjs');
if (!s.includes('404.html')) {
  s = s.replace(/res\.writeHead\(404[^\n]*\n\s*res\.end\('<h1>404<\/h1><p><a href="\/">Back home<\/a><\/p>'\);/,
    `let body = '<h1>404</h1><p><a href="/">Back home</a></p>';\n    try { body = await readFile(join(ROOT, '404.html')); } catch {}\n    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });\n    res.end(body);`);
  W('serve.mjs', s);
}
console.log('polish applied');
