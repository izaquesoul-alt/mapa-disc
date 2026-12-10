/* Pixel da Meta com consentimento (LGPD).
   Só faz algo se SITE_CFG.metaPixelId estiver preenchido. Mostra um aviso de cookies de medição;
   o Pixel só carrega para quem tocar em "Aceitar". A escolha fica guardada no aparelho.
   API: Pixel.ok() · Pixel.track(evento, dados, eventId) · Pixel.fbp() · Pixel.fbc() · Pixel.abrirAviso()
   Os eventos levam eventID igual ao que o servidor manda pela API de Conversões, para a Meta não contar 2x. */
(function () {
  "use strict";
  if (window.Pixel) return;
  var CFG = window.SITE_CFG || {}, ID = String(CFG.metaPixelId || "").trim(), CHAVE = "funil:mkt";
  var fila = [], carregado = false;

  function escolha() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(CHAVE, v); localStorage.setItem(CHAVE + "_em", new Date().toISOString()); } catch (e) {} }
  function cookie(n) { var m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)")); return m ? decodeURIComponent(m[1]) : null; }
  function ok() { return !!ID && escolha() === "sim"; }

  // fbclid do anúncio → _fbc (formato da Meta), guardado só para quem aceitar
  var fbclid = new URLSearchParams(location.search).get("fbclid");

  function carregar() {
    if (carregado || !ok()) return;
    carregado = true;
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    /* eslint-enable */
    window.fbq("init", ID);
    window.fbq("track", "PageView");
    if (fbclid && !cookie("_fbc")) document.cookie = "_fbc=fb.1." + Date.now() + "." + fbclid + "; path=/; max-age=7776000; SameSite=Lax";
    fila.splice(0).forEach(function (a) { track.apply(null, a); });
  }
  function track(ev, dados, eventId) {
    if (!ID) return;
    if (!ok()) { if (escolha() === null) fila.push([ev, dados, eventId]); return; }
    if (!window.fbq) { fila.push([ev, dados, eventId]); return carregar(); }
    window.fbq("track", ev, dados || {}, eventId ? { eventID: String(eventId) } : undefined);
  }

  function aviso() {
    if (!ID || escolha() !== null || document.getElementById("aviso-cookies")) return;
    var d = document.createElement("div");
    d.id = "aviso-cookies"; d.setAttribute("role", "dialog"); d.setAttribute("aria-live", "polite"); d.setAttribute("aria-label", "Cookies de medição");
    d.innerHTML = '<p>Usamos cookies de medição da Meta para entender o que funciona nos nossos anúncios. Você pode recusar sem perder nada. ' +
      '<a href="' + (CFG.privacidadeUrl || "/privacidade.html") + "#cookies" + '">Saiba mais</a></p>' +
      '<div class="aviso-cookies-bt"><button type="button" data-v="nao">Recusar</button><button type="button" data-v="sim" class="sim">Aceitar</button></div>';
    var css = document.createElement("style");
    css.textContent = "#aviso-cookies{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:520px;margin:0 auto;background:#0E1F19;color:#F4EFE4;" +
      "border:1px solid rgba(244,239,228,.16);border-radius:14px;padding:14px 16px;font:13.5px/1.45 Montserrat,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)}" +
      "#aviso-cookies p{margin:0 0 10px}#aviso-cookies a{color:#E4C47F}.aviso-cookies-bt{display:flex;gap:8px;justify-content:flex-end}" +
      "#aviso-cookies button{font:600 13px Montserrat,system-ui,sans-serif;border-radius:10px;padding:9px 16px;cursor:pointer;border:1px solid rgba(244,239,228,.3);background:transparent;color:#F4EFE4}" +
      "#aviso-cookies button.sim{background:#E4C47F;border-color:#E4C47F;color:#060D0A}#aviso-cookies button:focus-visible{outline:2px solid #E4C47F;outline-offset:2px}";
    document.head.appendChild(css);
    d.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-v]"); if (!b) return;
      guardar(b.getAttribute("data-v")); d.remove();
      if (b.getAttribute("data-v") === "sim") carregar(); else fila.length = 0;
    });
    document.body.appendChild(d);
  }

  window.Pixel = {
    ok: ok, track: track,
    fbp: function () { return ok() ? cookie("_fbp") : null; },
    fbc: function () { return ok() ? (cookie("_fbc") || (fbclid ? "fb.1." + Date.now() + "." + fbclid : null)) : null; },
    abrirAviso: function () { try { localStorage.removeItem(CHAVE); } catch (e) {} aviso(); }
  };
  if (!ID) return;
  if (ok()) carregar();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", aviso); else aviso();
})();
