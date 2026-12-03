/* Funil · rastreamento próprio (sem cookies de terceiros).
   Uso em qualquer página:  <script src="https://SEU-SITE/js/funil.js" data-pagina="vendas" defer></script>
   API: Funil.track(evento, dados) · Funil.setLead(id) · Funil.leadId() · Funil.utm() · Funil.visitor()
   Visitante anônimo = id aleatório guardado no aparelho. Nenhum dado pessoal vai nos eventos. */
(function () {
  "use strict";
  if (window.Funil) return;
  var me = document.currentScript;
  var CFG = window.SITE_CFG || {};
  var API = CFG.funilApi || "https://xklbfpmpfpqwrnnbcgyk.supabase.co/functions/v1/funil";
  var PAGINA = (me && me.getAttribute("data-pagina")) || window.FUNIL_PAGINA || "site";
  var LS = "funil:";

  function get(k) { try { return localStorage.getItem(LS + k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(LS + k, v); } catch (e) {} }
  function rid() {
    var a = new Uint8Array(12);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
  }
  var visitor = get("v"); if (!visitor) { visitor = "v" + rid(); set("v", visitor); }
  var session; try { session = sessionStorage.getItem(LS + "s"); if (!session) { session = "s" + rid(); sessionStorage.setItem(LS + "s", session); } } catch (e) { session = "s" + rid(); }

  // UTM: primeira origem fica guardada (first touch); uma nova campanha na URL substitui.
  var p = new URLSearchParams(location.search), u = {}, any = false;
  ["source", "medium", "campaign", "content", "term"].forEach(function (k) { var v = p.get("utm_" + k); if (v) { u[k] = v.slice(0, 120); any = true; } });
  if (p.get("ref")) { u.ref = p.get("ref").slice(0, 60); any = true; }
  if (p.get("fbclid")) { u.fbclid = "1"; any = true; }
  if (p.get("gclid")) { u.gclid = "1"; any = true; }
  if (!any && document.referrer && !sameSite(document.referrer) && !get("utm")) {
    try { var h = new URL(document.referrer).hostname.replace(/^www\./, ""); u.source = /instagram/.test(h) ? "instagram" : /facebook|fb\./.test(h) ? "facebook" : /google/.test(h) ? "google" : /youtube/.test(h) ? "youtube" : h; u.medium = "referral"; any = true; } catch (e) {}
  }
  if (any) set("utm", JSON.stringify(u));
  function utm() { try { return JSON.parse(get("utm") || "null"); } catch (e) { return null; } }
  function sameSite(r) { try { return new URL(r).hostname === location.hostname; } catch (e) { return false; } }

  var ua = navigator.userAgent || "";
  var device = /iPad|Tablet/i.test(ua) ? "tablet" : /Mobi|Android|iPhone/i.test(ua) ? "celular" : "computador";
  if (/Instagram/i.test(ua)) device += "·instagram"; else if (/FBAN|FBAV/i.test(ua)) device += "·facebook";

  var queue = [], timer = null;
  function flush(useBeacon) {
    timer = null;
    if (!queue.length) return;
    var batch = queue.splice(0, 25);
    var body = JSON.stringify({ t: "ev", events: batch });
    if (useBeacon && navigator.sendBeacon) {
      try { if (navigator.sendBeacon(API, new Blob([body], { type: "text/plain" }))) return; } catch (e) {}
    }
    try { fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: body, keepalive: true, mode: "no-cors" }).catch(function () {}); } catch (e) {}
    if (queue.length) flush(useBeacon);
  }
  var PREVIA = /[?&]previa=1/.test(location.search);
  function track(evento, dados, opts) {
    if (PREVIA) return;
    var ev = {
      evento: evento, pagina: (opts && opts.pagina) || PAGINA, dados: dados || null,
      lead_id: get("lead") || null, visitor_id: visitor, session_id: session,
      utm: utm(), referrer: document.referrer ? document.referrer.slice(0, 200) : null, dispositivo: device
    };
    queue.push(ev);
    if (opts && opts.now) flush(true);
    else if (!timer) timer = setTimeout(flush, 800);
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(true); });
  window.addEventListener("pagehide", function () { flush(true); });

  // Links rastreados automaticamente: data-funil="offer_click" (ou whatsapp_click / cta_click)
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-funil]");
    if (!a) return;
    track(a.getAttribute("data-funil"), { rotulo: (a.textContent || "").trim().slice(0, 60), href: a.getAttribute("href") || null }, { now: true });
  }, true);

  // Rolagem (50% e 90%) nas páginas de conteúdo
  var marks = {};
  if (PAGINA !== "mapa" && PAGINA !== "admin") {
    window.addEventListener("scroll", function () {
      var h = document.documentElement, pct = (h.scrollTop + innerHeight) / Math.max(1, h.scrollHeight);
      if (pct > .5 && !marks[50]) { marks[50] = 1; track("scroll_50"); }
      if (pct > .9 && !marks[90]) { marks[90] = 1; track("scroll_90"); }
    }, { passive: true });
  }

  window.Funil = {
    API: API, pagina: PAGINA, device: device,
    track: track, flush: flush,
    visitor: function () { return visitor; }, session: function () { return session; },
    utm: utm, leadId: function () { return get("lead"); },
    setLead: function (id) { set("lead", id); },
    /* Acrescenta o id do lead e as UTMs ao link de checkout (Cakto lê sck e utm_*). */
    checkoutUrl: function (url) {
      if (!url) return url;
      try {
        var x = new URL(url, location.href), lid = get("lead"), uu = utm() || {};
        if (lid && !x.searchParams.get("sck")) x.searchParams.set("sck", lid);
        ["source", "medium", "campaign", "content", "term"].forEach(function (k) { if (uu[k] && !x.searchParams.get("utm_" + k)) x.searchParams.set("utm_" + k, uu[k]); });
        return x.toString();
      } catch (e) { return url; }
    }
  };
  if (!(me && me.hasAttribute("data-sem-pageview")) && !window.FUNIL_SEM_PAGEVIEW) track("page_view", { titulo: document.title.slice(0, 80), path: location.pathname });
})();
