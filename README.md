# NumMeter — static calculator site (MVP)

`nummeter.com` (planned) · English-language home-improvement calculators · plain static HTML/CSS/JS, no build step, no backend.

## What is in this repository

| Path | Page |
|---|---|
| `index.html` | Home: hero, calculator search, 5 calculator cards |
| `paint-calculator/` | Paint needed (area, openings, coats, coverage, waste, can breakdown) |
| `drywall-calculator/` | Sheets, joint compound, tape, screws |
| `concrete-calculator/` | Slab / footing / round column volume, yd³ ↔ m³, bag counts |
| `tile-calculator/` | Tiles, boxes and grout |
| `room-ac-btu-calculator/` | Room cooling load in BTU/h and kW |
| `privacy-policy/` `terms/` `disclaimer/` `cookie-policy/` `about/` `contact/` | Trust & legal pages |
| `assets/` | `style.css`, `app.js` (shared unit toggle, copy link, storage) and one script per calculator |
| `sitemap.xml`, `robots.txt`, `_headers`, `favicon.svg` | Technical files for Cloudflare Pages |
| `404.html` | Not-found page |

## How it works

- **100% client-side.** Every calculation runs in the browser with `assets/*.js`. Nothing typed into a form is sent anywhere.
- **Units.** The Imperial / Metric toggle in the header converts every field on every page and is remembered in `localStorage` (`nummeter.units`). Recent inputs per calculator are also kept in `localStorage` (`nummeter.*`).
- **Shareable links.** `Copy result link` puts the current inputs in the URL query string (`?u=metric&l=4&…`); opening the link restores the same result.
- **No third-party requests.** No fonts, analytics, trackers or ad code. `_headers` sets a strict same-origin Content-Security-Policy and basic security headers.
- **SEO.** Self-referencing canonical, OpenGraph/Twitter tags, JSON-LD (`WebApplication`, `FAQPage`, `BreadcrumbList`, `WebSite`), `sitemap.xml`, `robots.txt`.

## Local preview

```bash
cd nummeter-mvp
python3 -m http.server 8080
# open http://localhost:8080/
```

## Deploy on Cloudflare Pages (about 1 minute)

1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git** → pick this repository (`wisestar823/nummeter`).
2. Framework preset: **None**. Build command: *(leave empty)*. Build output directory: **`/`**.
3. **Save and Deploy.** The site is live at `https://nummeter.pages.dev`.
4. Once the domain is purchased: **Custom domains → Set up a custom domain → `nummeter.com`** (and `www` if wanted). HTTPS is automatic.

## Adding a calculator later

Copy the markup of an existing calculator page, add a matching script in `assets/`, and add the link to the home cards and `sitemap.xml`.
