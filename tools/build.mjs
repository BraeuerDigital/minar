#!/usr/bin/env node
/* =====================================================================
   MINAR Küche – Seitengenerator
   ---------------------------------------------------------------------
   Erzeugt alle statischen HTML-Seiten in public/ mit einheitlichem Header, Footer
   und Navigation aus EINER Quelle (dieser Datei + assets/js/menu-data.js).

   Ausführen (Node.js ≥ 16, keine Pakete nötig):
       node tools/build.mjs

   Nötig nur, wenn sich Header, Footer, Seitentexte oder die LISTE der
   Kategorien ändern. Preise und Gerichte werden zur Laufzeit aus
   assets/js/menu-data.js gelesen – dafür ist KEIN Build nötig.
   ===================================================================== */
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "public");   // veröffentlichte Website
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/js/menu-data.js"), "utf8"), ctx);
const D = ctx.window.MINAR_DATA;
const R = D.restaurant;
const CATS = D.categories;

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const MAPS = "https://www.google.com/maps/search/?api=1&amp;query=" + encodeURIComponent(`${R.name}, ${R.street}, ${R.zip} ${R.city}`);
const TEL = `tel:${R.phoneLink}`;
const WA = `https://wa.me/${R.whatsappNumber}`;
const CSS_VERSION = Date.now().toString(36);
const MENU_VERSION = createHash("sha256")
  .update(fs.readFileSync(path.join(ROOT, "assets/js/menu-data.js")))
  .update(fs.readFileSync(path.join(ROOT, "assets/js/app.js")))
  .digest("hex").slice(0, 12);

