# NumMeter — static calculator site

`nummeter.com` · 55 free English-language tools (54 calculators, converters and browser tools plus a DIY project planner) across five categories · plain static HTML/CSS/JS, no build step, no backend.

## What is in this repository

| Path | Page |
|---|---|
| `index.html` | Home: compact tool grid (6 columns on desktop, 3 on mobile) with yellow ★ recommended badges, search across all 55 tools (`?q=`), five category jump pills, one internal house banner between categories, five category sections |
| **Home & DIY Materials (28)** | |
| `project-planner/` | **DIY Project & Material Checklist (v9)** — save room sizes (ft/m, doors, windows), one-tap links that open the paint / drywall / flooring / room AC BTU calculators with those numbers prefilled (`?u=&l=&w=&h=&doors=&windows=`), per-project shopping checklist (qty, unit, unit price, bought tick, estimated total), filter All / To buy / Bought, Quick Presets, localStorage autosave, Export / Import JSON and Print / Save PDF |
| `paint-calculator/` | Paint needed (area, openings, coats, coverage, waste, can breakdown) |
| `drywall-calculator/` | Sheets, joint compound, tape, screws |
| `concrete-calculator/` | Slab / footing / round column volume, yd³ ↔ m³, bag counts |
| `tile-calculator/` | Tiles, boxes and grout |
| `room-ac-btu-calculator/` | Room cooling load in BTU/h and kW |
| `deck-calculator/` | Deck boards, rows, joists and screws |
| `gravel-calculator/` | Gravel, crushed stone, mulch, topsoil, sand — volume, weight, 0.5 / 1.5 / 2 ft³ bag counts |
| `insulation-r-value-calculator/` | R-value to add, thickness, volume, batts / bags / board-feet / sheets |
| `roofing-calculator/` | Roof pitch angle & slope %, roof area, squares, shingle bundles, ridge cap, felt / synthetic underlayment rolls |
| `wallpaper-calculator/` | Rolls, strips, strips per roll, pattern repeat |
| `fence-calculator/` | Posts, pickets, rails, gate deduction and 50 / 60 / 80 lb post-hole concrete bags |
| `siding-calculator/` | Wall area, door/window deductions, waste, squares, boxes or panels, starter strip length |
| `flooring-calculator/` | Laminate / hardwood / LVP boxes, room area, waste, baseboard molding |
| `gutter-calculator/` | Gutter sections, hangers, downspouts, downspout pieces, elbows |
| `stair-stringer-calculator/` | Risers, riser height, treads, total run, angle, stringer length (IRC checks) |
| `board-foot-calculator/` | Board feet, lumber volume and total cost |
| `rafter-length-calculator/` | Common rafter length, slope factor, ridge deduction, birdsmouth seat/heel cut, rafter count |
| `rebar-calculator/` | Rebar grid bars each way, total length, weight (lb/kg) and 20 ft stock bars — #3–#8 |
| `wall-framing-calculator/` | Studs, plates, opening framing (4 studs per opening), plate board count, 4×8 sheathing / subfloor sheet count |
| `sheathing-calculator/` | Plywood / OSB sheets for roof, wall or subfloor — slope factor, 4×8 to 4×12, waste |
| `brick-calculator/` | Bricks by type (modular, engineer, closure, Roman), mortar volume and 80 lb bags |
| `attic-ventilation-calculator/` | IRC R806 net free area (1/150 or 1/300), soffit vent count, ridge vent length |
| `lumber-weight-calculator/` | Lumber weight by species and dressed size (2×4 … 6×6), lb and kg |
| `baseboard-calculator/` | Baseboard linear feet, board count, leftover and cost |
| `tankless-water-heater-calculator/` | Tankless water heater GPM, ΔT and BTU/h sizing from inlet/outlet temperature and simultaneous fixtures |
| `ceiling-fan-size-calculator/` | Ceiling fan blade span by room area (ALA / ENERGY STAR chart), fans needed, ceiling height mount, downrod and 18 in wall clearance check |
| `dehumidifier-size-calculator/` | Dehumidifier capacity in pints per day by floor area and dampness — ENERGY STAR chart (post-2019 DOE ratings), liters and gallons |
| **Outdoor & Landscaping (6)** | |
| `soil-compost-calculator/` | Topsoil, compost and raised-bed mix — cubic feet, yards, bags, mix split |
| `paver-calculator/` | Pavers, bedding sand, compacted gravel base |
| `grass-seed-calculator/` | Grass seed in pounds, kilograms and bags (new lawn / overseeding) |
| `pool-volume-calculator/` | Rectangular, round and oval pool volume in gallons and liters |
| `retaining-wall-calculator/` | Wall blocks, caps, buried course, base & drainage gravel, perforated pipe |
| `firewood-cord-calculator/` | Firewood cords, face cords and volume (ft³ / m³) from stack length, height and log length |
| **Energy & Money (9)** | |
| `electricity-cost-calculator/` | Appliance kWh and cost per day / month / year in $, £, €, C$ or A$ |
| `loan-calculator/` | Monthly payment, total interest, extra payments, year-by-year amortization |
| `compound-interest-calculator/` | Future value with monthly contributions, year-by-year growth |
| `percentage-calculator/` | Percent of a number, percent change, discount, margin, markup |
| `auto-loan-calculator/` | Car payment with down payment, trade-in, sales tax, fees and APR |
| `hourly-to-salary-calculator/` | Hourly ↔ annual salary and daily / weekly / biweekly / semi-monthly / monthly pay |
| `tip-calculator/` | Tip, total, split between people and rounding |
| `sales-tax-calculator/` | Add or remove sales tax (also works for VAT / GST) |
| `voltage-drop-calculator/` | NEC Ch. 9 Table 8 voltage drop (Cu/Al, 1φ/3φ), % drop, loss, smallest wire gauge shown in AWG and mm² |
| **Converters & Math (4)** | |
| `unit-converter/` | Length, area, volume, weight, temperature, speed |
| `area-calculator/` | Rectangle, circle, triangle, trapezoid, L-shape — sq ft, m², sq yd, acres, running total |
| `volume-calculator/` | Box, cylinder, sphere, cone, trapezoid prism — ft³, m³, yd³, gallons, liters |
| `aspect-ratio-calculator/` | Simplify ratios by GCD and resize width or height without stretching |
| **Image, Text & Everyday Tools (8)** | |
| `image-resizer/` | Resize / center-crop photos to presets — Canvas API, EXIF stripped |
| `image-compressor/` | Compress / convert JPG · PNG · WebP — Canvas API, EXIF stripped |
| `qr-code-generator/` | QR Code Model 2 encoder (versions 1–10, ECC L/M/Q/H) with SVG and PNG download |
| `word-counter/` | Words, characters, sentences, paragraphs, reading and speaking time |
| `date-calculator/` | Days between dates, business days, add/subtract days, weeks, months, years |
| `password-generator/` | Secure random passwords with crypto.getRandomValues, entropy and crack-time estimate |
| `color-converter/` | HEX ↔ RGB ↔ HSL ↔ CMYK and WCAG AA / AAA contrast check |
| `json-formatter/` | Format, minify and validate JSON with error line and column |
| `privacy-policy/` `terms/` `disclaimer/` `cookie-policy/` `about/` `contact/` | Trust & legal pages (contact: `hello@nummeter.com`) |
| `assets/` | `style.css`, `planner.css` + `planner.js` (v9 project planner), `app.js` (shared unit toggle, copy link, storage, Share button with Web Share API + clipboard fallback injected on every tool), `toolkit.js` (v4 — print sheet, save & compare, share/embed, `?embed=1`), `house-banner.js` (internal cross-promotion), `ga4.js` (Google Analytics 4 loader `G-FFD6J58DRJ` with Consent Mode v2 regional defaults), `counter.js` (first-party visit counter), and one script per tool |
| `sitemap.xml` (62 URLs), `robots.txt`, `_headers`, `favicon.svg`, `favicon.ico` (16/32/48), `apple-touch-icon.png` (180×180) | Technical files for Cloudflare Pages |
| `404.html` | Not-found page |

