/* NumMeter — Date Calculator (client-side only, UTC calendar arithmetic). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var DAY = 86400000;

  var form = document.getElementById('date-form');
  var f = {
    start: document.getElementById('dt-start'),
    end: document.getElementById('dt-end'),
    base: document.getElementById('dt-base'),
    dir: document.getElementById('dt-dir'),
    amount: document.getElementById('dt-amount'),
    unit: document.getElementById('dt-unit')
  };
  var state = { start: '2026-12-25', end: '2027-01-02', base: '2026-12-25', dir: 'add', amount: 30, unit: 'days' };

  var longFmt = new Intl.DateTimeFormat('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
  var shortFmt = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
  var weekFmt = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' });

  function parseDate(s) {
    if (!s) { return null; }
    var p = String(s).split('-');
    if (p.length !== 3) { return null; }
    var y = Number(p[0]);
    var m = Number(p[1]);
    var d = Number(p[2]);
    if (!y || !m || !d) { return null; }
    var t = Date.UTC(y, m - 1, d);
    return isNaN(t) ? null : t;
  }

  function daysInMonth(y, mIndex) {
    return new Date(Date.UTC(y, mIndex + 1, 0)).getUTCDate();
  }

  function addDate(t, dir, amount, unit) {
    var sign = dir === 'sub' ? -1 : 1;
    var n = Math.round(amount) * sign;
    if (unit === 'days') { return t + n * DAY; }
    if (unit === 'weeks') { return t + n * 7 * DAY; }
    var d = new Date(t);
    var y = d.getUTCFullYear();
    var mo = d.getUTCMonth();
    var day = d.getUTCDate();
    var months = unit === 'years' ? n * 12 : n;
    var total = y * 12 + mo + months;
    var ny = Math.floor(total / 12);
    var nmo = total - ny * 12;
    var nd = Math.min(day, daysInMonth(ny, nmo));
    return Date.UTC(ny, nmo, nd);
  }

  function businessDays(startT, endT) {
    var diff = Math.round((endT - startT) / DAY);
    if (diff <= 0) { return 0; }
    var fullWeeks = Math.floor(diff / 7);
    var rem = diff % 7;
    var count = fullWeeks * 5;
    var startDow = new Date(startT).getUTCDay();
    for (var i = 1; i <= rem; i++) {
      var dow = (startDow + i) % 7;
      if (dow >= 1 && dow <= 5) { count += 1; }
    }
    return count;
  }

  function unitLabel(u, n) {
    if (u === 'days') { return n === 1 ? 'day' : 'days'; }
    if (u === 'weeks') { return n === 1 ? 'week' : 'weeks'; }
    if (u === 'months') { return n === 1 ? 'month' : 'months'; }
    return n === 1 ? 'year' : 'years';
  }

  function calculate() {
    var ts = parseDate(state.start);
    var te = parseDate(state.end);
    var validRange = ts !== null && te !== null;
    var diff = validRange ? Math.round((te - ts) / DAY) : 0;
    var weeks = Math.floor(Math.abs(diff) / 7);
    var remDays = Math.abs(diff) % 7;
    var biz = validRange ? businessDays(ts, te) : 0;
    var inclusive = diff >= 0 ? diff + 1 : null;

    document.getElementById('r-primary').textContent = validRange ? NM.fmt(diff, 0) : '\u2014';
    document.getElementById('r-primary-unit').textContent = Math.abs(diff) === 1 ? 'day' : 'days';

    var tb = parseDate(state.base);
    var tcalc = tb !== null ? addDate(tb, state.dir, state.amount, state.unit) : null;
    var opText = tb !== null
      ? shortFmt.format(new Date(tb)) + ' ' + (state.dir === 'sub' ? '\u2212' : '+') + ' ' + NM.fmt(state.amount, 0) + ' ' + unitLabel(state.unit, state.amount)
      : '\u2014';

    var subText;
    if (!validRange) {
      subText = 'Enter two dates above.';
    } else if (diff < 0) {
      subText = shortFmt.format(new Date(te)) + ' is ' + NM.fmt(-diff, 0) + ' days before ' + shortFmt.format(new Date(ts)) + '.';
    } else {
      subText = shortFmt.format(new Date(ts)) + ' \u2192 ' + shortFmt.format(new Date(te)) + ' \u00b7 ' + NM.fmt(diff, 0) +
        ' days \u00b7 ' + NM.fmt(biz, 0) + ' business days' +
        (tcalc !== null ? ' \u00b7 ' + (state.dir === 'sub' ? 'subtracting ' : 'adding ') + NM.fmt(state.amount, 0) + ' ' + unitLabel(state.unit, state.amount) + ' gives ' + shortFmt.format(new Date(tcalc)) : '');
    }
    document.getElementById('r-sub').textContent = subText;

    document.getElementById('r-duration').textContent = validRange ? NM.fmt(diff, 0) + (Math.abs(diff) === 1 ? ' day' : ' days') : '\u2014';
    document.getElementById('r-weeks').textContent = validRange
      ? weeks + (weeks === 1 ? ' week' : ' weeks') + (remDays ? ' + ' + remDays + (remDays === 1 ? ' day' : ' days') : '')
      : '\u2014';
    document.getElementById('r-business').textContent = validRange ? NM.fmt(biz, 0) + ' business days' : '\u2014';
    document.getElementById('r-inclusive').textContent = inclusive === null ? '\u2014' : NM.fmt(inclusive, 0) + ' days';
    document.getElementById('r-weekdays').textContent = validRange
      ? weekFmt.format(new Date(ts)) + ' \u2192 ' + weekFmt.format(new Date(te))
      : '\u2014';
    document.getElementById('r-calc-date').textContent = tcalc !== null ? longFmt.format(new Date(tcalc)) : '\u2014';
    document.getElementById('r-calc-op').textContent = opText;
    if (ts !== null && te !== null) {
      var ds = new Date(ts);
      var de = new Date(te);
      var monthsSpanned = (de.getUTCFullYear() - ds.getUTCFullYear()) * 12 + (de.getUTCMonth() - ds.getUTCMonth());
      document.getElementById('r-months').textContent = monthsSpanned === 0
        ? 'Under 1 month'
        : Math.abs(monthsSpanned) + (Math.abs(monthsSpanned) === 1 ? ' month' : ' months');
    } else {
      document.getElementById('r-months').textContent = '\u2014';
    }

    document.getElementById('f-line-1').textContent = validRange
      ? 'Days between: ' + shortFmt.format(new Date(te)) + ' \u2212 ' + shortFmt.format(new Date(ts)) + ' = ' + NM.fmt(diff, 0) + ' days (the start day is not counted)'
      : 'Days between: enter two valid dates.';
    document.getElementById('f-line-2').textContent = tcalc !== null
      ? opText + ' = ' + longFmt.format(new Date(tcalc))
      : 'Add or subtract: enter a valid start date.';
  }

  function toInputDate(t) {
    var d = new Date(t);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function syncDisplay() {
    f.start.value = state.start;
    f.end.value = state.end;
    f.base.value = state.base;
    f.dir.value = state.dir;
    f.amount.value = NM.inputValue(state.amount, 0);
    f.unit.value = state.unit;
  }

  function readInputs() {
    state.start = f.start.value || state.start;
    state.end = f.end.value || state.end;
    state.base = f.base.value || state.base;
    state.dir = f.dir.value === 'sub' ? 'sub' : 'add';
    state.amount = Math.max(0, Math.round(NM.num(f.amount.value)));
    state.unit = f.unit.value || 'days';
  }

  function onInput() {
    readInputs();
    NM.store('date', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('dt-today-end').addEventListener('click', function () {
    f.end.value = toInputDate(Date.now());
    onInput();
  });
  document.getElementById('dt-today-base').addEventListener('click', function () {
    f.base.value = toInputDate(Date.now());
    f.start.value = toInputDate(Date.now());
    onInput();
  });

  function buildParams() {
    var p = new URLSearchParams();
    p.set('s', state.start);
    p.set('e', state.end);
    p.set('b', state.base);
    p.set('dir', state.dir);
    p.set('amt', String(state.amount));
    p.set('unit', state.unit);
    return p;
  }
  document.getElementById('copy-link').addEventListener('click', function () {
    readInputs();
    calculate();
    NM.copyLink(buildParams());
  });

  var qp = NM.params();
  var keys = ['s', 'e', 'b', 'dir', 'amt', 'unit'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('s')) { state.start = qp.get('s'); }
    if (qp.has('e')) { state.end = qp.get('e'); }
    if (qp.has('b')) { state.base = qp.get('b'); }
    if (qp.has('dir')) { state.dir = qp.get('dir') === 'sub' ? 'sub' : 'add'; }
    if (qp.has('amt')) { state.amount = Math.max(0, Math.round(NM.num(qp.get('amt')))); }
    if (qp.has('unit')) { state.unit = qp.get('unit'); }
  } else {
    var saved = NM.load('date');
    if (saved && typeof saved === 'object') {
      ['start', 'end', 'base'].forEach(function (k) {
        if (typeof saved[k] === 'string' && parseDate(saved[k]) !== null) { state[k] = saved[k]; }
      });
      if (saved.dir === 'sub' || saved.dir === 'add') { state.dir = saved.dir; }
      if (typeof saved.amount === 'number' && isFinite(saved.amount)) { state.amount = saved.amount; }
      if (['days', 'weeks', 'months', 'years'].indexOf(saved.unit) !== -1) { state.unit = saved.unit; }
    }
  }

  syncDisplay();
  calculate();
})();
