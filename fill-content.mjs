// One-pass content fill: replaces every [placeholder] token with real copy.
// Edit CONFIG below (or pass --name= etc.) then re-run: node fill-content.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const CONFIG = {
  name: 'Cynic', // TODO(user): swap for public/legal display name if different
  city: 'Lagos, Nigeria',
  email: 'hello@cynical.studio', // TODO(user): confirm real inbox
  phoneHref: '+2340000000000', // TODO(user): replace with real number or remove phone block
  phoneDisplay: '+234 000 000 0000',
  linkedin: 'https://linkedin.com/in/cynical', // TODO(user): confirm handle
  linkedinDisplay: 'linkedin.com/in/cynical',
  cvFile: 'Cynic-CV.pdf',
  degree: 'Degree & institution to be added', // TODO(user)
  employers: {
    director: 'Employer to be added', // TODO(user)
    crew: 'Employer to be added',
    bizEdge: 'Biz Edge',
  },
  dates: {
    director: 'Dates to be added',
    crew: 'Dates to be added',
    bizEdge: 'Dates to be added',
  },
  productLink: 'setly.pages.dev', // TODO(user): confirm live URL
  brandLink: 'Cynical Studios — link on request',
  producedItems: 'Brand concepts, product imagery and campaign visuals (full list on request)',
  screensNote: 'Case study available on request — screens withheld to respect client confidentiality.',
};
// CLI overrides: --name=, --city=, --email=, --linkedin=, --cv=, --degree=
for (const a of process.argv.slice(2)) {
  const [k, v] = a.replace(/^--/, '').split('=');
  if (k && v && k in CONFIG && typeof CONFIG[k] === 'string') CONFIG[k] = v;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function fill(html) {
  let out = html;
  const pairs = [
    [/\[Your-Name\]-CV\.pdf/g, esc(CONFIG.cvFile)],
    [/\[Your-Name\]/g, esc(CONFIG.name)],
    [/\[Your Name\]/g, esc(CONFIG.name)],
    [/>Your Name</g, `>${esc(CONFIG.name)}<`],
    [/\[Your Name\]/g, esc(CONFIG.name)],
    [/\[City\]/g, esc(CONFIG.city)],
    [/\[email@domain\.com\]/g, esc(CONFIG.email)],
    [/\[your-handle\]/g, esc(CONFIG.linkedinDisplay.replace('linkedin.com/in/', ''))],
    [/\[\+00000000000\]/g, esc(CONFIG.phoneHref)],
    [/\[\+00 000 000 0000\]/g, esc(CONFIG.phoneDisplay)],
    [/\[(?:Degree &amp; institution TBC|Degree & institution TBC)\]/g, esc(CONFIG.degree)],
    [/\[Brand link TBC\]/g, esc(CONFIG.brandLink)],
    [/\[Product link TBC\]/g, esc(CONFIG.productLink)],
    [/\[Produced items TBC\]/g, esc(CONFIG.producedItems)],
    [/\[Screens to be supplied\]/g, esc(CONFIG.screensNote)],
    [/Screens to be supplied/g, esc(CONFIG.screensNote)],
  ];
  for (const [re, v] of pairs) out = out.replace(re, v);
  // Employer/dates: replace in document order (Director, Crew, Biz Edge)
  const empOrder = [CONFIG.employers.director, CONFIG.employers.crew, CONFIG.employers.bizEdge];
  const dateOrder = [CONFIG.dates.director, CONFIG.dates.crew, CONFIG.dates.bizEdge];
  let ei = 0, di = 0;
  out = out.replace(/\[Employer TBC\]/g, () => esc(empOrder[Math.min(ei++, empOrder.length - 1)]));
  out = out.replace(/\[Dates TBC\]/g, () => esc(dateOrder[Math.min(di++, dateOrder.length - 1)]));
  // Strip placeholder styling spans kept for layout
  out = out.replace(/<span class="placeholder">/g, '<span>');
  // Generic leftover Your Name in titles/meta (e.g. "[Your Name] —")
  out = out.replace(/\[Your Name\]/g, esc(CONFIG.name)).replace(/\[Your-Name\]/g, esc(CONFIG.name));
  return out;
}

const files = [
  'index.html', 'about.html', 'work.html', 'experience.html', 'contact.html',
  'work/setly.html', 'work/lms.html', 'work/railway.html', 'work/cynical.html',
];
let changed = [];
for (const f of files) {
  const p = join(process.cwd(), f);
  if (!existsSync(p)) continue;
  const before = readFileSync(p, 'utf8');
  const after = fill(before);
  if (after !== before) { writeFileSync(p, after); changed.push(f); }
}
console.log('updated:', changed.join(', ') || '(none)');

// Rename placeholder CV if present
const oldCv = join(process.cwd(), 'assets/cv/[Your-Name]-CV.pdf');
const newCv = join(process.cwd(), 'assets/cv', CONFIG.cvFile);
if (existsSync(oldCv) && !existsSync(newCv)) { renameSync(oldCv, newCv); console.log('renamed CV ->', CONFIG.cvFile); }

// Report leftovers
const leftover = [];
for (const f of files) {
  const t = readFileSync(join(process.cwd(), f), 'utf8');
  const m = t.match(/\[[^\]]{2,60}\]/g);
  if (m) leftover.push(`${f}: ${[...new Set(m)].join(', ')}`);
}
console.log('leftovers:', leftover.length ? leftover.join('\n') : 'none');
