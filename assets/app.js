/* NumMeter — shared client-side helpers.
 * Everything runs in the browser. No network requests, no cookies, no server calls. */
(function () {
  'use strict';

  var STORE_UNITS = 'nummeter.units';

  /* Exact conversion constants (international definitions). */
  var K = {
    ftToM: 0.3048,
    inToCm: 2.54,
    sqftToM2: 0.09290304,
    sqmToSqft: 10.7639104167,
    cuftToM3: 0.028316846592,
    cuydToM3: 0.764554857984,
    cuftPerCuyd: 27,
    galToL: 3.785411784,
    qtToL: 0.946352946,
    lbToKg: 0.45359237,
    btuPerKw: 3412.142
  };

  var root = document.documentElement;
  var system = 'imperial';
  try {
    var saved = localStorage.getItem(STORE_UNITS);
    if (saved === 'metric' || saved === 'imperial') {
      system = saved;
    }
  } catch (e) {
    /* storage unavailable — keep the default */
  }

  var listeners = [];

  function paintButtons() {
    var btns = document.querySelectorAll('[data-unit-btn]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-unit-btn') === system ? 'true' : 'false');
    }
  }

  function setUnits(next, persist) {
    if (next !== 'metric' && next !== 'imperial') {
      return;
    }
    var changed = next !== system;
    system = next;
    root.setAttribute('data-units', system);
    if (persist !== false) {
      try {
        localStorage.setItem(STORE_UNITS, system);
      } catch (e) {
        /* ignore */
      }
    }
    paintButtons();
    if (changed) {
      for (var i = 0; i < listeners.length; i++) {
        listeners[i](system);
      }
    }
  }

  function bindUnitButtons() {
    var btns = document.querySelectorAll('[data-unit-btn]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        setUnits(this.getAttribute('data-unit-btn'), true);
      });
    }
  }

  function parseNumber(value) {
    var n = parseFloat(value);
    return isFinite(n) ? n : 0;
  }

  function roundTo(value, digits) {
    var p = Math.pow(10, digits == null ? 2 : digits);
    return Math.round((value + Number.EPSILON) * p) / p;
  }

  function formatNumber(value, digits) {
    if (!isFinite(value)) {
      return '\u2014';
    }
    var d = digits == null ? 2 : digits;
    return value.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 });
  }

  /* Round a number for display inside an input box (no thousands separators). */
  function inputValue(value, digits) {
    if (!isFinite(value)) {
      return '0';
    }
    return String(roundTo(value, digits == null ? 2 : digits));
  }

  function copyResultLink(params) {
    var qs = params.toString();
    var url = window.location.origin + window.location.pathname + (qs ? '?' + qs : '');
    try {
      window.history.replaceState(null, '', url);
    } catch (e) {
      /* ignore */
    }
    var box = document.getElementById('share');
    var input = document.getElementById('share-url');
    var status = document.getElementById('share-status');
    if (box) {
      box.hidden = false;
    }
    if (input) {
      input.value = url;
    }
    function say(msg) {
      if (status) {
        status.textContent = msg;
      }
    }
    function fallback() {
      if (!input) {
        say('Link ready: ' + url);
        return;
      }
      input.focus();
      input.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {
        ok = false;
      }
      say(ok ? 'Link copied to clipboard.' : 'Link is ready \u2014 copy it from the box above.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        say('Link copied to clipboard.');
      }, fallback);
    } else {
      fallback();
    }
  }

  var NM = {
    UNITS: K,
    units: function () {
      return system;
    },
    isMetric: function () {
      return system === 'metric';
    },
    onUnits: function (fn) {
      listeners.push(fn);
    },
    setUnits: function (next) {
      setUnits(next, true);
    },
    num: parseNumber,
    round: roundTo,
    fmt: formatNumber,
    inputValue: inputValue,
    params: function () {
      return new URLSearchParams(window.location.search);
    },
    store: function (key, obj) {
      try {
        localStorage.setItem('nummeter.' + key, JSON.stringify(obj));
      } catch (e) {
        /* ignore */
      }
    },
    load: function (key) {
      try {
        var raw = localStorage.getItem('nummeter.' + key);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    },
    copyLink: copyResultLink
  };

  window.NumMeter = NM;

  /* Apply the stored unit system and wire up shared controls. Scripts are deferred, so the DOM is ready. */
  root.setAttribute('data-units', system);
  bindUnitButtons();
  paintButtons();

  var printBtn = document.getElementById('print-btn');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
