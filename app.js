/* Mapa VP · app.js — motor genérico do chat + resultado.
   Lê tudo de window.MAPA_DATA (data.js). Não edite textos aqui. */
(function () {
  "use strict";
  var D = window.MAPA_DATA;
  if (!D) { document.body.innerHTML = "<p style='padding:24px'>Erro: data.js não carregou.</p>"; return; }

  var LIKERT = D.likert || ["Discordo totalmente", "Discordo", "Nem concordo, nem discordo", "Concordo", "Concordo totalmente"];
  var KEY = "mapaEmocional:" + (D.version || "1");
  var REDUCED = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var scaleById = {};
  (D.scales || []).forEach(function (s) { scaleById[s.id] = s; });
  var sectionById = {};
  (D.sections || []).forEach(function (s, i) { s._i = i; sectionById[s.id] = s; });
  var questions = D.questions || [];

  /* ---------- Analytics opcional: defina window.mapaTrack = fn(evento, dados) ---------- */
  function track(ev, data) { try { if (typeof window.mapaTrack === "function") window.mapaTrack(ev, data || {}); } catch (e) {} }

  /* ---------- Estado + localStorage ---------- */
  var state = load() || fresh();
  function fresh() { return { consent: null, name: "", answers: {}, done: false }; }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); return s && s.answers ? s : null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function wipe() { try { localStorage.removeItem(KEY); } catch (e) {} state = fresh(); }

  /* ---------- Utilitários ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function Gx(t) { return window.MapaResult ? window.MapaResult.G(String(t)) : String(t); }
  function fill(t) { return Gx(t).replace(/\{nome\}/g, esc(state.name || "")); }
  function arr(x) { return x == null ? [] : Array.isArray(x) ? x : [x]; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function show(id) {
    ["welcome", "cadastro", "chat", "result"].forEach(function (s) { var e = $(s); if (e) e.classList.toggle("active", s === id); });
    window.scrollTo(0, 0);
  }

  /* ---------- Roteiro linear do chat ---------- */
  var steps = [];
  arr(D.intro).forEach(function (t) { steps.push({ type: "msg", text: t }); });
  // com o formulário de cadastro (js/mapa-pagina.js) o nome já vem de lá
  if (!window.MapaCadastro) {
    steps.push({ type: "msg", text: D.askName || "Qual é o seu primeiro nome?" });
    steps.push({ type: "name" });
  }
  // gênero da linguagem: f | m | n (resolve {g:masculino|feminino|neutro} em data.js e valores.js)
  var GENDER_OPTS = [["f", "Feminino"], ["m", "Masculino"], ["n", "Prefiro não informar"]];
  steps.push({ type: "msg", text: D.askGender || "Como você prefere que eu me refira a você?" });
  steps.push({ type: "gender" });
  arr(D.afterName).forEach(function (t) { steps.push({ type: "msg", text: t }); });
  var lastSection = null;
  questions.forEach(function (q, i) {
    if (q.section !== lastSection) {
      lastSection = q.section;
      var sec = sectionById[q.section];
      if (sec) {
        steps.push({ type: "section", sec: sec });
        arr(sec.transition).forEach(function (t) { steps.push({ type: "msg", text: t }); });
      }
    }
    steps.push({ type: "q", q: q, n: i + 1 });
  });
  if (window.VALORES_DATA) steps.push({ type: "offer" }); // Parte 2 como continuação natural
  arr(D.outro).forEach(function (t) { steps.push({ type: "msg", text: t }); });
  steps.push({ type: "end" });

  /* Fluxos do chat: F = fluxo atual. flow1 = Mapa VP parte 1 (DISC); flow2 = Parte 2 (valores.js), opcional. */
  var flow1 = { steps: steps, questions: questions, likert: LIKERT, ans: function () { return state.answers; }, end: function (a) { finish(a); } };
  var V = window.VALORES_DATA, flow2 = null;
  function valState() { if (!state.val || typeof state.val !== "object") state.val = { answers: {}, done: false }; if (!state.val.answers) state.val.answers = {}; return state.val; }
  if (V && V.questions && V.questions.length) {
    var s2 = [];
    arr(V.intro).forEach(function (t) { s2.push({ type: "msg", text: t }); });
    V.questions.forEach(function (q, i) { s2.push({ type: "q", q: q, n: i + 1 }); });
    arr(V.outro).forEach(function (t) { s2.push({ type: "msg", text: t }); });
    s2.push({ type: "end" });
    flow2 = { steps: s2, questions: V.questions, likert: V.likert || LIKERT, ans: function () { return valState().answers; }, end: function (a) { finishValores(a); }, label: "Parte 2 · Valores" };
  }
  var F = flow1;

  var OFFER = (V && V.offer) || {
    text: "Falta só uma parte para o seu Mapa ficar completo, {nome}: os seus <b>valores motivadores</b>, aquilo que te move por dentro. São 24 frases, uns 3 minutos.",
    cta: "Continuar ➜", skip: "Ver meu resultado agora"
  };
  function offerActive() { return !!flow2 && !valState().done; }

  function genderLabel(g) { for (var i = 0; i < GENDER_OPTS.length; i++) if (GENDER_OPTS[i][0] === g) return GENDER_OPTS[i][1]; return ""; }
  function setG() { if (window.MapaResult) window.MapaResult.setGender(state.g || "n"); }
  setG();

  function isPending(st) {
    return (st.type === "name" && !state.name) || (st.type === "gender" && !state.g) || (st.type === "q" && F.ans()[st.q.id] == null) ||
      (st.type === "offer" && offerActive() && !state.offer);
  }

  /* ---------- Renderização do chat ---------- */
  var log = $("log"), composer = $("composer"), cursor = 0, busy = false;

  /* ---------- Rolagem automática ----------
     Sempre leva a última mensagem para logo acima dos botões. Se a pessoa rolar para cima de propósito
     (dedo/roda do mouse), não força enquanto ela lê; volta a rolar na próxima resposta (force). */
  var IN_APP = /Instagram|FBAN|FBAV/i.test(navigator.userAgent || "");
  var userAway = false, lastGesture = 0;
  function distBottom() { return log.scrollHeight - log.clientHeight - log.scrollTop; }
  ["touchstart", "touchmove", "wheel", "pointerdown"].forEach(function (ev) {
    log.addEventListener(ev, function () { lastGesture = Date.now(); }, { passive: true });
  });
  log.addEventListener("scroll", function () {
    var d = distBottom();
    if (d < 40) userAway = false;
    else if (Date.now() - lastGesture < 1200 && d > 120) userAway = true;
  }, { passive: true });
  function scrollDown(force) {
    if (force) userAway = false;
    if (userAway) return;
    requestAnimationFrame(function () {
      if (userAway) return;
      var top = log.scrollHeight;
      if (REDUCED || IN_APP || typeof log.scrollTo !== "function") log.scrollTop = top; // sem smooth no navegador interno
      else { try { log.scrollTo({ top: top, behavior: "smooth" }); } catch (e) { log.scrollTop = top; } }
    });
  }
  // a área do log muda de altura quando os botões aparecem/somem ou o teclado abre: mantém o fim à vista
  if (window.ResizeObserver) new ResizeObserver(function () { if (!userAway) log.scrollTop = log.scrollHeight; }).observe(log);

  /* Altura real da tela (navegador interno do Instagram/Facebook e teclado aberto). */
  function fitViewport() {
    var vv = window.visualViewport, h = vv ? vv.height : window.innerHeight;
    document.documentElement.style.setProperty("--app-h", Math.round(h) + "px");
    document.documentElement.style.setProperty("--app-top", Math.round(vv ? vv.offsetTop : 0) + "px");
  }
  fitViewport();
  window.addEventListener("resize", fitViewport);
  window.addEventListener("orientationchange", function () { setTimeout(fitViewport, 300); });
  if (window.visualViewport) { visualViewport.addEventListener("resize", fitViewport); visualViewport.addEventListener("scroll", fitViewport); }
  function addBubble(cls, html, instant) {
    var b = el("div", "bubble " + cls + (instant ? " instant" : ""), html);
    log.appendChild(b); scrollDown(/(^| )me( |$)/.test(cls)); return b;
  }
  function addDivider(sec, instant) {
    var total = (D.sections || []).length;
    log.appendChild(el("div", "divider" + (instant ? " instant" : ""), "Parte " + (sec._i + 1) + " de " + total + " · " + esc(sec.title)));
    scrollDown();
  }
  function izaqueSays(html, cls) {
    if (REDUCED) { addBubble("izq " + (cls || ""), html); return Promise.resolve(); }
    var tmp = el("div"); tmp.innerHTML = html;
    var len = (tmp.textContent || "").length;
    var dur = Math.min(1600, 420 + len * 18);
    var ty = el("div", "typing", "<i></i><i></i><i></i>");
    log.appendChild(ty); scrollDown();
    $("status").textContent = "digitando…";
    return wait(dur).then(function () {
      ty.remove(); $("status").textContent = "online";
      addBubble("izq " + (cls || ""), html);
      return wait(260);
    });
  }
  function renderPast(st) {
    if (st.type === "msg") addBubble("izq", fill(st.text), true);
    else if (st.type === "section") addDivider(st.sec, true);
    else if (st.type === "name") addBubble("me", esc(state.name), true);
    else if (st.type === "gender") addBubble("me", esc(genderLabel(state.g)), true);
    else if (st.type === "offer") {
      if (!state.offer) return;
      addBubble("izq", fill(OFFER.text), true);
      addBubble("me", esc(state.offer === "continue" ? OFFER.cta : OFFER.skip), true);
    }
    else if (st.type === "q") {
      addBubble("izq q", esc(Gx(st.q.text)), true);
      addBubble("me", esc(F.likert[F.ans()[st.q.id] - 1]), true);
    }
  }

  function updateProgress(st) {
    var qs = F.questions, A = F.ans();
    var answered = qs.filter(function (q) { return A[q.id] != null; }).length;
    var pct = qs.length ? Math.round(answered / qs.length * 100) : 0;
    $("progress-bar").style.width = pct + "%";
    $("progress").setAttribute("aria-valuenow", pct);
    $("prog-count").textContent = "Pergunta " + Math.min(answered + 1, qs.length) + " de " + qs.length;
    var sec = null, S = F.steps;
    for (var i = Math.min(cursor, S.length - 1); i >= 0; i--) { if (S[i].type === "q") { sec = sectionById[S[i].q.section]; break; } if (S[i].type === "section") { sec = S[i].sec; break; } }
    $("prog-section").textContent = F.label || (sec ? sec.title : "Início");
    $("btn-back").disabled = busy || lastAnsweredIndex() < 0;
  }
  function lastAnsweredIndex() {
    for (var i = cursor - 1; i >= 0; i--) {
      var s = F.steps[i];
      if ((s.type === "q" && F.ans()[s.q.id] != null) || (s.type === "name" && state.name) || (s.type === "gender" && state.g)) return i;
    }
    return -1;
  }

  /* Reconstrói o histórico sem animação até o primeiro passo pendente. */
  function rebuild() {
    log.innerHTML = ""; composer.hidden = true; composer.innerHTML = "";
    rebuildLoop();
  }
  function rebuildLoop() {
    for (cursor = 0; cursor < F.steps.length; cursor++) {
      var st = F.steps[cursor];
      if (st.type === "end") return F.end();
      if (st.type === "offer" && F === flow1 && state.offer === "continue" && offerActive()) {
        renderPast(st); F = flow2; return rebuildLoop(); // continua na Parte 2, no mesmo histórico
      }
      if (isPending(st)) {
        if (st.type === "q") addBubble("izq q", esc(Gx(st.q.text)), true);
        if (st.type === "offer") addBubble("izq", fill(OFFER.text), true);
        prompt(st);
        log.style.scrollBehavior = "auto";
        requestAnimationFrame(function () { log.scrollTop = log.scrollHeight; log.style.scrollBehavior = ""; });
        return;
      }
      renderPast(st);
    }
  }

  /* Avança com animação a partir do cursor até o próximo input. */
  function advance() {
    busy = true; updateProgress();
    var loop = function () {
      if (cursor >= F.steps.length) return;
      var st = F.steps[cursor];
      if (st.type === "end") { busy = false; return F.end(true); }
      if (st.type === "section") { addDivider(st.sec); cursor++; return wait(350).then(loop); }
      if (st.type === "msg") { return izaqueSays(fill(st.text)).then(function () { cursor++; return loop(); }); }
      if (st.type === "offer" && isPending(st)) { return izaqueSays(fill(OFFER.text)).then(function () { busy = false; prompt(st); }); }
      if (st.type === "offer") { cursor++; return loop(); }
      if (isPending(st)) {
        if (st.type === "q") return izaqueSays(esc(Gx(st.q.text)), "q").then(function () { busy = false; prompt(st); });
        busy = false; return prompt(st);
      }
      renderPast(st); cursor++; return loop();
    };
    return loop();
  }

  function prompt(st) {
    composer.innerHTML = ""; composer.hidden = false;
    updateProgress();
    if (st.type === "name") {
      var f = el("form", "name-form");
      f.innerHTML = '<input id="name-input" type="text" autocomplete="given-name" autocapitalize="words" maxlength="30" placeholder="Seu primeiro nome" aria-label="Seu primeiro nome" required>' +
        '<button type="submit" aria-label="Enviar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>';
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = (f.querySelector("input").value || "").trim().split(/\s+/)[0] || "";
        v = v.replace(/[<>&"'`]/g, "");
        if (!v) return;
        state.name = v.charAt(0).toLocaleUpperCase("pt-BR") + v.slice(1);
        save(); track("name_entered");
        composer.hidden = true;
        addBubble("me", esc(state.name));
        cursor++; advance();
      });
      composer.appendChild(f);
      setTimeout(function () { var i = $("name-input"); if (i) i.focus(); }, 50);
    } else if (st.type === "gender") {
      var gb = el("div", "likert choice3");
      gb.setAttribute("role", "group"); gb.setAttribute("aria-label", "Como prefere que eu me refira a você?");
      GENDER_OPTS.forEach(function (o) {
        var b = el("button", null, "<span>" + esc(o[1]) + "</span>"); b.type = "button";
        b.addEventListener("click", function () {
          if (busy) return;
          busy = true; b.classList.add("sel");
          state.g = o[0]; setG(); save(); track("gender", { g: o[0] });
          setTimeout(function () { composer.hidden = true; addBubble("me", esc(o[1])); cursor++; advance(); }, 170);
        });
        gb.appendChild(b);
      });
      composer.appendChild(gb); scrollDown();
    } else if (st.type === "offer") {
      var ob = el("div", "offer-box");
      ob.innerHTML = '<button type="button" class="btn btn-gold btn-block" data-go>' + esc(OFFER.cta) + '</button><button type="button" class="linkish" data-now>' + esc(OFFER.skip) + "</button>";
      var pick = function (choice, label, btn) {
        if (busy) return;
        busy = true; btn.classList.add("sel"); state.offer = choice; save(); track(choice === "continue" ? "valores_offer_continue" : "valores_offer_now");
        setTimeout(function () {
          composer.hidden = true; addBubble("me", esc(label));
          if (choice === "continue") { F = flow2; cursor = 0; busy = false; return advance(); }
          cursor++; advance();
        }, 170);
      };
      ob.querySelector("[data-go]").addEventListener("click", function () { pick("continue", OFFER.cta, this); });
      ob.querySelector("[data-now]").addEventListener("click", function () { pick("now", OFFER.skip, this); });
      composer.appendChild(ob); scrollDown();
    } else if (st.type === "q") {
      var box = el("div", "likert" + (F.likert.length === 6 ? " likert6" : ""));
      box.setAttribute("role", "group"); box.setAttribute("aria-label", "Quanto essa frase combina com você?");
      var A = F.ans();
      F.likert.forEach(function (label, i) {
        var b = el("button", null, '<span class="dot" aria-hidden="true"></span><span>' + esc(label) + "</span>");
        b.type = "button"; b.dataset.v = i + 1;
        b.addEventListener("click", function () {
          if (busy) return;
          busy = true; b.classList.add("sel");
          A[st.q.id] = i + 1; save();
          if (st.n === 1) track(F === flow1 ? "first_answer" : "valores_first_answer");
          track("question", { n: st.n, total: F.questions.length, texto: String(Gx(st.q.text)).slice(0, 160), parte: F === flow1 ? "disc" : "valores" });
          setTimeout(function () {
            composer.hidden = true;
            addBubble("me", esc(label));
            cursor++; advance();
          }, 170);
        });
        box.appendChild(b);
      });
      composer.appendChild(box);
    }
  }

  $("btn-back").addEventListener("click", function () {
    if (busy) return;
    var i = lastAnsweredIndex(); if (i < 0) return;
    var st = F.steps[i];
    if (st.type === "q") delete F.ans()[st.q.id]; else if (st.type === "gender") state.g = ""; else state.name = "";
    save(); rebuild();
  });

  /* ---------- Resultado (render compartilhado em result.js) ---------- */
  var MR = window.MapaResult, resultOpts = null, sending = false;

  function finish(animated) {
    state.done = true;
    if (!state.doneAt) state.doneAt = new Date().toISOString();
    save();
    composer.hidden = true;
    updateProgress();
    track("completed");
    var go = function () { renderResult(); show("result"); };
    if (animated) setTimeout(go, REDUCED ? 200 : 1300); else go();
  }

  var m360Body = false;
  function renderResult() {
    var vs = valState();
    resultOpts = {
      valores: vs.done ? MR.valoresCompute(vs.answers) : null,
      invite: !!flow2 && !vs.done,
      onValoresStart: openValores,
      onValoresSkip: function () { track("valores_skip"); },
      nome: state.name, answers: state.answers, date: state.doneAt,
      link: state.resultId ? MR.resultUrl(state.resultId, state.g || "n") : null,
      footerHTML: '<button class="linkish" id="btn-redo">Refazer o mapa</button><button class="linkish" id="btn-erase">Apagar meus dados deste aparelho</button><a href="privacidade.html">Privacidade</a>',
      onWhatsApp: function () { track("whatsapp_click"); },
      onPrint: function () { track("pdf"); },
      m360: {
        id: state.resultId || null, paid: !!state.paid,
        body: function () {
          var vs2 = valState(), b = resultBody(MR.compute(resultOpts)); m360Body = true;
          if (vs2.done) { b.valores = MR.valoresCompute(vs2.answers); b.answers_valores = vs2.answers; }
          return b;
        },
        onId: function (id) { state.resultId = id; if (m360Body && valState().done) valState().posted = true; save(); track("m360_link"); }
      }
    };
    var r;
    if (!state.email) { var ce = $("cad-email"); if (ce && ce.value) { state.email = ce.value.trim().toLowerCase(); save(); } }
    if (state.paid && state.resultId) {
      r = MR.mount($("result"), resultOpts);           // pago: relatório completo
      track("result_view", { combo: r && r.sum ? r.sum.combo || null : null, valores: !!resultOpts.valores, pago: true });
    } else {
      r = MR.compute(resultOpts);                       // não pago: prévia + embaçado + CTA
      MR.mountPreview($("result"), Object.assign({}, resultOpts, {
        hasValores: !!resultOpts.valores, email: state.email || "", onCheckout: checkout
      }));
      track("preview_view", { combo: r && r.sum ? r.sum.combo || null : null });
      if (!liberarTurma()) checkPaid();
    }
    if (window.MapaPagina) window.MapaPagina.oferta($("result"));
    $("btn-redo").addEventListener("click", function () {
      var keep = { name: state.name, consent: state.consent, share: state.share, utm: state.utm, g: state.g, email: state.email };
      wipe(); state.g = keep.g; state.name = keep.name; state.email = keep.email; state.consent = keep.consent; state.share = keep.share; state.utm = keep.utm; save(); openChat();
    });
    $("btn-erase").addEventListener("click", function () { wipe(); location.reload(); });
    if (state.share && !state.resultId) sendResult(r);
    else postValores();
    return r;
  }

  /* ---------- Relatório pago (Cakto) ---------- */
  function resultBody(r) {
    var sum = r.sum, ctx = r.ctx, disc = null;
    if (sum.disc) { disc = {}; ["D", "I", "S", "C"].forEach(function (k) { disc[k] = Math.round(sum.disc[k] * 10) / 10; }); }
    return {
      nome: state.name, version: D.version || "", combo: sum.combo || null, perfil: sum.short || "",
      scores: ctx.scores, bands: ctx.bands, disc: disc, answers: state.answers,
      utm: Object.assign({}, state.utm || {}, { genero: state.g || "n" })
    };
  }
  function checkout(email, done) {
    state.email = email; save();
    track("checkout_click");
    var vs = valState(), vals = vs.done ? MR.valoresCompute(vs.answers) : null;
    var body = state.resultId ? { id: state.resultId } : resultBody(MR.compute(resultOpts));
    body.email = email;
    if (vals) { body.valores = vals; body.answers_valores = vs.answers; }
    MR.startCheckout(body, function (fail, id) {
      if (id) { state.resultId = id; if (vals) vs.posted = true; save(); }
      done(fail);
    });
  }
  /* Se já existe um resultado salvo, confere se foi pago e, se sim, abre o relatório completo. */
  var checking = false;
  function checkPaid() {
    if (checking || !state.resultId || !window.fetch) return;
    checking = true;
    fetch(MR.API + "?id=" + encodeURIComponent(state.resultId))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (x) { checking = false; if (x && x.paid) { state.paid = true; save(); track("paid_view"); renderResult(); } })
      .catch(function () { checking = false; });
  }

  /* ---------- Parte 2 · Valores motivadores ---------- */
  function openValores() {
    if (!flow2) return;
    F = flow2; track("valores_start");
    show("chat"); log.innerHTML = ""; composer.hidden = true; busy = false;
    if (Object.keys(valState().answers).length) return rebuild();
    cursor = 0; advance();
  }
  function finishValores(animated) {
    var vs = valState();
    vs.done = true; if (!vs.doneAt) vs.doneAt = new Date().toISOString();
    if (!state.done) { state.done = true; if (!state.doneAt) state.doneAt = vs.doneAt; track("completed"); }
    save(); composer.hidden = true; updateProgress(); track("valores_completed");
    var go = function () {
      F = flow1; renderResult(); show("result");
      var sec = document.getElementById("valores");
      if (sec) setTimeout(function () { sec.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" }); }, 60);
    };
    if (animated) setTimeout(go, REDUCED ? 200 : 1300); else go();
  }
  /* POST dos valores: só com a devolutiva marcada e o id já salvo. 6 s, sem travar a tela. */
  var valSending = false;
  function postValores() {
    var vs = valState();
    if ((!state.share && !state.turmaOk) || !state.resultId || !vs.done || vs.posted || valSending || !window.fetch) return;
    var vals = MR.valoresCompute(vs.answers); if (!vals) return;
    valSending = true;
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 6000);
    fetch(MR.API, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ id: state.resultId, valores: vals, answers_valores: vs.answers }), signal: ctrl ? ctrl.signal : undefined })
      .then(function (res) { clearTimeout(timer); valSending = false; if (!res.ok) throw new Error("HTTP " + res.status); vs.posted = true; save(); track("valores_saved"); })
      .catch(function (e) { clearTimeout(timer); valSending = false; console.warn("[Mapa] valores não foram salvos:", e && e.message || e); });
  }

  /* POST só com o consentimento opcional marcado. Não trava a tela: timeout de 6 s;
     se falhar, a mensagem do WhatsApp continua sem o link. */
  function sendResult(r) {
    if (sending || !MR || !window.fetch) return;
    sending = true;
    var body = resultBody(r); body.consent = true; // gênero vai em utm.genero (sem migração na API)
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 6000);
    fetch(MR.API, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body), signal: ctrl ? ctrl.signal : undefined })
      .then(function (res) { if (!res.ok) throw new Error("HTTP " + res.status); return res.json(); })
      .then(function (j) {
        clearTimeout(timer); sending = false;
        if (!j || !j.id) throw new Error("resposta sem id");
        state.resultId = j.id; save();
        if (resultOpts && state.paid) MR.attachLink($("result"), resultOpts, MR.resultUrl(j.id, state.g || "n"));
        track("result_saved", { resultado_id: j.id });
        postValores();
      })
      .catch(function (e) { clearTimeout(timer); sending = false; console.warn("[Mapa] resultado não foi salvo:", e && e.message || e); });
  }

  /* ---------- UTMs da URL de entrada (guardadas no aparelho; só vão ao servidor com a devolutiva) ---------- */
  (function () {
    var p = new URLSearchParams(location.search), u = {}, any = false;
    ["source", "medium", "campaign", "content"].forEach(function (k) { var v = p.get("utm_" + k); if (v) { u[k] = v.slice(0, 120); any = true; } });
    if (any) { state.utm = u; save(); }
  })();

  /* ---------- Turma de treinamento (?turma=código): libera o Mapa VP completo sem custo ----------
     O código fica guardado no aparelho (chave própria, sobrevive ao "Refazer"). No fim do Mapa,
     o servidor confere a turma e marca o resultado como "cortesia" (não conta como venda). */
  var TURMA_KEY = "mapaVP:turma";
  function turmaGet() { try { return localStorage.getItem(TURMA_KEY) || ""; } catch (e) { return ""; } }
  function turmaSet(c) { try { if (c) localStorage.setItem(TURMA_KEY, c); else localStorage.removeItem(TURMA_KEY); } catch (e) {} }
  (function () {
    var c = (new URLSearchParams(location.search).get("turma") || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);
    if (c) { turmaSet(c); track("turma_entrada", { turma: c }); }
    var cod = turmaGet(); if (!cod || !window.fetch) return;
    fetch(MR.API + "?turma=" + encodeURIComponent(cod))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.ativo) { turmaSet(""); return; }
        var area = $("start-area"); if (!area || $("turma-note")) return;
        var p = document.createElement("p"); p.id = "turma-note"; p.className = "turma-note";
        p.innerHTML = "<b>" + MR.esc(j.nome) + "</b><span>Acesso do treinamento: o seu Mapa VP completo é liberado no final, sem custo.</span>";
        area.parentNode.insertBefore(p, area);
      })
      .catch(function () {});
  })();
  var liberando = false;
  function liberarTurma() {
    var cod = turmaGet();
    if (!cod || liberando || state.paid || !window.fetch) return false;
    liberando = true;
    var vs = valState(), vals = vs.done ? MR.valoresCompute(vs.answers) : null;
    var body = state.resultId ? { id: state.resultId } : resultBody(MR.compute(resultOpts));
    if (vals) { body.valores = vals; body.answers_valores = vs.answers; }
    body.action = "turma"; body.codigo = cod;
    fetch(MR.API, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        liberando = false;
        if (x.ok && x.j && x.j.id) {
          state.resultId = x.j.id; state.paid = true; state.turmaOk = true; if (vals) vs.posted = true; save();
          track("turma_liberado", { turma: cod }); renderResult();
        } else if (x.j && x.j.error === "turma encerrada") turmaSet("");
      })
      .catch(function () { liberando = false; });
    return true;
  }

  /* ---------- Boas-vindas ---------- */
  function openChat() { F = flow1; show("chat"); log.innerHTML = ""; cursor = 0; busy = false; rebuild(); }
  function openChatAnimated() {
    F = flow1; show("chat"); log.innerHTML = ""; composer.hidden = true;
    // reconstrói o que já existe; se nada foi respondido, anima a intro
    var anything = state.name || Object.keys(state.answers).length;
    if (anything) return rebuild();
    cursor = 0; advance();
  }
  var consent = $("consent"), share = $("consent-share"), btnStart = $("btn-start");
  var minutes = Math.max(2, Math.round(questions.length * 8 / 60));
  if (window.MapaPagina) window.MapaPagina.minutos(minutes);
  else if ($("w-time")) $("w-time").textContent = "Cerca de " + minutes + " minutos, em formato de conversa";
  // 10/12: com o cadastro (js/mapa-pagina.js), o consentimento é pedido lá e o botão "Começar" fica livre
  var cadastroCuida = !!window.MapaCadastro;
  consent.checked = !!state.consent || (cadastroCuida && window.MapaCadastro.feito());
  if (share) {
    share.checked = !!state.share;
    share.addEventListener("change", function () { state.share = share.checked; save(); });
  }
  btnStart.disabled = cadastroCuida ? false : !consent.checked;
  consent.addEventListener("change", function () {
    if (consent.checked && !state.consent) { state.consent = new Date().toISOString(); save(); }
    if (cadastroCuida) return;
    btnStart.disabled = !consent.checked; [].forEach.call(document.querySelectorAll("[data-needs-consent]"), function (b) { b.disabled = !consent.checked; });
  });

  var hasProgress = state.name || Object.keys(state.answers).length;
  if (state.done) {
    renderResult(); show("result");
  } else if (hasProgress) {
    var area = $("start-area");
    btnStart.textContent = (window.MapaPagina && window.MapaPagina.texto("botao_inicio", "continuar")) || "Continuar de onde parei";
    btnStart.setAttribute("data-alterado", "1");
    var redo = el("button", "btn btn-ghost btn-block", "Começar do zero");
    redo.setAttribute("data-needs-consent", ""); redo.disabled = cadastroCuida ? false : !consent.checked;
    redo.addEventListener("click", function () {
      var keep = { share: share ? share.checked : false, utm: state.utm };
      var tinhaConsent = consent.checked;
      wipe(); setG(); state.consent = tinhaConsent ? new Date().toISOString() : null; state.share = keep.share; state.utm = keep.utm;
      if (window.MapaCadastro && window.MapaCadastro.feito()) state.name = window.MapaCadastro.primeiroNome();
      save();
      if (window.MapaCadastro && !window.MapaCadastro.feito()) return window.MapaCadastro.abrir(function (n) { state.name = n; save(); openChatAnimated(); });
      openChatAnimated();
    });
    area.appendChild(redo);
  }
  btnStart.addEventListener("click", function () {
    if (!consent.checked && !cadastroCuida) return;
    if (!state.consent && consent.checked) state.consent = new Date().toISOString();
    state.share = share ? share.checked : false;
    save();
    var go = function () { track("start"); openChatAnimated(); };
    if (window.MapaCadastro && !window.MapaCadastro.feito()) {
      return window.MapaCadastro.abrir(function (primeiroNome) { if (primeiroNome) { state.name = primeiroNome; save(); } go(); });
    }
    if (window.MapaCadastro && !state.name) { state.name = window.MapaCadastro.primeiroNome(); save(); }
    go();
  });
  track("view");
})();
