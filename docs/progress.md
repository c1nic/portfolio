# Progress

- 2026-12-09 Built the editorial portfolio site — 9 pages, shared CSS/JS, real Setly screenshots, labelled placeholders, verified at 390/768/1440 (309676a).
- 2026-12-13 Filled all placeholders with Cynic/Lagos profile, renamed CV to Cynic-CV.pdf, added fill-content.mjs, verified links + screenshots at 390/1440 (pending real email/phone/employers/dates/CV).
- 2026-12-13 Continued portfolio: removed fake phone + "to be added" org/date/education blocks, added branded 404.html + favicon.svg on all 10 pages, serve.mjs falls back to 404.html, verified links + 404/favicon at runtime.
- 2026-12-13 Continued portfolio: added OG/Twitter/theme-color meta to 9 pages, hero preload on home, sitemap.xml + robots.txt; verified served 200s + link check.
- 2026-12-13 Continued portfolio: created github.com/c1nic/portfolio, absolutized OG/canonical/sitemap to https://c1nic.github.io/portfolio, enabled GitHub Pages from master (pending first deploy check).
- 2026-12-13 Continued portfolio: added skip-link + #main to all 10 pages, JSON-LD Person/WebSite on home, reverted <img src> to relative (og: stays absolute); verified links/JSON/a11y locally.
- 2026-12-13 Continued portfolio: converted 23 images to WebP (3.0MB -> 0.95MB, -69%), rewrote <img src>/preload to .webp keeping og:image PNG; verified links + 1440/390 screenshots.
- 2026-12-13 Continued portfolio: swapped all 51 absolute URLs (og/canonical/sitemap/robots/JSON-LD) from c1nic.github.io/portfolio to cynic.studio via domain-swap.mjs, added CNAME=cynic.studio; Pages custom-domain NOT yet set (awaiting DNS) so github.io URL still serves.
- 2026-12-13 Reverted CNAME claim: Pages redirecting github.io into still-Wix cynic.studio; removed CNAME file (custom-domain claim returns only after DNS flips to GitHub IPs).
- 2026-12-13 Reverted all absolute URLs from cynic.studio (not owned) back to https://c1nic.github.io/portfolio; removed CNAME; domain-swap.mjs now defaults to the github.io base and takes any new domain as an argument.
- 2026-12-13 Continued portfolio: pointed all absolute URLs at free subdomain c1nic.wwxx.uk (CNAME -> c1nic.github.io), added CNAME file; claiming domain in GitHub Pages.
- 2026-12-13 Continued portfolio: added Claude (certified) + ChatGPT to Tools list on About; verified at 1440 (local serve on 3001 - port 3000 held by another Next.js app).
- 2026-12-28 Refreshed Setly case study for deployed beta: offline-first, QR day passes, share-sheet outputs, RLS security, new screen grid (crew/set/share/join), live Vercel URL; updated home + work cards (364c47d).
- 2026-12-28 Setly page: framed iPhone/MacBook screenshots (transparent alpha PNGs), eyebrow kickers replaced with serif section headings (3385a35)
- 2026-12-28 Setly page: refreshed 16 alpha frames from latest Setly screenshot exports (iPhone 934x1774, MacBook 1976x1318) (1cefa3a)
- 2026-12-28 Setly page: all 40 frames (20 iPhone + 20 MacBook) from the source screenshot folders added to the screen grid (357a634)
- 2026-12-28 Setly page: screen grid trimmed to 12 iPhone + 12 MacBook frames (624d017)
- 2026-12-28 Muster case study (text only) replaces the LMS page: work/muster.html + home/work cards updated; screenshots to be added later (3d52588)
