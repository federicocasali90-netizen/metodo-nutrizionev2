/* ==========================================================================
   COOKIE E MISURAZIONE (Meta Pixel)
   --------------------------------------------------------------------------
   ✏️ Per attivare il Pixel scrivi il suo ID in META_PIXEL_ID.
      Lo trovi in Meta Business Suite → Gestione eventi → Origini dati.

   Come funziona:
   - Senza ID non si carica nulla e il banner non compare.
   - Con l'ID il banner chiede il consenso; il Pixel parte solo dopo "Accetta".
     "Rifiuta" e "Accetta" hanno lo stesso peso, come chiede il Garante.
   - Su grazie.html (dopo l'invio del modulo) viene registrato l'evento "Lead",
     cioè una richiesta arrivata: è il numero da guardare nelle campagne.
   - I link con data-cookie-settings (es. "Preferenze cookie" nel footer)
     riaprono il banner per cambiare scelta.
   ========================================================================== */

(function () {
  'use strict';

  var META_PIXEL_ID = '1161545629623756'; // ✏️ ID del Pixel di Meta di Metodo Nutrizione
  var STORAGE_KEY = 'mn-consenso-cookie-v1';
  var PRIVACY_URL = 'privacy.html';

  if (!META_PIXEL_ID) {
    // nessun tracciamento attivo: il link "Preferenze cookie" non serve
    var hide = document.createElement('style');
    hide.textContent = '[data-cookie-settings]{display:none!important}';
    document.head.appendChild(hide);
    return;
  }

  function readChoice() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) { return null; }
  }
  function saveChoice(accepted) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ misurazione: accepted, data: new Date().toISOString() })); } catch (e) { /* navigazione privata */ }
  }

  var pixelLoaded = false;
  function loadPixel() {
    if (pixelLoaded) return;
    pixelLoaded = true;
    /* codice standard di Meta */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', META_PIXEL_ID);
    window.fbq('track', 'PageView');
    if (/grazie(\.html)?$/.test(location.pathname)) window.fbq('track', 'Lead');
  }

  /* ---------- Banner ---------- */
  var css = '' +
    '.mn-cookie{position:fixed;z-index:400;left:16px;right:16px;bottom:16px;max-width:520px;margin-left:auto;padding:18px 18px 16px;border-radius:20px;background:rgb(8 20 16 / 96%);border:1px solid rgb(127 242 198 / 30%);box-shadow:0 24px 60px -20px rgb(0 0 0 / 80%);color:#EEF6F1;font:500 15px/1.55 Manrope,system-ui,sans-serif}' +
    '.mn-cookie h2{margin:0 0 6px;font-size:1rem;font-weight:800;letter-spacing:-.01em}' +
    '.mn-cookie p{margin:0;color:#B7C9C0}' +
    '.mn-cookie a{color:#7FF2C6;text-underline-offset:3px}' +
    '.mn-cookie .mn-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}' +
    '.mn-cookie button{min-height:46px;padding:10px 16px;border-radius:999px;font:800 .95rem Manrope,system-ui,sans-serif;cursor:pointer;border:1px solid rgb(238 246 241 / 22%);background:rgb(255 255 255 / 8%);color:#EEF6F1}' +
    '.mn-cookie button:focus-visible{outline:2px solid #D8F46A;outline-offset:3px}' +
    '@media (max-width:899px){.mn-cookie{bottom:calc(80px + env(safe-area-inset-bottom,0px))}}';

  var banner = null;
  function openBanner() {
    if (banner) { banner.hidden = false; banner.querySelector('button').focus(); return; }
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    banner = document.createElement('section');
    banner.className = 'mn-cookie';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-labelledby', 'mn-cookie-title');
    banner.innerHTML =
      '<h2 id="mn-cookie-title">Ti chiediamo un consenso</h2>' +
      '<p>Con il tuo permesso usiamo il Pixel di Meta per capire quante richieste arrivano dalle nostre campagne. Non lo usiamo per altro e puoi cambiare idea quando vuoi. <a href="' + PRIVACY_URL + '">Informativa privacy</a></p>' +
      '<div class="mn-row"><button type="button" data-choice="no">Rifiuta</button><button type="button" data-choice="si">Accetta</button></div>';
    banner.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-choice]');
      if (!btn) return;
      var accepted = btn.getAttribute('data-choice') === 'si';
      saveChoice(accepted);
      banner.hidden = true;
      if (accepted) loadPixel();
      else if (pixelLoaded) location.reload(); // revoca: ricarica senza Pixel
    });
    document.body.appendChild(banner);
  }

  function init() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest && e.target.closest('[data-cookie-settings]');
      if (link) { e.preventDefault(); openBanner(); }
    });
    var choice = readChoice();
    if (!choice) openBanner();
    else if (choice.misurazione) loadPixel();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
