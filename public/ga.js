/* Visit-statistics loader with Consent Mode v2.
   Nothing is requested from Google and storage stays denied until the visitor
   accepts on the cookie banner.
   The choice is stored under md_ga_consent and shared by every page.
   Loaded via <script src="/ga.js" defer>. */
/* Loaded only on the production hostname so preview traffic never reaches the property. */
if (location.hostname === 'manavdev.site') (function () {
  var ID = 'G-BC3VLV30L1';
  var KEY = 'md_ga_consent';
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });
  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  // Google's script is requested only after the visitor accepts, so nothing
  // is sent to Google before a choice and nothing is sent after Reject.
  var started = false;
  function start() {
    if (started) return;
    started = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', ID);
  }
  if (stored === 'granted') {
    gtag('consent', 'update', { analytics_storage: 'granted' });
    start();
  }

  if (stored !== null) return;

  var css = document.createElement('style');
  css.textContent =
    '.md-consent{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:9999;' +
    'max-width:min(360px,calc(100vw - 32px));background:#F6F2EA;color:#1E0B24;border:1px solid rgba(30,11,36,.18);' +
    'border-radius:18px;padding:18px;font-family:"Archivo Variable",Archivo,system-ui,sans-serif;text-align:left;' +
    'box-shadow:0 18px 44px -16px rgba(30,11,36,.45)}' +
    '.md-consent p{margin:0}' +
    '.md-consent .c-t{font-weight:700;font-size:14px;letter-spacing:-.01em}' +
    '.md-consent .c-c{margin-top:8px;font-size:12.5px;line-height:1.6;color:rgba(30,11,36,.72)}' +
    '.md-consent .c-c a{color:inherit}' +
    '.md-consent .c-a{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;align-items:center}' +
    '.md-consent button{font:700 12px "Archivo Variable",Archivo,system-ui,sans-serif;letter-spacing:.01em;' +
    'padding:9px 16px;border-radius:999px;cursor:pointer}' +
    '.md-consent .c-y{border:0;background:#1E0B24;color:#C6F04A}' +
    '.md-consent .c-n{border:1px solid rgba(30,11,36,.25);background:transparent;color:rgba(30,11,36,.8)}' +
    '.md-consent .c-m{border:0;background:none;text-decoration:underline;padding:9px 6px;color:rgba(30,11,36,.6)}' +
    '.md-consent .c-panel{margin-top:14px;border-top:1px solid rgba(30,11,36,.14);padding-top:12px}' +
    '.md-consent .c-row{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px}' +
    '.md-consent .c-row b{font-size:12.5px}' +
    '.md-consent .c-row span{display:block;color:rgba(30,11,36,.6);font-size:11px;line-height:1.5}' +
    '.md-consent .c-on{color:rgba(30,11,36,.5);font-size:11px;white-space:nowrap}' +
    '.md-consent .c-tog{flex:none;width:42px;height:24px;border-radius:999px;border:1px solid rgba(30,11,36,.3);' +
    'background:rgba(30,11,36,.1);position:relative;cursor:pointer;padding:0}' +
    '.md-consent .c-tog::after{content:"";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;' +
    'background:#fff;box-shadow:0 1px 3px rgba(30,11,36,.35);transition:left .15s}' +
    '.md-consent .c-tog[aria-checked="true"]{background:#1E0B24;border-color:#1E0B24}' +
    '.md-consent .c-tog[aria-checked="true"]::after{left:20px;background:#C6F04A}';
  document.head.appendChild(css);

  var d = document.createElement('div');
  d.className = 'md-consent';
  d.setAttribute('role', 'region');
  d.setAttribute('aria-label', 'Cookie consent');
  d.innerHTML =
    '<p class="c-t">We use cookies</p>' +
    '<p class="c-c">We use necessary storage for site preferences on this device, and optional analytics cookies to understand how the site is used. Analytics stays off unless you accept. Details in the <a href="/privacy/">privacy policy</a>.</p>' +
    '<div class="c-a"><button type="button" class="c-y">Accept</button><button type="button" class="c-n">Reject</button><button type="button" class="c-m">Manage</button></div>' +
    '<div class="c-panel" hidden>' +
    '<div class="c-row"><div><b>Necessary</b><span>Site preferences and your cookie choice, stored on this device only.</span></div><span class="c-on">Always on</span></div>' +
    '<div class="c-row"><div><b>Analytics cookies</b><span>Visit statistics: pages viewed, rough region, device type.</span></div>' +
    '<button type="button" class="c-tog" role="switch" aria-checked="false" aria-label="Analytics cookies"></button></div>' +
    '<div class="c-a"><button type="button" class="c-y c-save">Save choices</button></div>' +
    '</div>';
  function show() { document.body.appendChild(d); }
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);

  function pick(grantedNow) {
    try { localStorage.setItem(KEY, grantedNow ? 'granted' : 'denied'); } catch (e) {}
    gtag('consent', 'update', { analytics_storage: grantedNow ? 'granted' : 'denied' });
    if (grantedNow) start();
    try { window.dispatchEvent(new Event('md-consent-changed')); } catch (e) {}
    d.remove();
  }
  var tog = d.querySelector('.c-tog');
  d.querySelector('.c-y:not(.c-save)').addEventListener('click', function () { pick(true); });
  d.querySelector('.c-n').addEventListener('click', function () { pick(false); });
  d.querySelector('.c-m').addEventListener('click', function () {
    var p = d.querySelector('.c-panel');
    p.hidden = !p.hidden;
  });
  tog.addEventListener('click', function () {
    tog.setAttribute('aria-checked', tog.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
  });
  d.querySelector('.c-save').addEventListener('click', function () {
    pick(tog.getAttribute('aria-checked') === 'true');
  });
})();