## How it works

- **100% client-side.** Every calculation, image edit, QR encode, password, color conversion and JSON parse runs in the browser with `assets/*.js`. Nothing typed into a form or opened as an image is sent anywhere.
- **Units.** The Imperial / Metric toggle in the header converts every field on the building and landscaping calculators and is remembered in `localStorage` (`nummeter.units`). Recent inputs per calculator are also kept in `localStorage` (`nummeter.*`).
- **Shareable links.** `Copy result link` puts the current inputs in the URL query string (`?u=metric&l=4&…`); opening the link restores the same result. The **Share** button (`#share-btn`, injected by `app.js` next to Copy result link on every calculator) calls `navigator.share({ title, text, url })` on phones that support the Web Share API and otherwise copies the same result link with a status message.
- **Internal linking.** The top-10 hub calculators carry an enriched "Related calculators" list (4–6 core links, each with a one-line description); the top-5 pages include formula summaries and worked example / conversion tables.
- **Utility toolkit on every tool (v4 — `assets/toolkit.js`, client-side only).**
  - **Print / Save PDF**: builds a clean one-page *Project Estimate Sheet* (NumMeter header, optional project name, date, inputs, result breakdown, calculation steps, assumptions/tolerance disclaimer and a re-open URL) shown only under `@media print` — header, footer, navigation and banners are hidden. `Ctrl/Cmd+P` rebuilds it for the current state.
  - **Save to compare**: stores a snapshot (label, calculator name, timestamp, key inputs, result, shareable URL) in `localStorage` under `nummeter.saved.v1` (max 15, newest first). The header **Saved** pill opens a drawer where 2+ saved calculations are compared side by side (result, breakdown, every input), any saved link can be re-opened, and single items or all items can be deleted. Free-text and file inputs (word counter text, QR content, images, generated passwords) are never stored — the password tool saves `(hidden for security)` instead of the password.
  - **Share / Embed**: copies a responsive `<iframe …?embed=1>` snippet, a citation/backlink HTML snippet, or the direct result link. `?embed=1` renders a minimal embed (header, footer, house banner, prose and sidebar hidden) with a subtle "Powered by NumMeter" attribution link back to the full tool. `_headers` sets `frame-ancestors *` (and no `X-Frame-Options`) so the calculator pages can be framed on third-party sites; nothing on the site stores user data server-side, so framing carries no clickjacking risk.
  - The project/label field is shared between Save and the print sheet (`nummeter.project`).
