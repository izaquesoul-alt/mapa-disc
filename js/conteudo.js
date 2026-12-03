/* Conteúdo editável (vem do /admin, tabela "paginas"). Junta com o padrão de js/secoes.js,
   guarda uma cópia no aparelho (abre rápido) e busca a versão nova em segundo plano.
   Prévia do /admin: a página aberta com ?previa=1 recebe o rascunho por postMessage. */
(function () {
  "use strict";
  var CFG = window.SITE_CFG || {}, SEC = window.SECOES || { PADRAO: {} };
  var PREVIA = /[?&]previa=1/.test(location.search);

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  /* Junta o salvo com o padrão: mantém a ordem salva e acrescenta seções novas do padrão. */
  function juntar(slug, salvo) {
    var pad = SEC.PADRAO[slug] ? clone(SEC.PADRAO[slug]) : { secoes: [], tema: {} };
    if (!salvo || !Array.isArray(salvo.secoes)) return pad;
    var out = { titulo: salvo.titulo || pad.titulo, grupos: pad.grupos, tema: salvo.tema || {}, seo: salvo.seo || pad.seo || {}, secoes: [] };
    var porId = {}; pad.secoes.forEach(function (s) { porId[s.id] = s; });
    var vistos = {};
    salvo.secoes.forEach(function (s) {
      if (!s || !s.id || !s.tipo) return;
      var base = porId[s.id];
      var x = base ? clone(base) : { id: s.id, tipo: s.tipo, grupo: s.grupo || "", campos: {}, estilo: {} };
      x.visivel = s.visivel !== false; x.grupo = s.grupo != null ? s.grupo : x.grupo;
      x.campos = Object.assign({}, x.campos, s.campos || {}); x.estilo = Object.assign({}, x.estilo || {}, s.estilo || {});
      out.secoes.push(x); vistos[s.id] = 1;
    });
    pad.secoes.forEach(function (s, i) { if (!vistos[s.id]) out.secoes.splice(Math.min(i, out.secoes.length), 0, s); });
    return out;
  }

  function cache(slug, v) {
    try { if (v === undefined) return JSON.parse(localStorage.getItem("pagina:" + slug) || "null"); localStorage.setItem("pagina:" + slug, JSON.stringify(v)); } catch (e) { return null; }
  }

  function buscar(slug) {
    if (!window.fetch || !CFG.supabaseUrl) return Promise.resolve(null);
    var ctrl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 5000);
    return fetch(CFG.supabaseUrl + "/rest/v1/paginas?slug=eq." + encodeURIComponent(slug) + "&select=conteudo,publicado,updated_at", {
      headers: { apikey: CFG.supabaseKey, Accept: "application/json" }, signal: ctrl ? ctrl.signal : undefined, cache: "no-store"
    }).then(function (r) { clearTimeout(t); return r.ok ? r.json() : null; })
      .then(function (rows) { var row = rows && rows[0]; if (!row) return null; cache(slug, row.conteudo); return row.conteudo; })
      .catch(function () { clearTimeout(t); return null; });
  }

  /* Texto rico seguro: só <b> <strong> <em> <i> <u> <br> <span> <small> <a href>. */
  function rico(html) {
    var t = document.createElement("template");
    t.innerHTML = String(html == null ? "" : html);
    var OK = { B: 1, STRONG: 1, EM: 1, I: 1, U: 1, BR: 1, SPAN: 1, SMALL: 1, A: 1, MARK: 1 };
    (function limpa(n) {
      [].slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) return;
        if (c.nodeType !== 1 || !OK[c.tagName]) { n.replaceChild(document.createTextNode(c.textContent || ""), c); return; }
        [].slice.call(c.attributes).forEach(function (a) {
          var nm = a.name.toLowerCase();
          if (c.tagName === "A" && (nm === "href" || nm === "target" || nm === "rel")) {
            if (nm === "href" && /^\s*javascript:/i.test(a.value)) c.removeAttribute(nm);
            return;
          }
          if (nm === "class" && c.tagName === "SPAN") return;
          c.removeAttribute(a.name);
        });
        if (c.tagName === "A" && c.getAttribute("target") === "_blank") c.setAttribute("rel", "noopener");
        limpa(c);
      });
    })(t.content);
    var d = document.createElement("div"); d.appendChild(t.content); return d.innerHTML;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function corOk(c) { return /^#[0-9a-f]{3,8}$/i.test(String(c || "")) || /^rgba?\([\d\s.,%]+\)$/i.test(String(c || "")); }

  function aplicarTema(tema) {
    var root = document.documentElement.style;
    (SEC.TEMA || []).forEach(function (t) {
      var v = tema && tema[t.k], cssv = SEC.TEMA_VAR[t.k];
      if (v && corOk(v)) root.setProperty(cssv, v); else root.removeProperty(cssv);
    });
  }

  window.Conteudo = {
    PREVIA: PREVIA, juntar: juntar, buscar: buscar, rico: rico, esc: esc, corOk: corOk, aplicarTema: aplicarTema,
    /* Abre já com a cópia local (ou o padrão) e chama onNovo quando chegar a versão do banco. */
    carregar: function (slug, onNovo) {
      var atual = juntar(slug, cache(slug));
      if (PREVIA) {
        window.addEventListener("message", function (e) {
          if (e.origin !== location.origin || !e.data || e.data.tipo !== "previa") return;
          onNovo(juntar(slug, e.data.conteudo), true);
        });
        try { parent.postMessage({ tipo: "previa-pronta", slug: slug }, location.origin); } catch (e) {}
      } else {
        buscar(slug).then(function (c) { if (c) onNovo(juntar(slug, c)); });
      }
      return atual;
    }
  };
})();
