/* Baixar o resultado em PDF de verdade (arquivo), sem depender da tela de impressão.
   Usa a mesma aparência do @media print do styles.css (copiada em tempo real para a classe html.modo-pdf).
   Se algo falhar, cai na impressão do navegador. */
(function () {
  var base = (document.currentScript && document.currentScript.src || "").replace(/[^\/]*$/, "");
  var carregando = null;
  function lib() {
    if (window.html2pdf) return Promise.resolve();
    if (carregando) return carregando;
    carregando = new Promise(function (ok, erro) {
      var s = document.createElement("script"); s.src = base + "vendor/html2pdf.bundle.min.js"; s.onload = ok; s.onerror = erro; document.head.appendChild(s);
    });
    return carregando;
  }
  var cssPronto = false;
  function cssModoPdf() {
    if (cssPronto) return; cssPronto = true;
    var out = [], P = "html.modo-pdf";
    function pref(sel) {
      return sel.split(",").map(function (s) {
        s = s.trim();
        if (s === ":root" || s === "html") return P;
        if (s === "body") return P + " body";
        if (s.indexOf("body") === 0) return P + " " + s;
        return P + " " + s;
      }).join(", ");
    }
    [].forEach.call(document.styleSheets, function (sh) {
      var rs; try { rs = sh.cssRules; } catch (e) { return; }
      [].forEach.call(rs || [], function (r) {
        if (r.type === 4 && /^print$/i.test((r.media && r.media.mediaText || "").trim())) {
          [].forEach.call(r.cssRules, function (x) { if (x.selectorText) out.push(pref(x.selectorText) + "{" + x.style.cssText + "}"); });
        }
      });
    });
    out.push(P + " .grid-2 { grid-template-columns: 1fr !important; } " + P + " .tiles { grid-template-columns: 1fr 1fr !important; } " + P + " .radar { max-width: 300px !important; margin: 0 auto; }");
    out.push(P + " .no-print, " + P + " .pdf-box { display: none !important; }");
    out.push(P + " .disc-seal { display: flex !important; width: fit-content; box-shadow: none !important; }");
    var st = document.createElement("style"); st.textContent = out.join("\n"); document.head.appendChild(st);
  }
  /* html2canvas não entende cores modernas (color-mix vira "color(srgb …)") e desenha os SVG sem o CSS da página.
     Antes de gerar, grava nas próprias tags as cores já calculadas; depois devolve tudo como estava. */
  var ctx2d = document.createElement("canvas").getContext("2d");
  function corSimples(v) {
    if (!v || /^(rgb|#|transparent|none|currentcolor)/i.test(v)) return v;
    if (/^url\(/i.test(v)) return v;
    ctx2d.fillStyle = "#000"; ctx2d.fillStyle = v; return ctx2d.fillStyle;
  }
  var CORES = ["color", "background-color", "border-top-color", "border-right-color", "border-bottom-color", "border-left-color"];
  var SVG = ["fill", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap", "stroke-linejoin", "opacity", "fill-opacity", "stroke-opacity", "font-family", "font-size", "font-weight", "font-style", "text-anchor", "dominant-baseline", "letter-spacing", "display", "visibility"];
  function preparar(alvo) {
    var guard = [];
    [].forEach.call(alvo.querySelectorAll("*"), function (el) {
      var cs = getComputedStyle(el), muda = [];
      var svg = el instanceof SVGElement;
      (svg ? SVG.concat(["color"]) : CORES).forEach(function (pr) {
        var v = cs.getPropertyValue(pr);
        if (!v) return;
        var c = /color|fill|stroke$/.test(pr) ? corSimples(v) : v;
        if (svg || c !== v) muda.push([pr, c]);
      });
      if (!muda.length) return;
      guard.push([el, el.getAttribute("style")]);
      muda.forEach(function (m) { el.style.setProperty(m[0], m[1], "important"); });
    });
    var trocas = [];
    [].forEach.call(alvo.querySelectorAll("svg"), function (svg) {
      var r = svg.getBoundingClientRect(); if (r.width < 30 || r.height < 30) return; // ícones pequenos ficam como estão
      var cl = svg.cloneNode(true);
      cl.setAttribute("xmlns", "http://www.w3.org/2000/svg"); cl.setAttribute("width", r.width); cl.setAttribute("height", r.height);
      var img = new Image(); img.width = r.width; img.height = r.height; img.style.cssText = "display:block;margin:0 auto;width:" + r.width + "px;height:" + r.height + "px";
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(cl));
      svg.parentNode.insertBefore(img, svg); svg.style.setProperty("display", "none", "important");
      trocas.push([svg, img]);
    });
    return function () { trocas.forEach(function (t) { t[1].remove(); t[0].style.removeProperty("display"); }); guard.forEach(function (g) { if (g[1] == null) g[0].removeAttribute("style"); else g[0].setAttribute("style", g[1]); }); };
  }
  function nomeArquivo(nome) {
    var n = String(nome || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 ]+/g, " ").trim().replace(/\s+/g, " ");
    return "Mapa VP" + (n ? " - " + n : "") + ".pdf";
  }
  window.MRpdf = function (alvo, nome, botao) {
    if (!alvo) { window.print(); return; }
    var txt = botao ? botao.innerHTML : null;
    if (botao) { botao.disabled = true; botao.innerHTML = "<span>Gerando o PDF…</span>"; }
    var desfazer = null;
    var fim = function () { if (desfazer) desfazer(); document.documentElement.classList.remove("modo-pdf"); if (botao) { botao.disabled = false; botao.innerHTML = txt; } };
    lib().then(function () {
      cssModoPdf();
      document.documentElement.classList.add("modo-pdf");
      desfazer = preparar(alvo);
      return window.html2pdf().set({
        margin: [12, 10, 14, 10], filename: nomeArquivo(nome),
        image: { type: "jpeg", quality: 0.92 },
        html2canvas: { scale: 1.6, useCORS: true, backgroundColor: "#ffffff", logging: false, scrollX: 0, scrollY: 0 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["css", "legacy"], avoid: [".card", ".tiles-block", ".bar", ".style-note", ".disclaimer", ".vcard", ".val-card", ".val-chart", ".val-tile", ".ans", ".cta-box", ".section-title", ".layer-title"] }
      }).from(alvo).save();
    }).then(fim).catch(function () { fim(); window.print(); });
  };
})();
