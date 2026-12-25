# NumMeter — static calculator site

`nummeter.com` · 20 free English-language calculators, converters and browser tools · plain static HTML/CSS/JS, no build step, no backend.

## What is in this repository

| Path | Page |
|---|---|
| `index.html` | Home: hero, search across all 20 tools, three category sections (Home & DIY Materials · Energy & Money · Converters & Everyday Tools) |
| **Home & DIY Materials** | |
| `paint-calculator/` | Paint needed (area, openings, coats, coverage, waste, can breakdown) |
| `drywall-calculator/` | Sheets, joint compound, tape, screws |
| `concrete-calculator/` | Slab / footing / round column volume, yd³ ↔ m³, bag counts |
| `tile-calculator/` | Tiles, boxes and grout |
| `room-ac-btu-calculator/` | Room cooling load in BTU/h and kW |
| `deck-calculator/` | Deck boards, rows, joists and screws |
| `gravel-calculator/` | Gravel, crushed stone, mulch, topsoil, sand — volume, weight, bags |
| `insulation-r-value-calculator/` | R-value to add, thickness, volume, batts / bags / board-feet / sheets |
| `roofing-calculator/` | Roof area, squares, shingle bundles, ridge cap, underlayment |
| `wallpaper-calculator/` | Rolls, strips, strips per roll, pattern repeat |
| **Energy & Money** | |
| `electricity-cost-calculator/` | Appliance kWh and cost per day / month / year in $, £, €, C$ or A$ |
| `loan-calculator/` | Monthly payment, total interest, extra payments, year-by-year amortization |
| `compound-interest-calculator/` | Future value with monthly contributions, year-by-year growth |
| `percentage-calculator/` | Percent of a number, percent change, discount, margin, markup |
| **Converters & Everyday Tools** | |
| `unit-converter/` | Length, area, volume, weight, temperature, speed |
| `image-resizer/` | Resize / center-crop photos to presets — Canvas API, EXIF stripped |
| `image-compressor/` | Compress / convert JPG · PNG · WebP — Canvas API, EXIF stripped |
| `qr-code-generator/` | QR Code Model 2 encoder (versions 1–10, ECC L/M/Q/H) with SVG and PNG download |
| `word-counter/` | Words, characters, sentences, paragraphs, reading and speaking time |
| `date-calculator/` | Days between dates, business days, add/subtract days, weeks, months, years |
| `privacy-policy/` `terms/` `disclaimer/` `cookie-policy/` `about/` `contact/` | Trust & legal pages |
| `assets/` | `style.css`, `app.js` (shared unit toggle, copy link, storage) and one script per calculator |
| `sitemap.xml`, `robots.txt`, `_headers`, `favicon.svg` | Technical files for Cloudflare Pages |
| `404.html` | Not-found page |

## How it works

- **100% client-side.** Every calculation, image edit, QR encode and text count runs in the browser with `assets/*.js`. Nothing typed into a form or opened as an image is sent anywhere.
- **Units.** The Imperial / Metric toggle in the header converts every field on the ten building calculators and is remembered in `localStorage` (`nummeter.units`). Recent inputs per calculator are also kept in `localStorage` (`nummeter.*`).
- **Shareable links.** `Copy result link` puts the current inputs in the URL query string (`?u=metric&l=4&…`); opening the link restores the same result.
- **No third-party requests.** No fonts, analytics, trackers or ad code. `_headers` sets a strict same-origin Content-Security-Policy and basic security headers (`img-src` allows `data:` and `blob:` for the local canvas previews).
- **SEO.** Self-referencing canonical, OpenGraph/Twitter tags, JSON-LD (`WebApplication`, `FAQPage`, `BreadcrumbList`, `WebSite`, `ItemList`), `sitemap.xml`, `robots.txt`.

## Local preview

```bash
cd nummeter-mvp
python3 -m http.server 8080
# open http://localhost:8080/
```

## Deploy on Cloudflare Pages

1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git** → pick this repository (`wisestar823/nummeter`).
2. Framework preset: **None**. Build command: *(leave empty)*. Build output directory: **`/`**.
3. **Save and Deploy.** The site is live at `https://nummeter.pages.dev`; the custom domain `nummeter.com` is attached under **Custom domains**.

## Adding a calculator later

Copy the markup of an existing calculator page, add a matching script in `assets/`, and add the link to the home cards, the footer and `sitemap.xml`.
