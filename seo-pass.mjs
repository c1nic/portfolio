import { readFileSync, writeFileSync, existsSync } from 'node:fs';

// --- sitemap.xml + robots.txt (relative URLs stay valid once a domain is set) ---
const paths = ['/', '/about.html', '/work.html', '/experience.html', '/contact.html',
  '/work/setly.html', '/work/lms.html', '/work/railway.html', '/work/cynical.html'];
const urls = paths.map(p => `  <url>\n    <loc>${p}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>${p === '/' ? '1.0' : '0.8'}</priority>\n  </url>`).join('\n');
writeFileSync('sitemap.xml',
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`);
writeFileSync('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: /sitemap.xml\n');
console.log('wrote sitemap.xml, robots.txt');

// --- per-page OG/Twitter + theme-color + preload hero (skip 404) ---
const OG = {
  'index.html':      { img: 'assets/img/setly/06-project-overview.png', alt: 'Setly — film production management platform' },
  'about.html':      { img: 'assets/img/setly/06-project-overview.png', alt: 'Setly — film production management platform' },
  'work.html':       { img: 'assets/img/setly/06-project-overview.png', alt: 'Setly — film production management platform' },
  'experience.html': { img: 'assets/img/setly/06-project-overview.png', alt: 'Setly — film production management platform' },
  'contact.html':    { img: 'assets/img/setly/06-project-overview.png', alt: 'Setly — film production management platform' },
  'work/setly.html': { img: 'assets/img/setly/06-project-overview.png', alt: 'Setly — film production management platform' },
  'work/lms.html':   { img: 'assets/img/setly/06-project-overview.png', alt: 'Setly — film production management platform' },
  'work/railway.html':{ img: 'assets/img/setly/06-project-overview.png', alt: 'Setly — film production management platform' },
  'work/cynical.html':{ img: 'assets/img/cynical/cynical-1.jpg', alt: 'Cynical Studios — streetwear brand concept' },
};
for (const [file, { img, alt }] of Object.entries(OG)) {
  let h = readFileSync(file, 'utf8');
  if (h.includes('og:image')) { console.log('skip (has og)', file); continue; }
  const title = (h.match(/<title>([^<]+)<\/title>/) || [])[1] || 'Cynic';
  const desc = (h.match(/<meta name="description" content="([^"]+)"/) || [])[1] || '';
  const depth = file.includes('/') ? '../' : '';
  const block =
`  <meta property="og:title" content="${title.replace(/"/g, '&quot;')}">
  <meta property="og:description" content="${desc.replace(/"/g, '&quot;')}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="${depth}${img}">
  <meta property="og:image:alt" content="${alt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title.replace(/"/g, '&quot;')}">
  <meta name="twitter:description" content="${desc.replace(/"/g, '&quot;')}">
  <meta name="twitter:image" content="${depth}${img}">
  <meta name="theme-color" content="#F4F1EA">
`;
  h = h.replace(/(<meta name="description" content="[^"]*">\n)/, `$1${block}`);
  if (file === 'index.html' && !h.includes('rel="preload"')) {
    h = h.replace(/(<link rel="stylesheet"[^>]*>\n)/,
      `<link rel="preload" as="image" href="assets/img/setly/06-project-overview.png" fetchpriority="high">\n$1`);
  }
  writeFileSync(file, h);
  console.log('og ->', file);
}
console.log('done');