- **Internal house banner.** `assets/house-banner.js` renders a self-contained "More NumMeter tools" strip after the result card on every calculator page and between category sections on the home page. It rotates 4–6 related tools from the same built-in catalog, links only to internal pages, makes zero network requests, and uses no cookies or tracking. HTML comments (`<!-- ad-slot: nm-house-bottom -->`, `<!-- ad-slot: nm-house-home -->`) mark the slots so a future ad unit can be swapped in cleanly. There is **no third-party advertising or affiliate code** anywhere in the site.
- **Traffic statistics.** Three measurement scripts are allowed by the Content-Security-Policy in `_headers` in addition to same-origin assets: Cloudflare Web Analytics (`script-src https://static.cloudflareinsights.com`, `connect-src https://cloudflareinsights.com`) and the first-party visit counter (`connect-src https://visit-counter.wisestar823.workers.dev`), both cookieless, plus **Google Analytics 4** (measurement ID `G-FFD6J58DRJ`, loaded by the self-hosted loader `assets/ga4.js` with no inline script: `script-src https://www.googletagmanager.com`, `img-src https://*.google-analytics.com https://*.googletagmanager.com`, `connect-src https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com`). `assets/ga4.js` sets **Google Consent Mode v2** defaults before `config`: EEA (30 countries) + United Kingdom + Switzerland default to `analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization` all `denied` (cookieless anonymous pings only); all other regions default to `analytics_storage: granted` with the ad signals `denied` everywhere. The Privacy Policy and Cookie Policy describe it. No advertising or affiliate tracking is used.
- **Privacy & security headers.** `_headers` sets a strict same-origin Content-Security-Policy with allowlisted analytics hosts (no inline scripts, no inline event handlers, no `eval`) and basic security headers (`img-src` allows `data:` and `blob:` for the local canvas previews).
- **SEO.** Self-referencing canonical, OpenGraph/Twitter tags, JSON-LD (`WebApplication`, `FAQPage`, `BreadcrumbList`, `WebSite`, `ItemList` of 55 tools), `sitemap.xml` (62 URLs), `robots.txt`. Search Console and Bing Webmaster verification files are kept in the repo root.

## Local preview

```bash
cd nummeter-mvp
python3 -m http.server 8080
# open http://localhost:8080/
```

## Deploy on Cloudflare Pages

1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git** → pick this repository.
2. Framework preset: **None**. Build command: *(leave empty)*. Build output directory: **`/`**.
3. **Save and Deploy.** The site is live at `https://nummeter.pages.dev`; the custom domain `nummeter.com` is attached under **Custom domains**.

## Adding a calculator later

Copy the markup of an existing calculator page, add a matching script in `assets/`, add the slug to the catalog in `assets/house-banner.js`, and add the link to the home cards, the footer and `sitemap.xml`.
