/* NumMeter — shared utility toolkit (v4, client-side only, no network requests, no cookies).
 * Adds to every tool page:
 *   - Print / Save PDF "Project Estimate Sheet" (@media print one-page estimate)
 *   - Save to Compare (localStorage nummeter.saved.v1, max 15) + Saved / Compare drawer
 *   - Copy Result Link (works with the page's own share URL builder)
 *   - Share / Embed (iframe snippet + citation snippet) and ?embed=1 minimal mode
 * Nothing typed here leaves the device. All data stays in this browser's localStorage. */
(function () {
  'use strict';

  var SAVED_KEY = 'nummeter.saved.v1';
  var PROJECT_KEY = 'nummeter.project';
  var MAX_SAVED = 15;
  var MAX_TEXT = 160;

  var root = document.documentElement;
  var params = new URLSearchParams(window.location.search);
  var isEmbed = params.get('embed') === '1';

  function h(tag, attrs, text) {
    var el = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k) && attrs[k] != null) {
          el.setAttribute(k, attrs[k]);
        }
      }
    }
    if (text != null) { el.textContent = text; }
    return el;
  }

  function clean(s) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  }

  function clip(s, n) {
    s = clean(s);
    return s.length > n ? s.slice(0, n - 1) + '\u2026' : s;
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function baseUrl() {
    return window.location.origin + window.location.pathname;
  }

  function slug() {
    var p = window.location.pathname.replace(/\/+$/, '');
    var parts = p.split('/');
    return parts[parts.length - 1] || 'home';
  }

  function pageName() {
    var el = document.querySelector('.page-head h1') || document.querySelector('h1');
    var t = el ? clean(el.textContent) : clean((document.title || 'NumMeter tool').split('\u2014')[0]);
    return t || 'NumMeter tool';
  }

  /* ---------- project / label (shared between Save and Print) ---------- */

  function getProject() {
    try { return localStorage.getItem(PROJECT_KEY) || ''; } catch (e) { return ''; }
  }

  function setProject(v) {
    try {
      if (v) { localStorage.setItem(PROJECT_KEY, v); } else { localStorage.removeItem(PROJECT_KEY); }
    } catch (e) { /* ignore */ }
  }

  /* ---------- saved calculations (localStorage) ---------- */

  function loadSaved() {
    try {
      var raw = localStorage.getItem(SAVED_KEY);
      if (!raw) { return []; }
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) { return []; }
      return arr.filter(function (it) { return it && typeof it === 'object' && it.id; }).slice(0, MAX_SAVED);
    } catch (e) {
      return [];
    }
  }

  function persistSaved(list) {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(list.slice(0, MAX_SAVED)));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------- read the current calculation from the page ---------- */

  var SKIP_TYPES = { hidden: 1, text: 1, url: 1, email: 1, search: 1, tel: 1, password: 1, file: 1, submit: 1, button: 1, reset: 1, image: 1 };

  function controlLabel(c) {
    var t = '';
    if (c.id) {
      var lab = document.querySelector('label[for="' + (window.CSS && CSS.escape ? CSS.escape(c.id) : c.id) + '"]');
      if (lab) { t = lab.textContent; }
    }
    if (!t) {
      var wrap = c.closest ? c.closest('label') : null;
      if (wrap) { t = wrap.textContent; }
    }
    return clip(t, 90);
  }

  function isVisible(c) {
    if (c.disabled) { return false; }
    if (c.closest && c.closest('[hidden]')) { return false; }
    try {
      if (c.offsetParent === null && c.getClientRects().length === 0) { return false; }
    } catch (e) { /* ignore */ }
    return true;
  }

  function readInputs() {
    var scope = document.querySelector('.calc-main') || document.getElementById('main') || document.body;
    var panel = scope.querySelector('.panel') || scope;
    var controls = panel.querySelectorAll('input, select');
    var out = [];
    for (var i = 0; i < controls.length && out.length < 16; i++) {
      var c = controls[i];
      var type = (c.getAttribute('type') || (c.tagName === 'SELECT' ? 'select' : 'text')).toLowerCase();
      if (c.tagName === 'INPUT' && SKIP_TYPES[type]) { continue; }
      if (c.closest && c.closest('#share')) { continue; }
      if (!isVisible(c)) { continue; }
      var label = controlLabel(c);
      var value = '';
      if (c.tagName === 'SELECT') {
        var opt = c.options[c.selectedIndex];
        value = opt ? clean(opt.textContent) : '';
      } else if (type === 'checkbox') {
        value = c.checked ? 'Yes' : 'No';
        if (!label) { label = clip(c.id || 'Option', 60); }
      } else if (type === 'radio') {
        if (!c.checked) { continue; }
        value = c.value || 'Yes';
      } else {
        value = clean(c.value);
      }
      if (value === '' && type !== 'checkbox') { continue; }
      var unit = '';
      var wrap = c.closest ? c.closest('.input-wrap') : null;
      if (wrap) {
        var u = wrap.querySelector('.unit');
        if (u) { unit = clean(u.textContent); }
      }
      if (unit && unit.length <= 16) { value = value + (unit.charAt(0) === '%' ? unit : ' ' + unit); }
      if (!label) { label = 'Field ' + (out.length + 1); }
      out.push({ label: clip(label, 90), value: clip(value, 120) });
    }
    return out;
  }

  function readResult() {
    var r = document.getElementById('result');
    var res = { primary: '', unit: '', sub: '', grid: [] };
    if (!r) { return res; }
    var p = r.querySelector('#r-primary');
    var u = r.querySelector('#r-primary-unit');
    var s = r.querySelector('#r-sub');
    res.primary = p ? clip(p.textContent, 120) : '';
    res.unit = u ? clip(u.textContent, 60) : '';
    res.sub = s ? clip(s.textContent, 200) : '';
    if (slug() === 'password-generator') { res.primary = '(hidden for security)'; res.unit = ''; }
    var rows = r.querySelectorAll('.result-grid > div');
    for (var i = 0; i < rows.length && i < 12; i++) {
      var dt = rows[i].querySelector('dt');
      var dd = rows[i].querySelector('dd');
      if (dt && dd) { res.grid.push({ k: clip(dt.textContent, 70), v: clip(dd.textContent, 140) }); }
    }
    return res;
  }

  /* Ask the page's own calculator for its shareable URL by silently capturing the params
     it hands to NumMeter.copyLink (no clipboard write, no history change, no UI change). */
  var suppressFallback = false;

  function captureShareUrl() {
    var NM = window.NumMeter;
    var cl = document.getElementById('copy-link');
    if (cl && NM && typeof NM.copyLink === 'function') {
      var orig = NM.copyLink;
      var captured = null;
      NM.copyLink = function (p) {
        var qs = '';
        try { qs = p && typeof p.toString === 'function' ? p.toString() : ''; } catch (e) { qs = ''; }
        captured = window.location.origin + window.location.pathname + (qs ? '?' + qs : '');
      };
      suppressFallback = true;
      try { cl.click(); } catch (e) { /* ignore */ }
      suppressFallback = false;
      NM.copyLink = orig;
      if (captured) { return captured; }
    }
    if (window.location.search) { return window.location.origin + window.location.pathname + window.location.search; }
    return baseUrl();
  }

  function collectSnapshot() {
    var name = pageName();
    var res = readResult();
    var inputs = readInputs();
    var userLabel = clean(getProject());
    var headParts = [];
    for (var i = 0; i < inputs.length && headParts.length < 2; i++) {
      var iv = clean(inputs[i].value);
      if (iv && iv !== 'Yes' && iv !== 'No') { headParts.push(iv); }
    }
    var autoLabel = headParts.length === 2 ? headParts.join(' \u00d7 ') : '';
    if (!autoLabel) {
      autoLabel = clean((res.primary && res.primary !== '\u2014' ? res.primary + (res.unit ? ' ' + res.unit : '') : '') || name);
    }
    var ts = Date.now();
    return {
      id: 's' + ts + Math.floor(Math.random() * 1e6).toString(36),
      v: 1,
      label: clip(userLabel || autoLabel, 70),
      customLabel: !!userLabel,
      name: name,
      slug: slug(),
      path: window.location.pathname,
      ts: ts,
      inputs: inputs,
      result: res,
      url: captureShareUrl()
    };
  }

  function fmtTime(ts) {
    try {
      return new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  }

  function fmtDate(d) {
    try {
      return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    } catch (e) {
      return '';
    }
  }

  /* ---------- clipboard ---------- */

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.className = 'nm-offscreen';
    ta.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.select();
      ok = document.execCommand('copy');
    } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text, cb) {
    function done(ok) { if (cb) { cb(ok); } }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
    } else {
      done(legacyCopy(text));
    }
  }

  /* =====================================================================
   *  EMBED MODE (?embed=1): hide chrome, keep a subtle attribution link
   * ===================================================================== */
  if (isEmbed) {
    root.classList.add('nm-embed');
    var main = document.querySelector('.calc-layout') || document.getElementById('main');
    if (main) {
      var attr = h('div', { 'class': 'nm-embed-attr' });
      attr.appendChild(document.createTextNode('Powered by '));
      var a = h('a', { href: baseUrl(), target: '_blank', rel: 'noopener' }, 'NumMeter');
      attr.appendChild(a);
      attr.appendChild(document.createTextNode(' \u2014 free ' + pageName()));
      var calcmain = document.querySelector('.calc-main');
      if (calcmain) { calcmain.appendChild(attr); }
    }
    return;
  }

  /* =====================================================================
   *  SHARED UI: header "Saved" pill + drawer + modals + print sheet
   * ===================================================================== */

  var statusEl = null;
  var labelInput = null;

  function say(msg, ms) {
    if (!statusEl) {
      var result = document.getElementById('result');
      if (result) {
        statusEl = h('p', { 'class': 'nm-status', id: 'nm-status', role: 'status', 'aria-live': 'polite' });
        result.appendChild(statusEl);
      }
    }
    if (statusEl) {
      statusEl.textContent = msg || '';
      if (msg) {
        window.clearTimeout(say._t);
        say._t = window.setTimeout(function () { if (statusEl) { statusEl.textContent = ''; } }, ms || 6000);
      }
    }
  }

  /* ---------- header pill ---------- */
  var pill = null;
  var pillCount = null;

  function updateBadge() {
    var n = loadSaved().length;
    if (pillCount) { pillCount.textContent = String(n); }
    if (pill) {
      pill.setAttribute('aria-label', 'Open saved calculations (' + n + ' saved)');
      pill.setAttribute('data-count', String(n));
    }
  }

  function setupPill() {
    var header = document.querySelector('.header-inner');
    if (!header || document.getElementById('nm-saved-btn')) { return; }
    pill = h('button', {
      type: 'button', 'class': 'nm-saved-pill', id: 'nm-saved-btn',
      'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': 'nm-drawer',
      'aria-label': 'Open saved calculations'
    });
    pill.appendChild(h('span', { 'class': 'nm-saved-word' }, 'Saved'));
    pillCount = h('span', { 'class': 'nm-saved-count', id: 'nm-saved-count' }, '0');
    pill.appendChild(pillCount);
    var toggle = header.querySelector('.unit-toggle');
    if (toggle) { header.insertBefore(pill, toggle); } else { header.appendChild(pill); }
    pill.addEventListener('click', openDrawer);
    updateBadge();
  }

  /* ---------- drawer: saved list + compare ---------- */
  var drawer, backdrop, listEl, compareWrap, compareTable, compareNote, clearBtn, drawerTitle;

  var selectedIds = {};

  function buildDrawer() {
    backdrop = h('div', { 'class': 'nm-backdrop', id: 'nm-backdrop', hidden: '' });
    drawer = h('aside', {
      'class': 'nm-drawer', id: 'nm-drawer', role: 'dialog', 'aria-modal': 'true',
      'aria-labelledby': 'nm-drawer-title', hidden: ''
    });
    var head = h('div', { 'class': 'nm-drawer-head' });
    drawerTitle = h('h2', { id: 'nm-drawer-title' }, 'Saved calculations');
    var close = h('button', { type: 'button', 'class': 'nm-icon-btn', id: 'nm-drawer-close', 'aria-label': 'Close saved calculations' }, '\u00d7');
    head.appendChild(drawerTitle);
    head.appendChild(close);
    drawer.appendChild(head);
    drawer.appendChild(h('p', { 'class': 'nm-drawer-sub' }, 'Saved in this browser only \u2014 never uploaded. Tick two or more to compare them side by side. Up to 15 are kept.'));

    var tools = h('div', { 'class': 'nm-drawer-tools' });
    clearBtn = h('button', { type: 'button', 'class': 'btn btn-sm', id: 'nm-clear-all' }, 'Clear all');
    tools.appendChild(clearBtn);
    drawer.appendChild(tools);

    listEl = h('ul', { 'class': 'nm-saved-list', id: 'nm-saved-list' });
    drawer.appendChild(listEl);

    compareWrap = h('div', { 'class': 'nm-compare-wrap', id: 'nm-compare-wrap' });
    compareWrap.appendChild(h('h3', null, 'Compare side by side'));
    compareNote = h('p', { 'class': 'nm-compare-note', id: 'nm-compare-note' });
    compareWrap.appendChild(compareNote);
    var scroll = h('div', { 'class': 'nm-compare-scroll' });
    compareTable = h('table', { 'class': 'nm-compare-table', id: 'nm-compare-table' });
    scroll.appendChild(compareTable);
    compareWrap.appendChild(scroll);
    drawer.appendChild(compareWrap);

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    close.addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', closeDrawer);
    clearBtn.addEventListener('click', function () {
      persistSaved([]);
      selectedIds = {};
      renderSaved();
      updateBadge();
      say('All saved calculations cleared.');
    });

    listEl.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.getAttribute && t.getAttribute('data-nm-check') != null) {
        if (t.checked) { selectedIds[t.getAttribute('data-nm-check')] = true; } else { delete selectedIds[t.getAttribute('data-nm-check')]; }
        renderCompare(loadSaved());
      }
    });
    listEl.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-nm-del]') : null;
      if (!t) { return; }
      var id = t.getAttribute('data-nm-del');
      var list = loadSaved().filter(function (it) { return it.id !== id; });
      delete selectedIds[id];
      persistSaved(list);
      renderSaved();
      updateBadge();
      say('Removed from saved.');
    });

    renderSaved();
  }

  function renderSaved() {
    if (!listEl) { return; }
    var list = loadSaved();
    while (listEl.firstChild) { listEl.removeChild(listEl.firstChild); }
    if (!list.length) {
      listEl.appendChild(h('li', { 'class': 'nm-saved-empty' }, 'No saved calculations yet. Enter your numbers above and press \u201cSave to compare\u201d.'));
      renderCompare(list);
      return;
    }
    list.forEach(function (it) {
      if (selectedIds[it.id] == null) { selectedIds[it.id] = true; }
      var li = h('li', { 'class': 'nm-saved-item', 'data-id': it.id });
      var top = h('label', { 'class': 'nm-saved-check' });
      var cb = h('input', { type: 'checkbox', 'data-nm-check': it.id, 'aria-label': 'Include ' + (it.label || it.name) + ' in comparison' });
      cb.checked = !!selectedIds[it.id];
      top.appendChild(cb);
      top.appendChild(h('span', { 'class': 'nm-saved-label' }, it.label || it.name));
      li.appendChild(top);
      li.appendChild(h('p', { 'class': 'nm-saved-meta' }, (it.name || 'NumMeter tool') + ' \u00b7 ' + fmtTime(it.ts)));
      var res = it.result || {};
      var head = clean(res.primary + (res.unit ? ' ' + res.unit : ''));
      if (head) { li.appendChild(h('p', { 'class': 'nm-saved-result' }, head)); }
      var acts = h('div', { 'class': 'nm-saved-actions' });
      var open = h('a', { 'class': 'btn btn-sm', href: it.url || baseUrl() }, 'Re-open');
      var del = h('button', { type: 'button', 'class': 'btn btn-sm nm-danger', 'data-nm-del': it.id, 'aria-label': 'Delete saved calculation ' + (it.label || it.name) }, 'Delete');
      acts.appendChild(open);
      acts.appendChild(del);
      li.appendChild(acts);
      listEl.appendChild(li);
    });
    renderCompare(list);
  }

  function unionKeys(items, getter) {
    var keys = [];
    var seen = {};
    items.forEach(function (it) {
      (getter(it) || []).forEach(function (row) {
        var k = row.k != null ? row.k : row.label;
        if (k && !seen[k]) { seen[k] = 1; keys.push(String(k)); }
      });
    });
    return keys;
  }

  function lookup(rows, key, keyName, valName) {
    for (var i = 0; i < (rows || []).length; i++) {
      if (String(rows[i][keyName]) === String(key)) { return rows[i][valName] || '\u2014'; }
    }
    return '\u2014';
  }

  function renderCompare(list) {
    if (!compareTable || !compareWrap) { return; }
    var items = list.filter(function (it) { return !!selectedIds[it.id]; });
    while (compareTable.firstChild) { compareTable.removeChild(compareTable.firstChild); }
    if (list.length === 0) {
      compareNote.textContent = 'Save your first calculation to start comparing.';
      compareWrap.setAttribute('data-ready', 'false');
      return;
    }
    if (items.length < 2) {
      compareNote.textContent = 'Tick two or more saved calculations above to compare them side by side.';
      compareWrap.setAttribute('data-ready', 'false');
      return;
    }
    compareNote.textContent = 'Comparing ' + items.length + ' saved calculations \u2014 scroll sideways if there are many.';
    compareWrap.setAttribute('data-ready', 'true');

    var thead = h('thead');
    var hr = h('tr');
    hr.appendChild(h('th', { scope: 'col' }, 'Field'));
    items.forEach(function (it) {
      hr.appendChild(h('th', { scope: 'col' }, it.label || it.name));
    });
    thead.appendChild(hr);
    compareTable.appendChild(thead);

    var tbody = h('tbody');

    function addRow(title, values) {
      var tr = h('tr');
      tr.appendChild(h('th', { scope: 'row' }, title));
      values.forEach(function (v) { tr.appendChild(h('td', null, v || '\u2014')); });
      tbody.appendChild(tr);
    }

    addRow('Calculator', items.map(function (it) { return it.name; }));
    addRow('Result', items.map(function (it) {
      var r = it.result || {};
      return clean((r.primary || '') + (r.unit ? ' ' + r.unit : '')) || '\u2014';
    }));
    addRow('Details', items.map(function (it) { return (it.result && it.result.sub) || '\u2014'; }));

    unionKeys(items, function (it) { return it.result && it.result.grid; }).forEach(function (k) {
      addRow(k, items.map(function (it) { return lookup(it.result && it.result.grid, k, 'k', 'v'); }));
    });

    var inputKeys = unionKeys(items, function (it) { return it.inputs; });
    if (inputKeys.length) {
      var sep = h('tr', { 'class': 'nm-compare-sep' });
      sep.appendChild(h('th', { scope: 'colgroup', colspan: String(items.length + 1) }, 'Inputs'));
      tbody.appendChild(sep);
      inputKeys.forEach(function (k) {
        addRow(k, items.map(function (it) { return lookup(it.inputs, k, 'label', 'value'); }));
      });
    }

    addRow('Saved', items.map(function (it) { return fmtTime(it.ts); }));

    compareTable.appendChild(tbody);
  }

  function openDrawer() {
    if (!drawer) { return; }
    renderSaved();
    drawer.hidden = false;
    backdrop.hidden = false;
    root.classList.add('nm-lock');
    if (pill) { pill.setAttribute('aria-expanded', 'true'); }
    var close = document.getElementById('nm-drawer-close');
    if (close) { close.focus(); }
  }

  function closeDrawer() {
    if (!drawer) { return; }
    if (drawer.hidden) { return; }
    drawer.hidden = true;
    backdrop.hidden = true;
    root.classList.remove('nm-lock');
    if (pill) { pill.setAttribute('aria-expanded', 'false'); pill.focus(); }
  }

  /* ---------- generic modal helpers ---------- */
  var openModals = [];

  function openModal(backdropEl, modalEl, focusEl) {
    backdropEl.hidden = false;
    modalEl.hidden = false;
    root.classList.add('nm-lock');
    openModals.push({ backdrop: backdropEl, modal: modalEl });
    if (focusEl && focusEl.focus) { focusEl.focus(); }
  }

  function closeModal(backdropEl, modalEl) {
    backdropEl.hidden = true;
    modalEl.hidden = true;
    for (var i = openModals.length - 1; i >= 0; i--) {
      if (openModals[i].modal === modalEl) { openModals.splice(i, 1); }
    }
    if (!openModals.length && (!drawer || drawer.hidden)) { root.classList.remove('nm-lock'); }
  }

  /* ---------- Print / Save PDF: Project Estimate Sheet ---------- */

  var printBackdrop, printModal, printProjectInput, printPreview, printSheet;

  var DISCLAIMER = 'Estimates only \u2014 for planning and educational purposes. Real use varies with surface, technique and site conditions: add a waste or tolerance margin appropriate to the material (typically 5\u201315%) and round up to the next whole can, box, sheet or bag. Verify quantities, product coverage and building-code requirements with the manufacturer and a qualified professional before ordering.';

  function ensurePrintSheet() {
    if (printSheet) { return; }
    printSheet = h('section', { 'class': 'nm-print-sheet', id: 'nm-print-sheet', 'aria-hidden': 'true' });
    document.body.appendChild(printSheet);
  }

  function sheetTable(headers, rows) {
    var t = h('table', { 'class': 'nm-sheet-table' });
    if (headers && headers.length) {
      var thead = h('thead');
      var hr = h('tr');
      headers.forEach(function (x) { hr.appendChild(h('th', { scope: 'col' }, x)); });
      thead.appendChild(hr);
      t.appendChild(thead);
    }
    var tb = h('tbody');
    (rows || []).forEach(function (r) {
      var tr = h('tr');
      r.forEach(function (cell, i) {
        tr.appendChild(h(i === 0 ? 'th' : 'td', i === 0 ? { scope: 'row' } : null, cell));
      });
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    return t;
  }

  function buildSheet() {
    ensurePrintSheet();
    while (printSheet.firstChild) { printSheet.removeChild(printSheet.firstChild); }

    var name = pageName();
    var snap = collectSnapshot();
    var res = snap.result;
    var project = clip(getProject(), 80);

    var head = h('div', { 'class': 'nm-sheet-head' });
    var brand = h('div', { 'class': 'nm-sheet-brand' });
    brand.appendChild(h('strong', null, 'NumMeter'));
    brand.appendChild(h('span', null, 'Project Estimate Sheet'));
    head.appendChild(brand);
    head.appendChild(h('div', { 'class': 'nm-sheet-urlwrap' }, 'nummeter.com' + snap.path));
    printSheet.appendChild(head);

    var meta = sheetTable(null, [
      ['Project', project || 'Untitled project'],
      ['Date', fmtDate(new Date(snap.ts))],
      ['Calculator', name],
      ['Units', (window.NumMeter && window.NumMeter.isMetric && window.NumMeter.isMetric()) ? 'Metric (SI)' : 'Imperial (US customary)']
    ]);
    printSheet.appendChild(meta);

    printSheet.appendChild(h('h3', null, 'Inputs'));
    if (snap.inputs.length) {
      printSheet.appendChild(sheetTable(['Input', 'Value'], snap.inputs.map(function (r) { return [r.label, r.value]; })));
    } else {
      printSheet.appendChild(h('p', null, 'No numeric inputs for this tool.'));
    }

    printSheet.appendChild(h('h3', null, 'Result'));
    var big = h('p', { 'class': 'nm-sheet-result' });
    big.textContent = clean((res.primary || '\u2014') + (res.unit ? ' ' + res.unit : ''));
    printSheet.appendChild(big);
    if (res.sub) { printSheet.appendChild(h('p', { 'class': 'nm-sheet-sub' }, res.sub)); }
    if (res.grid.length) {
      printSheet.appendChild(sheetTable(null, res.grid.map(function (r) { return [r.k, r.v]; })));
    }

    var formulaLines = [];
    var fEls = document.querySelectorAll('#calc-formula p');
    for (var i = 0; i < fEls.length; i++) {
      var txt = clean(fEls[i].textContent);
      if (!txt || txt === '\u2014' || fEls[i].classList.contains('formula-label')) { continue; }
      formulaLines.push(txt);
    }
    if (formulaLines.length) {
      printSheet.appendChild(h('h3', null, 'Calculation steps'));
      var ul = h('ul', { 'class': 'nm-sheet-steps' });
      formulaLines.forEach(function (line) { ul.appendChild(h('li', null, line)); });
      printSheet.appendChild(ul);
    }

    printSheet.appendChild(h('h3', null, 'Assumptions & tolerance'));
    printSheet.appendChild(h('p', { 'class': 'nm-sheet-note' }, DISCLAIMER));

    var foot = h('div', { 'class': 'nm-sheet-foot' });
    foot.appendChild(h('p', null, 'Re-open this estimate: '));
    var urlP = foot.querySelector('p');
    urlP.appendChild(h('span', { 'class': 'nm-sheet-urltxt' }, snap.url));
    foot.appendChild(h('p', null, 'Generated by NumMeter \u2014 free online calculators \u00b7 https://nummeter.com \u00b7 hello@nummeter.com'));
    printSheet.appendChild(foot);
    return snap;
  }

  function buildPrintModal() {
    printBackdrop = h('div', { 'class': 'nm-modal-backdrop', id: 'nm-print-backdrop', hidden: '' });
    printModal = h('div', {
      'class': 'nm-modal', id: 'nm-print-modal', role: 'dialog', 'aria-modal': 'true',
      'aria-labelledby': 'nm-print-title', hidden: ''
    });
    printModal.appendChild(h('h2', { id: 'nm-print-title' }, 'Print / Save PDF estimate sheet'));
    printModal.appendChild(h('p', { 'class': 'nm-modal-sub' }, 'Creates a clean one-page estimate: your inputs, the result, calculation steps, assumptions and a link to re-open it. Choose \u201cSave as PDF\u201d as the destination in the print dialog.'));

    var lab = h('label', { 'for': 'nm-project', 'class': 'nm-field-label' }, 'Project name (optional)');
    printModal.appendChild(lab);
    printProjectInput = h('input', {
      type: 'text', id: 'nm-project', 'class': 'nm-text-input', maxlength: '80', autocomplete: 'off',
      placeholder: 'e.g. Living room repaint'
    });
    printModal.appendChild(printProjectInput);

    printPreview = h('div', { 'class': 'nm-modal-preview', id: 'nm-print-preview' });
    printModal.appendChild(printPreview);

    var acts = h('div', { 'class': 'nm-modal-actions' });
    var go = h('button', { type: 'button', 'class': 'btn btn-primary', id: 'nm-print-go' }, 'Print / Save as PDF');
    var cancel = h('button', { type: 'button', 'class': 'btn', id: 'nm-print-cancel' }, 'Cancel');
    acts.appendChild(go);
    acts.appendChild(cancel);
    printModal.appendChild(acts);

    document.body.appendChild(printBackdrop);
    document.body.appendChild(printModal);

    printBackdrop.addEventListener('click', function () { closeModal(printBackdrop, printModal); });
    cancel.addEventListener('click', function () { closeModal(printBackdrop, printModal); });
    printProjectInput.addEventListener('input', function () {
      setProject(clean(printProjectInput.value));
      if (labelInput && document.activeElement !== labelInput) { labelInput.value = clean(printProjectInput.value); }
    });
    go.addEventListener('click', function () {
      setProject(clean(printProjectInput.value));
      buildSheet();
      closeModal(printBackdrop, printModal);
      window.print();
    });
  }

  function openPrintModal() {
    if (!printModal) { buildPrintModal(); }
    printProjectInput.value = getProject();
    while (printPreview.firstChild) { printPreview.removeChild(printPreview.firstChild); }
    var res = readResult();
    var inputs = readInputs();
    var pl = h('p', { 'class': 'nm-preview-main' }, clean((res.primary || '\u2014') + (res.unit ? ' ' + res.unit : '')) || '\u2014');
    printPreview.appendChild(pl);
    if (res.sub) { printPreview.appendChild(h('p', { 'class': 'nm-preview-sub' }, res.sub)); }
    printPreview.appendChild(h('p', { 'class': 'nm-preview-meta' }, pageName() + ' \u00b7 ' + inputs.length + ' input' + (inputs.length === 1 ? '' : 's') + ' \u00b7 ' + fmtDate(new Date())));
    openModal(printBackdrop, printModal, printProjectInput);
  }

  /* ---------- Share / Embed modal ---------- */

  var embedBackdrop, embedModal, embedCode, citeCode, directUrlInput, embedStatus;

  function embedSrcUrl(shareUrl) {
    try {
      var u = new URL(shareUrl);
      u.searchParams.set('embed', '1');
      return u.toString();
    } catch (e) {
      return baseUrl() + '?embed=1';
    }
  }

  function buildEmbedModal() {
    embedBackdrop = h('div', { 'class': 'nm-modal-backdrop', id: 'nm-embed-backdrop', hidden: '' });
    embedModal = h('div', {
      'class': 'nm-modal', id: 'nm-embed-modal', role: 'dialog', 'aria-modal': 'true',
      'aria-labelledby': 'nm-embed-title', hidden: ''
    });
    embedModal.appendChild(h('h2', { id: 'nm-embed-title' }, 'Share or embed this calculator'));
    embedModal.appendChild(h('p', { 'class': 'nm-modal-sub' }, 'Free to link, cite or embed on blogs, forums and classroom pages. Please keep the attribution link back to NumMeter.'));

    embedModal.appendChild(h('label', { 'for': 'nm-embed-code', 'class': 'nm-field-label' }, '1. Embed code (iframe, responsive width)'));
    embedCode = h('textarea', { id: 'nm-embed-code', 'class': 'nm-code', rows: '5', readonly: '' });
    embedModal.appendChild(embedCode);
    var row1 = h('div', { 'class': 'nm-copy-row' });
    var copyEmbed = h('button', { type: 'button', 'class': 'btn btn-sm', id: 'nm-embed-copy', 'data-nm-copy': 'embed' }, 'Copy embed code');
    row1.appendChild(copyEmbed);
    embedModal.appendChild(row1);

    embedModal.appendChild(h('label', { 'for': 'nm-cite-code', 'class': 'nm-field-label' }, '2. Citation / backlink snippet'));
    citeCode = h('textarea', { id: 'nm-cite-code', 'class': 'nm-code', rows: '4', readonly: '' });
    embedModal.appendChild(citeCode);
    var row2 = h('div', { 'class': 'nm-copy-row' });
    var copyCite = h('button', { type: 'button', 'class': 'btn btn-sm', id: 'nm-cite-copy', 'data-nm-copy': 'cite' }, 'Copy citation');
    row2.appendChild(copyCite);
    embedModal.appendChild(row2);

    embedModal.appendChild(h('label', { 'for': 'nm-direct-url', 'class': 'nm-field-label' }, '3. Direct link to this result'));
    directUrlInput = h('input', { type: 'text', id: 'nm-direct-url', 'class': 'nm-text-input', readonly: '' });
    embedModal.appendChild(directUrlInput);
    var row3 = h('div', { 'class': 'nm-copy-row' });
    var copyUrl = h('button', { type: 'button', 'class': 'btn btn-sm', id: 'nm-direct-copy', 'data-nm-copy': 'url' }, 'Copy link');
    row3.appendChild(copyUrl);
    embedModal.appendChild(row3);

    embedStatus = h('p', { 'class': 'nm-status nm-embed-status', id: 'nm-embed-status', role: 'status', 'aria-live': 'polite' });
    embedModal.appendChild(embedStatus);

    var acts = h('div', { 'class': 'nm-modal-actions' });
    var closeBtn = h('button', { type: 'button', 'class': 'btn', id: 'nm-embed-close' }, 'Close');
    acts.appendChild(closeBtn);
    embedModal.appendChild(acts);

    document.body.appendChild(embedBackdrop);
    document.body.appendChild(embedModal);

    embedBackdrop.addEventListener('click', function () { closeModal(embedBackdrop, embedModal); });
    closeBtn.addEventListener('click', function () { closeModal(embedBackdrop, embedModal); });

    embedModal.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-nm-copy]') : null;
      if (!b) { return; }
      var kind = b.getAttribute('data-nm-copy');
      var text = kind === 'embed' ? embedCode.value : (kind === 'cite' ? citeCode.value : directUrlInput.value);
      copyText(text, function (ok) {
        embedStatus.textContent = ok ? (kind === 'embed' ? 'Embed code copied to clipboard.' : (kind === 'cite' ? 'Citation copied to clipboard.' : 'Result link copied to clipboard.')) : 'Copy failed \u2014 select the text above and copy it manually.';
      });
    });
  }

  function openEmbedModal() {
    if (!embedModal) { buildEmbedModal(); }
    var shareUrl = captureShareUrl();
    var name = pageName();
    var src = embedSrcUrl(shareUrl);
    embedCode.value = '<iframe src="' + src + '" width="100%" height="720" style="max-width:100%;border:1px solid #dbe4ee;border-radius:14px" loading="lazy" title="' + escHtml(name) + ' \u2014 NumMeter"></iframe>';
    citeCode.value = '<p>Calculated with the free <a href="' + escHtml(shareUrl) + '">' + escHtml(name) + '</a> by <a href="https://nummeter.com/">NumMeter</a>.</p>';
    directUrlInput.value = shareUrl;
    embedStatus.textContent = '';
    openModal(embedBackdrop, embedModal, document.getElementById('nm-embed-close'));
  }

  /* ---------- Copy result link ---------- */

  function copyResultLinkFallback() {
    var url = captureShareUrl();
    var box = document.getElementById('share');
    var input = document.getElementById('share-url');
    var status = document.getElementById('share-status');
    if (input) { input.value = url; }
    if (box) { box.hidden = false; }
    copyText(url, function (ok) {
      if (status) { status.textContent = ok ? 'Link copied to clipboard.' : 'Link is ready \u2014 copy it from the box above.'; }
      say(ok ? 'Result link copied.' : 'Result link ready in the box above.');
    });
  }

  /* ---------- calculator toolbar (all 40 tools with #result) ---------- */

  function isResultPage() {
    return !!document.getElementById('result');
  }

  function setupToolbar() {
    if (!isResultPage()) { return; }
    var result = document.getElementById('result');
    var actions = result.querySelector('.result-actions');
    if (!actions) {
      actions = h('div', { 'class': 'result-actions nm-toolbar' });
      result.appendChild(actions);
    }

    /* Copy result link: keep the page's own #copy-link when present; add or repair otherwise */
    var copyBtn = result.querySelector('#copy-link');
    if (!copyBtn) {
      copyBtn = h('button', { type: 'button', 'class': 'btn btn-primary', id: 'copy-link' }, 'Copy result link');
      actions.insertBefore(copyBtn, actions.firstChild);
      copyBtn.addEventListener('click', copyResultLinkFallback);
    } else {
      /* If the page's own handler ran, #share is revealed with the built URL; if not (e.g. password page), fall back. */
      copyBtn.addEventListener('click', function () {
        if (suppressFallback) { return; }
        var box = document.getElementById('share');
        var input = document.getElementById('share-url');
        if (!(box && !box.hidden && input && input.value)) {
          copyResultLinkFallback();
        }
      });
    }

    /* Print / Save PDF: rebuild the existing print button (dropping the old plain window.print listener) */
    var oldPrint = result.querySelector('#print-btn');
    var printBtn;
    if (oldPrint) {
      printBtn = oldPrint.cloneNode(true);
      printBtn.setAttribute('type', 'button');
      printBtn.textContent = 'Print / Save PDF';
      oldPrint.parentNode.replaceChild(printBtn, oldPrint);
    } else {
      printBtn = h('button', { type: 'button', 'class': 'btn', id: 'print-btn' }, 'Print / Save PDF');
      if (copyBtn && copyBtn.parentNode === actions) { actions.insertBefore(printBtn, copyBtn.nextSibling); } else { actions.appendChild(printBtn); }
    }
    printBtn.addEventListener('click', openPrintModal);

    /* Save to compare */
    if (!document.getElementById('nm-save-btn')) {
      var saveBtn = h('button', { type: 'button', 'class': 'btn nm-btn-accent', id: 'nm-save-btn' }, 'Save to compare');
      actions.appendChild(saveBtn);
      saveBtn.addEventListener('click', function () {
        var snap = collectSnapshot();
        var list = loadSaved();
        list.unshift(snap);
        var trimmed = list.length > MAX_SAVED;
        if (trimmed) { list = list.slice(0, MAX_SAVED); }
        selectedIds[snap.id] = true;
        if (!persistSaved(list)) {
          say('Could not save \u2014 browser storage is unavailable.');
          return;
        }
        renderSaved();
        updateBadge();
        say(trimmed
          ? 'Saved to compare (' + MAX_SAVED + '/' + MAX_SAVED + ' \u2014 oldest removed). Open \u201cSaved\u201d in the header to compare.'
          : 'Saved to compare (' + list.length + '/' + MAX_SAVED + '). Open \u201cSaved\u201d in the header to compare.');
        if (pill) {
          pill.classList.remove('nm-pulse');
          void pill.offsetWidth;
          pill.classList.add('nm-pulse');
        }
      });
    }

    /* Share / Embed */
    if (!document.getElementById('nm-embed-btn')) {
      var embedBtn = h('button', { type: 'button', 'class': 'btn', id: 'nm-embed-btn' }, 'Share / Embed');
      actions.appendChild(embedBtn);
      embedBtn.addEventListener('click', openEmbedModal);
    }

    /* Project / label row (shared with the print sheet's Project name) */
    if (!document.getElementById('nm-label')) {
      var row = h('div', { 'class': 'nm-label-row' });
      var lab = h('label', { 'for': 'nm-label', 'class': 'nm-field-label' }, 'Project / label (optional)');
      labelInput = h('input', {
        type: 'text', id: 'nm-label', 'class': 'nm-text-input', maxlength: '60', autocomplete: 'off',
        placeholder: 'e.g. Living room repaint \u2014 used on saved items and the PDF sheet'
      });
      labelInput.value = getProject();
      labelInput.addEventListener('input', function () {
        setProject(clean(labelInput.value));
        if (printProjectInput && document.activeElement !== printProjectInput && !printModal.hidden) {
          printProjectInput.value = clean(labelInput.value);
        }
      });
      row.appendChild(lab);
      row.appendChild(labelInput);
      actions.parentNode.insertBefore(row, actions.nextSibling);
    }

    if (!document.getElementById('nm-status')) {
      statusEl = h('p', { 'class': 'nm-status', id: 'nm-status', role: 'status', 'aria-live': 'polite' });
      var anchorRow = document.getElementById('nm-label');
      var wrapRow = anchorRow ? anchorRow.parentNode : actions.parentNode;
      wrapRow.insertBefore(statusEl, (anchorRow ? anchorRow : actions).nextSibling);
    }
  }

  /* ---------- global keyboard: Escape closes topmost layer ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') { return; }
    if (openModals.length) {
      var top = openModals[openModals.length - 1];
      closeModal(top.backdrop, top.modal);
      return;
    }
    if (drawer && !drawer.hidden) { closeDrawer(); }
  });

  /* ---------- beforeprint: keep the sheet fresh for Ctrl+P ---------- */
  window.addEventListener('beforeprint', function () {
    if (!isEmbed && isResultPage()) { buildSheet(); }
  });

  /* ---------- init ---------- */
  setupPill();
  buildDrawer();
  setupToolbar();
  ensurePrintSheet();
})();
