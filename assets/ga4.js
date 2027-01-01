/* NumMeter GA4 (nummeter.com property, G-FFD6J58DRJ).
   Self-hosted loader: _headers CSP allows script-src 'self' + https://www.googletagmanager.com only (no inline scripts).
   Google Consent Mode v2 defaults:
   - EEA (30 countries) + United Kingdom + Switzerland: all storage denied (cookieless, anonymous pings only).
   - Rest of the world: analytics_storage granted; ad signals denied everywhere (NumMeter runs no ads). */
(function () {
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    region: ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'GB', 'CH']
  });
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'granted'
  });
  window.gtag('js', new Date());
  window.gtag('config', 'G-FFD6J58DRJ');

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=G-FFD6J58DRJ';
  document.head.appendChild(s);
})();
