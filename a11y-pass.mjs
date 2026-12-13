import { readFileSync, writeFileSync } from 'node:fs';
const BASE = 'https://c1nic.github.io/portfolio';
const pages = ['index.html','about.html','work.html','experience.html','contact.html','404.html',
  'work/setly.html','work/lms.html','work/railway.html','work/cynical.html'];

for (const f of pages) {
  let h = readFileSync(f, 'utf8');
  const depth = f.includes('/') ? '../' : '';
  const before = h;

  // 1. Revert <img src="absolute"> -> relative (og:/twitter: stay absolute)
  h = h.replaceAll(`<img src="${BASE}/`, `<img src="${depth}`);

  // 2. Skip link + main id
  if (!h.includes('class="skip-link"')) {
    h = h.replace('<body>\n', '<body>\n<a class="skip-link" href="#main">Skip to content</a>\n');
  }
  if (!/\sid="main"/.test(h)) {
    h = h.replace('<main>', '<main id="main">');
  }
  if (h !== before) writeFileSync(f, h);
  console.log('a11y ->', f);
}

// 3. JSON-LD on home only
let home = readFileSync('index.html', 'utf8');
if (!home.includes('application/ld+json')) {
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${BASE}/#person`,
        name: 'Cynic',
        url: `${BASE}/`,
        jobTitle: 'Operations · Product · Project Coordination',
        address: { '@type': 'PostalAddress', addressLocality: 'Lagos', addressCountry: 'NG' },
        email: 'hello@cynical.studio',
        sameAs: ['https://linkedin.com/in/cynical'],
        knowsAbout: ['Operations & coordination', 'Product & systems design', 'Executive support', 'Project coordination'],
      },
      {
        '@type': 'WebSite',
        '@id': `${BASE}/#website`,
        url: `${BASE}/`,
        name: 'Cynic — Operations · Product · Project Coordination',
        publisher: { '@id': `${BASE}/#person` },
        inLanguage: 'en',
      },
    ],
  };
  const block = `<script type="application/ld+json">\n${JSON.stringify(ld, null, 2)}\n</script>\n`;
  home = home.replace('</head>', `${block}</head>`);
  writeFileSync('index.html', home);
  console.log('json-ld -> index.html');
}

// 4. CSS: skip-link (sr-only until focus)
let css = readFileSync('assets/css/site.css', 'utf8');
if (!css.includes('.skip-link')) {
  css = css.replace(/:focus-visible \{/,
`.skip-link {
  position: absolute;
  left: -9999px;
  top: 0;
  z-index: 100;
  padding: 12px 20px;
  background: var(--ink);
  color: var(--bone);
  font-family: var(--sans);
  font-size: 14px;
  text-decoration: none;
}
.skip-link:focus-visible {
  left: 16px;
  top: 16px;
}

:focus-visible {`);
  writeFileSync('assets/css/site.css', css);
  console.log('css -> skip-link');
}
console.log('done');
