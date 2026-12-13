import { readFileSync, writeFileSync } from 'node:fs';

// Usage: node domain-swap.mjs [https://your-domain]
// Current base is the GitHub Pages URL. Pass the new base, e.g.
//   node domain-swap.mjs https://yourdomain.com
// It rewrites every absolute URL and writes a CNAME file for Pages.
const NEW_BASE = (process.argv[2] || 'https://c1nic.github.io/portfolio').replace(/\/$/, '');
const OLD_BASE = 'https://c1nic.github.io/portfolio';
if (NEW_BASE === OLD_BASE) { console.log('already at', NEW_BASE); process.exit(0); }

const files = ['index.html','about.html','work.html','experience.html','contact.html','404.html',
  'work/setly.html','work/lms.html','work/railway.html','work/cynical.html',
  'sitemap.xml','robots.txt','a11y-pass.mjs','absolutize.mjs'];
for (const f of files) {
  let h = readFileSync(f, 'utf8');
  const n = h.split(OLD_BASE).length - 1;
  if (!n) continue;
  h = h.replaceAll(OLD_BASE, NEW_BASE);
  writeFileSync(f, h);
  console.log(`${f}: ${n} replaced`);
}
// JSON-LD @id/url in index.html use BASE too — covered above (same string).

// CNAME for GitHub Pages (apex domain derived from NEW_BASE)
const host = new URL(NEW_BASE).host; // cynic.studio | www.cynic.studio
writeFileSync('CNAME', host + '\n');
console.log('CNAME ->', host);
console.log('DONE new base:', NEW_BASE);
