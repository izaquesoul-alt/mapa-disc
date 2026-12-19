/* Página do Mapa: monta a tela inicial a partir do conteúdo editável, cuida do cadastro
   (nome, e-mail e WhatsApp com verificação automática) e mostra a oferta no resultado.
   Carregar ANTES de app.js (o app usa os ids #consent, #consent-share, #btn-start, #start-area). */
(function () {
  "use strict";
  var C = window.Conteudo, F = window.Funil, CFG = window.SITE_CFG || {};
  var $ = function (id) { return document.getElementById(id); };
  var esc = C.esc, rico = C.rico;
  var MIN = 6;

  var ICONES = {
    beneficio: [
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5M4 19h16M8 15l3-4 3 2 4-6"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
    ],
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
  };

  var conteudo = C.carregar("mapa", function (novo) { conteudo = novo; aplicar(); });
  function sec(id) { for (var i = 0; i < conteudo.secoes.length; i++) if (conteudo.secoes[i].id === id) return conteudo.secoes[i]; return null; }
  function campo(id, k) { var s = sec(id); return s && s.campos ? s.campos[k] : null; }
  function visivel(id) { var s = sec(id); return !!s && s.visivel !== false; }

  /* ---------- Tela inicial ---------- */
  var inner = document.querySelector("#welcome .welcome-inner");
  var blocos = {};
  function bloco(id, tag, cls) {
    if (blocos[id]) return blocos[id];
    var e = document.createElement(tag); if (cls) e.className = cls; e.setAttribute("data-sec", id);
    blocos[id] = e; return e;
  }
  function montarFixos() {
    // consentimento e botão mantêm os ids que o app.js usa
    var c = bloco("consentimento", "div", "sec-consent");
    c.innerHTML = '<label class="consent"><input type="checkbox" id="consent"><span data-k="texto"></span></label>' +
      '<label class="consent consent-opt" data-opt><input type="checkbox" id="consent-share"><span data-k="opcional"></span></label>';
    var b = bloco("botao_inicio", "div", "resume");
    b.id = "start-area";
    b.innerHTML = '<button class="btn btn-gold btn-block" id="btn-start" disabled></button>';
  }
  function estiloSecao(e, s) {
    var st = s.estilo || {};
    e.style.color = C.corOk(st.cor_texto) ? st.cor_texto : "";
    e.style.textAlign = st.alinhamento || "";
    if (C.corOk(st.cor_destaque)) e.style.setProperty("--destaque", st.cor_destaque); else e.style.removeProperty("--destaque");
  }
  function aplicarInicio() {
    var ordem = conteudo.secoes.filter(function (s) { return s.grupo === "Tela inicial"; });
    ordem.forEach(function (s) {
      var e;
      switch (s.tipo) {
        case "marca":
          e = bloco(s.id, "div", "brand");
          e.innerHTML = '<div class="brand-mark" aria-hidden="true">' + esc(s.campos.sigla || "") + '</div><div class="brand-name">' + rico(s.campos.nome || "") + "</div>";
          break;
        case "selo": e = bloco(s.id, "div", "eyebrow"); e.textContent = s.campos.texto || ""; break;
        case "titulo": e = bloco(s.id, "h1", "welcome-title"); e.id = "w-title"; e.innerHTML = rico(s.campos.texto || ""); break;
        case "paragrafo": e = bloco(s.id, "p", "welcome-sub"); e.innerHTML = rico(s.campos.texto || ""); break;
        case "beneficios":
          e = bloco(s.id, "ul", "perks");
          e.innerHTML = (s.campos.itens || []).map(function (t, i) {
            return "<li>" + ICONES.beneficio[i % ICONES.beneficio.length] + "<span>" + rico(String(t).replace(/\{minutos\}/g, MIN)) + "</span></li>";
          }).join("");
          break;
        case "consentimento":
          e = blocos.consentimento;
          e.querySelector('[data-k="texto"]').innerHTML = rico(s.campos.texto || "");
          e.querySelector('[data-k="opcional"]').innerHTML = rico(s.campos.opcional || "");
          e.querySelector("[data-opt]").hidden = s.campos.mostrar_opcional === false;
          aplicarConsentCadastro(s.campos);
          break;
        case "botao_inicio":
          e = blocos.botao_inicio;
          var btn = $("btn-start");
          if (btn && !btn.getAttribute("data-alterado")) btn.textContent = s.campos.texto || "Começar";
          break;
        case "rodape": e = bloco(s.id, "p", "welcome-foot"); e.innerHTML = rico(s.campos.texto || ""); break;
        default:
          e = bloco(s.id, "p", "welcome-sub"); e.innerHTML = rico((s.campos && (s.campos.texto || s.campos.titulo)) || "");
      }
      if (!e) return;
      var fixo = window.SECOES.TIPOS[s.tipo] && window.SECOES.TIPOS[s.tipo].fixo;
      e.hidden = !fixo && s.visivel === false;
      // 10/12: o consentimento é pedido no cadastro (o botão "Começar" fica livre)
      if (s.tipo === "consentimento") e.hidden = true;
      estiloSecao(e, s);
      inner.appendChild(e); // reordena
    });
  }

  /* ---------- Cadastro ---------- */
  var cadastroEl = null, onOk = null;
  function montarCadastro() {
    if (cadastroEl) return;
    cadastroEl = document.createElement("main");
    cadastroEl.id = "cadastro"; cadastroEl.className = "screen"; cadastroEl.setAttribute("aria-labelledby", "cad-titulo");
    cadastroEl.innerHTML =
      '<div class="welcome-inner cad-inner">' +
      '<button type="button" class="cad-voltar linkish" data-voltar>← Voltar</button>' +
      '<h1 class="cad-titulo" id="cad-titulo"></h1><p class="welcome-sub cad-sub"></p>' +
      '<form class="cad-form" novalidate>' +
      campoHTML("nome", "text", 'autocomplete="name" autocapitalize="words" maxlength="60"') +
      campoHTML("email", "email", 'autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" maxlength="120"') +
      '<div class="cad-campo" data-campo="telefone"><label for="cad-telefone" data-rot="telefone"></label>' +
      '<div class="tel-row"><select id="cad-pais" aria-label="País do telefone"></select>' +
      '<input id="cad-telefone" type="tel" autocomplete="tel-national" inputmode="tel" maxlength="24" aria-describedby="cad-telefone-msg"></div>' +
      '<p class="cad-msg" id="cad-telefone-msg" aria-live="polite"></p></div>' +
      '<label class="consent cad-consent"><input type="checkbox" id="cad-consent"><span data-k="texto"></span></label>' +
      '<p class="cad-msg cad-consent-msg" id="cad-consent-msg" aria-live="polite"></p>' +
      '<label class="consent consent-opt cad-consent" data-opt><input type="checkbox" id="cad-share"><span data-k="opcional"></span></label>' +
      '<button type="submit" class="btn btn-gold btn-block" id="cad-enviar"></button>' +
      '<p class="cad-erro" id="cad-erro" role="alert" hidden></p>' +
      '<p class="welcome-foot cad-aviso"></p></form></div>';
    var w = $("welcome"); w.parentNode.insertBefore(cadastroEl, w.nextSibling);
    ligarCadastro();
    var cs = sec("consentimento"); if (cs) aplicarConsentCadastro(cs.campos || {});
  }
  function aplicarConsentCadastro(c) {
    if (!cadastroEl) return;
    var t = cadastroEl.querySelectorAll(".cad-consent [data-k]");
    t[0].innerHTML = rico(c.texto || "Li e concordo com a Política de Privacidade.");
    t[1].innerHTML = rico(c.opcional || "");
    cadastroEl.querySelector(".cad-consent[data-opt]").hidden = c.mostrar_opcional === false || !c.opcional;
  }
  function campoHTML(k, type, attrs) {
    return '<div class="cad-campo" data-campo="' + k + '"><label for="cad-' + k + '" data-rot="' + k + '"></label>' +
      '<div class="cad-input"><input id="cad-' + k + '" type="' + type + '" ' + attrs + ' aria-describedby="cad-' + k + '-msg"><span class="cad-ok" aria-hidden="true">' + ICONES.ok + '</span></div>' +
      '<p class="cad-msg" id="cad-' + k + '-msg" aria-live="polite"></p></div>';
  }
  function aplicarCadastro() {
    if (!cadastroEl) return;
    var c = (sec("cadastro") || {}).campos || {};
    cadastroEl.querySelector(".cad-titulo").innerHTML = rico(c.titulo || "");
    cadastroEl.querySelector(".cad-sub").innerHTML = rico(c.subtitulo || "");
    ["nome", "email", "telefone"].forEach(function (k) { cadastroEl.querySelector('[data-rot="' + k + '"]').textContent = c[k] || k; });
    $("cad-enviar").textContent = c.botao || "Continuar";
    cadastroEl.querySelector(".cad-aviso").innerHTML = rico(c.aviso || "");
  }

  /* Países: Brasil primeiro, depois lusófonos e os mais comuns; o resto em ordem alfabética. */
  var PRIMEIROS = ["BR", "PT", "US", "AO", "MZ", "CV", "GB", "ES", "IT", "FR", "DE", "CA", "JP", "AR", "PY", "UY", "CL", "MX", "IE", "CH", "AU"];
  function bandeira(cc) { return cc.replace(/./g, function (c) { return String.fromCodePoint(127397 + c.charCodeAt(0)); }); }
  function preencherPaises(sel) {
    var L = window.libphonenumber; if (!L) return;
    var nomes; try { nomes = new Intl.DisplayNames(["pt-BR"], { type: "region" }); } catch (e) { nomes = null; }
    var todos = L.getCountries().filter(function (cc) { try { L.getCountryCallingCode(cc); return true; } catch (e) { return false; } });
    var nome = function (cc) { return nomes ? nomes.of(cc) : cc; };
    var resto = todos.filter(function (cc) { return PRIMEIROS.indexOf(cc) < 0; }).sort(function (a, b) { return nome(a).localeCompare(nome(b), "pt-BR"); });
    var opt = function (cc) { return '<option value="' + cc + '">' + bandeira(cc) + " +" + L.getCountryCallingCode(cc) + " · " + esc(nome(cc)) + "</option>"; };
    sel.innerHTML = PRIMEIROS.filter(function (cc) { return todos.indexOf(cc) >= 0; }).map(opt).join("") + '<option disabled>──────────</option>' + resto.map(opt).join("");
    var lang = (navigator.language || "").split("-")[1];
    sel.value = lang && todos.indexOf(lang.toUpperCase()) >= 0 && lang.toUpperCase() !== "US" ? lang.toUpperCase() : "BR";
  }
  function carregarLib() {
    if (window.libphonenumber) return Promise.resolve();
    return new Promise(function (ok) {
      var s = document.createElement("script"); s.src = "lib/libphonenumber-mobile.js"; s.onload = ok; s.onerror = ok; document.head.appendChild(s);
    });
  }

  /* Erros comuns de digitação no domínio do e-mail */
  var DOMINIOS = ["gmail.com", "hotmail.com", "outlook.com", "yahoo.com", "yahoo.com.br", "icloud.com", "live.com", "uol.com.br", "bol.com.br", "terra.com.br", "msn.com", "hotmail.com.br", "outlook.com.br", "me.com", "proton.me"];
  function distancia(a, b) {
    var m = [], i, j; for (i = 0; i <= b.length; i++) m[i] = [i];
    for (j = 0; j <= a.length; j++) m[0][j] = j;
    for (i = 1; i <= b.length; i++) for (j = 1; j <= a.length; j++)
      m[i][j] = b.charAt(i - 1) === a.charAt(j - 1) ? m[i - 1][j - 1] : Math.min(m[i - 1][j - 1] + 1, m[i][j - 1] + 1, m[i - 1][j] + 1);
    return m[b.length][a.length];
  }
  function sugerir(email) {
    var p = email.split("@"); if (p.length !== 2) return null;
    var d = p[1].toLowerCase(); if (DOMINIOS.indexOf(d) >= 0) return null;
    var best = null, bd = 3;
    DOMINIOS.forEach(function (x) { var k = distancia(d, x); if (k < bd) { bd = k; best = x; } });
    if (!best && /\.(con|cmo|cm|co|om)$/.test(d)) best = d.replace(/\.(con|cmo|cm|co|om)$/, ".com");
    return best ? p[0] + "@" + best : null;
  }
  var EMAIL = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

  function ligarCadastro() {
    var f = cadastroEl.querySelector("form");
    var inNome = $("cad-nome"), inEmail = $("cad-email"), inTel = $("cad-telefone"), selPais = $("cad-pais");
    var tocado = {}, emailServidor = {}, emailErro = {};
    function msg(k, texto, tipo, html) {
      var box = cadastroEl.querySelector('[data-campo="' + k + '"]'), m = $("cad-" + k + "-msg");
      box.classList.toggle("erro", tipo === "erro"); box.classList.toggle("ok", tipo === "ok");
      var inp = $("cad-" + k); if (inp) inp.setAttribute("aria-invalid", tipo === "erro" ? "true" : "false");
      if (html) m.innerHTML = html; else m.textContent = texto || "";
    }
    function vNome(final) {
      var v = inNome.value.replace(/\s+/g, " ").trim();
      if (!v) return final ? (msg("nome", "Escreva o seu nome.", "erro"), false) : (msg("nome", ""), false);
      if (v.length < 2 || !/\p{L}/u.test(v) || /\d/.test(v)) return msg("nome", "Confira o nome: use só letras.", "erro"), false;
      msg("nome", "", "ok"); return true;
    }
    function vEmail(final) {
      var v = inEmail.value.trim().toLowerCase();
      if (!v) return final ? (msg("email", "Escreva o seu e-mail.", "erro"), false) : (msg("email", ""), false);
      if (!EMAIL.test(v)) return msg("email", "Esse e-mail parece incompleto. Exemplo: nome@gmail.com", "erro"), false;
      var sg = sugerir(v);
      if (sg) { sugerirEmail(sg); return false; }
      if (emailServidor[v] === false) return msg("email", emailErro[v] || "Esse domínio de e-mail não recebe mensagens. Confira o que vem depois do @.", "erro"), false;
      msg("email", "", "ok");
      if (emailServidor[v] === undefined && final !== "submit") conferirServidor(v);
      return true;
    }
    function conferirServidor(v) {
      if (!window.fetch || !F) return;
      emailServidor[v] = null;
      fetch(F.API, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ t: "check", email: v }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.ok === false && j.sugestao) { emailServidor[v] = false; if (inEmail.value.trim().toLowerCase() === v) sugerirEmail(j.sugestao); return; }
          emailServidor[v] = j && j.ok === false && j.motivo !== "formato" ? false : true;
          if (j && j.erro) emailErro[v] = j.erro;
          if (inEmail.value.trim().toLowerCase() === v) vEmail(true);
        })
        .catch(function () { emailServidor[v] = true; });
    }
    function vTel(final) {
      var L = window.libphonenumber, v = inTel.value.trim();
      if (!v) return final ? (msg("telefone", "Escreva o seu WhatsApp com DDD.", "erro"), false) : (msg("telefone", ""), false);
      if (!L) { var dd = v.replace(/\D/g, ""); if (dd.length >= 8) { msg("telefone", "", "ok"); return true; } return msg("telefone", "Número incompleto.", "erro"), false; }
      var p = L.parsePhoneNumberFromString(v, selPais.value);
      if (p && p.country && p.country !== selPais.value && /^\+/.test(v)) selPais.value = p.country;
      if (!p || !p.isPossible()) return msg("telefone", selPais.value === "BR" ? "Número incompleto. Use DDD + número, ex.: (21) 99999-9999." : "Número incompleto para este país.", "erro"), false;
      if (!p.isValid()) return msg("telefone", "Esse número não existe neste país. Confira o DDD e os dígitos, ou troque o país.", "erro"), false;
      msg("telefone", "", "ok"); return true;
    }
    function formatarTel() {
      var L = window.libphonenumber; if (!L || /^\+/.test(inTel.value)) return;
      try { var t = new L.AsYouType(selPais.value).input(inTel.value.replace(/[^\d]/g, "")); if (t) inTel.value = t; } catch (e) {}
    }
    /* Captura por etapas (pedido do Luiz, 10/12): cada campo válido é salvo assim que a pessoa
       sai dele, ou depois de 1,5 s parada digitando. Quem desiste no meio fica salvo como
       "cadastro incompleto" no painel, com o que deixou. */
    var enviados = {}, espera = {};
    function valorCampo(k) {
      if (k === "nome") return inNome.value.replace(/\s+/g, " ").trim();
      if (k === "email") return inEmail.value.trim().toLowerCase();
      var L = window.libphonenumber, tel = inTel.value.trim();
      try { if (L) { var p = L.parsePhoneNumberFromString(tel, selPais.value); if (p) tel = p.number; } } catch (er) {}
      return tel;
    }
    function salvarParcial(k) {
      if (!window.fetch || !F || enviando) return;
      var v = valorCampo(k); if (!v || enviados[k] === v) return;
      enviados[k] = v;
      var pid = null; try { pid = localStorage.getItem("funil:parcial"); } catch (e) {}
      fetch(F.API, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({
        t: "parcial", campo: k, valor: v, pais: selPais.value, parcial_id: pid, funil: CFG.funil || "mapa-disc", pagina: "mapa",
        visitor_id: F.visitor(), session_id: F.session(), utm: F.utm(), dispositivo: F.device
      }), keepalive: true })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.ok && j.id) { try { localStorage.setItem("funil:parcial", j.id); } catch (e) {} return; }
          if (j && j.ok === false && valorCampo(k) === v) {
            enviados[k] = null;
            if (k === "email" && j.sugestao) return sugerirEmail(j.sugestao);
            msg(k, j.erro || "Confira este campo.", "erro");
          }
        })
        .catch(function () { enviados[k] = null; });
    }
    function quandoValido(k, ok) { clearTimeout(espera[k]); if (ok) salvarParcial(k); }
    function digitando(k, fn) { clearTimeout(espera[k]); espera[k] = setTimeout(function () { if (fn(false)) salvarParcial(k); }, 1500); }
    function sugerirEmail(sg) {
      msg("email", "", "erro", 'Você quis dizer <button type="button" class="linkish cad-sug">' + esc(sg) + "</button>?");
      var b = cadastroEl.querySelector(".cad-sug"); if (b) b.onclick = function () { inEmail.value = sg; if (vEmail(true)) salvarParcial("email"); };
    }
    inNome.addEventListener("blur", function () { tocado.nome = 1; quandoValido("nome", vNome(true)); });
    inEmail.addEventListener("blur", function () { tocado.email = 1; quandoValido("email", vEmail(true)); });
    inTel.addEventListener("blur", function () { tocado.telefone = 1; quandoValido("telefone", vTel(true)); });
    // depois do primeiro erro, a mensagem some assim que a pessoa corrige
    inNome.addEventListener("input", function () { if (tocado.nome) vNome(false); digitando("nome", vNome); });
    inEmail.addEventListener("input", function () { if (tocado.email) vEmail(false); digitando("email", vEmail); });
    inTel.addEventListener("input", function () { formatarTel(); if (tocado.telefone) vTel(false); digitando("telefone", vTel); });
    selPais.addEventListener("change", function () { formatarTel(); if (inTel.value && vTel(true)) salvarParcial("telefone"); inTel.focus(); });
    // fechou a aba ou trocou de app no meio: salva o que estiver válido
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState !== "hidden" || !cadastroEl.classList.contains("active")) return;
      if (vNome(false)) salvarParcial("nome"); if (vEmail(false)) salvarParcial("email"); if (vTel(false)) salvarParcial("telefone");
    });
    var inConsent = $("cad-consent");
    inConsent.addEventListener("change", function () { if (inConsent.checked) $("cad-consent-msg").textContent = ""; });
    cadastroEl.querySelector("[data-voltar]").onclick = function () { mostrar("welcome"); };

    var enviando = false;
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (enviando) return;
      tocado.nome = tocado.email = tocado.telefone = 1;
      var ok = [vNome(true), vEmail("submit"), vTel(true)];
      var erroBox = $("cad-erro"); erroBox.hidden = true;
      if (ok.indexOf(false) >= 0) {
        var primeiro = ["nome", "email", "telefone"][ok.indexOf(false)]; $("cad-" + primeiro).focus();
        if (F) F.track("form_error", { campo: primeiro });
        return;
      }
      if (!inConsent.checked) {
        $("cad-consent-msg").textContent = "Marque que você concorda com a Política de Privacidade para continuar.";
        inConsent.focus(); if (F) F.track("form_error", { campo: "consentimento" });
        return;
      }
      enviando = true;
      var btn = $("cad-enviar"), txt = btn.textContent; btn.disabled = true; btn.textContent = "Salvando…";
      var nome = inNome.value.replace(/\s+/g, " ").trim();
      var L = window.libphonenumber, tel = inTel.value.trim();
      try { if (L) { var p = L.parsePhoneNumberFromString(tel, selPais.value); if (p) tel = p.number; } } catch (er) {}
      var body = {
        t: "lead", consent: true, funil: CFG.funil || "mapa-disc", pagina: "mapa",
        nome: nome, email: inEmail.value.trim().toLowerCase(), telefone: tel, pais: selPais.value,
        visitor_id: F ? F.visitor() : null, session_id: F ? F.session() : null, utm: F ? F.utm() : null,
        dispositivo: F ? F.device : null, total_perguntas: (window.MAPA_DATA && window.MAPA_DATA.questions || []).length || null,
        parcial_id: (function () { try { return localStorage.getItem("funil:parcial"); } catch (e) { return null; } })(),
        // cookies de medição aceitos no aviso → o servidor também manda o Lead pela API de Conversões
        mkt: !!(window.Pixel && window.Pixel.ok()), fbp: window.Pixel ? window.Pixel.fbp() : null, fbc: window.Pixel ? window.Pixel.fbc() : null,
        url: location.href.split("#")[0].slice(0, 300)
      };
      var fim = function () { enviando = false; btn.disabled = false; btn.textContent = txt; };
      fetch(F ? F.API : CFG.funilApi, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
        .then(function (x) {
          if (x.s === 422 && x.j && x.j.campos) {
            fim();
            var me = x.j.mensagens || {};
            if (x.j.campos.nome) msg("nome", me.nome || "Confira o nome.", "erro");
            if (x.j.campos.email) {
              if (x.j.campos.email === "dominio") emailServidor[body.email] = false;
              if (x.j.sugestao) sugerirEmail(x.j.sugestao);
              else msg("email", me.email || (x.j.campos.email === "descartavel" ? "Use um e-mail pessoal (não temporário)." : x.j.campos.email === "dominio" ? "Esse domínio de e-mail não recebe mensagens. Confira o que vem depois do @." : "Confira o e-mail."), "erro");
            }
            if (x.j.campos.telefone) msg("telefone", me.telefone || "Esse número não parece válido. Confira o país e o DDD.", "erro");
            return;
          }
          if (!x.j || !x.j.id) throw new Error(x.j && x.j.error || "falha");
          salvarLead(x.j.id, nome, body.email);
          try { localStorage.removeItem("funil:parcial"); } catch (e) {}
          if (window.Pixel) window.Pixel.track("Lead", { content_name: "Mapa VP" }, "lead_" + x.j.id);
          // consentimento dado no cadastro → avisa o app (ids da tela inicial)
          var cw = $("consent"), sw = $("consent-share"), cs = $("cad-share");
          if (cw && !cw.checked) { cw.checked = true; cw.dispatchEvent(new Event("change")); }
          if (sw && cs && sw.checked !== cs.checked) { sw.checked = cs.checked; sw.dispatchEvent(new Event("change")); }
          fim(); terminar(nome);
        })
        .catch(function (e) {
          fim();
          erroBox.hidden = false;
          erroBox.textContent = e && e.message === "muitas tentativas"
            ? "Muitos cadastros seguidos nesta mesma rede. Espere alguns minutos e toque de novo."
            : "Não consegui salvar agora. Confira a sua internet e toque de novo.";
        });
    });
  }
  function salvarLead(id, nome, email) {
    if (F) F.setLead(id);
    try { localStorage.setItem("funil:nome", nome); localStorage.setItem("funil:email", email); } catch (e) {}
  }
  function primeiroNome() {
    var n = ""; try { n = localStorage.getItem("funil:nome") || ""; } catch (e) {}
    n = (n.split(" ")[0] || "").replace(/[<>&"'`]/g, "");
    return n ? n.charAt(0).toLocaleUpperCase("pt-BR") + n.slice(1) : "";
  }
  function terminar(nome) { var cb = onOk; onOk = null; if (cb) cb(primeiroNome()); }
  function mostrar(id) {
    ["welcome", "cadastro", "chat", "result"].forEach(function (s) { var e = $(s); if (e) e.classList.toggle("active", s === id); });
    window.scrollTo(0, 0);
  }

  /* ---------- Oferta no resultado ---------- */
  function ofertaHTML(previa) {
    var s = sec("oferta"); if (!s || (s.visivel === false && !previa)) return "";
    var c = s.campos || {}; if (!c.url && !previa) return "";
    var href = c.url ? (F ? F.checkoutUrl(c.url) : c.url) : "#";
    var itens = (c.itens || []).filter(Boolean).map(function (t) { return "<li>" + ICONES.ok + "<span>" + rico(t) + "</span></li>"; }).join("");
    var preco = c.preco ? '<p class="of-preco">' + (c.preco_de ? "<s>" + esc(c.preco_de) + "</s> " : "") + "<b>" + esc(c.preco) + "</b></p>" : "";
    return '<section class="cta-box oferta-box no-print" data-sec="oferta">' +
      (c.selo ? '<div class="eyebrow">' + esc(c.selo) + "</div>" : "") +
      "<h2>" + rico(c.titulo || "") + "</h2>" + (c.texto ? "<p>" + rico(c.texto) + "</p>" : "") +
      (itens ? '<ul class="of-itens">' + itens + "</ul>" : "") + preco +
      '<a class="btn btn-gold btn-block" data-oferta href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(c.botao || "Quero") + "</a></section>";
  }
  function oferta(root, previa) {
    var old = root.querySelector(".oferta-box"); if (old) old.remove();
    var h = ofertaHTML(previa); if (!h) return;
    var tmp = document.createElement("div"); tmp.innerHTML = h; var el = tmp.firstChild;
    var wa = root.querySelector(".cta-box:not(.oferta-box)");
    var pos = (sec("oferta").campos || {}).posicao;
    if (wa) wa.parentNode.insertBefore(el, pos === "antes" ? wa : wa.nextSibling);
    else (root.querySelector(".disclaimer") || root).insertAdjacentElement("beforebegin", el);
    el.querySelector("[data-oferta]").addEventListener("click", function () {
      this.href = F ? F.checkoutUrl((sec("oferta").campos || {}).url) : this.href;
      if (F) F.track("offer_click", { origem: "resultado", rotulo: this.textContent.trim().slice(0, 60) }, { now: true });
      if (window.Pixel) window.Pixel.track("InitiateCheckout", { content_name: "Mapa VP", currency: "BRL" });
    });
  }

  /* ---------- Eventos do app → funil ---------- */
  var MAPA = { preview_view: "result_view", checkout_click: "offer_click", start: "quiz_start", question: "question", completed: "quiz_complete", valores_start: "valores_start", valores_completed: "valores_complete", result_view: "result_view", result_saved: "result_saved", whatsapp_click: "whatsapp_click", pdf: "pdf" };
  window.mapaTrack = function (ev, dados) {
    if (!F || !MAPA[ev]) return;
    F.track(MAPA[ev], dados || null, { now: ev === "whatsapp_click" || ev === "pdf" || ev === "checkout_click" });
  };

  /* Prévia do /admin: mostra a tela do grupo que está sendo editado */
  var telaPrevia = null;
  if (C.PREVIA) window.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || e.data.tipo !== "previa") return;
    telaPrevia = e.data.tela || null; setTimeout(mostrarPrevia, 0);
  });
  function mostrarPrevia() {
    if (telaPrevia === "Cadastro") { mostrar("cadastro"); return; }
    if (telaPrevia === "Resultado") {
      var r = $("result");
      r.innerHTML = '<div class="res-inner" style="max-width:640px;margin:0 auto;padding:32px 20px"><p class="welcome-foot">Prévia: só a parte editável do resultado.</p><section class="cta-box"><div class="eyebrow">Próximo passo</div><h2>(Bloco do WhatsApp)</h2></section></div>';
      oferta(r, true); mostrar("result"); return;
    }
    mostrar("welcome");
  }

  function aplicar() {
    C.aplicarTema(conteudo.tema || {});
    aplicarInicio(); aplicarCadastro();
    var r = $("result"); if (r && r.classList.contains("active") && r.querySelector(".cta-box")) oferta(r, C.PREVIA);
    if (C.PREVIA) mostrarPrevia();
  }

  // monta já (antes do app.js), com a cópia local ou o padrão
  if (inner) { inner.innerHTML = ""; montarFixos(); }
  montarCadastro();
  aplicar();

  window.MapaPagina = {
    oferta: oferta,
    texto: function (id, k) { return campo(id, k); },
    minutos: function (m) { MIN = m; aplicarInicio(); }
  };
  window.MapaCadastro = {
    feito: function () { return !!(F && F.leadId()); },
    primeiroNome: primeiroNome,
    abrir: function (cb) {
      onOk = cb; mostrar("cadastro");
      carregarLib().then(function () { var sel = $("cad-pais"); if (!sel.options.length) preencherPaises(sel); });
      setTimeout(function () { var i = $("cad-nome"); if (i && !i.value) i.focus(); }, 60);
      if (F) F.track("lead_form_view");
    }
  };
})();
