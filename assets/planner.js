/* NumMeter — DIY Project & Material Checklist (/project-planner/, v9)
 * 100% client-side: rooms, shopping list and presets are kept in this browser's
 * localStorage only (nummeter.planner.v1). No account, no cookies, no network requests.
 * The four "Open in ..." buttons hand the room's dimensions to the existing calculators
 * through the same GET query parameters those calculators already read (?u=&l=&w=&h=...). */
(function () {
  'use strict';

  var NM = window.NumMeter;
  if (!NM) { return; }

  var KEY = 'planner.v1';
  var K = NM.UNITS;
  var FT = K.ftToM;
  var SQFT = K.sqftToM2;

  var ROOM_NAMES = ['Living Room', 'Bedroom', 'Master Bedroom', 'Kitchen', 'Bathroom', 'Dining Room',
    'Home Office', 'Kids Room', 'Guest Room', 'Laundry Room', 'Basement', 'Garage', 'Hallway', 'Closet', 'Patio'];

  var UNITS = ['each', 'pcs', 'pack', 'box', 'sheet', 'bag', 'roll', 'tube', 'can', 'gal', 'qt', 'L',
    'sq ft', 'm\u00b2', 'linear ft', 'stick', 'board', 'tile', 'lb', 'kg', 'pair', 'set', 'bundle',
    'bucket', 'bottle', 'canister', 'cartridge'];

  /* Example prices are order-of-magnitude starter figures only — every price and quantity stays editable. */
  var PRESETS = [
    {
      id: 'bedroom-repaint',
      title: '12\u00d712 Bedroom Repaint',
      desc: 'Two coats of interior wall paint on a 12 \u00d7 12 ft bedroom with 8 ft walls, one door and one window \u2014 plus tape, rollers, a tray and a drop cloth.',
      room: { name: 'Bedroom', l: 12, w: 12, h: 8, doors: 1, windows: 1 },
      project: 'Bedroom Repaint',
      items: [
        { name: 'Interior wall paint, 1 gal', qty: 2, unit: 'gal', price: 38 },
        { name: 'Interior wall paint, 1 qt', qty: 1, unit: 'qt', price: 14 },
        { name: "Painter's tape, 1.88 in", qty: 2, unit: 'roll', price: 6 },
        { name: '9 in roller covers (3-pack)', qty: 1, unit: 'pack', price: 14 },
        { name: 'Paint tray + liner', qty: 1, unit: 'each', price: 8 },
        { name: 'Drop cloth, 9 \u00d7 12 ft', qty: 1, unit: 'each', price: 12 },
        { name: 'Paintable acrylic caulk', qty: 2, unit: 'tube', price: 6 }
      ]
    },
    {
      id: 'bathroom-tile',
      title: 'Bathroom Tile Refresh',
      desc: 'Porcelain floor tile for a 5 \u00d7 8 ft bathroom with 10% waste, plus backer board, thinset, grout and trim.',
      room: { name: 'Bathroom', l: 5, w: 8, h: 8, doors: 1, windows: 0 },
      project: 'Bathroom Tile Refresh',
      items: [
        { name: 'Porcelain floor tile, 12 \u00d7 24 in', qty: 44, unit: 'sq ft', price: 3.5 },
        { name: 'Thinset mortar, 50 lb bag', qty: 2, unit: 'bag', price: 24 },
        { name: 'Grout, 10 lb bag', qty: 1, unit: 'bag', price: 16 },
        { name: 'Tile spacers, 1/8 in', qty: 1, unit: 'pack', price: 6 },
        { name: 'Cement backer board, 3 \u00d7 5 ft', qty: 3, unit: 'sheet', price: 17 },
        { name: 'Backer screws, 1-1/4 in', qty: 1, unit: 'box', price: 10 },
        { name: 'Grout sealer, spray', qty: 1, unit: 'bottle', price: 14 },
        { name: 'Bullnose trim, 8 ft', qty: 1, unit: 'stick', price: 20 }
      ]
    },
    {
      id: 'drywall-patch',
      title: 'Drywall Patch Kit',
      desc: 'A small hole-and-crack repair kit: compound, a patch panel, tape, screws, a sanding sponge and primer.',
      room: null,
      project: 'Drywall Patch Kit',
      items: [
        { name: 'Joint compound, 1 gal', qty: 1, unit: 'gal', price: 18 },
        { name: 'Drywall patch panel, 2 \u00d7 2 ft', qty: 1, unit: 'sheet', price: 12 },
        { name: 'Paper joint tape, 500 ft roll', qty: 1, unit: 'roll', price: 6 },
        { name: 'Drywall screws, 1-1/4 in, 1 lb', qty: 1, unit: 'box', price: 10 },
        { name: 'Sanding sponge, fine', qty: 1, unit: 'each', price: 5 },
        { name: 'Interior primer, 1 qt', qty: 1, unit: 'qt', price: 12 },
        { name: 'Paintable acrylic caulk', qty: 1, unit: 'tube', price: 6 }
      ]
    },
    {
      id: 'living-room-lvp',
      title: 'Living Room LVP Flooring',
      desc: 'Luxury vinyl plank for a 16 \u00d7 14 ft living room: 13 boxes at 20 sq ft per box, underlayment, baseboard and a transition strip.',
      room: { name: 'Living Room', l: 16, w: 14, h: 8, doors: 2, windows: 2 },
      project: 'Living Room Flooring',
      items: [
        { name: 'LVP plank flooring, 20 sq ft/box', qty: 13, unit: 'box', price: 48 },
        { name: 'Flooring underlayment, 100 sq ft roll', qty: 3, unit: 'roll', price: 30 },
        { name: 'Baseboard, 8 ft stick', qty: 8, unit: 'stick', price: 12 },
        { name: 'Floor transition strip', qty: 1, unit: 'each', price: 15 }
      ]
    },
    {
      id: 'kitchen-backsplash',
      title: 'Kitchen Backsplash Tile',
      desc: 'A 12 ft run of backsplash 18 in high with 20% waste \u2014 mosaic tile, mastic, grout, trim and spacers.',
      room: null,
      project: 'Kitchen Backsplash',
      items: [
        { name: 'Mosaic backsplash tile', qty: 22, unit: 'sq ft', price: 6.5 },
        { name: 'Tile mastic adhesive, 1 gal', qty: 1, unit: 'gal', price: 28 },
        { name: 'Grout, 10 lb bag', qty: 1, unit: 'bag', price: 16 },
        { name: 'Bullnose trim, 8 ft', qty: 2, unit: 'stick', price: 20 },
        { name: 'Tile spacers, 1/16 in', qty: 1, unit: 'pack', price: 6 }
      ]
    }
  ];

  var counter = 0;

  function uid(prefix) {
    counter += 1;
    return prefix + Date.now().toString(36) + counter.toString(36);
  }

  function h(tag, attrs, text) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] != null) { el.setAttribute(k, attrs[k]); }
      });
    }
    if (text != null) { el.textContent = text; }
    return el;
  }

  function clean(v, max) {
    return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);
  }

  function toNum(v, min, max, fallback) {
    var n = parseFloat(v);
    if (!isFinite(n)) { n = fallback; }
    if (!isFinite(n)) { n = 0; }
    if (n < min) { n = min; }
    if (n > max) { n = max; }
    return n;
  }

  function money(v) {
    if (!isFinite(v)) { v = 0; }
    var neg = v < -1e-9;
    var s = Math.abs(v).toFixed(2);
    var parts = s.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + '$' + parts.join('.');
  }

  function lineTotal(it) {
    return toNum(it.qty, 0, 1e6, 0) * toNum(it.price, 0, 1e7, 0);
  }

  /* ---------- state ---------- */

  function blankProject(name) {
    return { id: uid('p'), name: name || 'My project', items: [] };
  }

  function defaultState() {
    var p = blankProject('My project');
    return { v: 1, rooms: [], projects: [p], activeProject: p.id, filter: 'all', tab: 'rooms' };
  }

  function sanitize(raw) {
    if (!raw || typeof raw !== 'object') { return defaultState(); }
    var st = defaultState();
    st.projects = [];
    st.rooms = [];
    var seen = {};
    function uniq(id, prefix) {
      if (typeof id !== 'string' || !id || seen[id]) { id = uid(prefix); }
      seen[id] = true;
      return id;
    }
    (Array.isArray(raw.rooms) ? raw.rooms : []).slice(0, 40).forEach(function (r) {
      if (!r || typeof r !== 'object') { return; }
      var room = {
        id: uniq(r.id, 'r'),
        name: clean(r.name, 40) || 'Room',
        l: toNum(r.l, 0, 300, 0),
        w: toNum(r.w, 0, 300, 0),
        h: toNum(r.h, 0, 30, 0),
        doors: Math.round(toNum(r.doors, 0, 30, 0)),
        windows: Math.round(toNum(r.windows, 0, 30, 0))
      };
      if (room.l > 0 && room.w > 0 && room.h > 0) { st.rooms.push(room); }
    });
    (Array.isArray(raw.projects) ? raw.projects : []).slice(0, 30).forEach(function (p) {
      if (!p || typeof p !== 'object') { return; }
      var proj = { id: uniq(p.id, 'p'), name: clean(p.name, 40) || 'Project', items: [] };
      (Array.isArray(p.items) ? p.items : []).slice(0, 200).forEach(function (it) {
        if (!it || typeof it !== 'object') { return; }
        proj.items.push({
          id: uniq(it.id, 'i'),
          name: clean(it.name, 70) || 'Item',
          qty: toNum(it.qty, 0, 100000, 1),
          unit: UNITS.indexOf(it.unit) !== -1 ? it.unit : 'each',
          price: toNum(it.price, 0, 1000000, 0),
          done: it.done === true
        });
      });
      st.projects.push(proj);
    });
    if (!st.projects.length) {
      var p = blankProject('My project');
      st.projects.push(p);
      st.activeProject = p.id;
    } else {
      var found = st.projects.some(function (x) { return x.id === raw.activeProject; });
      st.activeProject = found ? raw.activeProject : st.projects[0].id;
    }
    st.filter = (raw.filter === 'todo' || raw.filter === 'done') ? raw.filter : 'all';
    st.tab = (raw.tab === 'list' || raw.tab === 'presets') ? raw.tab : 'rooms';
    return st;
  }

  var storageOk = true;
  try {
    localStorage.setItem('nummeter.planner.probe', '1');
    localStorage.removeItem('nummeter.planner.probe');
  } catch (e) {
    storageOk = false;
  }

  var state = sanitize(NM.load(KEY));

  function save() {
    if (!storageOk) { return; }
    NM.store(KEY, state);
  }

  /* ---------- element lookups ---------- */

  function $(id) { return document.getElementById(id); }

  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-pl-tab]'));
  var panels = { rooms: $('pl-panel-rooms'), list: $('pl-panel-list'), presets: $('pl-panel-presets') };

  var roomForm = $('pl-room-form');
  var roomName = $('pl-name');
  var fL = $('pl-l'), fW = $('pl-w'), fH = $('pl-h'), fDoors = $('pl-doors'), fWindows = $('pl-windows');
  var roomErr = $('pl-room-error');
  var roomSaveBtn = $('pl-room-save');
  var roomCancelBtn = $('pl-room-cancel');
  var roomFormTitle = $('pl-room-form-title');
  var roomsWrap = $('pl-rooms');
  var roomsEmpty = $('pl-rooms-empty');
  var unitLabels = Array.prototype.slice.call(document.querySelectorAll('[data-pl-unitlen]'));

  var projChips = $('pl-projchips');
  var projName = $('pl-proj-name');
  var itemForm = $('pl-item-form');
  var itemName = $('pl-item-name');
  var itemQty = $('pl-item-qty');
  var itemUnit = $('pl-item-unit');
  var itemPrice = $('pl-item-price');
  var itemErr = $('pl-item-error');
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-pl-filter]'));
  var itemsWrap = $('pl-items');
  var itemsEmpty = $('pl-items-empty');
  var listCount = $('pl-list-count');
  var presetsWrap = $('pl-presets');
  var statusEl = $('pl-status');
  var autoEl = $('pl-autosave');

  var editingId = null;
  var lastUnits = NM.isMetric() ? 'metric' : 'imperial';

  /* ---------- formatting helpers ---------- */

  function metric() { return NM.isMetric(); }

  function fmtLen(ft) { return NM.fmt(metric() ? ft * FT : ft, 2); }

  function fmtArea(sqft) { return NM.fmt(metric() ? sqft * SQFT : sqft, 1); }

  function lenUnit() { return metric() ? 'm' : 'ft'; }

  function areaUnit() { return metric() ? 'm\u00b2' : 'sq ft'; }

  function status(msg) {
    if (statusEl) { statusEl.textContent = msg || ''; }
  }

  function roomById(id) {
    for (var i = 0; i < state.rooms.length; i++) {
      if (state.rooms[i].id === id) { return state.rooms[i]; }
    }
    return null;
  }

  function activeProject() {
    for (var i = 0; i < state.projects.length; i++) {
      if (state.projects[i].id === state.activeProject) { return state.projects[i]; }
    }
    state.activeProject = state.projects[0].id;
    return state.projects[0];
  }

  function netWall(room) {
    var gross = 2 * (room.l + room.w) * room.h;
    var net = gross - 21 * room.doors - 15 * room.windows;
    return net > 0 ? net : 0;
  }

  /* Deep link to the existing calculators, using the exact GET parameters their scripts read. */
  function calcLink(kind, room) {
    var m = metric();
    var f = m ? FT : 1;
    var q = '?u=' + (m ? 'metric' : 'imperial') +
      '&l=' + NM.inputValue(room.l * f, 2) +
      '&w=' + NM.inputValue(room.w * f, 2);
    if (kind === 'flooring') { return '/flooring-calculator/' + q; }
    q += '&h=' + NM.inputValue(room.h * f, 2);
    if (kind === 'btu') { return '/room-ac-btu-calculator/' + q; }
    q += '&doors=' + room.doors + '&windows=' + room.windows;
    if (kind === 'paint') { return '/paint-calculator/' + q; }
    return '/drywall-calculator/' + q;
  }

  /* ---------- tabs ---------- */

  function renderTabs() {
    tabs.forEach(function (btn) {
      var on = btn.getAttribute('data-pl-tab') === state.tab;
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.setAttribute('tabindex', on ? '0' : '-1');
    });
    Object.keys(panels).forEach(function (k) {
      if (panels[k]) { panels[k].hidden = (k !== state.tab); }
    });
  }

  function setTab(name) {
    state.tab = (name === 'list' || name === 'presets') ? name : 'rooms';
    save();
    renderTabs();
  }

  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () { setTab(btn.getAttribute('data-pl-tab')); });
    btn.addEventListener('keydown', function (e) {
      var idx = tabs.indexOf(btn);
      var next = -1;
      if (e.key === 'ArrowRight') { next = (idx + 1) % tabs.length; }
      if (e.key === 'ArrowLeft') { next = (idx - 1 + tabs.length) % tabs.length; }
      if (e.key === 'Home') { next = 0; }
      if (e.key === 'End') { next = tabs.length - 1; }
      if (next < 0) { return; }
      e.preventDefault();
      tabs[next].focus();
      setTab(tabs[next].getAttribute('data-pl-tab'));
    });
  });

  /* ---------- My Rooms ---------- */

  function uniqueRoomName(name) {
    var n = name || 'Room';
    var used = state.rooms.map(function (r) { return r.name.toLowerCase(); });
    if (used.indexOf(n.toLowerCase()) === -1) { return n; }
    var k = 2;
    while (used.indexOf((n + ' ' + k).toLowerCase()) !== -1) { k += 1; }
    return n + ' ' + k;
  }

  function clearRoomForm() {
    editingId = null;
    roomForm.reset();
    roomName.value = '';
    fL.value = ''; fW.value = ''; fH.value = '';
    fDoors.value = '1'; fWindows.value = '1';
    roomErr.hidden = true;
    roomErr.textContent = '';
    roomSaveBtn.textContent = 'Add room';
    roomCancelBtn.hidden = true;
    roomFormTitle.textContent = 'Add a room';
    syncRoomPlaceholders();
  }

  function syncRoomPlaceholders() {
    var m = metric();
    unitLabels.forEach(function (el) { el.textContent = m ? 'm' : 'ft'; });
    fL.placeholder = m ? '3.66' : '12';
    fW.placeholder = m ? '3.05' : '10';
    fH.placeholder = m ? '2.44' : '8';
  }

  function fillRoomForm(room) {
    var f = metric() ? FT : 1;
    editingId = room.id;
    roomName.value = room.name;
    fL.value = NM.inputValue(room.l * f, 2);
    fW.value = NM.inputValue(room.w * f, 2);
    fH.value = NM.inputValue(room.h * f, 2);
    fDoors.value = String(room.doors);
    fWindows.value = String(room.windows);
    roomErr.hidden = true;
    roomSaveBtn.textContent = 'Save changes';
    roomCancelBtn.hidden = false;
    roomFormTitle.textContent = 'Edit room';
  }

  var links = [
    { kind: 'paint', label: 'Open in Paint Calculator' },
    { kind: 'drywall', label: 'Open in Drywall Calculator' },
    { kind: 'flooring', label: 'Open in Flooring Calculator' },
    { kind: 'btu', label: 'Open in AC BTU Calculator' }
  ];

  function renderRooms() {
    roomsWrap.textContent = '';
    var n = state.rooms.length;
    roomsEmpty.hidden = n > 0;
    if (!n) {
      roomsWrap.hidden = true;
      return;
    }
    roomsWrap.hidden = false;
    state.rooms.forEach(function (room) {
      var card = h('article', { 'class': 'pl-room', 'data-pl-room': room.id });

      var head = h('div', { 'class': 'pl-room-head' });
      head.appendChild(h('h3', { 'class': 'pl-room-name' }, room.name));
      var tools = h('div', { 'class': 'pl-room-tools' });
      var edit = h('button', { type: 'button', 'class': 'pl-chipbtn', 'data-pl-edit': room.id, 'aria-label': 'Edit ' + room.name }, 'Edit');
      var del = h('button', { type: 'button', 'class': 'pl-chipbtn pl-danger', 'data-pl-del': room.id, 'aria-label': 'Delete ' + room.name }, 'Delete');
      tools.appendChild(edit);
      tools.appendChild(del);
      head.appendChild(tools);
      card.appendChild(head);

      card.appendChild(h('p', { 'class': 'pl-room-dims' },
        fmtLen(room.l) + ' \u00d7 ' + fmtLen(room.w) + ' \u00d7 ' + fmtLen(room.h) + ' ' + lenUnit()));

      var facts = h('dl', { 'class': 'pl-room-facts' });
      function fact(label, value) {
        var d = h('div');
        d.appendChild(h('dt', null, label));
        d.appendChild(h('dd', null, value));
        facts.appendChild(d);
      }
      fact('Floor area', fmtArea(room.l * room.w) + ' ' + areaUnit());
      fact('Wall area (net)', fmtArea(netWall(room)) + ' ' + areaUnit());
      fact('Perimeter', fmtLen(2 * (room.l + room.w)) + ' ' + lenUnit());
      fact('Openings', (room.doors + room.windows) ? (room.doors + (room.doors === 1 ? ' door' : ' doors') + ' \u00b7 ' + room.windows + (room.windows === 1 ? ' window' : ' windows')) : 'None');
      card.appendChild(facts);

      var linkWrap = h('div', { 'class': 'pl-room-links' });
      links.forEach(function (l) {
        linkWrap.appendChild(h('a', {
          'class': 'pl-deeplink',
          href: calcLink(l.kind, room),
          target: '_blank',
          rel: 'noopener'
        }, l.label));
      });
      card.appendChild(linkWrap);

      roomsWrap.appendChild(card);
    });
  }

  roomForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = metric() ? FT : 1;
    var l = toNum(fL.value, 0, 300, 0) / f;
    var w = toNum(fW.value, 0, 300, 0) / f;
    var hh = toNum(fH.value, 0, 30, 0) / f;
    if (!(l > 0) || !(w > 0) || !(hh > 0)) {
      roomErr.textContent = 'Enter a length, width and wall height above 0.';
      roomErr.hidden = false;
      var empty = !(l > 0) ? fL : (!(w > 0) ? fW : fH);
      empty.focus();
      return;
    }
    var doors = Math.round(toNum(fDoors.value, 0, 30, 0));
    var windows = Math.round(toNum(fWindows.value, 0, 30, 0));
    /* round to 1/16 in (0.005 ft) so repeated metric/imperial toggles do not drift */
    function tidy(v) { return Math.round(v * 200) / 200; }
    var name = clean(roomName.value, 40);
    if (editingId && roomById(editingId)) {
      var room = roomById(editingId);
      room.name = name || room.name;
      room.l = tidy(l); room.w = tidy(w); room.h = tidy(hh);
      room.doors = doors; room.windows = windows;
      save();
      renderRooms();
      renderTop();
      status('Updated \u201c' + room.name + '\u201d \u2014 its calculator links now use the new size.');
    } else {
      if (!name) { name = uniqueRoomName('Room ' + (state.rooms.length + 1)); }
      var created = { id: uid('r'), name: name, l: tidy(l), w: tidy(w), h: tidy(hh), doors: doors, windows: windows };
      state.rooms.push(created);
      save();
      renderRooms();
      renderTop();
      status('Saved \u201c' + created.name + '\u201d \u2014 open any calculator below its card with this size filled in.');
    }
    clearRoomForm();
  });

  roomCancelBtn.addEventListener('click', function () {
    clearRoomForm();
    status('Edit cancelled.');
  });

  roomsWrap.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-pl-edit], [data-pl-del]') : null;
    if (!t) { return; }
    var editId = t.getAttribute('data-pl-edit');
    var delId = t.getAttribute('data-pl-del');
    if (editId) {
      var room = roomById(editId);
      if (!room) { return; }
      fillRoomForm(room);
      if (roomForm.scrollIntoView) { roomForm.scrollIntoView({ block: 'start' }); }
      roomName.focus();
      return;
    }
    if (delId) {
      var target = roomById(delId);
      if (!target) { return; }
      if (!window.confirm('Delete the room \u201c' + target.name + '\u201d? Its calculator links will be removed.')) { return; }
      state.rooms = state.rooms.filter(function (r) { return r.id !== delId; });
      if (editingId === delId) { clearRoomForm(); }
      save();
      renderRooms();
      renderTop();
      status('Deleted \u201c' + target.name + '\u201d.');
    }
  });

  /* ---------- Shopping checklist ---------- */

  function projectTotals(p) {
    var total = 0, bought = 0, count = 0, boughtCount = 0;
    p.items.forEach(function (it) {
      var lt = lineTotal(it);
      total += lt;
      count += 1;
      if (it.done) { bought += lt; boughtCount += 1; }
    });
    return { total: total, bought: bought, todo: total - bought, count: count, boughtCount: boughtCount };
  }

  function allTotals() {
    var t = { total: 0, bought: 0, todo: 0, count: 0, boughtCount: 0 };
    state.projects.forEach(function (p) {
      var x = projectTotals(p);
      t.total += x.total; t.bought += x.bought; t.todo += x.todo;
      t.count += x.count; t.boughtCount += x.boughtCount;
    });
    return t;
  }

  function unitOptions(selected) {
    var sel = h('select', { 'aria-label': 'Unit' });
    UNITS.forEach(function (u) {
      var opt = h('option', { value: u }, u);
      if (u === selected) { opt.selected = true; }
      sel.appendChild(opt);
    });
    return sel;
  }

  function renderChips() {
    projChips.textContent = '';
    state.projects.forEach(function (p) {
      var on = p.id === state.activeProject;
      var chip = h('button', {
        type: 'button', 'class': 'pl-pchip', 'data-pl-proj': p.id, 'aria-pressed': on ? 'true' : 'false'
      });
      chip.appendChild(h('span', { 'class': 'pl-pchip-name' }, p.name));
      chip.appendChild(h('span', { 'class': 'pl-pchip-n', 'data-pl-pchip-n': p.id }, String(p.items.length)));
      projChips.appendChild(chip);
    });
    var add = h('button', { type: 'button', 'class': 'pl-pchip pl-pchip-add', id: 'pl-proj-add-2' }, '+ New project');
    projChips.appendChild(add);
  }

  function updateChipCounts() {
    state.projects.forEach(function (p) {
      var el = projChips.querySelector('[data-pl-pchip-n="' + p.id + '"]');
      if (el) { el.textContent = String(p.items.length); }
    });
  }

  function filterMatch(it) {
    if (state.filter === 'todo') { return !it.done; }
    if (state.filter === 'done') { return it.done; }
    return true;
  }

  function itemRow(it) {
    var li = h('li', { 'class': 'pl-item' + (it.done ? ' is-done' : ''), 'data-pl-item': it.id });

    var top = h('div', { 'class': 'pl-item-top' });
    var chkLabel = h('label', { 'class': 'pl-chk' });
    var chk = h('input', { type: 'checkbox', 'data-pl-done': it.id, 'aria-label': 'Bought: ' + it.name });
    if (it.done) { chk.checked = true; }
    chkLabel.appendChild(chk);
    top.appendChild(chkLabel);

    var nameInput = h('input', { type: 'text', 'class': 'pl-item-name', 'data-pl-name': it.id, maxlength: '70', 'aria-label': 'Item name', autocomplete: 'off' });
    nameInput.value = it.name;
    top.appendChild(nameInput);
    li.appendChild(top);

    var del = h('button', { type: 'button', 'class': 'pl-del', 'data-pl-delitem': it.id, 'aria-label': 'Remove ' + it.name }, '\u00d7');
    li.appendChild(del);

    var nums = h('div', { 'class': 'pl-item-nums' });

    var qtyL = h('label', { 'class': 'pl-mini' });
    qtyL.appendChild(h('span', null, 'Qty'));
    var qty = h('input', { type: 'number', min: '0', step: 'any', inputmode: 'decimal', 'data-pl-qty': it.id, 'aria-label': 'Quantity for ' + it.name });
    qty.value = String(it.qty);
    qtyL.appendChild(qty);
    nums.appendChild(qtyL);

    var unitL = h('label', { 'class': 'pl-mini' });
    unitL.appendChild(h('span', null, 'Unit'));
    var unitSel = unitOptions(it.unit);
    unitSel.setAttribute('data-pl-unit', it.id);
    unitL.appendChild(unitSel);
    nums.appendChild(unitL);

    var priceL = h('label', { 'class': 'pl-mini' });
    priceL.appendChild(h('span', null, 'Unit $'));
    var price = h('input', { type: 'number', min: '0', step: 'any', inputmode: 'decimal', 'data-pl-price': it.id, 'aria-label': 'Estimated unit price for ' + it.name, placeholder: '0.00' });
    price.value = it.price ? String(it.price) : '';
    priceL.appendChild(price);
    nums.appendChild(priceL);

    var line = h('output', { 'class': 'pl-line', 'data-pl-line': it.id });
    line.appendChild(h('span', null, 'Line'));
    line.appendChild(h('strong', null, money(lineTotal(it))));
    nums.appendChild(line);

    li.appendChild(nums);
    return li;
  }

  function renderItems() {
    var p = activeProject();
    itemsWrap.textContent = '';
    var shown = p.items.filter(filterMatch);
    itemsEmpty.hidden = false;
    if (!p.items.length) {
      itemsEmpty.textContent = '';
      itemsEmpty.appendChild(h('strong', null, 'No items in \u201c' + p.name + '\u201d yet. '));
      itemsEmpty.appendChild(document.createTextNode('Add one above, or start from a '));
      var b = h('button', { type: 'button', 'class': 'pl-inline-link', 'data-pl-goto-presets': '1' }, 'Quick Preset');
      itemsEmpty.appendChild(b);
      itemsEmpty.appendChild(document.createTextNode('.'));
      itemsWrap.hidden = true;
    } else if (!shown.length) {
      itemsEmpty.textContent = state.filter === 'done'
        ? 'Nothing is ticked off as bought yet. Tick the box beside an item once it is in your cart.'
        : 'Every item in this project is already marked as bought.';
      itemsWrap.hidden = true;
    } else {
      itemsEmpty.hidden = true;
      itemsWrap.hidden = false;
      shown.forEach(function (it) { itemsWrap.appendChild(itemRow(it)); });
    }
    var fc = state.filter === 'all' ? '' : (state.filter === 'todo' ? ' \u00b7 to buy only' : ' \u00b7 bought only');
    listCount.textContent = p.items.length
      ? 'Showing ' + shown.length + ' of ' + p.items.length + ' item' + (p.items.length === 1 ? '' : 's') + fc
      : '0 items';
  }

  function updateTotals() {
    var p = activeProject();
    var t = projectTotals(p);
    var all = allTotals();

    var totalEl = $('pl-total');
    if (totalEl) { totalEl.textContent = money(t.total); }
    var totalName = $('pl-total-name');
    if (totalName) { totalName.textContent = p.name; }
    var sub = $('pl-total-sub');
    if (sub) {
      sub.textContent = t.count + ' item' + (t.count === 1 ? '' : 's') + ' \u00b7 ' + t.boughtCount + ' bought \u00b7 ' + money(t.todo) + ' still to buy';
    }
    var set = function (id, text) { var el = $(id); if (el) { el.textContent = text; } };
    set('pl-t-items', String(t.count));
    set('pl-t-bought', t.boughtCount + ' \u00b7 ' + money(t.bought));
    set('pl-t-todo', (t.count - t.boughtCount) + ' \u00b7 ' + money(t.todo));
    set('pl-t-all', money(all.total));

    set('pl-stat-rooms', String(state.rooms.length));
    set('pl-stat-items', String(all.count));
    set('pl-stat-items-sub', all.boughtCount + ' of ' + all.count + ' bought');
    set('pl-stat-total', money(all.total));
    set('pl-stat-todo', money(all.todo));
    set('pl-stat-todo-sub', (all.count - all.boughtCount) + ' item' + ((all.count - all.boughtCount) === 1 ? '' : 's') + ' left');

    updateChipCounts();
    var p2 = activeProject();
    var shown = p2.items.filter(filterMatch).length;
    var fc = state.filter === 'all' ? '' : (state.filter === 'todo' ? ' \u00b7 to buy only' : ' \u00b7 bought only');
    listCount.textContent = p2.items.length
      ? 'Showing ' + shown + ' of ' + p2.items.length + ' item' + (p2.items.length === 1 ? '' : 's') + fc
      : '0 items';
  }

  function renderChecklist() {
    renderChips();
    projName.value = activeProject().name;
    filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pl-filter') === state.filter ? 'true' : 'false'); });
    renderItems();
    updateTotals();
  }

  function renderTop() {
    updateTotals();
  }

  function findItem(id) {
    var p = activeProject();
    for (var i = 0; i < p.items.length; i++) {
      if (p.items[i].id === id) { return p.items[i]; }
    }
    return null;
  }

  itemsWrap.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !t.getAttribute) { return; }
    var id = t.getAttribute('data-pl-name');
    if (id) {
      var it = findItem(id);
      if (it) { it.name = clean(t.value, 70) || 'Item'; save(); }
      return;
    }
    id = t.getAttribute('data-pl-qty');
    if (id) {
      var it2 = findItem(id);
      if (it2) { it2.qty = toNum(t.value, 0, 100000, 0); refreshLine(it2); save(); }
      return;
    }
    id = t.getAttribute('data-pl-price');
    if (id) {
      var it3 = findItem(id);
      if (it3) { it3.price = toNum(t.value, 0, 1000000, 0); refreshLine(it3); save(); }
    }
  });

  itemsWrap.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || !t.getAttribute) { return; }
    var id = t.getAttribute('data-pl-done');
    if (id) {
      var it = findItem(id);
      if (!it) { return; }
      it.done = !!t.checked;
      var row = t.closest ? t.closest('.pl-item') : null;
      if (row) { row.classList.toggle('is-done', it.done); }
      save();
      if (state.filter !== 'all') { renderItems(); }
      updateTotals();
      status(it.done ? 'Marked \u201c' + it.name + '\u201d as bought.' : '\u201c' + it.name + '\u201d is back on the to-buy list.');
      return;
    }
    id = t.getAttribute('data-pl-unit');
    if (id) {
      var it2 = findItem(id);
      if (it2) { it2.unit = UNITS.indexOf(t.value) !== -1 ? t.value : 'each'; save(); }
      return;
    }
    if (t.classList && t.classList.contains('pl-item-name')) {
      var it3 = findItem(t.getAttribute('data-pl-name'));
      if (it3) { it3.name = clean(t.value, 70) || 'Item'; t.value = it3.name; save(); }
      return;
    }
    if (t.getAttribute('data-pl-qty')) {
      var it4 = findItem(t.getAttribute('data-pl-qty'));
      if (it4) { it4.qty = toNum(t.value, 0, 100000, 0); }
      return;
    }
    if (t.getAttribute('data-pl-price')) {
      var it5 = findItem(t.getAttribute('data-pl-price'));
      if (it5) { it5.price = toNum(t.value, 0, 1000000, 0); }
    }
  });

  function refreshLine(it) {
    var out = itemsWrap.querySelector('[data-pl-line="' + it.id + '"] strong');
    if (out) { out.textContent = money(lineTotal(it)); }
    updateTotals();
  }

  itemsWrap.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-pl-delitem]') : null;
    if (!t) { return; }
    var id = t.getAttribute('data-pl-delitem');
    var p = activeProject();
    var it = findItem(id);
    if (!it) { return; }
    p.items = p.items.filter(function (x) { return x.id !== id; });
    save();
    renderItems();
    updateTotals();
    status('Removed \u201c' + it.name + '\u201d from the list.');
  });

  itemForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = clean(itemName.value, 70);
    if (!name) {
      itemErr.textContent = 'Enter an item name, for example \u201cInterior paint, 1 gal\u201d.';
      itemErr.hidden = false;
      itemName.focus();
      return;
    }
    itemErr.hidden = true;
    itemErr.textContent = '';
    var it = {
      id: uid('i'),
      name: name,
      qty: toNum(itemQty.value, 0, 100000, 1),
      unit: UNITS.indexOf(itemUnit.value) !== -1 ? itemUnit.value : 'each',
      price: toNum(itemPrice.value, 0, 1000000, 0),
      done: false
    };
    var p = activeProject();
    p.items.push(it);
    save();
    if (state.filter === 'done') { state.filter = 'all'; filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pl-filter') === 'all' ? 'true' : 'false'); }); }
    renderItems();
    updateTotals();
    itemName.value = '';
    itemPrice.value = '';
    itemQty.value = '1';
    itemName.focus();
    status('Added \u201c' + it.name + '\u201d to \u201c' + p.name + '\u201d \u2014 estimated total ' + money(projectTotals(p).total) + '.');
  });

  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      state.filter = b.getAttribute('data-pl-filter');
      filterBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      save();
      renderItems();
      updateTotals();
    });
  });

  projName.addEventListener('input', function () {
    var p = activeProject();
    p.name = clean(projName.value, 40) || 'Project';
    var chipName = projChips.querySelector('[data-pl-proj="' + p.id + '"] .pl-pchip-name');
    if (chipName) { chipName.textContent = p.name; }
    var totalName = $('pl-total-name');
    if (totalName) { totalName.textContent = p.name; }
    save();
  });

  projName.addEventListener('change', function () {
    var p = activeProject();
    var v = clean(projName.value, 40) || 'Project';
    p.name = v;
    projName.value = v;
    save();
    renderChips();
    updateTotals();
  });

  function uniqueProjectName(name) {
    var used = state.projects.map(function (p) { return p.name.toLowerCase(); });
    if (used.indexOf(name.toLowerCase()) === -1) { return name; }
    var k = 2;
    while (used.indexOf((name + ' ' + k).toLowerCase()) !== -1) { k += 1; }
    return name + ' ' + k;
  }

  function addProject() {
    var p = blankProject(uniqueProjectName('New project'));
    state.projects.push(p);
    state.activeProject = p.id;
    state.filter = 'all';
    save();
    renderChecklist();
    projName.focus();
    projName.select();
    status('Started \u201c' + p.name + '\u201d \u2014 rename it and add items below.');
  }

  projChips.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!t) { return; }
    var id = t.getAttribute('data-pl-proj');
    if (id) {
      state.activeProject = id;
      state.filter = 'all';
      filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pl-filter') === 'all' ? 'true' : 'false'); });
      save();
      renderChecklist();
      return;
    }
    if (t.id === 'pl-proj-add-2' || t.id === 'pl-proj-new') { addProject(); }
  });

  var projNewBtn = $('pl-proj-new');
  if (projNewBtn) { projNewBtn.addEventListener('click', addProject); }

  var projDelBtn = $('pl-proj-del');
  if (projDelBtn) {
    projDelBtn.addEventListener('click', function () {
      var p = activeProject();
      if (state.projects.length === 1 && !p.items.length) {
        status('This is the only project and it is already empty.');
        return;
      }
      var msg = 'Delete the project \u201c' + p.name + '\u201d' + (p.items.length ? ' and its ' + p.items.length + ' item' + (p.items.length === 1 ? '' : 's') : '') + '?';
      if (!window.confirm(msg)) { return; }
      state.projects = state.projects.filter(function (x) { return x.id !== p.id; });
      if (!state.projects.length) {
        var fresh = blankProject('My project');
        state.projects.push(fresh);
        state.activeProject = fresh.id;
      } else {
        state.activeProject = state.projects[0].id;
      }
      state.filter = 'all';
      save();
      renderChecklist();
      status('Deleted \u201c' + p.name + '\u201d.');
    });
  }

  var emptyGo = function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-pl-goto-presets]') : null;
    if (!t) { return; }
    setTab('presets');
  };
  itemsEmpty.addEventListener('click', emptyGo);
  if (roomsEmpty) { roomsEmpty.addEventListener('click', emptyGo); }

  /* ---------- Quick Presets ---------- */

  function presetTotal(pr) {
    var s = 0;
    pr.items.forEach(function (it) { s += toNum(it.qty, 0, 1e6, 0) * toNum(it.price, 0, 1e7, 0); });
    return s;
  }

  function renderPresets() {
    presetsWrap.textContent = '';
    PRESETS.forEach(function (pr) {
      var card = h('article', { 'class': 'pl-preset', 'data-pl-preset': pr.id });
      card.appendChild(h('h3', null, pr.title));
      card.appendChild(h('p', null, pr.desc));
      var meta = h('div', { 'class': 'pl-preset-meta' });
      if (pr.room) {
        meta.appendChild(h('span', { 'class': 'pl-tag' }, 'Room: ' + pr.room.name + ' ' + pr.room.l + '\u00d7' + pr.room.w + '\u00d7' + pr.room.h + ' ft'));
      }
      meta.appendChild(h('span', { 'class': 'pl-tag pl-tag-plain' }, pr.items.length + ' items'));
      meta.appendChild(h('span', { 'class': 'pl-tag pl-tag-plain' }, 'Example total ' + money(presetTotal(pr))));
      card.appendChild(meta);
      var btn = h('button', { type: 'button', 'class': 'btn btn-primary', 'data-pl-apply': pr.id }, 'Add to my planner');
      card.appendChild(btn);
      presetsWrap.appendChild(card);
    });
  }

  presetsWrap.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-pl-apply]') : null;
    if (!t) { return; }
    var id = t.getAttribute('data-pl-apply');
    var pr = null;
    PRESETS.forEach(function (x) { if (x.id === id) { pr = x; } });
    if (!pr) { return; }
    var roomNameAdded = '';
    if (pr.room) {
      var rname = uniqueRoomName(pr.room.name);
      state.rooms.push({ id: uid('r'), name: rname, l: pr.room.l, w: pr.room.w, h: pr.room.h, doors: pr.room.doors, windows: pr.room.windows });
      roomNameAdded = rname;
    }
    var proj = blankProject(uniqueProjectName(pr.project));
    proj.items = pr.items.map(function (it) {
      return { id: uid('i'), name: it.name, qty: it.qty, unit: it.unit, price: it.price, done: false };
    });
    state.projects.push(proj);
    state.activeProject = proj.id;
    state.filter = 'all';
    state.tab = 'list';
    save();
    renderRooms();
    renderChecklist();
    renderTabs();
    status('Added \u201c' + proj.name + '\u201d (' + proj.items.length + ' items, example total ' + money(projectTotals(proj).total) + ')' +
      (roomNameAdded ? ' and saved the room \u201c' + roomNameAdded + '\u201d' : '') + '. Edit any quantity or price to match your store.');
  });

  /* ---------- Export / Import JSON ---------- */

  function exportJson() {
    var data = {
      app: 'nummeter-project-planner',
      version: 1,
      exportedAt: new Date().toISOString(),
      activeProject: state.activeProject,
      rooms: state.rooms,
      projects: state.projects
    };
    var stamp = new Date();
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    var fname = 'nummeter-planner-' + stamp.getFullYear() + p2(stamp.getMonth() + 1) + p2(stamp.getDate()) + '.json';
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = fname;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    status('Exported ' + state.rooms.length + ' room' + (state.rooms.length === 1 ? '' : 's') + ' and ' + state.projects.length + ' project' + (state.projects.length === 1 ? '' : 's') + ' to ' + fname + ' \u2014 keep it as a backup or import it on another device.');
  }

  var importInput = $('pl-import');
  if (importInput) {
    importInput.addEventListener('change', function () {
      var file = importInput.files && importInput.files[0];
      if (!file) { return; }
      var reader = new FileReader();
      reader.onload = function () {
        var parsed = null;
        try { parsed = JSON.parse(String(reader.result)); } catch (err) { parsed = null; }
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.rooms) || !Array.isArray(parsed.projects)) {
          status('That file is not a NumMeter planner backup. Use Export JSON to create one.');
          importInput.value = '';
          return;
        }
        var next = sanitize(parsed);
        var currentItems = allTotals().count;
        if (currentItems || state.rooms.length) {
          if (!window.confirm('Replace your current planner (' + state.rooms.length + ' room' + (state.rooms.length === 1 ? '' : 's') + ', ' + currentItems + ' item' + (currentItems === 1 ? '' : 's') + ') with this backup?')) {
            importInput.value = '';
            return;
          }
        }
        state = next;
        state.filter = 'all';
        save();
        clearRoomForm();
        renderRooms();
        renderChecklist();
        renderPresets();
        renderTabs();
        status('Restored ' + state.rooms.length + ' room' + (state.rooms.length === 1 ? '' : 's') + ' and ' + state.projects.length + ' project' + (state.projects.length === 1 ? '' : 's') + ' from the backup.');
        importInput.value = '';
      };
      reader.onerror = function () {
        status('Could not read that file. Try exporting again and picking the fresh JSON file.');
        importInput.value = '';
      };
      reader.readAsText(file);
    });
  }

  /* ---------- Print / Save PDF ---------- */

  var printSheet = null;

  function ensureSheet() {
    if (printSheet && printSheet.parentNode) { return printSheet; }
    printSheet = h('section', { 'class': 'nm-print-sheet', id: 'pl-print-sheet', 'aria-hidden': 'true' });
    document.body.appendChild(printSheet);
    return printSheet;
  }

  function sheetTable(headers, rows, numericFrom, sumRow, doneFlags) {
    var t = h('table', { 'class': 'nm-sheet-table' });
    if (headers && headers.length) {
      var thead = h('thead');
      var hr = h('tr');
      headers.forEach(function (x, i) {
        hr.appendChild(h('th', { scope: 'col', 'class': i >= numericFrom ? 'nm-sheet-num' : null }, x));
      });
      thead.appendChild(hr);
      t.appendChild(thead);
    }
    var tb = h('tbody');
    (rows || []).forEach(function (r, ri) {
      var tr = h('tr', { 'class': (sumRow && ri === rows.length - 1 ? 'nm-sheet-sum ' : '') + (doneFlags && doneFlags[ri] ? 'nm-sheet-done' : '') });
      r.forEach(function (cell, i) {
        var td;
        if (typeof cell === 'object' && cell) {
          td = h('td', null);
          td.appendChild(cell);
        } else {
          td = h('td', null, cell);
        }
        if (i >= numericFrom) { td.setAttribute('class', 'nm-sheet-num'); }
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    return t;
  }

  function buildSheet() {
    var sheet = ensureSheet();
    while (sheet.firstChild) { sheet.removeChild(sheet.firstChild); }

    var head = h('div', { 'class': 'nm-sheet-head' });
    var brand = h('div', { 'class': 'nm-sheet-brand' });
    brand.appendChild(h('strong', null, 'NumMeter'));
    brand.appendChild(h('span', null, 'DIY Project Planner \u2014 shopping list'));
    head.appendChild(brand);
    head.appendChild(h('div', { 'class': 'nm-sheet-urlwrap' }, 'nummeter.com/project-planner'));
    sheet.appendChild(head);

    var now = new Date();
    var dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    var all = allTotals();
    sheet.appendChild(sheetTable(null, [
      ['Date', dateStr],
      ['Rooms saved', String(state.rooms.length)],
      ['Checklist items', all.count + ' (' + all.boughtCount + ' bought)'],
      ['Estimated total', money(all.total)],
      ['Still to buy', money(all.todo)]
    ], 9));

    state.projects.forEach(function (p) {
      if (!p.items.length) { return; }
      var t = projectTotals(p);
      sheet.appendChild(h('h3', null, 'Shopping list \u2014 ' + p.name));
      sheet.appendChild(h('p', { 'class': 'nm-sheet-legend' }, 'Box = still to buy \u00b7 tick = bought in the planner \u00b7 estimated subtotal ' + money(t.total)));
      var rows = [];
      var doneFlags = [];
      p.items.forEach(function (it) {
        var box = h('span', { 'class': 'nm-sheet-check' + (it.done ? ' is-done' : '') });
        rows.push([box, it.name, NM.fmt(it.qty, 3), it.unit, money(it.price), money(lineTotal(it))]);
        doneFlags.push(it.done);
      });
      rows.push(['', 'Estimated subtotal', '', '', '', money(t.total)]);
      doneFlags.push(false);
      sheet.appendChild(sheetTable(['Bought', 'Item', 'Qty', 'Unit', 'Unit price', 'Line total'], rows, 2, true, doneFlags));
    });

    sheet.appendChild(h('h3', null, 'My rooms'));
    if (!state.rooms.length) {
      sheet.appendChild(h('p', { 'class': 'nm-sheet-note' }, 'No rooms saved.'));
    } else {
      var rrows = state.rooms.map(function (r) {
        return [
          r.name,
          fmtLen(r.l) + ' \u00d7 ' + fmtLen(r.w) + ' \u00d7 ' + fmtLen(r.h) + ' ' + lenUnit(),
          String(r.doors),
          String(r.windows),
          fmtArea(r.l * r.w) + ' ' + areaUnit(),
          fmtArea(netWall(r)) + ' ' + areaUnit()
        ];
      });
      var rt = sheetTable(['Room', 'L \u00d7 W \u00d7 H', 'Doors', 'Windows', 'Floor area', 'Net wall area'], rrows, 9);
      sheet.appendChild(rt);
    }

    sheet.appendChild(h('h3', null, 'Notes'));
    sheet.appendChild(h('p', { 'class': 'nm-sheet-note' },
      'Prices and quantities are your own estimates entered in the planner \u2014 they are not store quotes. ' +
      'Store names such as Home Depot, Lowe\u2019s or Menards are general shopping guidance only: NumMeter is not affiliated with, sponsored by or compensated by any retailer, and no link on this page earns a commission. ' +
      'Check quantities with the matching NumMeter calculator and confirm coverage, stock and code requirements with the manufacturer or a qualified professional before buying.'));

    var foot = h('div', { 'class': 'nm-sheet-foot' });
    foot.appendChild(h('p', null, 'Planner data is stored only in this browser \u2014 print or Export JSON to keep a copy.'));
    foot.appendChild(h('p', null, 'Generated by NumMeter \u2014 free online calculators \u00b7 https://nummeter.com \u00b7 hello@nummeter.com'));
    sheet.appendChild(foot);
    return sheet;
  }

  var printBtn = $('pl-print');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      buildSheet();
      window.print();
    });
  }
  window.addEventListener('beforeprint', function () { buildSheet(); });

  var exportBtn = $('pl-export');
  if (exportBtn) { exportBtn.addEventListener('click', exportJson); }

  /* ---------- units change (header Imperial / Metric toggle) ---------- */

  NM.onUnits(function () {
    var now = NM.isMetric() ? 'metric' : 'imperial';
    if (now !== lastUnits) {
      var ratio = now === 'metric' ? FT : 1 / FT;
      [fL, fW, fH].forEach(function (inp) {
        var v = parseFloat(inp.value);
        if (isFinite(v) && v > 0) { inp.value = NM.inputValue(v * ratio, 2); }
      });
    }
    lastUnits = now;
    syncRoomPlaceholders();
    renderRooms();
    renderPresets();
  });

  /* ---------- init ---------- */

  (function init() {
    var dl = $('pl-room-names');
    if (dl) {
      ROOM_NAMES.forEach(function (n) { dl.appendChild(h('option', { value: n })); });
    }
    UNITS.forEach(function (u) { itemUnit.appendChild(h('option', { value: u }, u)); });
    itemUnit.value = 'each';
    if (!storageOk && autoEl) {
      autoEl.textContent = 'This browser is blocking local storage, so changes will be lost when you close the page. Export JSON to keep a copy.';
    }
    syncRoomPlaceholders();
    renderTabs();
    renderRooms();
    renderChecklist();
    renderPresets();
    if (!roomsEmpty.dataset.ready) {
      roomsEmpty.dataset.ready = '1';
    }
  })();
})();
