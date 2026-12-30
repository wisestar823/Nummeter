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

  /* ---------- v7: Share button (Web Share API + clipboard fallback) ----------
   * Injected next to "Copy result link" on every page that has a #result card. */

  function sayShare(msg) {
    var status = document.getElementById('share-status');
    if (status) {
      status.textContent = msg;
      return;
    }
    var nm = document.getElementById('nm-status');
    if (nm) {
      nm.textContent = msg;
    }
  }

  function shareText() {
    var h1 = document.querySelector('.page-head h1') || document.querySelector('h1');
    var name = h1 ? String(h1.textContent).replace(/\s+/g, ' ').trim() : '';
    var p = document.getElementById('r-primary');
    var u = document.getElementById('r-primary-unit');
    var val = p ? String(p.textContent).replace(/\s+/g, ' ').trim() : '';
    var unit = u ? String(u.textContent).replace(/\s+/g, ' ').trim() : '';
    if (!name) {
      name = 'NumMeter';
    }
    if (val && val !== '\u2014') {
      return name + ': ' + val + (unit ? ' ' + unit : '');
    }
    return name;
  }

  /* Build the current result URL by letting the page's own calculator hand its
     parameters to NumMeter.copyLink (captured, not copied to the clipboard). */
  function shareUrl() {
    var base = window.location.origin + window.location.pathname;
    var box = document.getElementById('share');
    var input = document.getElementById('share-url');
    var cl = document.getElementById('copy-link');
    if (!input || !cl || typeof NM.copyLink !== 'function') {
      return window.location.search ? base + window.location.search : base;
    }
    var prevHidden = box ? box.hidden : null;
    var prevValue = input.value;
    /* A filled, visible share box keeps toolkit.js's own copy fallback quiet during the capture. */
    if (box) {
      box.hidden = false;
    }
    input.value = '...';
    var captured = null;
    var orig = NM.copyLink;
    NM.copyLink = function (p) {
      var qs = '';
      try {
        qs = p && typeof p.toString === 'function' ? p.toString() : '';
      } catch (e) {
        qs = '';
      }
      captured = base + (qs ? '?' + qs : '');
    };
    try {
      cl.click();
    } catch (e) {
      captured = null;
    }
    NM.copyLink = orig;
    if (box) {
      box.hidden = prevHidden;
    }
    input.value = prevValue;
    if (captured) {
      return captured;
    }
    return window.location.search ? base + window.location.search : base;
  }

  function copyShareUrl(url) {
    var box = document.getElementById('share');
    var input = document.getElementById('share-url');
    if (box) {
      box.hidden = false;
    }
    if (input) {
      input.value = url;
    }
    function legacy() {
      var ok = false;
      if (input) {
        input.focus();
        input.select();
        try {
          ok = document.execCommand('copy');
        } catch (e) {
          ok = false;
        }
      }
      if (ok) {
        sayShare('Link copied to clipboard.');
      } else if (input) {
        sayShare('Link is ready \u2014 copy it from the box above.');
      } else {
        sayShare('Could not copy \u2014 copy the link from the address bar.');
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        sayShare('Link copied to clipboard.');
      }, legacy);
    } else {
      legacy();
    }
  }

  function onShareClick() {
    var url = shareUrl();
    var payload = {
      title: String(document.title || 'NumMeter').replace(/\s+/g, ' ').trim(),
      text: shareText(),
      url: url
    };
    if (typeof navigator.share === 'function') {
      try {
        var pr = navigator.share(payload);
        if (pr && typeof pr.then === 'function') {
          pr.then(function () {
            sayShare('Shared.');
          }, function (err) {
            if (err && err.name === 'AbortError') {
              return;
            }
            copyShareUrl(url);
          });
        }
        return;
      } catch (e) {
        /* fall through to copying the link */
      }
    }
    copyShareUrl(url);
  }

  function addShareButton() {
    var result = document.getElementById('result');
    if (!result || document.getElementById('share-btn')) {
      return;
    }
    var actions = result.querySelector('.result-actions');
    if (!actions) {
      actions = document.createElement('div');
      actions.className = 'result-actions nm-toolbar';
      result.insertBefore(actions, result.firstChild);
    }
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-share';
    btn.id = 'share-btn';
    btn.innerHTML = '<svg class="share-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg><span>Share</span>';
    btn.addEventListener('click', onShareClick);
    var copyBtn = document.getElementById('copy-link');
    if (copyBtn && copyBtn.parentNode === actions) {
      actions.insertBefore(btn, copyBtn.nextSibling);
    } else {
      actions.appendChild(btn);
    }
  }

  addShareButton();
})();
