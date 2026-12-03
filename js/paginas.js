/* Páginas livres (site, vendas, infoproduto): desenha as seções editadas no /admin.
   A página informa o slug em <body data-slug="vendas">. */
(function () {
  "use strict";
  var C = window.Conteudo, F = window.Funil, T = window.SECOES.TIPOS;
  var rico = C.rico, esc = C.esc;
  var slug = document.body.getAttribute("data-slug") || "inicio";
  var root = document.getElementById("pagina");
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';

  function paragrafos(t) { return String(t || "").split(/\n\s*\n/).map(function (p) { return "<p>" + rico(p.replace(/\n/g, "<br>")) + "</p>"; }).join(""); }
  function url(u) {
    u = String(u || "").trim(); if (!u) return "#";
    if (/^\s*javascript:/i.test(u)) return "#";
    return u;
  }
  function botao(texto, href, rastrear) {
    if (!texto) return "";
    var ev = rastrear || (/cakto|checkout|pay\./i.test(href) ? "offer_click" : /wa\.me|whatsapp/i.test(href) ? "whatsapp_click" : "cta_click");
    var h = url(href);
    var ext = /^https?:/i.test(h) && h.indexOf(location.host) < 0;
    return '<a class="btn btn-gold" data-funil="' + ev + '" data-href="' + esc(h) + '" href="' + esc(h) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + esc(texto) + "</a>";
  }
  function titulo(t, tag) { return t ? "<" + (tag || "h2") + ' class="pg-titulo">' + rico(t) + "</" + (tag || "h2") + ">" : ""; }
  function youtube(u) { var m = String(u || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : null; }

  var R = {
    hero: function (c) {
      return '<div class="pg-hero">' + (c.selo ? '<div class="eyebrow">' + esc(c.selo) + "</div>" : "") + titulo(c.titulo, "h1") +
        (c.subtitulo ? '<p class="pg-lead">' + rico(c.subtitulo) + "</p>" : "") + botao(c.botao, c.url, c.rastrear) +
        (c.imagem ? '<img class="pg-hero-img" src="' + esc(url(c.imagem)) + '" alt="" loading="lazy">' : "") + "</div>";
    },
    texto: function (c) { return titulo(c.titulo) + '<div class="pg-texto">' + paragrafos(c.texto) + "</div>"; },
    lista: function (c) { return titulo(c.titulo) + '<ul class="pg-lista">' + (c.itens || []).filter(Boolean).map(function (t) { return "<li>" + CHECK + "<span>" + rico(t) + "</span></li>"; }).join("") + "</ul>"; },
    cards: function (c) {
      return titulo(c.titulo) + '<div class="pg-cards">' + (c.itens || []).map(function (i) {
        return '<div class="pg-card"><h3>' + rico(i.titulo || "") + "</h3><p>" + rico(i.texto || "") + "</p></div>";
      }).join("") + "</div>";
    },
    depoimentos: function (c) {
      return titulo(c.titulo) + '<div class="pg-cards">' + (c.itens || []).map(function (i) {
        return '<figure class="pg-card pg-dep"><blockquote>' + rico(i.texto || "") + "</blockquote><figcaption><b>" + esc(i.nome || "") + "</b>" + (i.info ? " · " + esc(i.info) : "") + "</figcaption></figure>";
      }).join("") + "</div>";
    },
    faq: function (c) {
      return titulo(c.titulo) + '<div class="pg-faq">' + (c.itens || []).map(function (i) {
        return "<details><summary>" + esc(i.pergunta || "") + "</summary><div>" + paragrafos(i.resposta) + "</div></details>";
      }).join("") + "</div>";
    },
    preco: function (c) {
      return '<div class="pg-preco" id="oferta">' + (c.selo ? '<div class="eyebrow">' + esc(c.selo) + "</div>" : "") + titulo(c.titulo) +
        '<ul class="pg-lista">' + (c.itens || []).filter(Boolean).map(function (t) { return "<li>" + CHECK + "<span>" + rico(t) + "</span></li>"; }).join("") + "</ul>" +
        '<div class="pg-valor">' + (c.preco_de ? "<s>" + esc(c.preco_de) + "</s>" : "") + "<b>" + esc(c.preco || "") + "</b>" + (c.parcelas ? "<small>" + esc(c.parcelas) + "</small>" : "") + "</div>" +
        botao(c.botao, c.url, "offer_click") + (c.garantia ? '<p class="pg-garantia">' + rico(c.garantia) + "</p>" : "") + "</div>";
    },
    cta: function (c) { return '<div class="pg-cta">' + titulo(c.titulo) + (c.texto ? "<p>" + rico(c.texto) + "</p>" : "") + botao(c.botao, c.url, c.rastrear) + "</div>"; },
    imagem: function (c) { return c.url ? '<figure class="pg-img"><img src="' + esc(url(c.url)) + '" alt="' + esc(c.alt || "") + '" loading="lazy">' + (c.legenda ? "<figcaption>" + esc(c.legenda) + "</figcaption>" : "") + "</figure>" : ""; },
    video: function (c) { var id = youtube(c.url); return titulo(c.titulo) + (id ? '<div class="pg-video"><iframe src="https://www.youtube-nocookie.com/embed/' + id + '" title="Vídeo" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>' : ""); },
    espaco: function (c) { return '<div class="pg-espaco" style="height:' + Math.max(0, Math.min(400, +c.altura || 40)) + 'px">' + (c.linha ? "<hr>" : "") + "</div>"; }
  };

  function desenhar(cont, previa) {
    C.aplicarTema(cont.tema || {});
    if (cont.titulo && !previa) document.title = cont.titulo.replace(/<[^>]+>/g, "");
    var h = "";
    cont.secoes.forEach(function (s) {
      if (s.visivel === false || !R[s.tipo]) return;
      var st = s.estilo || {}, css = [];
      if (C.corOk(st.fundo)) css.push("background:" + st.fundo);
      if (C.corOk(st.cor_texto)) css.push("color:" + st.cor_texto);
      if (C.corOk(st.cor_destaque)) css.push("--destaque:" + st.cor_destaque);
      if (st.alinhamento) css.push("text-align:" + st.alinhamento);
      h += '<section class="pg-sec pg-' + s.tipo + (st.espaco ? " esp-" + st.espaco : "") + '" data-sec="' + esc(s.id) + '"' + (css.length ? ' style="' + esc(css.join(";")) + '"' : "") + '><div class="pg-wrap">' + R[s.tipo](s.campos || {}) + "</div></section>";
    });
    root.innerHTML = h || '<section class="pg-sec"><div class="pg-wrap"><p class="pg-lead">Página em construção.</p></div></section>';
    // checkout: acrescenta o id do lead e as UTMs na hora do clique
    [].forEach.call(root.querySelectorAll('[data-funil="offer_click"]'), function (a) {
      a.addEventListener("click", function () { if (F && /^https?:/i.test(a.getAttribute("data-href"))) a.href = F.checkoutUrl(a.getAttribute("data-href")); });
    });
  }

  var temBanco = false;
  var inicial = C.carregar(slug, function (novo, previa) { temBanco = true; desenhar(novo, previa); });
  // sem cópia publicada no aparelho: espera o banco (página não publicada mostra "em breve")
  var salvo = null; try { salvo = localStorage.getItem("pagina:" + slug); } catch (e) {}
  if (salvo || C.PREVIA) desenhar(inicial, C.PREVIA);
  else setTimeout(function () { if (!temBanco) root.innerHTML = '<section class="pg-sec"><div class="pg-wrap pg-breve"><h1 class="pg-titulo">Em breve</h1><p class="pg-lead">Esta página está sendo preparada.</p><a class="btn btn-gold" href="../">Fazer o Mapa DISC gratuito</a></div></section>'; }, 2500);
})();
