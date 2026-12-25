/* NumMeter — footer visit counter (aggregate counts only, no cookies, no personal data).
   Reads counts from the Cloudflare Worker `visit-counter`; counts once per browser session. */
(function () {
  var el = document.getElementById('site-counter');
  if (!el) return;
  var site = el.getAttribute('data-site') || 'nummeter';
  var base = 'https://visit-counter.wisestar823.workers.dev/hit?site=' + encodeURIComponent(site);
  var KEY = 'vc:' + site;
  var mode = 'view';
  try {
    if (!sessionStorage.getItem(KEY)) mode = 'hit';
  } catch (e) { mode = 'view'; }

  fetch(base + '&mode=' + mode, { method: 'GET', mode: 'cors', credentials: 'omit', cache: 'no-store' })
    .then(function (r) {
      if (!r.ok) throw new Error('counter ' + r.status);
      return r.json();
    })
    .then(function (d) {
      var today = Number(d && d.today);
      var total = Number(d && d.total);
      if (!isFinite(today) || !isFinite(total) || today < 0 || total < 0) return;
      el.textContent = 'Today ' + today.toLocaleString('en-US') + ' · Total ' + total.toLocaleString('en-US');
      if (mode === 'hit') {
        try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      }
    })
    .catch(function () { /* leave the footer empty if the counter cannot be reached */ });
})();
