/* NumMeter — internal house banner (self-contained, zero external requests).
 * Rotates related NumMeter tools on the page. No ads, no cookies, no tracking. */
(function () {
  'use strict';
  var CAT_LABEL = { home: 'Home & DIY', outdoor: 'Outdoor', money: 'Money', converters: 'Converters', tools: 'Tools' };
  var TOOLS = [
  {
    "slug": "paint-calculator",
    "name": "Paint Calculator",
    "desc": "Gallons or liters needed for a room: doors, windows, coats, waste and a can breakdown.",
    "cat": "home"
  },
  {
    "slug": "drywall-calculator",
    "name": "Drywall Calculator",
    "desc": "Sheets, joint compound, tape and screws for walls and ceilings — 4×8, 4×10 or 4×12 board.",
    "cat": "home"
  },
  {
    "slug": "concrete-calculator",
    "name": "Concrete Calculator",
    "desc": "Cubic yards or meters for slabs, footings and round columns, plus 40, 60 and 80 lb bag counts.",
    "cat": "home"
  },
  {
    "slug": "tile-calculator",
    "name": "Tile Calculator",
    "desc": "Tiles, boxes and grout for floors: tile size, joint width, waste and tiles per box.",
    "cat": "home"
  },
  {
    "slug": "room-ac-btu-calculator",
    "name": "Room AC BTU Calculator",
    "desc": "BTU/h and kW cooling load for a room, with sun, ceiling height, occupants and kitchen adjustments.",
    "cat": "home"
  },
  {
    "slug": "deck-calculator",
    "name": "Decking Calculator",
    "desc": "Deck boards, joists and screws for a raised deck — with board width, gap and joist spacing.",
    "cat": "home"
  },
  {
    "slug": "gravel-calculator",
    "name": "Gravel & Mulch Calculator",
    "desc": "Gravel, crushed stone, mulch, topsoil and sand by volume and weight — cubic yards, cubic meters, tons and bags.",
    "cat": "home"
  },
  {
    "slug": "insulation-r-value-calculator",
    "name": "Insulation R-Value Calculator",
    "desc": "How much insulation to add to reach a target R-value — thickness in inches or centimeters, volume and pieces.",
    "cat": "home"
  },
  {
    "slug": "roofing-calculator",
    "name": "Roofing Calculator",
    "desc": "Roof area, squares, shingle bundles, underlayment and ridge cap from footprint size and roof pitch.",
    "cat": "home"
  },
  {
    "slug": "wallpaper-calculator",
    "name": "Wallpaper Calculator",
    "desc": "Wallpaper rolls for a room: roll width and length, pattern repeat, waste and strips per roll.",
    "cat": "home"
  },
  {
    "slug": "electricity-cost-calculator",
    "name": "Electricity Cost Calculator",
    "desc": "What an appliance costs to run — kWh per day, month and year, in $, £, €, C$ or A$ at your rate.",
    "cat": "money"
  },
  {
    "slug": "loan-calculator",
    "name": "Loan & Mortgage Calculator",
    "desc": "Monthly payment, total interest and payoff time for a loan or mortgage, with extra monthly payments.",
    "cat": "money"
  },
  {
    "slug": "compound-interest-calculator",
    "name": "Compound Interest Calculator",
    "desc": "Savings growth with monthly contributions: future value, total contributed and interest earned, year by year.",
    "cat": "money"
  },
  {
    "slug": "percentage-calculator",
    "name": "Percentage Calculator",
    "desc": "Percent of a number, percent change, discount price and profit margin or markup in one place.",
    "cat": "money"
  },
  {
    "slug": "unit-converter",
    "name": "Unit & Area Converter",
    "desc": "Convert length, area, volume, weight, temperature and speed — sq ft to m², ft to m, gal to L, lb to kg, °F to °C.",
    "cat": "converters"
  },
  {
    "slug": "image-resizer",
    "name": "Image Resize & Crop",
    "desc": "Resize and crop photos in your browser to a pixel size or a social preset — EXIF data is stripped automatically.",
    "cat": "tools"
  },
  {
    "slug": "image-compressor",
    "name": "Image Compressor & Converter",
    "desc": "Compress and convert JPG, PNG and WebP images to a smaller file — nothing is uploaded to a server.",
    "cat": "tools"
  },
  {
    "slug": "qr-code-generator",
    "name": "QR Code Generator",
    "desc": "Create a QR code from a link or text and download it as SVG or PNG — drawn entirely in your browser.",
    "cat": "tools"
  },
  {
    "slug": "word-counter",
    "name": "Word & Character Counter",
    "desc": "Words, characters, sentences, paragraphs and reading time as you type — nothing is sent anywhere.",
    "cat": "tools"
  },
  {
    "slug": "date-calculator",
    "name": "Date Calculator",
    "desc": "Days between two dates, business days, and the date N days, weeks or months from today.",
    "cat": "tools"
  },
  {
    "slug": "fence-calculator",
    "name": "Fence Calculator",
    "desc": "Posts, pickets, rails and post-hole concrete bags — with picket width, gap and post spacing.",
    "cat": "home"
  },
  {
    "slug": "siding-calculator",
    "name": "Siding Calculator",
    "desc": "Wall area, door and window deductions, waste, squares and boxes or panels of siding.",
    "cat": "home"
  },
  {
    "slug": "flooring-calculator",
    "name": "Flooring Calculator",
    "desc": "Laminate, engineered hardwood or LVP boxes, room area, waste and baseboard molding.",
    "cat": "home"
  },
  {
    "slug": "gutter-calculator",
    "name": "Gutter Calculator",
    "desc": "Gutter sections, hangers, downspouts, downspout pieces and elbows from eave length.",
    "cat": "home"
  },
  {
    "slug": "stair-stringer-calculator",
    "name": "Stair Stringer Calculator",
    "desc": "Risers, riser height, treads, total run, stair angle and stringer length with IRC checks.",
    "cat": "home"
  },
  {
    "slug": "board-foot-calculator",
    "name": "Board Foot Calculator",
    "desc": "Board feet, lumber volume and total cost from thickness, width, length and price per board foot.",
    "cat": "home"
  },
  {
    "slug": "soil-compost-calculator",
    "name": "Soil & Compost Calculator",
    "desc": "Topsoil, compost and raised-bed mix — cubic feet, cubic yards, bags and a mix split.",
    "cat": "outdoor"
  },
  {
    "slug": "paver-calculator",
    "name": "Paver Calculator",
    "desc": "Patio pavers, bedding sand and compacted gravel base — count, volume and weight.",
    "cat": "outdoor"
  },
  {
    "slug": "grass-seed-calculator",
    "name": "Grass Seed Calculator",
    "desc": "Grass seed in pounds, kilograms and bags for a new lawn or overseeding.",
    "cat": "outdoor"
  },
  {
    "slug": "pool-volume-calculator",
    "name": "Pool Volume Calculator",
    "desc": "Rectangular, round and oval pool volume in cubic feet, gallons and liters.",
    "cat": "outdoor"
  },
  {
    "slug": "auto-loan-calculator",
    "name": "Auto Loan Calculator",
    "desc": "Car payment, amount financed, sales tax, trade-in, total interest and total cost.",
    "cat": "money"
  },
  {
    "slug": "hourly-to-salary-calculator",
    "name": "Hourly to Salary Calculator",
    "desc": "Hourly wage to annual salary and back — daily, weekly, biweekly, semi-monthly and monthly.",
    "cat": "money"
  },
  {
    "slug": "tip-calculator",
    "name": "Tip Calculator",
    "desc": "Tip amount, total, per-person split and rounding from a bill and tip percentage.",
    "cat": "money"
  },
  {
    "slug": "sales-tax-calculator",
    "name": "Sales Tax Calculator",
    "desc": "Add or remove sales tax — pre-tax price, tax and total from any rate, including VAT.",
    "cat": "money"
  },
  {
    "slug": "area-calculator",
    "name": "Area Calculator",
    "desc": "Rectangle, circle, triangle, trapezoid and L-shape area in sq ft, m², sq yd and acres.",
    "cat": "converters"
  },
  {
    "slug": "volume-calculator",
    "name": "Volume Calculator",
    "desc": "Box, cylinder, sphere, cone and trapezoid prism volume in ft³, m³, gallons and liters.",
    "cat": "converters"
  },
  {
    "slug": "aspect-ratio-calculator",
    "name": "Aspect Ratio Calculator",
    "desc": "Simplify an aspect ratio by GCD and resize width or height without stretching.",
    "cat": "converters"
  },
  {
    "slug": "password-generator",
    "name": "Password Generator",
    "desc": "Strong random passwords via crypto.getRandomValues with entropy, strength and crack time.",
    "cat": "tools"
  },
  {
    "slug": "color-converter",
    "name": "Color Converter & Contrast Checker",
    "desc": "HEX, RGB, HSL and CMYK conversion with a WCAG AA and AAA contrast check.",
    "cat": "tools"
  },
  {
    "slug": "json-formatter",
    "name": "JSON Formatter & Validator",
    "desc": "Format, minify and validate JSON with the error line and column — 100% local.",
    "cat": "tools"
  },
  {
    "slug": "ceiling-fan-size-calculator",
    "name": "Ceiling Fan Size Calculator",
    "desc": "Ceiling fan blade span for a room — number of fans, mount height and wall clearance from room length and width.",
    "cat": "home"
  },
  {
    "slug": "dehumidifier-size-calculator",
    "name": "Dehumidifier Size Calculator",
    "desc": "Dehumidifier capacity in pints per day by floor area and dampness — ENERGY STAR chart, post-2019 DOE ratings.",
    "cat": "home"
  },
  {
    "slug": "firewood-cord-calculator",
    "name": "Firewood Cord Calculator",
    "desc": "Cords and face cords of firewood from stack length, height and log length — cubic feet and cubic metres.",
    "cat": "outdoor"
  }
];
  var FEATURED = [
    'paint-calculator', 'concrete-calculator', 'fence-calculator', 'paver-calculator',
    'auto-loan-calculator', 'tip-calculator', 'area-calculator', 'color-converter',
    'json-formatter', 'password-generator', 'qr-code-generator', 'loan-calculator'
  ];

  function bySlug(slug) {
    for (var i = 0; i < TOOLS.length; i++) {
      if (TOOLS[i].slug === slug) { return TOOLS[i]; }
    }
    return null;
  }

  function poolFor(container) {
    var current = container.getAttribute('data-slug') || '';
    var cat = container.getAttribute('data-cat') || '';
    var variant = container.getAttribute('data-variant') || '';
    var pool = [];
    if (variant === 'home' || !cat) {
      FEATURED.forEach(function (s) {
        var t = bySlug(s);
        if (t) { pool.push(t); }
      });
      TOOLS.forEach(function (t) {
        if (pool.indexOf(t) === -1) { pool.push(t); }
      });
      return pool;
    }
    var same = [];
    var other = [];
    TOOLS.forEach(function (t) {
      if (t.slug === current) { return; }
      if (t.cat === cat) { same.push(t); } else { other.push(t); }
    });
    return same.concat(other);
  }

  function setup(container, index) {
    var pool = poolFor(container);
    var limit = Math.max(4, Math.min(6, parseInt(container.getAttribute('data-limit') || '5', 10) || 5));
    if (pool.length <= limit) { limit = Math.min(limit, pool.length); }
    if (!pool.length) { return; }
    var start = 0;
    var paused = false;
    var reduced = false;
    try {
      reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) { reduced = false; }

    var head = document.createElement('div');
    head.className = 'house-head';
    var kicker = document.createElement('p');
    kicker.className = 'house-kicker';
    kicker.textContent = 'More NumMeter tools';
    var note = document.createElement('p');
    note.className = 'house-note';
    note.textContent = 'Internal picks from across the site \u2014 no ads, no tracking';
    head.appendChild(kicker);
    head.appendChild(note);

    var list = document.createElement('ul');
    list.className = 'house-list';
    list.setAttribute('aria-label', 'More tools on NumMeter');

    var foot = document.createElement('div');
    foot.className = 'house-foot';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'house-next';
    btn.textContent = 'Show other tools';
    foot.appendChild(btn);

    function render() {
      while (list.firstChild) { list.removeChild(list.firstChild); }
      for (var i = 0; i < limit; i++) {
        var t = pool[(start + i) % pool.length];
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.className = 'house-card';
        a.href = '/' + t.slug + '/';
        var cat = document.createElement('span');
        cat.className = 'house-cat';
        cat.textContent = CAT_LABEL[t.cat] || 'Tool';
        var name = document.createElement('strong');
        name.textContent = t.name;
        var desc = document.createElement('span');
        desc.className = 'house-desc';
        desc.textContent = t.desc;
        var go = document.createElement('span');
        go.className = 'house-go';
        go.textContent = 'Open tool \u2192';
        a.appendChild(cat);
        a.appendChild(name);
        a.appendChild(desc);
        a.appendChild(go);
        li.appendChild(a);
        list.appendChild(li);
      }
    }

    function advance() {
      start = (start + 1) % pool.length;
      render();
    }

    btn.addEventListener('click', advance);
    container.addEventListener('mouseenter', function () { paused = true; });
    container.addEventListener('mouseleave', function () { paused = false; });
    container.addEventListener('focusin', function () { paused = true; });
    container.addEventListener('focusout', function () { paused = false; });

    container.appendChild(head);
    container.appendChild(list);
    container.appendChild(foot);
    container.hidden = false;
    container.setAttribute('data-house-ready', 'true');
    render();

    if (!reduced && pool.length > limit) {
      window.setInterval(function () {
        if (paused || document.hidden) { return; }
        advance();
      }, 8000 + index * 700);
    }
  }

  var containers = document.querySelectorAll('[data-nm-house]');
  for (var i = 0; i < containers.length; i++) {
    setup(containers[i], i);
  }
})();
