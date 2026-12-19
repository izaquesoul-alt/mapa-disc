/* Mapa VP 360 · js/m360.js
   - Mapa360.mount(el, o): bloco do 360 dentro do resultado (link de convite, contagem de respostas e,
     no Mapa VP completo e com 3+ respostas, os 3 gráficos DISC: como a pessoa se vê, como as pessoas a veem
     e como gostariam que ela fosse).
   - Mapa360.avaliar(root, token): questionário de quem avalia (página 360.html).
   Itens: IPIP (domínio público) na 3ª pessoa, as mesmas escalas que formam o DISC do Mapa
   (extroversão, assertividade, amabilidade, equilíbrio emocional, conscienciosidade). O cálculo é feito no servidor.
   Precisa de result.js (MapaResult) carregado antes. */
(function () {
  "use strict";
  var MR = window.MapaResult;
  var API = MR.API, SITE = MR.SITE, esc = MR.esc;
  var MIN = 3;
  var REL = [["trabalho", "Trabalho"], ["casa", "Casa e família"], ["amigos", "Amigos"]];
  var Q = [
    ["e1", "{n} é a alma da festa."],
    ["a1", "{n} assume o comando das situações."],
    ["m1", "{n} se solidariza com o que os outros sentem."],
    ["s1", "O humor de {n} muda com frequência."],
    ["c1", "{n} faz as tarefas logo, sem deixar para depois."],
    ["e2", "{n} não fala muito."],
    ["a2", "{n} espera que os outros tomem a frente."],
    ["m2", "{n} não se interessa pelos problemas dos outros."],
    ["s2", "Na maior parte do tempo, {n} consegue relaxar e ficar em paz."],
    ["c2", "{n} gosta de ordem e organização."],
    ["e3", "Em festas e encontros, {n} conversa com muitas pessoas diferentes."],
    ["a3", "{n} procura liderar as pessoas."],
    ["m3", "{n} dedica tempo aos outros."],
    ["s3", "{n} se chateia com facilidade."],
    ["c3", "{n} costuma bagunçar as coisas."]
  ];
  var LIKERT = MR.LIKERT;
  var FAT = {
    D: { mais: "mais iniciativa, firmeza e decisão", menos: "mais escuta e menos imposição" },
    I: { mais: "mais comunicação, entusiasmo e presença", menos: "mais foco e menos dispersão" },
    S: { mais: "mais paciência, constância e calma", menos: "mais abertura a mudanças e mais agilidade" },
    C: { mais: "mais organização, cuidado e precisão", menos: "mais flexibilidade e menos cobrança" }
  };
  var GAP = 10; // diferença (pontos) a partir da qual vale comentar
  var CHECKOUT_360 = "https://pay.cakto.com.br/38h3ch8_1417113"; // produto "Mapa VP 360 · Leitura completa" (R$ 24,97)
  var PRICE_360 = "R$ 24,97";
  var D = window.MAPA_DATA || {};

  function link(token) { return SITE + "360.html?c=" + encodeURIComponent(token); }
  function getJSON(url, cb) {
    var ctrl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 12000);
    fetch(url, { signal: ctrl ? ctrl.signal : undefined }).then(function (r) { clearTimeout(t); return r.json().then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); })
      .then(function (x) { cb(x.ok ? null : (x.j && x.j.error) || "erro", x.j, x.status); })
      .catch(function () { clearTimeout(t); cb("rede"); });
  }
  function postJSON(body, cb) {
    var ctrl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 12000);
    fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(t); return r.json().then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); })
      .then(function (x) { cb(x.ok ? null : (x.j && x.j.error) || "erro", x.j, x.status); })
      .catch(function () { clearTimeout(t); cb("rede"); });
  }
  function comboOf(d) {
    var o = ["D", "I", "S", "C"].sort(function (a, b) { return d[b] - d[a]; });
    var up = o.filter(function (k) { return d[k] > 50; });
    return { order: o, combo: (up.length ? up : [o[0]]).join("") };
  }
  function nomeFator(k) { var s = D.disc && D.disc.styles && D.disc.styles[k]; return (s ? s.name : k) + " (" + k + ")"; }

  /* ---------- Bloco do dono do resultado ---------- */
  function chart(title, sub, d, rotulos) {
    var co = comboOf(d);
    var S = (D.disc && D.disc.styles) || {};
    return '<div class="m360-chart"><div class="eyebrow">' + esc(sub) + "</div><h3>" + esc(title) + "</h3>" +
      (rotulos ? '<div class="m360-seal"><b>' + esc(co.combo) + "</b> " + esc(nomesCombo(co.combo)) + "</div>" : "") +
      '<div class="radar-wrap">' + MR.discSVG(d, co.order, co.combo) + "</div>" +
      (rotulos ? '<ul class="m360-nums">' + ["D", "I", "S", "C"].map(function (k) { return '<li style="--c:' + esc((S[k] || {}).color || "#C9A45C") + '"><b>' + k + "</b>" + Math.round(d[k]) + "</li>"; }).join("") + "</ul>" : "") + "</div>";
  }
  function nomesCombo(c) { var S = (D.disc && D.disc.styles) || {}; return c.split("").map(function (k) { return (S[k] || {}).label || k; }).join("-").replace(/\{g:([^|}]*)[^}]*\}/g, "$1"); }

  /* ---------- Leitura completa do 360 (paga: R$ 24,97 avulsa ou R$ 17,97 no combo) ---------- */
  var VISTO = {
    D: { mais: "As pessoas percebem em você mais firmeza, pressa e vontade de assumir o comando do que você imagina. Para elas isso é força, mas pode soar como imposição quando você não explica o porquê.",
         menos: "Você se vê com mais firmeza e iniciativa do que as pessoas percebem. A sua decisão talvez fique mais dentro de você do que apareça nas atitudes." },
    I: { mais: "As pessoas percebem em você mais comunicação, entusiasmo e presença do que você se dá conta. Você contagia mais do que imagina.",
         menos: "Você acredita se comunicar e se expressar mais do que as pessoas percebem. Para elas, você guarda mais o que pensa e sente." },
    S: { mais: "As pessoas enxergam em você mais calma, paciência e constância do que você vê. Para muita gente, você é um ponto de apoio.",
         menos: "As pessoas percebem menos calma e paciência do que você acredita ter. A tensão e a pressa podem estar aparecendo mais do que você nota." },
    C: { mais: "As pessoas percebem em você mais cuidado, critério e exigência do que você imagina. Isso passa confiança, mas pode soar como cobrança.",
         menos: "Você acredita ter mais organização e critério do que as pessoas percebem. Prazos, detalhes e combinados podem estar pesando na visão delas." }
  };
  var QUER = {
    D: { mais: "querem ver você se posicionar mais: dar a sua opinião, decidir e assumir a frente quando for preciso.",
         menos: "querem um pouco menos de pressa e de imposição: mais escuta antes de decidir e mais espaço para os outros." },
    I: { mais: "querem mais da sua presença: mais conversa, mais entusiasmo e mais do que você sente sendo dito em voz alta.",
         menos: "querem mais foco: menos dispersão, mais escuta e mais conclusão do que foi combinado." },
    S: { mais: "querem mais calma, paciência e constância: alguém que escuta até o fim e mantém o ritmo.",
         menos: "querem mais abertura para mudar: menos apego ao jeito de sempre e mais agilidade quando a situação pede." },
    C: { mais: "querem mais organização e cuidado com os detalhes: prazos cumpridos e combinados levados a sério.",
         menos: "querem mais leveza: menos cobrança, menos perfeccionismo e mais flexibilidade." }
  };
  var ACAO = {
    D: { mais: "Na próxima decisão em grupo, dê a sua opinião primeiro e se comprometa com um prazo.",
         menos: "Antes de decidir por todos, faça uma pergunta e espere a resposta até o fim." },
    I: { mais: "Uma vez por dia, conte a alguém próximo algo que você pensou ou sentiu, sem esperar ser perguntado.",
         menos: "Em cada conversa importante, feche um assunto com um próximo passo claro antes de abrir outro." },
    S: { mais: "Quando alguém trouxer um problema, ouça até o fim antes de responder ou resolver.",
         menos: "Escolha uma mudança pequena nesta semana e coloque em prática sem esperar o momento ideal." },
    C: { mais: "Anote cada combinado com prazo e avise antes se não for conseguir cumprir.",
         menos: "Entregue uma tarefa \"boa o suficiente\" no prazo, em vez de perfeita e atrasada." }
  };
  var REL_NOME = { trabalho: "No trabalho", casa: "Em casa e na família", amigos: "Entre os amigos" };
  function li(t) { return "<li>" + t + "</li>"; }
  function leituraCompleta(self, sel, pg) {
    var atual = sel.atual, desej = sel.desejado, h = "";
    var cs = comboOf(self).combo, ca = comboOf(atual).combo, cd = comboOf(desej).combo;
    h += '<div class="m360-sec"><h3>O retrato geral</h3><p>Você se vê como <b>' + esc(nomesCombo(cs)) + " (" + cs + ")</b>. As pessoas te veem como <b>" + esc(nomesCombo(ca)) + " (" + ca + ")</b> e gostariam de ver em você um jeito mais <b>" + esc(nomesCombo(cd)) + " (" + cd + ")</b>." +
      (cs === ca ? " A sua autopercepção bate com a forma como as pessoas te veem: isso é sinal de coerência." : " A diferença entre como você se vê e como as pessoas te veem é o ponto de partida desta leitura.") + "</p></div>";
    var cegos = [], forcas = [], quer = [], gaps = [];
    ["D", "I", "S", "C"].forEach(function (k) {
      var g1 = atual[k] - self[k], g2 = desej[k] - atual[k];
      if (Math.abs(g1) >= GAP) cegos.push("<b>" + esc(nomeFator(k)) + " (" + (g1 > 0 ? "+" : "") + Math.round(g1) + "):</b> " + esc(VISTO[k][g1 > 0 ? "mais" : "menos"]));
      if (Math.abs(g2) >= GAP) { quer.push("<b>" + esc(nomeFator(k)) + " (" + (g2 > 0 ? "+" : "") + Math.round(g2) + "):</b> elas " + esc(QUER[k][g2 > 0 ? "mais" : "menos"])); gaps.push([k, g2]); }
      if (self[k] > 50 && atual[k] > 50 && Math.abs(g2) < GAP) forcas.push("<b>" + esc(nomeFator(k)) + ":</b> você reconhece, as pessoas reconhecem e querem que continue assim.");
    });
    h += '<div class="m360-sec"><h3>Seus pontos cegos</h3><p class="m360-sub">Onde a forma como você se vê é diferente de como as pessoas te percebem.</p><ul class="ticks">' +
      (cegos.length ? cegos.map(li).join("") : li("Não há pontos cegos fortes: a forma como você se vê está bem próxima da forma como as pessoas te percebem.")) + "</ul></div>";
    h += '<div class="m360-sec"><h3>O que as pessoas esperam de você</h3><p class="m360-sub">A diferença entre como te veem hoje e como gostariam que você fosse.</p><ul class="ticks">' +
      (quer.length ? quer.map(li).join("") : li("As pessoas estão satisfeitas com o seu jeito atual: o que veem é muito próximo do que gostariam de ver.")) + "</ul></div>";
    h += '<div class="m360-sec"><h3>Forças reconhecidas</h3><ul class="ticks">' +
      (forcas.length ? forcas.map(li).join("") : li("Nenhum fator aparece forte nas três visões ao mesmo tempo. Vale descobrir, no acompanhamento, qual força você quer tornar mais visível.")) + "</ul></div>";
    var grp = REL.filter(function (r) { return pg && pg[r[0]]; }).map(function (r) {
      var x = pg[r[0]], best = null;
      ["D", "I", "S", "C"].forEach(function (k) { var g = x.desejado[k] - x.atual[k]; if (!best || Math.abs(g) > Math.abs(best[1])) best = [k, g]; });
      return "<b>" + REL_NOME[r[0]] + " (" + x.n + " respostas):</b> te veem como " + esc(nomesCombo(comboOf(x.atual).combo)) + "." +
        (best && Math.abs(best[1]) >= GAP ? " A maior expectativa é " + (best[1] > 0 ? "mais " : "menos ") + esc(nomeFator(best[0])) + "." : " Estão satisfeitos com o seu jeito.");
    });
    h += '<div class="m360-sec"><h3>Trabalho, casa e amigos</h3><ul class="ticks">' +
      (grp.length ? grp.map(li).join("") : li("Quando um grupo (trabalho, casa ou amigos) tiver 3 respostas, a leitura dele aparece aqui.")) + "</ul></div>";
    gaps.sort(function (a, b) { return Math.abs(b[1]) - Math.abs(a[1]); });
    var acoes = gaps.slice(0, 3).map(function (x) { return esc(ACAO[x[0]][x[1] > 0 ? "mais" : "menos"]); });
    if (acoes.length < 3) ["D", "I", "S", "C"].map(function (k) { return [k, atual[k] - self[k]]; }).filter(function (x) { return Math.abs(x[1]) >= GAP; })
      .sort(function (a, b) { return Math.abs(b[1]) - Math.abs(a[1]); }).forEach(function (x) { var t = esc(ACAO[x[0]][x[1] > 0 ? "menos" : "mais"]); if (acoes.length < 3 && acoes.indexOf(t) < 0) acoes.push(t); });
    if (!acoes.length) acoes.push("Mantenha o que está funcionando e peça, a cada 3 meses, que as mesmas pessoas respondam de novo para ver a evolução.");
    h += '<div class="m360-sec"><h3>Seu plano de ' + acoes.length + (acoes.length === 1 ? " ação" : " ações") + '</h3><ol class="m360-acoes">' + acoes.map(li).join("") + "</ol></div>";
    return h;
  }
  var FAKE360 = ["O retrato geral", "Seus pontos cegos", "O que as pessoas esperam de você", "Forças reconhecidas", "Trabalho, casa e amigos", "Seu plano de 3 ações"];
  function leituraBloqueada(o, x) {
    return '<div class="m360-lock"><div class="m360-lock-blur" aria-hidden="true">' + FAKE360.map(function (t) {
        return '<div class="m360-sec"><h3>' + esc(t) + '</h3><div class="fake-lines"><i></i><i></i><i class="s"></i></div></div>';
      }).join("") + "</div>" +
      '<div class="m360-lock-box"><div class="eyebrow">Leitura do seu 360</div><h3>O que essas diferenças dizem sobre você?</h3>' +
      "<p>Os gráficos mostram que existe diferença. A leitura mostra o que ela significa: seus pontos cegos, o que as pessoas esperam de você, as forças que todos reconhecem, a visão de cada convívio e um plano de 3 ações.</p>" +
      '<button type="button" class="btn btn-gold btn-block" data-m360-buy>Liberar a leitura do meu 360 · ' + esc(PRICE_360) + "</button>" +
      '<form class="pw-form m360-form" novalidate hidden><label for="m360-email">Seu melhor e-mail (a confirmação chega nele)</label>' +
      '<input id="m360-email" type="email" inputmode="email" autocomplete="email" placeholder="voce@email.com" value="' + esc(o.email || "") + '">' +
      '<button type="submit" class="btn btn-gold btn-block">Ir para o pagamento · ' + esc(PRICE_360) + "</button>" +
      '<p class="pw-err" role="alert" hidden></p><p class="pw-note">Pix ou cartão, pagamento seguro pela Cakto. Depois da confirmação, a leitura aparece aqui mesmo.</p></form>' +
      (!x.paid ? '<p class="pw-note">Vai comprar o Mapa VP completo? No pagamento dele, a leitura do 360 sai por R$ 17,97.</p>' : "") +
      "</div></div>";
  }
  function nota360() {
    return '<div class="m360-note"><span>Importante</span>O 360 mostra <b>percepções</b>: cada pessoa enxerga você a partir da relação que tem com você. As diferenças entre os gráficos não são certo ou errado, são pistas. ' +
      "Para transformar essas pistas em crescimento de verdade, é muito importante ter o <b>acompanhamento de um Treinador Comportamental</b>: ele lê os gráficos com você, entende o contexto de cada relação e monta um plano prático.</div>" +
      '<a class="btn btn-gold btn-block no-print" href="' + esc(waIzaque()) + '" target="_blank" rel="noopener">Quero ler o meu 360 com o Izaque</a>';
  }
  function wa(nomeOwner, url) {
    var t = "Oi! Estou fazendo o meu Mapa VP 360 e quero saber como você me vê. São perguntas rápidas (uns 4 minutos) e a sua resposta é anônima: " + url;
    return "https://wa.me/?text=" + encodeURIComponent(t);
  }
  function waIzaque() {
    var n = String(D.whatsapp && D.whatsapp.number || "5521969013920").replace(/\D/g, "");
    return "https://wa.me/" + n + "?text=" + encodeURIComponent("Oi, Izaque! Meu Mapa VP 360 ficou pronto e quero ler os gráficos com você.");
  }

  function mount(el, o) {
    if (!el) return;
    var st = { id: o.id || null, data: null, grupo: "geral", busy: false, err: "" };
    function load() {
      if (!st.id) { st.data = { token: null, n: 0, grupos: {} }; return render(); }
      el.innerHTML = head() + '<p class="m360-load">Carregando o seu 360…</p>';
      getJSON(API + "?id=" + encodeURIComponent(st.id) + "&m360=1", function (err, j) {
        st.data = err ? { token: null, n: 0, grupos: {}, erro: true } : j;
        render();
      });
    }
    function head() {
      return '<div class="eyebrow">Mapa VP 360</div><h2>Como as pessoas <em>te veem</em></h2>' +
        '<p class="lead">Convide quem convive com você: <b>pelo menos 3 pessoas do trabalho, até 3 de casa e até 3 amigos</b>. ' +
        "Elas respondem, de forma anônima, como te veem hoje e como gostariam que você fosse (uns 4 minutos). " +
        "A partir de 3 respostas, o seu 360 aparece aqui e se atualiza a cada nova resposta.</p>";
    }
    function counts(x) {
      var g = x.grupos || {};
      return '<div class="m360-count"><div><b>' + (x.n || 0) + "</b><span>" + ((x.n || 0) === 1 ? "resposta" : "respostas") + "</span></div>" +
        REL.map(function (r) { return "<div><b>" + (g[r[0]] || 0) + "</b><span>" + esc(r[1]) + "</span></div>"; }).join("") + "</div>";
    }
    function render() {
      var x = st.data || {}, h = head();
      if (!x.token) {
        h += '<div class="m360-start no-print">' +
          '<label class="consent"><input type="checkbox" id="m360-ok"><span>Autorizo guardar o meu resultado para montar o meu 360. Quem responder vê só o meu primeiro nome. <a href="privacidade.html#m360" target="_blank" rel="noopener">Privacidade</a></span></label>' +
          '<button type="button" class="btn btn-gold btn-block" data-m360-gerar disabled>Gerar meu link 360</button>' +
          (st.err ? '<p class="pw-err" role="alert">' + esc(st.err) + "</p>" : "") + "</div>";
        el.innerHTML = h; return wire();
      }
      var url = link(x.token), falta = Math.max(0, MIN - (x.n || 0));
      h += '<div class="m360-share no-print"><label for="m360-link">Seu link 360 (mande para cada pessoa)</label>' +
        '<input id="m360-link" type="text" readonly value="' + esc(url) + '">' +
        '<div class="m360-btns"><a class="btn btn-gold" href="' + esc(wa(o.nome, url)) + '" target="_blank" rel="noopener">Enviar pelo WhatsApp</a>' +
        '<button type="button" class="btn btn-ghost" data-m360-copy><span>Copiar link</span></button></div></div>';
      h += counts(x);
      if (falta) {
        h += '<p class="m360-hint">' + (x.n ? "Faltam <b>" + falta + "</b> " + (falta === 1 ? "resposta" : "respostas") + " para o seu 360 aparecer." : "Assim que 3 pessoas responderem, o seu 360 aparece aqui.") +
          ' <button type="button" class="linkish no-print" data-m360-reload>Atualizar</button></p>';
      } else if (x.geral) {
        var pg = x.porGrupo || {}, sel = st.grupo !== "geral" && pg[st.grupo] ? pg[st.grupo] : x.geral, lib = !!x.leitura;
        h += '<div class="m360-tabs no-print" role="tablist"><button type="button" role="tab" data-g="geral" aria-selected="' + (sel === x.geral) + '">Todos (' + x.geral.n + ")</button>" +
          REL.map(function (r) {
            var ok = !!pg[r[0]];
            return '<button type="button" role="tab" data-g="' + r[0] + '" aria-selected="' + (ok && st.grupo === r[0]) + '"' + (ok ? "" : " disabled title=\"Aparece com 3 respostas deste grupo\"") + ">" + esc(r[1]) + " (" + ((x.grupos || {})[r[0]] || 0) + ")</button>";
          }).join("") + "</div>";
        var self = o.self;
        h += '<div class="m360-charts">' +
          (self ? chart("Como você se vê", "Sua resposta", self, lib) : "") +
          chart("Como as pessoas te veem", sel.n + " respostas", sel.atual, lib) +
          chart("Como gostariam que você fosse", sel.n + " respostas", sel.desejado, lib) + "</div>";
        if (lib && self) h += '<div class="m360-read">' + leituraCompleta(self, sel, pg) + "</div>" + nota360();
        else if (!lib) h += leituraBloqueada(o, x);
        h += '<p class="m360-hint">Novas respostas entram sozinhas. <button type="button" class="linkish no-print" data-m360-reload>Atualizar</button></p>';
      }
      el.innerHTML = h; wire();
    }
    function wire() {
      var ok = el.querySelector("#m360-ok"), gen = el.querySelector("[data-m360-gerar]");
      if (ok && gen) ok.onchange = function () { gen.disabled = !ok.checked; };
      if (gen) gen.onclick = function () {
        if (st.busy) return; st.busy = true; st.err = ""; gen.disabled = true; gen.textContent = "Gerando…";
        var body = st.id ? { id: st.id } : (o.body ? o.body() : null);
        if (!body) { st.busy = false; st.err = "Não deu para gerar agora. Tente de novo."; return render(); }
        body.action = "convite360"; body.consent_360 = true;
        postJSON(body, function (err, j) {
          st.busy = false;
          if (err || !j || !j.token) { st.err = err === "muitas tentativas" ? "Muitas tentativas. Espere alguns minutos." : "Não deu para gerar o link agora. Verifique a internet e tente de novo."; return render(); }
          st.id = j.id; if (o.onId) o.onId(j.id);
          st.data = { token: j.token, n: 0, grupos: {}, paid: o.paid };
          load();
        });
      };
      var cp = el.querySelector("[data-m360-copy]");
      if (cp) cp.onclick = function () {
        var i = el.querySelector("#m360-link"), s = cp.querySelector("span");
        var done = function () { s.textContent = "Link copiado!"; setTimeout(function () { s.textContent = "Copiar link"; }, 2500); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(i.value).then(done, function () { i.select(); try { document.execCommand("copy"); done(); } catch (e) {} });
        else { i.select(); try { document.execCommand("copy"); done(); } catch (e) {} }
      };
      [].forEach.call(el.querySelectorAll("[data-m360-reload]"), function (b) { b.onclick = load; });
      var buy = el.querySelector("[data-m360-buy]"), fm = el.querySelector(".m360-form");
      if (buy && fm) {
        buy.onclick = function () { buy.hidden = true; fm.hidden = false; var i = fm.querySelector("input"); i.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(function () { i.focus(); }, 300); if (o.onBuyOpen) o.onBuyOpen(); };
        fm.onsubmit = function (e) {
          e.preventDefault();
          var inp = fm.querySelector("input"), btn = fm.querySelector("button"), er = fm.querySelector(".pw-err"), email = inp.value.trim().toLowerCase();
          er.hidden = true;
          if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) { er.textContent = "Confira o e-mail: ele precisa estar completo, como nome@gmail.com."; er.hidden = false; return; }
          var old = btn.textContent; btn.disabled = true; btn.textContent = "Abrindo o pagamento…";
          postJSON({ action: "checkout360", id: st.id, email: email, consent_buy: true }, function (err, j) {
            if (err || !j) { btn.disabled = false; btn.textContent = old; er.textContent = "Não deu para abrir o pagamento agora. Verifique a internet e tente de novo."; er.hidden = false; return; }
            if (j.paid) return load();
            if (o.onBuy) o.onBuy();
            var t = encodeURIComponent(j.callback);
            location.href = CHECKOUT_360 + "?callback=" + t + "&sck=" + t + "&email=" + encodeURIComponent(email);
          });
        };
      }
      [].forEach.call(el.querySelectorAll(".m360-tabs [data-g]"), function (b) { b.onclick = function () { st.grupo = b.getAttribute("data-g"); render(); }; });
    }
    load();
  }

  /* ---------- Página de quem avalia (360.html) ---------- */
  function avaliar(root, c) {
    var KEY = "mapa360:feito:" + c;
    var st = { nome: "", rel: "", fase: "atual", i: 0, atual: {}, desejado: {} };
    function n(t) { return t.replace(/\{n\}/g, st.nome); }
    function page(h) { root.innerHTML = '<div class="m360-page">' + h + "</div>"; window.scrollTo(0, 0); }
    function fail(t, p) { page('<div class="eyebrow">Mapa VP 360</div><h1>' + esc(t) + "</h1><p>" + esc(p) + '</p><p><a class="btn btn-gold" href="./">Conhecer o Mapa VP</a></p>'); }
    var feito = false; try { feito = localStorage.getItem(KEY) === "1"; } catch (e) {}
    if (!/^[0-9a-f]{20}$/.test(c || "")) return fail("Link incompleto", "Confira se o link foi copiado inteiro.");
    getJSON(API + "?c=" + encodeURIComponent(c), function (err, j) {
      if (err) return fail(err === "rede" ? "Não deu para carregar" : "Link inválido", err === "rede" ? "Verifique a sua internet e tente de novo." : "Este link não existe mais ou foi digitado errado.");
      st.nome = j.nome || "esta pessoa";
      if (!j.aberto) return fail("Avaliações encerradas", st.nome + " já recebeu o número máximo de respostas. Obrigado!");
      if (feito) return obrigado(true);
      intro();
    });
    function intro() {
      page('<div class="brand"><div class="brand-mark" aria-hidden="true">CT</div><div class="brand-name">Comportamento<br>Transformado</div></div>' +
        '<div class="eyebrow">Mapa VP 360</div><h1>Como você vê <em>' + esc(st.nome) + "</em>?</h1>" +
        "<p>" + esc(st.nome) + " está fazendo o <b>Mapa VP</b>, a análise do perfil comportamental DISC, e convidou você para contar como percebe o jeito de ser de " + esc(st.nome) + " no dia a dia.</p>" +
        '<ul class="perks"><li><span>15 frases, respondidas 2 vezes: como ' + esc(st.nome) + " é hoje e como você gostaria que fosse. Uns 4 minutos.</span></li>" +
        "<li><span><b>Anônimo:</b> " + esc(st.nome) + " vê só a média de pelo menos 3 pessoas, nunca a sua resposta.</span></li></ul>" +
        '<fieldset class="m360-rel"><legend>De onde você conhece ' + esc(st.nome) + "?</legend>" +
        REL.map(function (r) { return '<label><input type="radio" name="rel" value="' + r[0] + '"><span>' + esc(r[1]) + "</span></label>"; }).join("") + "</fieldset>" +
        '<label class="consent"><input type="checkbox" id="ok"><span>Concordo em responder de forma anônima. Minhas respostas servem só para o Mapa VP 360 de ' + esc(st.nome) +
        ' e não incluem meu nome nem contato. <a href="privacidade.html#m360" target="_blank" rel="noopener">Privacidade</a></span></label>' +
        '<button type="button" class="btn btn-gold btn-block" id="go" disabled>Começar</button>' +
        '<p class="welcome-foot">Ferramenta de autoconhecimento. Não substitui acompanhamento psicológico.</p>');
      var ok = root.querySelector("#ok"), go = root.querySelector("#go");
      var upd = function () { var r = root.querySelector("input[name=rel]:checked"); st.rel = r ? r.value : ""; go.disabled = !(ok.checked && st.rel); };
      ok.onchange = upd; [].forEach.call(root.querySelectorAll("input[name=rel]"), function (r) { r.onchange = upd; });
      go.onclick = function () { st.fase = "atual"; st.i = 0; pergunta(); };
    }
    function fase2() {
      page('<div class="eyebrow">Mapa VP 360 · Parte 2 de 2</div><h1>Agora, como você <em>gostaria</em> que ' + esc(st.nome) + " fosse</h1>" +
        "<p>As mesmas 15 frases. Desta vez, responda pensando no jeito de ser que você gostaria de ver em " + esc(st.nome) + ".</p>" +
        '<button type="button" class="btn btn-gold btn-block" id="go">Continuar</button>');
      root.querySelector("#go").onclick = function () { st.fase = "desejado"; st.i = 0; pergunta(); };
    }
    function pergunta() {
      var q = Q[st.i], ans = st[st.fase], tot = Q.length * 2, feitas = (st.fase === "atual" ? 0 : Q.length) + st.i;
      var pct = Math.round(feitas / tot * 100);
      page('<div class="m360-top"><button type="button" class="icon-btn" id="back" aria-label="Voltar"' + (st.i === 0 ? " disabled" : "") + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' +
        '<div class="progress-wrap"><div class="progress-meta"><span>' + (st.fase === "atual" ? "Como " + esc(st.nome) + " é hoje" : "Como você gostaria que " + esc(st.nome) + " fosse") + "</span><span>" + (st.i + 1) + "/" + Q.length + "</span></div>" +
        '<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><div class="progress-bar" style="width:' + pct + '%"></div></div></div></div>' +
        '<p class="m360-q">' + (st.fase === "desejado" ? '<span class="m360-pre">Eu gostaria que fosse assim:</span>' : "") + esc(n(q[1])) + "</p>" +
        '<div class="m360-opts">' + LIKERT.map(function (l, k) { return '<button type="button" class="m360-opt' + (ans[q[0]] === k + 1 ? " on" : "") + '" data-v="' + (k + 1) + '">' + esc(l) + "</button>"; }).join("") + "</div>");
      root.querySelector("#back").onclick = function () { if (st.i > 0) { st.i--; pergunta(); } };
      [].forEach.call(root.querySelectorAll(".m360-opt"), function (b) {
        b.onclick = function () {
          ans[q[0]] = +b.getAttribute("data-v"); b.classList.add("on");
          setTimeout(function () {
            if (st.i < Q.length - 1) { st.i++; return pergunta(); }
            if (st.fase === "atual") return fase2();
            enviar();
          }, 180);
        };
      });
    }
    function enviar(retry) {
      page('<div class="page-msg"><div class="spinner" aria-hidden="true"></div><p>Enviando as suas respostas…</p></div>');
      postJSON({ action: "avaliar360", c: c, consent: true, relacao: st.rel, atual: st.atual, desejado: st.desejado }, function (err) {
        if (err) {
          var t = err === "muitas tentativas" ? "Muitas respostas seguidas deste aparelho. Tente de novo mais tarde." : err === "limite" ? st.nome + " já recebeu o número máximo de respostas." : "Não deu para enviar. Verifique a internet e tente de novo.";
          page('<div class="eyebrow">Mapa VP 360</div><h1>Quase lá</h1><p>' + esc(t) + '</p><button type="button" class="btn btn-gold btn-block" id="again">Tentar de novo</button>');
          root.querySelector("#again").onclick = function () { enviar(true); };
          return;
        }
        try { localStorage.setItem(KEY, "1"); } catch (e) {}
        obrigado(false);
      });
    }
    function obrigado(antes) {
      page('<div class="eyebrow">Mapa VP 360</div><h1>Obrigado! 💛</h1>' +
        "<p>" + (antes ? "Você já respondeu o 360 de " + esc(st.nome) + " neste aparelho." : "Suas respostas foram enviadas de forma anônima. Elas vão ajudar " + esc(st.nome) + " a se enxergar melhor.") + "</p>" +
        '<div class="m360-cta"><h2>E você, como age?</h2><p>Faça o seu <b>Mapa VP</b>: a análise do seu perfil comportamental DISC e da Teoria dos Valores Motivadores. Você começa de graça.</p>' +
        '<a class="btn btn-gold btn-block" href="./?utm_source=mapa360&utm_medium=convite&utm_campaign=360">Fazer o meu Mapa VP</a></div>');
    }
  }

  window.Mapa360 = { mount: mount, avaliar: avaliar, link: link, Q: Q };
})();
