/* NumMeter — Gutter Calculator (client-side only). */
(function () {
  'use strict';
  var NM = window.NumMeter;
  var K = NM.UNITS;
  var form = document.getElementById('gutter-form');
  var f = {
    len: document.getElementById('gu-len'),
    sec: document.getElementById('gu-sec'),
    profile: document.getElementById('gu-profile'),
    hang: document.getElementById('gu-hang'),
    ds: document.getElementById('gu-ds'),
    height: document.getElementById('gu-height'),
    elbow: document.getElementById('gu-elbow')
  };
  var unitEls = form.querySelectorAll('[data-u]');
  var PROFILE_TEXT = {
    '5': '5 in K-style \u00b7 2\u00d73 in downspout',
    '6': '6 in K-style \u00b7 3\u00d74 in downspout',
    'fascia': 'Fascia / box gutter',
    'half': 'Half-round gutter'
  };
  var DEFAULTS = { len: 100, sec: 10, hang: 24, ds: 4, height: 10, elbow: 2 };
  var state = { len: 100, sec: 10, profile: '5', hang: 24, ds: 4, height: 10, elbow: 2 };

  function clamp(v) { return v > 0 ? v : 0; }
  function ceilSafe(v) { return Math.ceil(v - 1e-9); }

  function syncDisplay() {
    var m = NM.isMetric();
    f.len.value = NM.inputValue(m ? state.len * K.ftToM : state.len, 2);
    f.sec.value = NM.inputValue(m ? state.sec * K.ftToM : state.sec, 2);
    f.profile.value = state.profile;
    f.hang.value = String(state.hang);
    f.ds.value = NM.inputValue(state.ds, 0);
    f.height.value = NM.inputValue(m ? state.height * K.ftToM : state.height, 2);
    f.elbow.value = NM.inputValue(state.elbow, 0);
    for (var i = 0; i < unitEls.length; i++) {
      unitEls[i].textContent = unitEls[i].getAttribute('data-u') === 'big' ? (m ? 'm' : 'ft') : '';
    }
  }

  function readInputs() {
    var m = NM.isMetric();
    state.len = clamp(m ? NM.num(f.len.value) / K.ftToM : NM.num(f.len.value));
    state.sec = clamp(m ? NM.num(f.sec.value) / K.ftToM : NM.num(f.sec.value));
    state.profile = PROFILE_TEXT[f.profile.value] ? f.profile.value : '5';
    state.hang = NM.num(f.hang.value) || DEFAULTS.hang;
    state.ds = Math.max(0, Math.floor(NM.num(f.ds.value)));
    state.height = clamp(m ? NM.num(f.height.value) / K.ftToM : NM.num(f.height.value));
    state.elbow = Math.max(0, Math.floor(NM.num(f.elbow.value)));
  }

  function calculate() {
    var m = NM.isMetric();
    var sections = state.sec > 0 ? ceilSafe(state.len / state.sec) : 0;
    var hangers = state.hang > 0 ? ceilSafe(state.len * 12 / state.hang) + 1 : 0;
    var rec = state.len > 0 ? Math.max(1, ceilSafe(state.len / 35)) : 0;
    var piecesPerRun = state.sec > 0 ? ceilSafe(state.height / state.sec) : 0;
    var pieces = state.ds * piecesPerRun;
    var elbows = state.ds * state.elbow;
    var hangLabel = state.hang + ' in \u00b7 ' + NM.fmt(state.hang * 2.54, 0) + ' cm';

    document.getElementById('r-primary').textContent = NM.fmt(sections, 0);
    document.getElementById('r-primary-unit').textContent = 'gutter sections';
    document.getElementById('r-sub').textContent =
      NM.fmt(sections, 0) + ' gutter sections \u00b7 ' + NM.fmt(hangers, 0) + ' hangers \u00b7 ' + NM.fmt(state.ds, 0) + ' downspouts (' +
      NM.fmt(rec, 0) + ' recommended) \u00b7 ' + NM.fmt(pieces, 0) + ' downspout pieces \u00b7 ' + NM.fmt(elbows, 0) + ' elbows';
    document.getElementById('r-sections').textContent = NM.fmt(sections, 0);
    document.getElementById('r-hangers').textContent = NM.fmt(hangers, 0);
    document.getElementById('r-spacing').textContent = hangLabel;
    document.getElementById('r-ds').textContent = NM.fmt(state.ds, 0);
    document.getElementById('r-ds-rec').textContent = NM.fmt(rec, 0) + ' (min.)';
    document.getElementById('r-ds-pieces').textContent = NM.fmt(pieces, 0);
    document.getElementById('r-elbows').textContent = NM.fmt(elbows, 0);
    document.getElementById('r-profile').textContent = PROFILE_TEXT[state.profile];
    document.getElementById('r-note').textContent =
      'Recommended downspouts = ceil(' + NM.fmt(state.len, 1) + ' ft \u00f7 35 ft) = ' + NM.fmt(rec, 0) +
      ' (one outlet per 30\u201340 ft rule of thumb). Sections, outlets, miters and end caps depend on the layout.';

    document.getElementById('f-line-1').textContent = m
      ? 'Sections: ceil(' + NM.fmt(state.len * K.ftToM, 2) + ' m \u00f7 ' + NM.fmt(state.sec * K.ftToM, 2) + ' m) = ' + NM.fmt(sections, 0)
      : 'Sections: ceil(' + NM.fmt(state.len, 2) + ' ft \u00f7 ' + NM.fmt(state.sec, 2) + ' ft) = ' + NM.fmt(sections, 0) + ' gutter sections';
    document.getElementById('f-line-2').textContent =
      'Hangers: ceil(' + NM.fmt(state.len, 2) + ' ft \u00d7 12 \u00f7 ' + NM.fmt(state.hang, 0) + ' in) + 1 = ' + NM.fmt(hangers, 0);
    document.getElementById('f-line-3').textContent =
      'Downspouts: ' + NM.fmt(state.ds, 0) + ' entered \u00b7 recommended ceil(' + NM.fmt(state.len, 1) + ' \u00f7 35) = ' + NM.fmt(rec, 0) +
      ' \u00b7 pieces = ' + NM.fmt(state.ds, 0) + ' \u00d7 ceil(' + NM.fmt(state.height, 1) + ' \u00f7 ' + NM.fmt(state.sec, 1) + ') = ' + NM.fmt(pieces, 0);
    document.getElementById('f-line-4').textContent =
      'Elbows: ' + NM.fmt(state.ds, 0) + ' downspouts \u00d7 ' + NM.fmt(state.elbow, 0) + ' elbows = ' + NM.fmt(elbows, 0);
  }

  function buildParams() {
    var m = NM.isMetric();
    var p = new URLSearchParams();
    p.set('u', m ? 'metric' : 'imperial');
    p.set('len', NM.inputValue(m ? state.len * K.ftToM : state.len, 2));
    p.set('sec', NM.inputValue(m ? state.sec * K.ftToM : state.sec, 2));
    p.set('profile', state.profile);
    p.set('hang', String(state.hang));
    p.set('ds', String(state.ds));
    p.set('height', NM.inputValue(m ? state.height * K.ftToM : state.height, 2));
    p.set('elbow', String(state.elbow));
    return p;
  }

  var qp = NM.params();
  if (qp.get('u') === 'metric' || qp.get('u') === 'imperial') { NM.setUnits(qp.get('u')); }
  var m0 = NM.isMetric();
  var keys = ['len', 'sec', 'profile', 'hang', 'ds', 'height', 'elbow'];
  var hasQuery = keys.some(function (k) { return qp.has(k); });
  if (hasQuery) {
    if (qp.has('len')) { state.len = clamp(m0 ? NM.num(qp.get('len')) / K.ftToM : NM.num(qp.get('len'))); }
    if (qp.has('sec')) { state.sec = clamp(m0 ? NM.num(qp.get('sec')) / K.ftToM : NM.num(qp.get('sec'))); }
    if (qp.has('profile') && PROFILE_TEXT[qp.get('profile')]) { state.profile = qp.get('profile'); }
    if (qp.has('hang')) { state.hang = NM.num(qp.get('hang')) || DEFAULTS.hang; }
    if (qp.has('ds')) { state.ds = Math.max(0, Math.floor(NM.num(qp.get('ds')))); }
    if (qp.has('height')) { state.height = clamp(m0 ? NM.num(qp.get('height')) / K.ftToM : NM.num(qp.get('height'))); }
    if (qp.has('elbow')) { state.elbow = Math.max(0, Math.floor(NM.num(qp.get('elbow')))); }
  } else {
    var saved = NM.load('gutter');
    if (saved && typeof saved === 'object') {
      ['len', 'sec', 'hang', 'ds', 'height', 'elbow'].forEach(function (k) {
        if (typeof saved[k] === 'number' && isFinite(saved[k])) { state[k] = saved[k]; }
      });
      if (PROFILE_TEXT[saved.profile]) { state.profile = saved.profile; }
    }
  }
  if (!(state.sec > 0)) { state.sec = DEFAULTS.sec; }
  if (!(state.hang > 0)) { state.hang = DEFAULTS.hang; }
  if (!(state.height > 0)) { state.height = DEFAULTS.height; }

  NM.onUnits(function () { syncDisplay(); calculate(); });

  function onInput() {
    readInputs();
    NM.store('gutter', state);
    calculate();
  }
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);

  document.getElementById('copy-link').addEventListener('click', function () {
    readInputs();
    calculate();
    NM.copyLink(buildParams());
  });

  syncDisplay();
  calculate();
})();
