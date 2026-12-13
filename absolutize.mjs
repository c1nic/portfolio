import { readFileSync, writeFileSync } from 'node:fs';

const BASE = 'https://c1nic.github.io/portfolio';
const files = ['index.html','about.html','work.html','experience.html','contact.html',
  'work/setly.html','work/lms.html','work/railway.html','work/cynical.html'];
for (const f of files) {
  let h = readFileSync(f, 'utf8');
  const depth = f.includes('/') ? '../' : '';
  // og:image / twitter:image / og:url -> absolute (idempotent)
  h = h.replaceAll(`${depth}assets/img/setly/06-project-overview.png`, `${BASE}/assets/img/setly/06-project-overview.png`);
  h = h.replaceAll(`${depth}assets/img/cynical/cynical-1.jpg`, `${BASE}/assets/img/cynical/cynical-1.jpg`);
  // canonical + og:url for this page (insert if missing)
  const pagePath = f === 'index.html' ? '/' : '/' + f;
  const canon = `${BASE}${pagePath}`;
  if (!h.includes('rel="canonical"')) {
    h = h.replace(/(<meta property="og:type" content="website">\n)/,
      `$1  <meta property="og:url" content="${canon}">\n  <link rel="canonical" href="${canon}">\n`);
  }
  writeFileSync(f, h);
  console.log('abs ->', f, canon);
}

// sitemap: absolute locs
const paths = ['/', '/about.html', '/work.html', '/experience.html', '/contact.html',
  '/work/setly.html', '/work/lms.html', '/work/railway.html', '/work/cynical.html'];
const urls = paths.map(p => `  <url>\n    <loc>${BASE}${p}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>${p === '/' ? '1.0' : '0.8'}</priority>\n  </url>`).join('\n');
writeFileSync('sitemap.xml',
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`);
// robots: absolute sitemap
writeFileSync('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);
console.log('sitemap + robots absolutized');