/* ---------- Icons ---------- */
const I = {
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5 9 3l1.6 4.2-2 1.4a11 11 0 0 0 6.8 6.8l1.4-2L21 15l-.5 2.4a2 2 0 0 1-2 1.6A15.5 15.5 0 0 1 5 5.5a2 2 0 0 1 1.6-2Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19l-4 1Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 9.2c.3 2.5 2.3 4.6 4.8 5l1.2-1.2 1.6.8c-.2 1-1 1.7-2 1.7-3.4 0-6.1-2.8-6.1-6.1 0-1 .7-1.8 1.7-2l.8 1.6L9 9.2Z" fill="currentColor"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="9.5" r="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14l-1.2 11.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9L5 7Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 9.5V6a3 3 0 0 1 6 0v3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  bike: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="17" r="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="18" cy="17" r="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8.5 17h7M3 12h9l2-5h3l3 7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  house: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V10l8-6 8 6v11M9 21v-6h6v6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m20 20-4.2-4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

/* Geschwungenes Flyer-Band (Grün/Rot → Gelb), wie im unteren Logo-/Flyerbereich */
const swoosh = (cls = "") => `<div class="swoosh ${cls}" aria-hidden="true"><svg viewBox="0 0 1440 120" preserveAspectRatio="none">
  <path class="sw-yellow" d="M0 40 Q720 150 1440 40 V120 H0Z"/>
  <path class="sw-red" d="M0 30 Q720 140 1440 30 V44 Q720 154 0 44Z"/>
  <path class="sw-green" d="M0 6 Q720 112 1440 6 V20 Q720 126 0 20Z"/>
</svg></div>`;

/* ---------- Navigation ---------- */
const NAV = [
  ["start", "index.html", "Startseite"],
  ["speisekarte", "speisekarte/index.html", "Speisekarte"],
  ["lieferservice", "lieferservice.html", "Lieferservice"],
  ["ueber-uns", "ueber-uns.html", "Über uns"],
  ["kontakt", "kontakt.html", "Kontakt"]
];

function header(root, active) {
  const links = NAV.map(([k, href, label]) =>
    `<li><a href="${root}${href}"${k === active ? ' aria-current="page" class="is-active"' : ""}>${label}</a></li>`).join("\n          ");
  return `<a class="skip-link" href="#inhalt">Zum Inhalt springen</a>
  <header class="site-header">
    <div class="topbar">
      <div class="container topbar-inner">
        <span class="topbar-claim">Restaurant · Lieferservice · Abholung</span>
        <span class="topbar-status"><span class="status-dot" data-open-dot></span><span data-open-status-long>Öffnungszeiten: täglich ${D.hours.open}–${D.hours.close} Uhr, Dienstag Ruhetag</span></span>
        <a class="topbar-tel" href="${TEL}">${I.phone}<span>${esc(R.phoneDisplay)}</span></a>
      </div>
    </div>
    <div class="container header-inner">
      <a class="brand" href="${root}index.html" aria-label="MINAR Küche – zur Startseite">
        <img src="${root}assets/logo/minar-logo-horizontal.svg" alt="MINAR Küche" width="236" height="56">
      </a>
      <nav class="main-nav" id="main-nav" aria-label="Hauptnavigation">
        <ul>
          ${links}
        </ul>
        <div class="mobile-nav-extra">
          <a class="btn btn-primary btn-block" href="${root}bestellen.html">Jetzt bestellen</a>
          <a class="btn btn-ghost btn-block" href="${TEL}">${I.phone}Anrufen · ${esc(R.phoneDisplay)}</a>
        </div>
      </nav>
      <div class="header-actions">
        <a class="icon-btn cart-link${active === "bestellen" ? " is-active" : ""}" href="${root}bestellen.html" aria-label="Warenkorb">${I.bag}<span class="cart-count" data-cart-count hidden>0</span></a>
        <a class="btn btn-primary header-order${active === "bestellen" ? " is-current" : ""}" href="${root}bestellen.html"${active === "bestellen" ? ' aria-current="page"' : ""}>Jetzt bestellen</a>
        <button class="icon-btn nav-toggle" type="button" aria-controls="main-nav" aria-expanded="false" aria-label="Menü öffnen"><span></span><span></span><span></span></button>
      </div>
    </div>
  </header>`;
}

function footer(root) {
  return `${swoosh("swoosh-footer")}
  <footer class="site-footer">
    <div class="container footer-grid">
      <div class="footer-brand">
        <img src="${root}assets/logo/minar-logo.svg" alt="MINAR Küche – Logo" width="200" height="154" loading="lazy">
      </div>
      <div class="f-col">
        <div class="f-contact">
          <h2 class="footer-h">Kontakt</h2>
          <p class="f-contact-list"><a class="footer-link" href="${TEL}">${I.phone}<span>${esc(R.phoneDisplay)}</span></a><br>
          <a class="footer-link" href="${WA}" target="_blank" rel="noopener">${I.wa}<span>${esc(R.whatsappDisplay)}</span></a><br>
          <a class="footer-link f-mail" href="mailto:${esc(R.email)}">${I.mail}<span>${esc(R.email)}</span></a></p>
        </div>
      </div>
      <nav class="f-nav" aria-label="Footer-Navigation">
        <h2 class="footer-h">Navigation</h2>
        <ul class="footer-nav">
          ${NAV.map(([, href, label]) => `<li><a href="${root}${href}">${label}</a></li>`).join("")}
          <li><a href="${root}bestellen.html">Bestellen</a></li>
        </ul>
      </nav>
    </div>
    <div class="footer-bottom">
      <div class="container footer-bottom-inner">
        <p>© <span data-year>2026</span> ${esc(R.name)} · ${esc(R.city)}</p>
        <p class="footer-legal"><a href="${root}impressum.html">Impressum</a> · <a href="${root}datenschutz.html">Datenschutz</a> · <a href="${root}bestellinformationen.html">Bestellinformationen</a> · <a href="${root}widerruf.html">Widerruf &amp; Verbraucherrechte</a></p>
        <p class="footer-credit"><span>Webauftritt von</span> <a class="credit-link" href="https://braeuer.digital" target="_blank" rel="noopener">Bräuer.Digital</a></p>
      </div>
    </div>
  </footer>
  <aside class="side-cta" data-side-cta aria-label="Schnell bestellen">
    <button class="side-cta-tab" type="button" aria-expanded="false" aria-controls="side-cta-panel">
      <span class="status-dot" data-open-dot></span><span class="side-cta-label"><span class="sc-long">Jetzt </span>bestellen</span>
    </button>
    <div class="side-cta-panel" id="side-cta-panel">
      <p class="side-cta-title">Hunger?</p>
      <p class="side-cta-status" data-open-status-long></p>
      <a class="side-cta-item side-cta-main" href="${root}speisekarte/index.html">${I.bag}<span><small>Online</small>Speisekarte &amp; Warenkorb</span></a>
      <a class="side-cta-item" href="${TEL}">${I.phone}<span><small>Anrufen</small>${esc(R.phoneDisplay)}</span></a>
      <a class="side-cta-item" href="${WA}" target="_blank" rel="noopener">${I.wa}<span><small>WhatsApp</small>${esc(R.whatsappDisplay)}</span></a>
    </div>
  </aside>
  <a class="cart-fab" href="${root}bestellen.html" data-cart-fab aria-label="Zum Warenkorb" hidden>
    ${I.bag}<span>Warenkorb</span><span class="cart-fab-count" data-cart-count>0</span><span class="cart-fab-total" data-cart-total></span>
  </a>
  <div class="toast" role="status" aria-live="polite" data-toast></div>`;
}

const itemDialog = `
  <dialog class="sheet" id="item-dialog" aria-labelledby="item-dialog-title">
    <form class="sheet-inner" method="dialog" data-item-form>
      <div class="sheet-head">
        <div>
          <p class="item-dialog-nr" data-item-nr></p>
          <h2 id="item-dialog-title" data-item-title></h2>
        </div>
        <button class="icon-btn sheet-close" type="button" data-close aria-label="Schließen">×</button>
      </div>
      <p class="item-dialog-desc" data-item-desc></p>
      <fieldset class="opt-group" data-item-variants hidden>
        <legend>Größe / Variante</legend>
        <div class="opt-list" data-variant-list></div>
      </fieldset>
      <div data-item-opts></div>
      <label class="field">
        <span>Hinweis zu diesem Gericht <small>(optional)</small></span>
        <input type="text" maxlength="120" placeholder="z. B. ohne Zwiebeln" data-item-note>
      </label>
      <div class="sheet-foot">
        <div class="qty" aria-label="Menge">
          <button type="button" data-qty-minus aria-label="Weniger">−</button>
          <output data-qty>1</output>
          <button type="button" data-qty-plus aria-label="Mehr">+</button>
        </div>
        <button class="btn btn-primary btn-grow" type="submit" data-item-add>Hinzufügen</button>
      </div>
    </form>
  </dialog>`;

/* ===================== Warenkorb-Inhalt (Bestellseite und Warenkorb-Drawer) ===================== */
/* Hinweis lt. Flyer, sprachlich angepasst; Bezugspunkt der Lieferzeit = Annahme der Bestellung (vom Inhaber zu bestätigen) */
const FRESH_TEXT = "Wir bereiten alle Speisen frisch für Sie zu. Die voraussichtliche Lieferzeit beträgt je nach Entfernung und Bestellaufkommen 20–90 Minuten ab Annahme Ihrer Bestellung – sie ist keine garantierte Zeit. Ihre ausgewählte Uhrzeit ist eine Wunschzeit. " + esc(R.name) + " teilt Ihnen die bestätigte Abhol- oder Lieferzeit persönlich über WhatsApp mit.";
/* Ablauf und Vertragsschluss (Text lt. Vorgabe 16.11.2026, in Sie-Form). Kein Ersatz für die rechtliche Prüfung der Absendehandlung. */
const HOW_TEXT = (root) => `<p>Sie stellen Ihre Bestellung auf unserer Website zusammen und kontrollieren alle Angaben. Über „Weiter zu WhatsApp“ öffnen Sie Ihre vorbereitete Bestellnachricht. Erst wenn Sie diese in WhatsApp selbst absenden, wird Ihre Bestellung an ${esc(R.name)} übermittelt.</p>
              <p>Mit dem Absenden geben Sie nach dem vorgesehenen Bestellmodell eine verbindliche, zahlungspflichtige Bestellung ab. Ein Vertrag kommt erst zustande, wenn ${esc(R.name)} Ihre Bestellung ausdrücklich annimmt.</p>
              <p>Die Bestätigung und die Abhol- oder Lieferzeit erhalten Sie persönlich über WhatsApp. Bezahlt wird ausschließlich bar bei Abholung oder Lieferung.</p>
              <ul class="order-info-facts">
                <li><strong>Korrigieren:</strong> Bis zum Absenden jederzeit hier im Warenkorb oder über „Zurück und ändern“ in der Bestellübersicht.</li>
                <li><strong>Vertragssprache:</strong> Deutsch.</li>
                <li><strong>Speichern:</strong> Die Website selbst speichert keine Bestellungen. Ihre Bestellung bleibt als Nachricht in Ihrem WhatsApp-Chat mit uns erhalten; die Bestellübersicht können Sie vorher drucken oder als PDF speichern.</li>
                <li><strong>Widerruf:</strong> Für frisch nach Ihrer Auswahl zubereitete Speisen besteht kein Widerrufsrecht; für Getränke in verschlossenen Flaschen und Dosen gilt das gesetzliche Widerrufsrecht (<a href="${root}widerruf.html">Details &amp; Formular</a>).</li>
              </ul>`;
const orderMainHtml = (root) => `        <div class="order-main">
          <div class="order-note" role="note"><strong>Vor dem Bestellen:</strong> Zahlung ausschließlich bar bei Abholung oder Lieferung – keine Onlinezahlung. Lieferung nur in die <a href="${root}lieferservice.html">aufgeführten Liefergebiete</a> mit Mindestbestellwert und Liefergebühr je Ort. Bestellungen nur während der Öffnungszeiten: Lieferung und Abholung bis ${D.hours.orderUntil} Uhr, dienstags Ruhetag. Ein Vertrag kommt erst durch die persönliche Annahme von ${esc(R.name)} zustande.</div>

          <div class="cart-empty" data-cart-empty>
            <h2>Ihr Warenkorb ist noch leer.</h2>
            <p>Wählen Sie Ihre Gerichte in der Speisekarte aus – oder bestellen Sie direkt telefonisch bzw. per WhatsApp.</p>
            <a class="btn btn-primary btn-lg" href="${root}speisekarte/index.html">Zur Speisekarte</a>
          </div>

          <div class="cart-body" data-cart-body hidden>
            <section class="cart-card" aria-labelledby="cart-title">
              <header class="cart-card-head">
                <h2 id="cart-title">Deine Bestellung</h2>
                <span class="cart-card-count" data-cart-count-label>0 Artikel</span>
              </header>
              <div class="cart-ref" data-ref-box>
                <p class="cart-ref-label" id="ref-label">Deine Bestellreferenz</p>
                <div class="cart-ref-row">
                  <code class="cart-ref-nr" data-ref-nr aria-labelledby="ref-label"></code>
                  <button class="cart-ref-copy" type="button" data-ref-copy>Kopieren</button>
                </div>
                <p class="cart-ref-hint">Bitte bei Rückfragen angeben. Sie bleibt für diese Bestellung gleich – auch beim erneuten Öffnen von WhatsApp.</p>
                <p class="cart-ref-error" data-ref-error role="alert" hidden>Ihr Browser kann keine sichere Bestellreferenz erzeugen. Bitte nutzen Sie einen aktuellen Browser oder bestellen Sie telefonisch unter <a href="${TEL}">${esc(R.phoneDisplay)}</a>.</p>
              </div>
              <ul class="cart-lines" data-cart-lines></ul>
              <a class="cart-more" href="${root}speisekarte/index.html">${I.back} Weitere Gerichte hinzufügen</a>
              <dl class="cart-sums" data-cart-sums></dl>
              <p class="cart-cash">Zahlung ausschließlich bar bei Abholung oder Lieferung.</p>
              <p class="cart-fine">Alle Preise in Euro inkl. gesetzlicher Umsatzsteuer. Getränkepfand (0,25 € je Getränk, Ayran ohne Pfand) und Lieferkosten werden separat ausgewiesen.</p>
            </section>

            <h2 class="h-red h-sm">Abholung oder Lieferung</h2>
            <div class="seg" role="radiogroup" aria-label="Abholung oder Lieferung">
              <label><input type="radio" name="mode" value="Abholung" checked data-mode><span>Abholung</span></label>
              <label><input type="radio" name="mode" value="Lieferung" data-mode><span>Lieferung</span></label>
            </div>
            <p class="cart-min" data-delivery-off hidden></p>
            <label class="field" data-place-field hidden><span>Lieferort <b class="req" aria-hidden="true">*</b></span><select data-f-place aria-required="true"></select></label>
            <p class="cart-min" data-cart-min hidden></p>
            <p class="fine place-hint" data-place-hint hidden>Ihr Ort ist nicht aufgeführt? Dorthin können wir leider nicht liefern – gerne zur Abholung, oder fragen Sie telefonisch unter <a href="${TEL}">${esc(R.phoneDisplay)}</a> nach.</p>

            <h2 class="h-red h-sm">Ihre Angaben</h2>
            <div class="field-grid">
              <label class="field"><span>Name <b class="req" aria-hidden="true">*</b></span><input type="text" autocomplete="name" maxlength="80" required aria-required="true" data-f-name></label>
              <label class="field"><span>Telefon <b class="req" aria-hidden="true">*</b> <small>(für Rückfragen)</small></span><input type="tel" autocomplete="tel" inputmode="tel" maxlength="24" required aria-required="true" data-f-phone></label>
              <label class="field field-wide" data-address-field hidden><span>Straße und Hausnummer <b class="req" aria-hidden="true">*</b></span><input type="text" autocomplete="address-line1" maxlength="140" placeholder="z. B. Schussenrieder Straße 21" aria-required="true" data-f-address></label>
              <label class="field field-wide" data-address2-field hidden><span>Adresszusatz <small>(optional)</small></span><input type="text" autocomplete="address-line2" maxlength="100" placeholder="z. B. Etage, Klingelname, Hinterhaus" data-f-address2></label>
              <label class="field"><span>Wunschzeit</span><select data-f-time aria-describedby="time-hint"></select><small class="field-hint" id="time-hint">Frühestens 30 Minuten nach Bestellung, in 15-Minuten-Schritten. Dies ist eine Wunschzeit – die bestätigte Uhrzeit erhalten Sie per WhatsApp.</small><small class="field-hint is-warn" data-time-lost hidden></small></label>
              <label class="field field-wide"><span>Anmerkungen <small>(optional)</small></span><textarea rows="3" maxlength="300" data-f-note></textarea></label>
            </div>
            <p class="fine req-note"><b class="req">*</b> Pflichtfeld</p>
            <div class="fresh-note" role="note">
              <p class="fresh-title">Frische Zubereitung &amp; Lieferzeit</p>
              <p>${FRESH_TEXT}</p>
            </div>

            <details class="order-info">
              <summary>So funktioniert Ihre Bestellung</summary>
              ${HOW_TEXT(root)}
            </details>
            <p class="order-info-links"><strong>Mehr dazu:</strong> <a href="${root}bestellinformationen.html">Bestellinformationen</a> · <a href="${root}widerruf.html">Widerruf &amp; Verbraucherrechte</a> · <a href="${root}impressum.html">Impressum</a> · <a href="${root}datenschutz.html">Datenschutzerklärung</a></p>

            <p class="cart-closed" data-cart-closed hidden></p>
            <div class="checkout-bar">
              <div class="checkout-sum"><small>Insgesamt bar zu zahlen</small><strong data-grand></strong></div>
              <button class="btn btn-go btn-lg" type="button" data-to-summary aria-describedby="checkout-hint">Weiter zur Übersicht <span aria-hidden="true">→</span></button>
              <p class="checkout-hint" id="checkout-hint" data-checkout-hint aria-live="polite"></p>
            </div>
            <p class="cart-actions"><button class="btn btn-link" type="button" data-cart-clear>Warenkorb und Angaben löschen</button></p>
          </div>
        </div>`;
const bonDialogHtml = (root) => `<dialog class="bon-dialog" id="bon-dialog" aria-labelledby="bon-title">
      <div class="bon-wrap">
        <button class="icon-btn bon-close" type="button" data-close aria-label="Übersicht schließen">×</button>
        <article class="bon">
          <header class="bon-head">
            <img src="${root}assets/logo/minar-emblem.svg" alt="" width="56" height="56">
            <p class="bon-brand">MINAR KÜCHE</p>
            <p class="bon-addr">${esc(R.street)}<br>${esc(R.zip)} ${esc(R.city)}</p>
          </header>
          <p class="bon-ref"><span>Bestellreferenz</span><strong data-bon-ref></strong></p>
          <h2 class="bon-title" id="bon-title">Ihre Bestellübersicht</h2>
          <dl class="bon-meta" data-bon-meta></dl>
          <ul class="bon-lines" data-bon-lines></ul>
          <dl class="bon-sums" data-bon-sums></dl>
          <p class="bon-cash">Zahlung ausschließlich bar bei Abholung oder Lieferung.</p>
          <p class="bon-fresh"><strong>Frische Zubereitung &amp; Lieferzeit:</strong> ${FRESH_TEXT}</p>
          <p class="bon-legal">Alle Preise inkl. gesetzlicher Umsatzsteuer. Diese Übersicht ist weder Rechnung noch Bestellbestätigung. Ein Vertrag kommt erst zustande, wenn ${esc(R.name)} Ihre Bestellung ausdrücklich per WhatsApp annimmt.</p>
          <p class="bon-stamp" data-bon-stamp></p>
        </article>
        <div class="bon-actions">
          <p class="bon-alert" data-bon-alert role="alert" hidden></p>
          <details class="bon-terms" open>
            <summary class="bon-terms-title">Bestellbedingungen auf einen Blick</summary>
            <ul>
              <li>Gesamtbetrag wie oben – Endpreise inkl. USt., Getränkepfand und Liefergebühr separat ausgewiesen.</li>
              <li><strong>Zahlung ausschließlich bar</strong> bei Abholung oder Lieferung.</li>
              <li>Lieferung nur in die aufgeführten Orte, ab dem jeweiligen Mindestbestellwert (Warenwert).</li>
              <li>Ihre Uhrzeit ist eine Wunschzeit; Lieferzeit ca. 20–90 Minuten ab Annahme. Die bestätigte Zeit erhalten Sie per WhatsApp.</li>
              <li>Vertrag erst durch unsere ausdrückliche Annahme per WhatsApp; wesentliche Änderungen nur mit Ihrer Zustimmung.</li>
              <li><strong>Widerruf:</strong> Für frisch nach Ihrer Auswahl zubereitete Speisen besteht kein Widerrufsrecht (§ 312g Abs. 2 Nr. 1 und 2 BGB). Für Getränke in verschlossenen Flaschen und Dosen gilt das gesetzliche Widerrufsrecht – <a href="${root}widerruf.html" target="_blank" rel="noopener">Widerrufsbelehrung &amp; Formular</a>.</li>
            </ul>
          </details>
          <p class="bon-terms-more">Ausführlich: <a href="${root}bestellinformationen.html" target="_blank" rel="noopener">Bestellinformationen</a> · <a href="${root}widerruf.html" target="_blank" rel="noopener">Widerruf &amp; Verbraucherrechte</a></p>
          <p class="bon-commit" id="bon-commit"><strong>Wichtig:</strong> „Weiter zu WhatsApp“ öffnet nur Ihre vorbereitete Bestellnachricht. Erst wenn Sie diese in WhatsApp selbst absenden, wird Ihre Bestellung an ${esc(R.name)} übermittelt. Mit dem Absenden geben Sie nach dem vorgesehenen Bestellmodell eine verbindliche, zahlungspflichtige Bestellung ab. Ein Vertrag kommt erst zustande, wenn ${esc(R.name)} Ihre Bestellung ausdrücklich annimmt.</p>
          <a class="btn btn-whatsapp btn-lg btn-block" href="#" target="_blank" rel="noopener" aria-describedby="bon-commit" data-bon-send>${I.wa}Weiter zu WhatsApp</a>
          <p class="bon-opened" data-bon-opened role="status" hidden>WhatsApp wurde geöffnet. Ihre Bestellung wird erst übermittelt, wenn Sie die Nachricht dort absenden; ein Vertrag kommt erst mit unserer ausdrücklichen Annahme zustande. Ein erneutes Öffnen verwendet dieselbe Bestellreferenz.</p>
          <button class="btn btn-new-order btn-block" type="button" data-new-order hidden>Neue Bestellung beginnen</button>
          <p class="fine bon-privacy">Mit dem Öffnen von WhatsApp verlassen Sie unsere Website. Ihre vorbereiteten Bestellangaben (einschließlich Name, Telefonnummer und ggf. Lieferadresse) werden dabei im Link an WhatsApp übergeben. An uns (${esc(R.whatsappDisplay)}) gesendet wird die Nachricht erst, wenn Sie sie in WhatsApp selbst absenden. Weitere Informationen finden Sie in unserer <a href="${root}datenschutz.html" target="_blank" rel="noopener">Datenschutzerklärung</a>.</p>
          <p class="bon-links"><button class="btn-text" type="button" data-bon-print>Übersicht drucken / als PDF speichern</button> · <a href="${root}impressum.html" target="_blank" rel="noopener">Impressum</a> · <a href="${root}datenschutz.html" target="_blank" rel="noopener">Datenschutz</a> · <a href="${root}bestellinformationen.html" target="_blank" rel="noopener">Bestellinformationen</a> · <a href="${root}widerruf.html" target="_blank" rel="noopener">Widerruf</a></p>
          <button class="btn btn-link" type="button" data-close>Zurück und ändern</button>
        </div>
      </div>
    </dialog>`;
/* Warenkorb als Drawer von unten (Test, 14.11.2026): auf allen Seiten außer der Bestellseite eingebunden;
   aktiv nur bei restaurant.cartDrawer = true in menu-data.js – sonst führen die Warenkorb-Links wie bisher zur Bestellseite. */
const cartDrawerHtml = (root) => `
  <dialog class="cart-drawer" id="cart-drawer" aria-labelledby="drawer-title">
    <div class="drawer-inner">
      <div class="drawer-grip" aria-hidden="true"></div>
      <div class="drawer-head">
        <h2 id="drawer-title">Warenkorb</h2>
        <button class="icon-btn drawer-close" type="button" data-close aria-label="Warenkorb schließen">×</button>
      </div>
${orderMainHtml(root)}
    </div>
  </dialog>
  ${bonDialogHtml(root)}`;

function page({ file, title, desc, active, body, dialog = false, bodyClass = "" }) {
  const depth = file.split("/").length - 1;
  const root = depth ? "../".repeat(depth) : "";
  const html = `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#151A0E">
  <link rel="icon" href="${root}assets/logo/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="${root}assets/logo/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="${root}assets/logo/apple-touch-icon.png">
  <link rel="stylesheet" href="${root}assets/css/styles.css?v=${CSS_VERSION}">
</head>
<body class="${bodyClass}" data-page="${active}">
  ${header(root, active)}
  <main id="inhalt">
${body(root)}
  </main>
  ${reviewBand(active)}${footer(root)}${dialog || (active !== "bestellen" && active !== "404") ? itemDialog : ""}${active !== "bestellen" && active !== "404" ? cartDrawerHtml(root) : ""}
  <script src="${root}assets/js/menu-data.js?v=${MENU_VERSION}"></script>
  <script src="${root}assets/js/app.js?v=${MENU_VERSION}"></script>
  <script src="${root}assets/js/fx.js?v=${CSS_VERSION}"></script>
</body>
</html>
`;
  const out = path.join(ROOT, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  return file;
}

/* ---------- Bausteine ---------- */
const noscript = `<noscript><p class="notice">Die Speisekarte benötigt JavaScript. Gerne nehmen wir Ihre Bestellung auch telefonisch unter <a href="${TEL}">${esc(R.phoneDisplay)}</a> entgegen.</p></noscript>`;
const pageHead = (eyebrow, h1, lead = "", extra = "") => `
    <section class="page-head">
      <div class="container">
        <p class="eyebrow">${eyebrow}</p>
        <h1>${h1}</h1>
        ${lead ? `<p class="lead">${lead}</p>` : ""}
        ${extra}
      </div>
    </section>`;
const contactCards = () => `
        <div class="contact-cards">
          <a class="contact-card" href="${TEL}"><span class="contact-ico">${I.phone}</span><span><small>Telefon</small>${esc(R.phoneDisplay)}</span></a>
          <a class="contact-card" href="${WA}" target="_blank" rel="noopener"><span class="contact-ico">${I.wa}</span><span><small>WhatsApp</small>${esc(R.whatsappDisplay)}</span></a>
          <a class="contact-card" href="${MAPS}" target="_blank" rel="noopener noreferrer"><span class="contact-ico">${I.pin}</span><span><small>Route planen</small>In Google Maps öffnen</span></a>
        </div>
        <p class="fine">Der Kartenlink öffnet Google Maps in einem neuen Fenster; erst dann werden Daten an Google übermittelt.</p>`;
const hoursCard = () => `
        <div class="hours-card">
          <h2 class="hours-title">${I.clock}Öffnungszeiten</h2>
          <ul class="hours-list" data-hours-list></ul>
          <p class="hours-note">Bestellannahme Lieferung &amp; Abholung bis ${D.hours.orderUntil} Uhr · Dienstag Ruhetag</p>
          <p class="hours-live"><span class="status-dot" data-open-dot></span><span data-open-status-long></span></p>
        </div>`;
const ctaBand = (root) => `
    <section class="cta-band">
      <div class="container cta-inner">
        <div>
          <h2>Hunger bekommen?</h2>
          <p>Gerichte online auswählen und als WhatsApp-Nachricht senden – oder einfach anrufen.</p>
        </div>
        <div class="cta-actions">
          <a class="btn btn-accent btn-lg" href="${root}speisekarte/index.html">Speisekarte entdecken</a>
          <a class="btn btn-light btn-lg" href="${TEL}">${I.phone}Anrufen</a>
        </div>
      </div>
    </section>`;

const tape = (words, n) => { const one = Array(n).fill(words).flat().map((w) => `<span>${esc(w)}</span><i>✦</i>`).join(""); return one + one; };

const REVIEW = (R.googleReviewUrl || "").trim();
const reviewOk = /^https:\/\/(g\.page\/r\/|search\.google\.com\/local\/writereview\?placeid=|www\.google\.[a-z.]+\/maps\/)/.test(REVIEW);
/* Google-Bewertung als eigener, gut sichtbarer Bereich direkt über dem Footer (alle Seiten außer Kontakt – dort steht die Karte im Inhalt) */
const reviewBand = (active) => reviewOk && !["kontakt", "404", "impressum", "datenschutz", "bestellinfo", "widerruf"].includes(active) ? `
  <section class="section section-tight review-band" aria-label="Google-Bewertung">
    <div class="container">
      <div class="review-card reveal">
        <div>
          <h2>Wie hat es Ihnen bei MINAR gefallen?</h2>
          <p>Wir freuen uns über Ihre ehrliche Bewertung auf Google.</p>
        </div>
        <a class="btn btn-accent btn-lg" href="${esc(REVIEW)}" target="_blank" rel="noopener noreferrer">Jetzt auf Google bewerten</a>
      </div>
    </div>
  </section>` : "";
const built = [];

/* ===================== Startseite ===================== */
const GALLERY = [
  ["burger-pommes", "Burger mit Pommes", "burger"],
  ["doenerteller", "Dönerteller mit Wedges, Salat und Soße", "doener"],
  ["curry-reis", "Curry mit Reis", "indisch"],
  ["salat", "Bunter Salat mit Tomaten, Karotten, Gurke und Rotkohl", "salate"],
  ["schnitzel-kaesespaetzle", "Paniertes Schnitzel mit Käsespätzle und Salat", "schnitzel"]
];
built.push(page({
  file: "index.html", active: "start", bodyClass: "page-home",
  title: "MINAR Küche · Bad Buchau – Restaurant, Lieferservice & Abholung",
  desc: "MINAR Küche in Bad Buchau: Pizza, Döner, Burger, Salate, Nudeln sowie indische und pakistanische Gerichte – im Restaurant, zur Abholung oder per Lieferservice.",
  body: (root) => `
    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-logo">
          ${fs.readFileSync(path.join(ROOT, "assets/logo/minar-logo-anim.svg"), "utf8").trim()}
          <script src="${root}assets/js/logo-anim.js?v=${CSS_VERSION}"></script>
        </div>
        <div class="hero-copy reveal">
          <p class="eyebrow"><span class="status-dot" data-open-dot></span><span data-open-status>Bad Buchau · ${esc(R.street)}</span></p>
          <h1>Von Pizza bis Curry&nbsp;–<br><span>alles aus einer Küche.</span></h1>
          <p class="lead">Pizza, Döner, Burger, Salate, Nudeln sowie indische und pakistanische Gerichte: Bei MINAR Küche in Bad Buchau essen Sie im Restaurant, holen ab oder lassen sich beliefern.</p>
          <div class="hero-actions">
            <a class="btn btn-primary btn-lg" href="${root}speisekarte/index.html">Speisekarte entdecken</a>
          </div>
        </div>
      </div>
      <div class="tapes" aria-hidden="true">
        <div class="tape tape-red"><div class="tape-track">${tape(["Restaurant", "Lieferservice", "Abholung", "Bad Buchau"], 6)}</div></div>
        <div class="tape tape-green"><div class="tape-track">${tape(CATS.map((c) => c.name), 2)}</div></div>
      </div>
      <p class="visually-hidden">Restaurant · Lieferservice · Abholung</p>
    </section>

    <section class="section intro">
      <div class="container intro-grid">
        <div class="reveal">
          <p class="eyebrow">Willkommen bei MINAR Küche</p>
          <h2 class="h-red">Eine Karte, viele Lieblingsgerichte</h2>
          <p>Unsere Speisekarte umfasst ${D.items.length} Positionen in ${CATS.length} Kategorien – von Salaten, Pizza und Pasta über Döner, Burger und Fingerfood bis zu Currys und Masala-Gerichten der indischen und pakistanischen Küche.</p>
          <p>Laut unserer Karte bereiten wir alle Speisen frisch für Sie zu.</p>
          <a class="text-link" href="${root}ueber-uns.html">Mehr über uns ${I.arrow}</a>
        </div>
        <ul class="service-list reveal">
          <li><span class="service-ico">${I.house}</span><div><h3>Im Restaurant</h3><p>Täglich ${D.hours.open}–${D.hours.close} Uhr, dienstags Ruhetag.</p></div></li>
          <li><span class="service-ico">${I.bag}</span><div><h3>Zur Abholung</h3><p>Telefonisch, per WhatsApp oder über den Online-Warenkorb bestellen.</p></div></li>
          <li><span class="service-ico">${I.bike}</span><div><h3>Lieferservice</h3><p>Bad Buchau und ${D.delivery.zones.reduce((n, z) => n + z.places.length, 0) - 1} weitere Orte in der Umgebung.</p></div></li>
        </ul>
      </div>
    </section>

    <section class="section gallery-section">
      <div class="container">
        <div class="section-head-row">
          <div>
            <p class="eyebrow">Aus unserer Küche</p>
            <h2 class="h-red">Frisch auf den Teller</h2>
          </div>
          <p class="fine gallery-note">Alle Fotos sind Beispiele.</p>
        </div>
        <div class="gallery">
          ${GALLERY.map(([img, alt, cat], i) => { const c = CATS.find((x) => x.id === cat); return `<a class="gallery-item${i === 0 ? " gallery-item-lg" : ""} reveal" href="${root}speisekarte/${c.slug}.html"><img src="${root}assets/images/${img}${i === 0 ? "" : "-sm"}.jpg" alt="${esc(alt)}" loading="lazy" decoding="async"><span class="gallery-cap">${esc(c.name)}${I.arrow}</span></a>`; }).join("\n          ")}
        </div>
      </div>
    </section>

    <section class="section delivery-teaser">
      <div class="container delivery-teaser-grid">
        <div class="reveal">
          <p class="eyebrow eyebrow-light">Lieferservice &amp; Abholung</p>
          <h2>Wir liefern in Bad Buchau und Umgebung</h2>
          <p>Lieferzeit je nach Entfernung 20–90 Minuten. Mindestbestellwert und Lieferkosten richten sich nach Ihrem Ort.</p>
          <a class="btn btn-accent" href="${root}lieferservice.html">Liefergebiete ansehen</a>
        </div>
        <ul class="zone-pills reveal" data-zone-pills></ul>
      </div>
    </section>

    <section class="section visit">
      <div class="container visit-grid">
        <div class="reveal">
          <p class="eyebrow">Öffnungszeiten &amp; Standort</p>
          <h2 class="h-red">Besuchen Sie uns</h2>
          <address class="address">${esc(R.name)}<br>${esc(R.street)}<br>${esc(R.zip)} ${esc(R.city)}</address>
          ${contactCards()}
        </div>
        <div class="reveal">${hoursCard()}</div>
      </div>
    </section>
${ctaBand(root)}`
}));

/* ===================== Speisekarte (komplett) ===================== */
built.push(page({
  file: "speisekarte/index.html", active: "speisekarte", dialog: true, bodyClass: "page-menu page-fullmenu",
  title: "Speisekarte · MINAR Küche Bad Buchau",
  desc: "Die komplette Speisekarte von MINAR Küche: Salate, Burger, Pizza, Döner, Nudeln, indische und pakistanische Gerichte, Desserts und Getränke.",
  body: (root) => `
    <section class="page-head page-head-cat">
      <div class="container">
        <h1 class="h-red">Speisekarte</h1>
        <form class="search" role="search" data-search-form>
          <label class="visually-hidden" for="q">Speisekarte durchsuchen</label>
          ${I.search}
          <input id="q" name="q" type="search" placeholder="z. B. Margherita, Lachs oder 96a" autocomplete="off" data-menu-search>
          <button type="button" class="search-clear" data-search-clear aria-label="Suche leeren" hidden>×</button>
        </form>
      </div>
    </section>
    <nav class="cat-nav" aria-label="Kategorien">
        <div class="container"><ul class="chips" data-scrollspy>
          ${CATS.map((x) => `<li><a class="chip" href="#${x.slug}">${esc(x.name)}</a></li>`).join("")}
        </ul></div>
      </nav>
    <section class="section section-tight">
      <div class="container">
        ${noscript}
        <div class="search-results" data-search-results aria-live="polite" hidden></div>
        <div class="full-menu" data-cat-overview>
          ${CATS.map((c, i) => `<section class="menu-cat" id="${c.slug}" aria-labelledby="h-${c.slug}">
            <header class="menu-cat-head">
              <div><h2 class="h-red" id="h-${c.slug}">${esc(c.name)}</h2>${c.desc ? `<p class="fine">${esc(c.desc)}</p>` : ""}</div>
              ${c.img ? `<img class="menu-cat-img" src="../assets/images/${c.img}-sm.jpg" alt="${esc(c.imgAlt || c.name)}" loading="lazy" decoding="async">` : ""}
            </header>
            <div class="menu-items" data-menu-list="${c.id}"></div>
          </section>`).join("\n          ")}
        </div>
        <div data-legend-slot></div>
      </div>
    </section>`
}));

/* ===================== Kategorieseiten ===================== */
CATS.forEach((c, i) => {
  const prev = CATS[(i - 1 + CATS.length) % CATS.length], next = CATS[(i + 1) % CATS.length];
  built.push(page({
    file: `speisekarte/${c.slug}.html`, active: "speisekarte", dialog: true, bodyClass: "page-menu page-category",
    title: `${c.name} · Speisekarte · MINAR Küche Bad Buchau`,
    desc: `${c.name} bei MINAR Küche in Bad Buchau – mit Preisen, Größen und Allergenkennzeichnung.`,
    body: () => `
    <section class="page-head page-head-cat">
      <div class="container">
        <nav class="breadcrumb" aria-label="Brotkrümelnavigation"><a href="index.html">${I.back}Speisekarte</a><span aria-hidden="true">/</span><span aria-current="page">${esc(c.name)}</span></nav>
        <div class="cat-head${c.img ? " has-img" : ""}">
          <div>
            <h1 class="h-red">${esc(c.name)}</h1>
            ${c.desc ? `<p class="lead">${esc(c.desc)}</p>` : ""}
            <form class="search search-sm" role="search" action="index.html" method="get">
          <label class="visually-hidden" for="q">Ganze Speisekarte durchsuchen</label>
          ${I.search}<input id="q" name="q" type="search" placeholder="Ganze Speisekarte durchsuchen …" autocomplete="off">
            </form>
          </div>
          ${c.img ? `<figure class="cat-head-img"><img src="../assets/images/${c.img}-sm.jpg" alt="${esc(c.imgAlt || c.name)}" width="720" height="540" decoding="async"><figcaption>Foto ist ein Beispiel.</figcaption></figure>` : ""}
        </div>
      </div>
    </section>
    <nav class="cat-nav" aria-label="Kategorien">
        <div class="container"><ul class="chips">
          ${CATS.map((x) => `<li><a class="chip" href="${x.slug}.html"${x.id === c.id ? ' aria-current="page"' : ""}>${esc(x.name)}</a></li>`).join("")}
        </ul></div>
      </nav>
    <section class="section section-tight">
      <div class="container">
        ${noscript}
        <div class="menu-items" data-menu-list="${c.id}"></div>
        <nav class="cat-pager" aria-label="Weitere Kategorien">
          <a href="${prev.slug}.html" class="cat-pager-prev">${I.back}<span><small>Vorherige</small>${esc(prev.name)}</span></a>
          <a href="index.html" class="cat-pager-all">Alle Kategorien</a>
          <a href="${next.slug}.html" class="cat-pager-next"><span><small>Nächste</small>${esc(next.name)}</span>${I.arrow}</a>
        </nav>
        <div data-legend-slot></div>
      </div>
    </section>`
  }));
});

/* ===================== Bestellen ===================== */
built.push(page({
  file: "bestellen.html", active: "bestellen", dialog: true, bodyClass: "page-order",
  title: "Bestellen · MINAR Küche Bad Buchau",
  desc: "Warenkorb und Bestellvorbereitung per WhatsApp – MINAR Küche Bad Buchau.",
  body: (root) => `${pageHead("Bestellen", "Ihre Bestellung", "Stellen Sie Ihre Bestellung zusammen und senden Sie sie als WhatsApp-Nachricht an uns.")}
    <section class="section section-tight">
      <div class="container order-grid">
${orderMainHtml(root)}
        <aside class="order-side">
          <div class="side-card">
            <h2 class="h-sm">Lieber direkt bestellen?</h2>
            <a class="contact-card" href="${TEL}"><span class="contact-ico">${I.phone}</span><span><small>Anrufen</small>${esc(R.phoneDisplay)}</span></a>
            <a class="contact-card" href="${WA}" target="_blank" rel="noopener"><span class="contact-ico">${I.wa}</span><span><small>WhatsApp</small>${esc(R.whatsappDisplay)}</span></a>
            <p class="sheet-status"><span class="status-dot" data-open-dot></span><span data-open-status-long></span></p>
          </div>
          <div class="side-card side-card-yellow">
            <h2 class="h-sm">Lieferkonditionen</h2>
            <p>Mindestbestellwert ab 15 € (Bad Buchau), Lieferkosten ab 1 €. Alle Orte auf der Seite <a href="${root}lieferservice.html">Lieferservice</a>.</p>
          </div>
        </aside>
      </div>
    </section>
    ${bonDialogHtml(root)}`
}));

/* ===================== Lieferservice ===================== */
built.push(page({
  file: "lieferservice.html", active: "lieferservice", bodyClass: "page-delivery",
  title: "Lieferservice & Abholung · MINAR Küche Bad Buchau",
  desc: "Liefergebiete, Mindestbestellwerte und Lieferkosten von MINAR Küche Bad Buchau sowie Informationen zur Abholung.",
  body: (root) => `${pageHead("Lieferservice &amp; Abholung", "So kommt Ihr Essen zu Ihnen", "Wir liefern nach Bad Buchau und in viele Orte der Umgebung – oder Sie holen Ihre Bestellung direkt bei uns ab.")}
    <section class="section section-tight">
      <div class="container">
        <div class="steps">
          <article class="step reveal"><span class="step-num">1</span><h2>Bestellen</h2><p>Telefonisch unter <a href="${TEL}">${esc(R.phoneDisplay)}</a>, per <a href="${WA}" target="_blank" rel="noopener">WhatsApp</a> oder über den <a href="${root}bestellen.html">Online-Warenkorb</a>.</p></article>
          <article class="step reveal"><span class="step-num">2</span><h2>Bestätigung abwarten</h2><p>Ihre Bestellung gilt erst als angenommen, wenn wir sie bestätigt haben.</p></article>
          <article class="step reveal"><span class="step-num">3</span><h2>Abholen oder liefern lassen</h2><p>Abholung in der ${esc(R.street)} oder Lieferung zu Ihnen nach Hause.</p></article>
        </div>
      </div>
    </section>
    <section class="section zones-section">
      <div class="container">
        <h2 class="h-red">Liefergebiete &amp; Konditionen</h2>
        <div class="table-card reveal" data-delivery-table></div>
        <ul class="delivery-notes" data-delivery-notes></ul>
      </div>
    </section>
    <section class="section">
      <div class="container visit-grid">
        <div>
          <h2 class="h-red">Bestell- und Abholzeiten</h2>
          <p>Bestellungen nehmen wir täglich außer dienstags ab ${D.hours.open} Uhr entgegen – für Lieferung und Abholung bis ${D.hours.orderUntil} Uhr. Die Lieferzeit beträgt je nach Entfernung 20–90 Minuten.</p>
          <p>Die Lieferung erfolgt ohne Teller, Besteck und Dekoration.</p>
          ${contactCards()}
        </div>
        <div>${hoursCard()}</div>
      </div>
    </section>
${ctaBand(root)}`
}));

/* ===================== Über uns ===================== */
built.push(page({
  file: "ueber-uns.html", active: "ueber-uns", bodyClass: "page-about",
  title: "Über uns · MINAR Küche Bad Buchau",
  desc: "MINAR Küche in Bad Buchau – Restaurant, Lieferservice und Abholung mit einer vielseitigen Speisekarte.",
  body: (root) => `${pageHead("Über uns", "Willkommen bei MINAR Küche", "Restaurant, Lieferservice und Abholung in der " + esc(R.street) + " in Bad Buchau.")}
    <section class="section section-tight">
      <div class="container about-grid">
        <div class="prose reveal">
          <p>MINAR Küche verbindet auf einer Karte, was viele gern essen: Salate, Burger und Fingerfood, Döner und überbackene Teller, Pizza und Partypizza, Nudelgerichte und Gnocchi, Schnitzel sowie Currys und Masala-Gerichte der indischen und pakistanischen Küche – dazu vegetarische Gerichte, Desserts und Getränke.</p>
          <p>Sie können bei uns im Restaurant essen, Ihre Bestellung abholen oder sich beliefern lassen. Unsere Karte sagt dazu: <em>„Bitte bedenken Sie, wir bereiten alle Speisen frisch für Sie zu.“</em></p>
        </div>
        <div class="about-photos reveal">
          <figure><img src="${root}assets/images/gastraum-sm.jpg" alt="Gastraum von MINAR Küche mit Holztischen und Stühlen" loading="lazy" decoding="async"><figcaption>Unser Gastraum</figcaption></figure>
          <figure><img src="${root}assets/images/theke-sm.jpg" alt="Theke von MINAR Küche mit Getränkekühlschrank und Speisekartentafel" loading="lazy" decoding="async"><figcaption>Theke &amp; Abholung</figcaption></figure>
        </div>
      </div>
    </section>
${ctaBand(root)}`
}));

/* ===================== Kontakt ===================== */
built.push(page({
  file: "kontakt.html", active: "kontakt", bodyClass: "page-contact",
  title: "Kontakt & Anfahrt · MINAR Küche Bad Buchau",
  desc: "Adresse, Telefon, WhatsApp und Öffnungszeiten von MINAR Küche in Bad Buchau.",
  body: (root) => `${pageHead("Kontakt &amp; Anfahrt", "So erreichen Sie uns")}
    <section class="section section-tight">
      <div class="container visit-grid">
        <div>
          <address class="address address-lg"><strong>${esc(R.name)}</strong><br>${esc(R.street)}<br>${esc(R.zip)} ${esc(R.city)}</address>
          ${contactCards()}
          <p>E-Mail: <a href="mailto:${esc(R.email)}">${esc(R.email)}</a> · Fax: ${esc(R.fax)}</p>
          <p>Bestellungen nehmen wir für Lieferung und Abholung bis ${D.hours.orderUntil} Uhr an – telefonisch, per WhatsApp oder über unseren <a href="${root}bestellen.html">Online-Warenkorb</a>.</p>
        </div>
        <div>${hoursCard()}</div>
      </div>
    </section>
    ${reviewOk ? `<section class="section section-tight review-section">
      <div class="container">
        <div class="review-card reveal">
          <div>
            <h2>Wie hat es Ihnen bei MINAR gefallen?</h2>
            <p>Wir freuen uns über Ihre ehrliche Bewertung auf Google.</p>
          </div>
          <a class="btn btn-accent btn-lg" href="${esc(REVIEW)}" target="_blank" rel="noopener noreferrer">Jetzt auf Google bewerten</a>
        </div>
      </div>
    </section>` : `<!-- Google-Bewertung: ausgeblendet, bis restaurant.googleReviewUrl in assets/js/menu-data.js gesetzt ist -->`}
${ctaBand(root)}`
}));

/* ===================== Rechtliches ===================== */
const money = (n) => n.toFixed(2).replace(".", ",") + "\u00a0€";
/* ===================== Bestellinformationen ===================== */
built.push(page({
  file: "bestellinformationen.html", active: "bestellinfo", bodyClass: "page-legal",
  title: "Bestellinformationen · MINAR Küche Bad Buchau",
  desc: "So funktioniert die Bestellung bei MINAR Küche: Ablauf, Vertragsschluss, Liefergebiete, Barzahlung, Lieferzeiten.",
  body: (root) => {
    let n = 0; const h = (t, id) => `<h2${id ? ` id="${id}"` : ""}>${++n}. ${t}</h2>`;
    const zoneRows = D.delivery.zones.map((z) => `<tr><td>${z.places.map(esc).join(", ")}</td><td>${money(z.minOrder)}</td><td>${money(z.fee)}</td></tr>`).join("");
    return `${pageHead("Rechtliches", "Bestellinformationen", "Alles Wichtige zu Ihrer Bestellung bei MINAR Küche – vom Warenkorb bis zur Übergabe.")}
    <section class="section section-tight"><div class="container prose legal">
      <p class="legal-toc">Weitere Informationen: <a href="${root}widerruf.html">Widerruf &amp; Verbraucherrechte</a> · <a href="${root}datenschutz.html">Datenschutzerklärung</a> · <a href="${root}impressum.html">Impressum</a></p>

      ${h("Ihr Vertragspartner")}
      <p>${esc(R.owner)}, Einzelunternehmer, handelnd unter ${esc(R.name)}, ${esc(R.street)}, ${esc(R.zip)} ${esc(R.city)}. Telefon <a href="${TEL}">${esc(R.phoneDisplay)}</a>, E-Mail <a href="mailto:${esc(R.email)}">${esc(R.email)}</a>. Weitere Angaben im <a href="${root}impressum.html">Impressum</a>.</p>

      ${h("Ablauf Ihrer Bestellung", "ablauf")}
      <ol>
        <li><strong>Auswählen:</strong> Sie wählen in der Speisekarte Gerichte und Getränke und legen bei Bedarf Größe, Soßen, Beläge, Extras und einen Hinweis fest.</li>
        <li><strong>Warenkorb prüfen:</strong> Im Warenkorb sehen Sie alle Positionen mit Einzel- und Gesamtpreisen und können Mengen ändern, Positionen bearbeiten oder entfernen.</li>
        <li><strong>Angaben machen:</strong> Sie wählen Abholung oder Lieferung, geben Name und Telefonnummer, bei Lieferung Lieferort und Adresse sowie eine Wunschzeit an.</li>
        <li><strong>Bestellübersicht kontrollieren:</strong> Die Übersicht zeigt Ihre Bestellreferenz, alle Angaben und Positionen, Warenwert, Liefergebühr, Getränkepfand und Gesamtbetrag. Mit „Zurück und ändern“ können Sie alles korrigieren.</li>
        <li><strong>„Weiter zu WhatsApp“:</strong> Dieser Button öffnet WhatsApp mit Ihrer vorbereiteten Bestellnachricht an ${esc(R.whatsappDisplay)}. Dabei wird noch nichts an uns gesendet.</li>
        <li><strong>Absenden in WhatsApp:</strong> Erst wenn Sie die Nachricht in WhatsApp selbst absenden, wird Ihre Bestellung an uns übermittelt.</li>
        <li><strong>Prüfung und Annahme:</strong> Wir prüfen Ihre Bestellung und nehmen sie ausdrücklich per WhatsApp-Antwort an – oder melden uns, falls etwas nicht möglich ist.</li>
        <li><strong>Übergabe und Bezahlung:</strong> Sie holen Ihre Bestellung ab oder wir liefern sie. Bezahlt wird bar bei Abholung oder Lieferung.</li>
      </ol>
      <p>Die Website selbst nimmt keine Bestellungen entgegen und speichert keine Bestellungen; sie bereitet nur die WhatsApp-Nachricht vor.</p>

      ${h("Vertragsschluss", "vertragsschluss")}
      <p>Die Darstellung der Speisen und Getränke auf dieser Website ist noch kein verbindliches Angebot von uns. Mit dem Absenden der vorbereiteten Nachricht in WhatsApp geben Sie nach dem vorgesehenen Bestellmodell eine verbindliche, zahlungspflichtige Bestellung ab.</p>
      <p>Ein Vertrag kommt erst zustande, wenn wir Ihre Bestellung <strong>ausdrücklich per WhatsApp annehmen</strong>. Ohne diese Annahme kommt kein Vertrag zustande; Schweigen gilt nicht als Annahme. Wir können eine Bestellung auch ablehnen, zum Beispiel wenn ein Artikel nicht verfügbar ist oder die Lieferadresse außerhalb unseres Liefergebiets liegt.</p>

      ${h("Eingangs- und Vertragsbestätigung", "bestaetigung")}
      <p>Eine automatische Eingangsbestätigung gibt es nicht, weil die Website keine Daten an uns sendet. Ob Ihre Nachricht zugestellt wurde, zeigt Ihnen WhatsApp an. Wir antworten Ihnen persönlich im selben Chat: Diese Antwort enthält die Annahme Ihrer Bestellung und die bestätigte Abhol- oder Lieferzeit. Ihre Bestellnachricht und unsere Antwort bleiben in Ihrem WhatsApp-Chat gespeichert.</p>

      ${h("Korrekturen vor dem Absenden")}
      <p>Bis zum Absenden in WhatsApp können Sie jederzeit alles ändern: im Warenkorb (Menge, „Ändern“, „Entfernen“), bei Ihren Angaben und über „Zurück und ändern“ in der Bestellübersicht. Auch die vorbereitete Nachricht in WhatsApp sehen Sie vor dem Absenden vollständig.</p>

      ${h("Vertragssprache und Vertragstext")}
      <p>Vertragssprache ist Deutsch. Die Website speichert keine Bestellungen. Ihre Bestellung ist vollständig in der WhatsApp-Nachricht enthalten, die in Ihrem Chat mit uns erhalten bleibt. Die Bestellübersicht können Sie vor dem Absenden über „Übersicht drucken / als PDF speichern“ sichern.</p>

      ${h("Preise", "preise")}
      <p>Alle Preise sind Endpreise in Euro inklusive der gesetzlichen Umsatzsteuer. Zusätzlich und getrennt ausgewiesen werden:</p>
      <ul>
        <li><strong>Getränkepfand:</strong> 0,25 € je pfandpflichtigem Getränk (bei der jeweiligen Sorte in der Speisekarte angegeben),</li>
        <li><strong>Liefergebühr:</strong> je nach Lieferort, siehe Tabelle.</li>
      </ul>
      <p>Die Bestellübersicht ist keine Rechnung.</p>

      ${h("Liefergebiete und Mindestbestellwerte", "liefergebiete")}
      <div class="table-wrap"><table class="legal-table">
        <thead><tr><th>Lieferort</th><th>Mindestbestellwert</th><th>Liefergebühr</th></tr></thead>
        <tbody>${zoneRows}</tbody>
      </table></div>
      <p>Der Mindestbestellwert bezieht sich auf den Warenwert; Getränkepfand und Liefergebühr zählen nicht dazu. Online bestellen können Sie eine Lieferung nur in die aufgeführten Orte und erst, wenn der Mindestbestellwert erreicht ist. Für andere Orte fragen Sie bitte telefonisch an. Die Lieferung erfolgt ohne Teller, Besteck und Dekoration.</p>

      ${h("Bezahlung", "zahlung")}
      <p><strong>Bezahlt wird ausschließlich bar</strong> bei Abholung oder bei Lieferung. Eine Onlinezahlung, Kartenzahlung über die Website oder Vorkasse gibt es nicht.</p>

      ${h("Bestellzeiten", "bestellzeiten")}
      <p>Bestellungen nehmen wir täglich außer dienstags ab ${D.hours.open} Uhr an – für Lieferung und Abholung bis ${D.hours.orderUntil} Uhr. Außerhalb dieser Zeiten ist die Online-Bestellung gesperrt; Vorbestellungen für spätere Tage sind nicht möglich.</p>

      ${h("Frische Zubereitung, Lieferzeit und Wunschzeit", "lieferzeit")}
      <p>${FRESH_TEXT}</p>
      <p><strong>Wunschzeit:</strong> Bei der Bestellung können Sie „so schnell wie möglich“ oder eine Uhrzeit am selben Tag wählen (frühestens 30 Minuten nach der Bestellung, in 15-Minuten-Schritten). Das ist ein Wunsch, keine zugesagte Zeit.</p>
      <p><strong>Bestätigte Zeit:</strong> Die verbindliche Abhol- oder Lieferzeit teilen wir Ihnen mit der Annahme Ihrer Bestellung per WhatsApp mit.</p>

      ${h("Wesentliche Änderungen und Verzögerungen", "aenderungen")}
      <p><strong>Vor der Annahme:</strong> Können wir Ihre Bestellung nur verändert ausführen – etwa weil ein Artikel nicht verfügbar ist, sich der Preis ändern würde oder die gewünschte Zeit deutlich nicht einzuhalten ist –, nehmen wir sie nicht einfach an, sondern teilen Ihnen die Änderung mit. Die Bestellung wird dann nur ausgeführt, wenn Sie den geänderten Bedingungen ausdrücklich zustimmen.</p>
      <p><strong>Nach der Annahme:</strong> Kommt es zu einer Verzögerung, informieren wir Sie per WhatsApp oder telefonisch.</p>
      <p><strong>Änderungswünsche von Ihnen</strong> nach dem Absenden richten Sie bitte per Antwort im WhatsApp-Chat oder telefonisch unter <a href="${TEL}">${esc(R.phoneDisplay)}</a> an uns. Sie gelten erst, wenn wir sie bestätigen.</p>

      ${h("Allergene und Zusatzstoffe")}
      <p>Allergene und Zusatzstoffe stehen bei jedem Gericht in der <a href="${root}speisekarte/index.html">Speisekarte</a>. Bei Fragen zu Allergien sprechen Sie uns bitte vor der Bestellung an.</p>

      ${h("Widerruf und Verbraucherrechte")}
      <p>Informationen zum Widerrufsrecht, zu den gesetzlichen Ausnahmen und zur Mängelhaftung finden Sie auf der Seite <a href="${root}widerruf.html">Widerruf &amp; Verbraucherrechte</a>.</p>

      <p class="fine">Stand: 16. November 2026</p>
    </div></section>`;
  }
}));

/* ===================== Widerruf & Verbraucherrechte ===================== */
built.push(page({
  file: "widerruf.html", active: "widerruf", bodyClass: "page-legal",
  title: "Widerruf & Verbraucherrechte · MINAR Küche Bad Buchau",
  desc: "Widerrufsrecht, gesetzliche Ausnahmen, Muster-Widerrufsformular und Mängelhaftung bei MINAR Küche.",
  body: (root) => `${pageHead("Rechtliches", "Widerruf & Verbraucherrechte", "Ihre Rechte bei Bestellungen über unsere Website und WhatsApp.")}
    <section class="section section-tight"><div class="container prose legal">
      <p class="legal-toc">Siehe auch: <a href="${root}bestellinformationen.html">Bestellinformationen</a> · <a href="${root}impressum.html">Impressum</a></p>

      <h2>1. Überblick</h2>
      <p>Verbraucherinnen und Verbrauchern steht bei Verträgen, die über Fernkommunikationsmittel wie WhatsApp geschlossen werden, grundsätzlich ein gesetzliches Widerrufsrecht zu. Für viele unserer Artikel besteht dieses Recht jedoch nach dem Gesetz <strong>nicht</strong>. Welche Regel gilt, hängt vom einzelnen Artikel ab:</p>
      <ul>
        <li><strong>Frisch zubereitete Speisen</strong> (z. B. Döner, Pizza, Burger, Salate, Beilagen, Dips): kein Widerrufsrecht – siehe Abschnitt 2.</li>
        <li><strong>Getränke in verschlossenen Flaschen oder Dosen:</strong> gesetzliches Widerrufsrecht nach der Widerrufsbelehrung in Abschnitt 3 – soweit nicht im Einzelfall eine gesetzliche Ausnahme greift.</li>
      </ul>

      <h2>2. Gesetzliche Ausnahmen vom Widerrufsrecht</h2>
      <p>Das Widerrufsrecht besteht nach § 312g Abs. 2 BGB unter anderem nicht bei Verträgen</p>
      <ul>
        <li>zur Lieferung von Waren, die nicht vorgefertigt sind und für deren Herstellung eine individuelle Auswahl oder Bestimmung durch den Verbraucher maßgeblich ist oder die eindeutig auf die persönlichen Bedürfnisse des Verbrauchers zugeschnitten sind (Nr. 1),</li>
        <li>zur Lieferung von Waren, die schnell verderben können oder deren Verfallsdatum schnell überschritten würde (Nr. 2).</li>
      </ul>
      <p>Unsere Speisen werden erst nach Ihrer Bestellung frisch und nach Ihrer Auswahl (Größe, Soßen, Beläge, Extras, Hinweise) zubereitet und sind zum sofortigen Verzehr bestimmt. Für sie besteht daher kein Widerrufsrecht.</p>

      <h2>3. Widerrufsbelehrung für Getränke in verschlossenen Flaschen und Dosen</h2>
      <div class="legal-box">
        <h3>Widerrufsrecht</h3>
        <p>Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen.</p>
        <p>Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag, an dem Sie oder ein von Ihnen benannter Dritter, der nicht der Beförderer ist, die Waren in Besitz genommen haben bzw. hat.</p>
        <p>Um Ihr Widerrufsrecht auszuüben, müssen Sie uns (${esc(R.owner)}, ${esc(R.name)}, ${esc(R.street)}, ${esc(R.zip)} ${esc(R.city)}, Telefon ${esc(R.phoneDisplay)}, E-Mail ${esc(R.email)}) mittels einer eindeutigen Erklärung (z. B. ein mit der Post versandter Brief oder eine E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren. Sie können dafür das beigefügte Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist.</p>
        <p>Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden.</p>
        <h3>Folgen des Widerrufs</h3>
        <p>Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, einschließlich der Lieferkosten (mit Ausnahme der zusätzlichen Kosten, die sich daraus ergeben, dass Sie eine andere Art der Lieferung als die von uns angebotene, günstigste Standardlieferung gewählt haben), unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns eingegangen ist. Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart; in keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte berechnet.</p>
        <p>Wir können die Rückzahlung verweigern, bis wir die Waren wieder zurückerhalten haben oder bis Sie den Nachweis erbracht haben, dass Sie die Waren zurückgesandt haben, je nachdem, welches der frühere Zeitpunkt ist.</p>
        <p>Sie haben die Waren unverzüglich und in jedem Fall spätestens binnen vierzehn Tagen ab dem Tag, an dem Sie uns über den Widerruf dieses Vertrags unterrichten, an uns zurückzusenden oder zu übergeben. Die Frist ist gewahrt, wenn Sie die Waren vor Ablauf der Frist von vierzehn Tagen absenden. Sie können die Waren auch persönlich bei uns in ${esc(R.street)}, ${esc(R.zip)} ${esc(R.city)} abgeben.</p>
        <p>Sie tragen die unmittelbaren Kosten der Rücksendung der Waren.</p>
        <p>Sie müssen für einen etwaigen Wertverlust der Waren nur aufkommen, wenn dieser Wertverlust auf einen zur Prüfung der Beschaffenheit, Eigenschaften und Funktionsweise der Waren nicht notwendigen Umgang mit ihnen zurückzuführen ist.</p>
      </div>

      <h2>4. Muster-Widerrufsformular</h2>
      <div class="legal-box">
        <p>(Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)</p>
        <ul class="form-lines">
          <li>An ${esc(R.owner)}, ${esc(R.name)}, ${esc(R.street)}, ${esc(R.zip)} ${esc(R.city)}, E-Mail: ${esc(R.email)}:</li>
          <li>Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über den Kauf der folgenden Waren (*)/die Erbringung der folgenden Dienstleistung (*)</li>
          <li>Bestellt am (*)/erhalten am (*)</li>
          <li>Name des/der Verbraucher(s)</li>
          <li>Anschrift des/der Verbraucher(s)</li>
          <li>Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier)</li>
          <li>Datum</li>
        </ul>
        <p>(*) Unzutreffendes streichen.</p>
      </div>

      <h2>5. Gesetzliche Mängelhaftung</h2>
      <p>Es gilt das gesetzliche Mängelhaftungsrecht. Sollte mit Ihrer Bestellung etwas nicht stimmen – etwa ein falsches oder fehlendes Gericht –, melden Sie sich bitte möglichst sofort telefonisch unter <a href="${TEL}">${esc(R.phoneDisplay)}</a> oder per WhatsApp, damit wir schnell eine Lösung finden.</p>

      <p class="fine">Stand: 16. November 2026</p>
    </div></section>`
}));

built.push(page({
  file: "impressum.html", active: "impressum", bodyClass: "page-legal",
  title: "Impressum · MINAR Küche Bad Buchau", desc: "Impressum von MINAR Küche Bad Buchau.",
  body: () => `${pageHead("Rechtliches", "Impressum")}
    <section class="section section-tight"><div class="container prose legal">
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>${esc(R.owner)}<br>Einzelunternehmer, handelnd unter ${esc(R.name)}<br>${esc(R.street)}<br>${esc(R.zip)} ${esc(R.city)}<br>Deutschland</p>
      <h2>Kontakt</h2><p>Telefon: <a href="${TEL}">${esc(R.phoneDisplay)}</a><br>E-Mail: <a href="mailto:${esc(R.email)}">${esc(R.email)}</a></p>
      <h2>Umsatzsteuer-Identifikationsnummer</h2><p>${esc(R.vatId)}</p>
      <h2>Webdesign</h2><p><a href="https://braeuer.digital" target="_blank" rel="noopener">Bräuer.Digital</a></p>
    </div></section>`
}));
built.push(page({
  file: "datenschutz.html", active: "datenschutz", bodyClass: "page-legal",
  title: "Datenschutz · MINAR Küche Bad Buchau", desc: "Datenschutzerklärung von MINAR Küche Bad Buchau.",
  body: () => {
    let n = 0; const h = (t) => `<h2>${++n}. ${t}</h2>`;
    return `${pageHead("Rechtliches", "Datenschutzerklärung")}
    <section class="section section-tight"><div class="container prose legal">
      <p>Mit dieser Datenschutzerklärung informieren wir Sie darüber, welche personenbezogenen Daten beim Besuch dieser Website sowie bei einer Kontaktaufnahme oder Bestellanfrage verarbeitet werden. Personenbezogene Daten sind alle Informationen, die sich auf eine identifizierte oder identifizierbare Person beziehen.</p>

      ${h("Verantwortlicher")}
      <p>Verantwortlich im Sinne von Art. 4 Nr. 7 DSGVO ist:<br>${esc(R.owner)} (Einzelunternehmer, handelnd unter ${esc(R.name)})<br>${esc(R.street)}, ${esc(R.zip)} ${esc(R.city)}, Deutschland<br>Telefon: <a href="${TEL}">${esc(R.phoneDisplay)}</a><br>E-Mail: <a href="mailto:${esc(R.email)}">${esc(R.email)}</a></p>

      ${h("Hosting über Cloudflare Pages und technische Zugriffsdaten")}
      <p>Diese Website ist eine rein statische Website. Sie wird über den Dienst Cloudflare Pages der Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, USA, bereitgestellt. Beim Aufruf der Website verarbeitet Cloudflare technisch notwendige Daten, damit die Seiten ausgeliefert und vor Angriffen geschützt werden können. Dazu gehören insbesondere Ihre IP-Adresse, Datum und Uhrzeit des Zugriffs, die aufgerufene Seite oder Datei, die übertragene Datenmenge, der Browsertyp und das Betriebssystem, die zuvor besuchte Seite (Referrer) sowie technische Statusinformationen.</p>
      <p>Zweck der Verarbeitung ist die sichere und stabile Bereitstellung der Website. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes Interesse liegt in einem technisch fehlerfreien und sicheren Betrieb. Cloudflare verarbeitet die Daten als Dienstleister in unserem Auftrag (Art. 28 DSGVO). Die Speicherdauer der Protokolldaten richtet sich nach den Vorgaben von Cloudflare; wir selbst werten diese Daten nicht zur Analyse oder zu Werbezwecken aus und führen sie nicht mit anderen Daten zusammen.</p>
      <p>Cloudflare betreibt ein weltweites Servernetz; eine Verarbeitung von Daten in den USA oder anderen Drittländern ist daher möglich. Cloudflare, Inc. ist nach dem EU-U.S. Data Privacy Framework zertifiziert. Für die USA besteht damit ein Angemessenheitsbeschluss der EU-Kommission (Art. 45 DSGVO); ergänzend verwendet Cloudflare Standardvertragsklauseln der EU-Kommission (Art. 46 DSGVO). Weitere Informationen: <a href="https://www.cloudflare.com/de-de/privacypolicy/" target="_blank" rel="noopener">Datenschutzerklärung von Cloudflare</a>.</p>
      <p>Die Verbindung zur Website ist per HTTPS verschlüsselt. Bitte beachten Sie, dass sich Sicherheitsrisiken bei der Datenübertragung im Internet nie vollständig ausschließen lassen.</p>

      ${h("Keine Cookies, kein Tracking, keine externen Inhalte")}
      <p>Diese Website setzt keine Cookies, verwendet keine Analyse-, Werbe- oder Trackingdienste und lädt keine Schriften, Karten, Videos oder Skripte von fremden Servern nach. Alle Inhalte werden direkt mit der Website ausgeliefert.</p>

      ${h("Warenkorb – Speicherung in Ihrem Browser")}
      <p>Damit Ihre Auswahl beim Wechsel zwischen den Seiten erhalten bleibt, speichert die Website Daten ausschließlich lokal in Ihrem Browser. Diese Daten werden nicht automatisch an uns oder an Dritte übertragen.</p>
      <ul>
        <li><strong>Warenkorb</strong> (localStorage, Schlüssel „minar-cart-v4“): ausgewählte Gerichte, Mengen, Varianten, Extras und Hinweise zum Gericht, der Zeitpunkt der letzten Änderung sowie eine zufällig erzeugte Bestellreferenz (Jahr, Monat und acht Zufallszeichen – ohne Bezug zu Name, Telefonnummer oder IP-Adresse), die Ihrer Bestellanfrage zur Zuordnung dient. Der Warenkorb wird spätestens 12 Stunden nach der letzten Änderung beim nächsten Seitenaufruf automatisch gelöscht, außerdem sofort, wenn Sie ihn leeren.</li>
        <li><strong>Ihre Angaben im Bestellformular</strong> (sessionStorage, Schlüssel „minar-form-v4“): Name, Telefonnummer, Bestellart, Lieferort, Lieferadresse mit Adresszusatz und Anmerkung. Diese Angaben bleiben nur in dem geöffneten Browser-Tab erhalten und werden gelöscht, sobald Sie den Tab bzw. Browser schließen, „Warenkorb und Angaben löschen“ oder „Neue Bestellung beginnen“ wählen.</li>
      </ul>
      <p>Die Speicherung ist für den von Ihnen gewünschten Warenkorb unbedingt erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG). Soweit dabei personenbezogene Daten verarbeitet werden, ist Rechtsgrundlage Art. 6 Abs. 1 lit. b DSGVO (Vorbereitung einer von Ihnen gewünschten Bestellung). Sie können die Daten zusätzlich jederzeit über die Einstellungen Ihres Browsers löschen.</p>

      ${h("Bestellung über WhatsApp")}
      <p>Über den Warenkorb können Sie Gerichte auswählen, Abholung oder Lieferung wählen, eine Wunschzeit angeben und eine Bestellübersicht prüfen. Mit „Weiter zu WhatsApp“ öffnet sich WhatsApp bzw. WhatsApp Web mit einer vorbereiteten Nachricht an unsere WhatsApp-Nummer ${esc(R.whatsappDisplay)}. Die Bestell- und Kontaktangaben sind dabei im aufgerufenen Link enthalten und werden <strong>bereits beim Öffnen des Links</strong> an WhatsApp übergeben. An uns übermittelt wird die Nachricht erst, wenn Sie sie in WhatsApp selbst absenden.</p>
      <p>Senden Sie uns die Nachricht, verarbeiten wir die darin enthaltenen Angaben (insbesondere Bestellreferenz, Name, Telefonnummer, bestellte Gerichte, Bestellart, Lieferadresse, Wunschzeit und Anmerkungen), um Ihre Anfrage zu prüfen, die Bestellung individuell zu bestätigen oder abzulehnen und sie auszuführen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO; bei allgemeinen Anfragen Art. 6 Abs. 1 lit. f DSGVO (Interesse an der Beantwortung von Anfragen). Auf der Website werden keine Zahlungsdaten verarbeitet.</p>
      <p>Bei der Nutzung von WhatsApp werden Daten auch durch den Anbieter, die WhatsApp Ireland Limited (Irland), verarbeitet. Dabei kann eine Übermittlung in Drittländer, insbesondere in die USA, stattfinden. Die Muttergesellschaft Meta Platforms, Inc. ist nach dem EU-U.S. Data Privacy Framework zertifiziert. Einzelheiten finden Sie in der <a href="https://www.whatsapp.com/legal/privacy-policy-eea" target="_blank" rel="noopener">Datenschutzrichtlinie von WhatsApp</a>. Wenn Sie WhatsApp nicht nutzen möchten, können Sie uns gerne telefonisch unter <a href="${TEL}">${esc(R.phoneDisplay)}</a> erreichen.</p>

      ${h("Kontakt per Telefon und E-Mail")}
      <p>Wenn Sie uns anrufen oder eine E-Mail schreiben, verarbeiten wir die von Ihnen mitgeteilten Daten (z. B. Name, Telefonnummer, E-Mail-Adresse, Inhalt Ihres Anliegens, Bestell- und Lieferangaben), soweit dies zur Bearbeitung erforderlich ist. Die Telefon- und E-Mail-Links auf der Website öffnen lediglich die entsprechende Anwendung auf Ihrem Gerät; die Website selbst betreibt kein Kontaktformular. Unser E-Mail-Postfach wird bei Google (Gmail, Google Ireland Limited, Irland) geführt; E-Mails werden daher auch von Google verarbeitet. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO bei Anfragen im Zusammenhang mit einer Bestellung, im Übrigen Art. 6 Abs. 1 lit. f DSGVO.</p>

      ${h("Link zu Google Maps")}
      <p>Die Website bindet keine Karte ein. Erst wenn Sie auf „In Google Maps öffnen“ klicken, wird Google Maps (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland) in einem neuen Fenster aufgerufen. Ab dann gelten die <a href="https://policies.google.com/privacy?hl=de" target="_blank" rel="noopener">Datenschutzhinweise von Google</a>.</p>
${reviewOk ? `
      ${h("Link zur Google-Bewertung")}
      <p>Über „Jetzt auf Google bewerten“ gelangen Sie zum Google-Unternehmensprofil von ${esc(R.name)}. Der Link öffnet eine Seite von Google (Google Ireland Limited) in einem neuen Fenster; vorher werden keine Daten an Google übermittelt. Ob und wie Sie eine Bewertung abgeben, entscheiden Sie selbst. Für die Verarbeitung auf den Seiten von Google gelten die <a href="https://policies.google.com/privacy?hl=de" target="_blank" rel="noopener">Datenschutzhinweise von Google</a>.</p>` : ""}

      ${h("Empfänger der Daten")}
      <p>Personenbezogene Daten geben wir nur weiter, soweit dies für den Betrieb der Website, die Kommunikation, die Bearbeitung und Ausführung Ihrer Bestellung oder zur Erfüllung gesetzlicher Pflichten erforderlich ist. Empfänger können insbesondere sein: der Hostinganbieter Cloudflare, die Kommunikationsdienste WhatsApp und Google (E-Mail), unsere Mitarbeitenden im Rahmen der Bestellbearbeitung und Lieferung, unsere Steuerberatung sowie – im gesetzlich vorgeschriebenen Umfang – Behörden. Eine Weitergabe zu Werbezwecken findet nicht statt.</p>

      ${h("Speicherdauer")}
      <p>Wir speichern personenbezogene Daten nur so lange, wie es für die genannten Zwecke erforderlich ist. Daten aus Bestellanfragen löschen wir, sobald sie für die Abwicklung und etwaige Rückfragen nicht mehr benötigt werden, es sei denn, gesetzliche Aufbewahrungspflichten (insbesondere nach Handels- und Steuerrecht für Buchungsbelege) stehen dem entgegen. Die im Browser gespeicherten Daten werden wie in Abschnitt 4 beschrieben gelöscht.</p>

      ${h("Bereitstellung der Daten")}
      <p>Für den bloßen Besuch der Website müssen Sie keine Angaben machen. Für eine Bestellanfrage benötigen wir Ihren Namen, eine Telefonnummer für Rückfragen und bei Lieferung die Lieferadresse; ohne diese Angaben können wir die Bestellung nicht bearbeiten. Eine automatisierte Entscheidungsfindung einschließlich Profiling (Art. 22 DSGVO) findet nicht statt.</p>

      ${h("Ihre Rechte")}
      <p>Sie haben im Rahmen der gesetzlichen Voraussetzungen das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16 DSGVO), Löschung (Art. 17 DSGVO), Einschränkung der Verarbeitung (Art. 18 DSGVO), Datenübertragbarkeit (Art. 20 DSGVO) sowie auf Widerspruch (Art. 21 DSGVO). Wenden Sie sich dazu einfach an die oben genannten Kontaktdaten.</p>
      <p><strong>Widerspruchsrecht:</strong> Verarbeiten wir Daten auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO, können Sie dieser Verarbeitung aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit widersprechen (Art. 21 Abs. 1 DSGVO).</p>
      <p>Sie haben außerdem das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren (Art. 77 DSGVO). Für uns zuständig ist: Der Landesbeauftragte für den Datenschutz und die Informationsfreiheit Baden-Württemberg, Heilbronner Straße 35, 70191 Stuttgart, <a href="https://www.baden-wuerttemberg.datenschutz.de/" target="_blank" rel="noopener">www.baden-wuerttemberg.datenschutz.de</a>.</p>

      ${h("Aktualität dieser Datenschutzerklärung")}
      <p>Wir passen diese Datenschutzerklärung an, wenn sich die Funktionen der Website, eingesetzte Dienste oder rechtliche Vorgaben ändern.</p>
      <p class="fine">Stand: 11. November 2026</p>
    </div></section>`;
  }
}));

/* ===================== 404 ===================== */
/* Cloudflare Pages liefert /404.html bei unbekannten Pfaden aus. Absolute Pfade, weil die Seite
   unter beliebiger Tiefe erscheinen kann – Domain-Stamm (Cloudflare) vorausgesetzt. */
{
  const f = page({
    file: "404.html", active: "404", bodyClass: "page-404",
    title: "Seite nicht gefunden · MINAR Küche Bad Buchau", desc: "Diese Seite gibt es nicht.",
    body: (root) => `${pageHead("Fehler 404", "Diese Seite gibt es leider nicht", "Vielleicht hilft Ihnen einer dieser Wege weiter:")}
    <section class="section section-tight"><div class="container">
      <div class="cta-actions">
        <a class="btn btn-primary btn-lg" href="${root}index.html">Zur Startseite</a>
        <a class="btn btn-accent btn-lg" href="${root}speisekarte/index.html">Zur Speisekarte</a>
      </div>
    </div></section>`
  });
  const out = path.join(ROOT, f);
  fs.writeFileSync(out, fs.readFileSync(out, "utf8").replace(/(href|src)="(?!https?:|mailto:|tel:|#|\/)/g, '$1="/'));
  built.push(f);
}

console.log(`${built.length} Seiten erzeugt:\n  ` + built.join("\n  "));
