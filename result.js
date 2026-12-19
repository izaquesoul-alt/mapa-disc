/* Mapa VP · result.js — módulo compartilhado da TELA DE RESULTADO.
   Usado por index.html (app.js), r.html (resultado salvo) e painel.html.
   Lê textos e regras de window.MAPA_DATA (data.js). Expõe window.MapaResult. */
(function () {
  "use strict";
  var D = window.MAPA_DATA || {};

  /* ---------- Gênero: {g:masculino|feminino|neutro} ----------
     Escolha g = "m" | "f" | "n" (padrão "n"). setGender resolve NO LUGAR todos os textos de
     MAPA_DATA e VALORES_DATA (guardando o original), então tudo que lê os dados já sai resolvido. */
  var GENDER = "n", GENDER_LABEL = { f: "Feminino", m: "Masculino", n: "Prefiro não informar" };
  function G(t) {
    if (typeof t !== "string" || t.indexOf("{g:") < 0) return t;
    var i = GENDER === "m" ? 0 : GENDER === "f" ? 1 : 2;
    return t.replace(/\{g:([^}]*)\}/g, function (_, body) { var p = body.split("|"); return p[i] != null ? p[i] : (p[0] || ""); })
      .replace(/ {2,}/g, " ").replace(/ ([,.!?:;)])/g, "$1").replace(/^ +| +$/g, "");
  }
  var gSlots = [];
  (function scan(o, depth) {
    if (!o || typeof o !== "object" || depth > 8) return;
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (typeof v === "string") { if (v.indexOf("{g:") >= 0) gSlots.push([o, k, v]); }
      else if (v && typeof v === "object") scan(v, depth + 1);
    });
  })({ a: window.MAPA_DATA, b: window.VALORES_DATA }, 0);
  function setGender(g) {
    GENDER = g === "m" || g === "f" ? g : "n";
    gSlots.forEach(function (x) { x[0][x[1]] = G(x[2]); });
    return GENDER;
  }
  setGender("n");
  var API = "https://xklbfpmpfpqwrnnbcgyk.supabase.co/functions/v1/mapa-resultados";
  var SITE = "https://terradoproposito.com.br/";
  var LIKERT = D.likert || ["Discordo totalmente", "Discordo", "Nem concordo, nem discordo", "Concordo", "Concordo totalmente"];

  /* ---------- Utilitários ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function arr(x) { return x == null ? [] : Array.isArray(x) ? x : [x]; }
  function safe(fn) { try { return fn(); } catch (e) { console.error("[Mapa]", e); return null; } }
  function num(x) { return typeof x === "number" && isFinite(x); }
  /* Texto com HTML simples vindo do data.js: escapa tudo e libera só <b> <strong> <em> <i> <br>. */
  function richText(t) {
    return esc(t).replace(/&lt;(\/?)(b|strong|em|i)&gt;/g, "<$1$2>").replace(/&lt;br\s*\/?&gt;/g, "<br>");
  }
  function isInApp() { return /Instagram|FBAN|FBAV/i.test(navigator.userAgent || ""); }
  function fmtDate(d) {
    d = d ? new Date(d) : new Date();
    if (isNaN(d)) d = new Date();
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
  }
  function resultUrl(id, g) { return SITE + "r.html?id=" + encodeURIComponent(id) + (g === "f" || g === "m" || g === "n" ? "&g=" + g : ""); }

  /* ---------- Pontuação (genérica) ---------- */
  function bandOf(score) {
    var b = D.bands || { low: [0, 40], mid: [40, 60], high: [60, 100] };
    var keys = Object.keys(b), max = -Infinity;
    keys.forEach(function (k) { max = Math.max(max, b[k][1]); });
    for (var i = 0; i < keys.length; i++) {
      var r = b[keys[i]];
      if (score >= r[0] && (score < r[1] || (r[1] === max && score <= max))) return keys[i];
    }
    return "mid";
  }
  /* answers {qid:1-5} → {scores (0-100, arredondado), bands (calculadas sobre o escore SEM arredondar)} */
  function scoreAnswers(answers) {
    var sums = {}, counts = {};
    (D.questions || []).forEach(function (q) {
      var a = answers && answers[q.id]; if (a == null) return;
      var v = q.reverse ? 6 - a : a;
      sums[q.scale] = (sums[q.scale] || 0) + v; counts[q.scale] = (counts[q.scale] || 0) + 1;
    });
    var scores = {}, bands = {};
    (D.scales || []).forEach(function (s) {
      if (!counts[s.id]) return;
      var raw = (sums[s.id] / counts[s.id] - 1) / 4 * 100;
      scores[s.id] = Math.round(raw);
      bands[s.id] = bandOf(raw);
    });
    return { scores: scores, bands: bands };
  }
  function bandsFrom(scores, saved) {
    var b = {};
    Object.keys(scores || {}).forEach(function (k) { b[k] = (saved && saved[k]) || bandOf(scores[k]); });
    return b;
  }

  /* polarity: 'positive' (alto = recurso), 'negative' (alto = atenção), 'neutral' (vira ponto forte
     quando alto e nunca vira ponto fraco). Padrão: big5 = neutral, demais = positive. */
  function pol(s) { return s.polarity || (s.group === "big5" ? "neutral" : "positive"); }
  function fav(s, score) { return pol(s) === "negative" ? 100 - score : score; }
  function ruleMatches(rule, bands) {
    return Object.keys(rule.when || {}).every(function (k) { return arr(rule.when[k]).indexOf(bands[k]) >= 0; });
  }
  function resOf(id, band) { var r = (D.results || {})[id]; return (r && r[band]) || {}; }
  function hasRes(s) { return !!(D.results && D.results[s.id]); }

  function buildCtx(nome, scores, bands) {
    var scored = (D.scales || []).filter(function (s) { return num(scores[s.id]); });
    // escalas sem textos em results (ex.: group "apoio") entram no cálculo, mas não viram cards
    var byFav = scored.filter(hasRes).sort(function (a, b) { return fav(b, scores[b.id]) - fav(a, scores[a.id]); });
    var strengths = byFav.filter(function (s) { return fav(s, scores[s.id]) >= 60; }).slice(0, 3);
    if (!strengths.length && byFav.length && fav(byFav[0], scores[byFav[0].id]) > 40) strengths = [byFav[0]];
    var asc = byFav.slice().reverse();
    var rated = asc.filter(function (s) { return pol(s) !== "neutral"; });
    var weaknesses = rated.filter(function (s) { return fav(s, scores[s.id]) <= 40 && strengths.indexOf(s) < 0; }).slice(0, 3);
    if (!weaknesses.length && rated.length && strengths.indexOf(rated[0]) < 0 && fav(rated[0], scores[rated[0].id]) < 60) weaknesses = [rated[0]];
    asc = rated.concat(asc.filter(function (s) { return pol(s) === "neutral"; }));
    return { nome: nome, scores: scores, bands: bands, scales: scored, strengths: strengths, weaknesses: weaknesses, byFavAsc: asc };
  }

  function defaultSummary(ctx) {
    var f = ctx.strengths[0], w = ctx.weaknesses[0];
    return {
      title: "O seu Mapa, " + ctx.nome,
      text: ctx.nome + ", " + (f ? "o seu maior recurso hoje é " + f.name + "." : "o seu perfil é equilibrado.") + (w ? " O ponto que mais pede cuidado é " + w.name + "." : ""),
      short: (f ? "força em " + f.name : "perfil equilibrado") + (w ? "; atenção em " + w.name : "")
    };
  }
  function discOk(d) { return d && ["D", "I", "S", "C"].every(function (k) { return num(d[k]); }); }

  /* Resumo + DISC. `saved` (opcional) = {disc, combo, perfil} vindos da API, usados como reserva
     quando os escores salvos estão incompletos. */
  /* Perfil combinado (regra do Izaque): todo fator acima de DISC.corte (50) entra, do maior para o menor;
     se nenhum passar, vale o mais alto. comboInfo = textos de D.disc.combos (chave na ordem D-I-S-C). */
  function corte() { return (D.disc && num(D.disc.corte)) ? D.disc.corte : 50; }
  function comboFrom(d) { var o = D.disc.order(d), up = o.filter(function (k) { return d[k] > corte(); }); return (up.length ? up : [o[0]]).join(""); }
  function comboKeyOf(combo) { return String(combo || "").split("").sort(function (a, b) { return "DISC".indexOf(a) - "DISC".indexOf(b); }).join(""); }
  function comboInfoOf(combo) {
    var cs = D.disc && D.disc.combos; if (!cs || String(combo || "").length < 2) return null;
    return cs[comboKeyOf(combo)] || cs.MULTI || null;
  }
  function comboNames(combo) { return String(combo || "").split("").map(function (k) { return ((D.disc && D.disc.styles[k]) || {}).label || k; }).join("-"); }

  function summarize(ctx, saved) {
    var sum = (typeof D.profileSummary === "function" ? safe(function () { return D.profileSummary(ctx); }) : null) || defaultSummary(ctx);
    // resultado salvo: o DISC gravado é a referência (selo, gráfico e card sempre batem com o que a pessoa viu)
    if (D.disc && saved && discOk(saved.disc)) {
      sum.disc = saved.disc; sum.discOrder = D.disc.order(saved.disc);
      if (saved.combo && /^[DISC]{1,4}$/.test(saved.combo) && saved.combo !== sum.combo) {
        // resultado antigo: mantém o combo gravado (selo, card e textos batem com o que a pessoa viu)
        var nw = sum.combo, a = nw + " (" + comboNames(nw) + ")", b = saved.combo + " (" + comboNames(saved.combo) + ")";
        if (nw) { sum.text = String(sum.text || "").split(a).join(b); sum.short = String(sum.short || "").split(a).join(b); }
        sum.combo = saved.combo;
        sum.comboInfo = comboInfoOf(saved.combo); sum.comboKey = comboKeyOf(saved.combo);
      }
    }
    if (D.disc && !discOk(sum.disc)) {
      var d = saved && discOk(saved.disc) ? saved.disc : safe(function () { return D.disc.compute(ctx.scores); });
      if (discOk(d)) {
        var o = D.disc.order(d);
        sum.disc = d; sum.discOrder = o;
        sum.combo = (saved && saved.combo) || comboFrom(d);
        sum.comboInfo = comboInfoOf(sum.combo); sum.comboKey = comboKeyOf(sum.combo);
      } else { sum.disc = null; }
    }
    if (saved && saved.perfil && /NaN|undefined/.test(sum.short || "")) sum.short = saved.perfil;
    if (/NaN|undefined/.test(sum.text || "")) sum.text = defaultSummary(ctx).text;
    if (sum.combo && sum.comboInfo === undefined) { sum.comboInfo = comboInfoOf(sum.combo); sum.comboKey = comboKeyOf(sum.combo); }
    return sum;
  }

  /* Monta tudo a partir de escores (resultado salvo) ou de respostas (página principal). */
  function compute(o) {
    var scores = o.scores, bands = o.bands;
    if (o.answers && !scores) { var c = scoreAnswers(o.answers); scores = c.scores; bands = c.bands; }
    scores = scores || {};
    bands = bandsFrom(scores, bands);
    var ctx = buildCtx(o.nome || "", scores, bands);
    var sum = summarize(ctx, o.saved);
    return { ctx: ctx, sum: sum };
  }

  /* ---------- Parte 2 · Valores motivadores (textos em valores.js) ----------
     Formato (igual ao da API): {<valor>: {nivel 0-100, rel, pontos 10-70, faixa "alto"|"medio"|"baixo"}} */
  var V = window.VALORES_DATA || null;
  var FAIXA = { alto: "Alto", medio: "Médio", baixo: "Baixo" };
  function faixaKey(f) { f = String(f || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); return FAIXA[f] ? f : "medio"; }
  function valoresCompute(answers) {
    if (!V) return null;
    var th = V.thresholds || { high: 0.4, low: -0.4, flatSd: 0.2 };
    var sums = {}, counts = {};
    (V.questions || []).forEach(function (q) {
      var a = answers && answers[q.id]; if (!num(a)) return;
      sums[q.value] = (sums[q.value] || 0) + a; counts[q.value] = (counts[q.value] || 0) + 1;
    });
    var m = {}, ids = (V.values || []).map(function (v) { return v.id; }).filter(function (id) { return counts[id]; });
    if (!ids.length) return null;
    ids.forEach(function (id) { m[id] = sums[id] / counts[id]; });
    var tot = 0, n = 0;
    ids.forEach(function (id) { tot += sums[id]; n += counts[id]; });
    var mean = tot / n, out = {};
    ids.forEach(function (id) {
      var rel = m[id] - mean;
      out[id] = {
        nivel: Math.round((m[id] - 1) / 5 * 100),
        rel: Math.round(rel * 100) / 100,
        pontos: Math.max(10, Math.min(70, Math.round(40 + 25 * rel))),
        faixa: rel >= th.high - 1e-9 ? "alto" : rel <= th.low + 1e-9 ? "baixo" : "medio"
      };
    });
    return out;
  }
  /* Lista ordenada + leitura (top 2, mais baixo, "tudo igual") a partir do formato acima. */
  function valoresRead(vals) {
    if (!V || !vals || typeof vals !== "object") return null;
    var list = (V.values || []).filter(function (v) { return vals[v.id] && num(vals[v.id].nivel); }).map(function (v, i) {
      var x = vals[v.id];
      return { id: v.id, name: v.name, motor: v.motor, color: v.color, i: i, nivel: Math.max(0, Math.min(100, x.nivel)), rel: num(x.rel) ? x.rel : 0,
        pontos: num(x.pontos) ? Math.round(x.pontos) : 40, faixa: faixaKey(x.faixa) };
    });
    if (!list.length) return null;
    // desvio-padrão entre os valores (média dos rel ≈ 0 → sd = raiz da média de rel²)
    var sd = Math.sqrt(list.reduce(function (a, x) { return a + x.rel * x.rel; }, 0) / list.length);
    var complete = list.length === (V.values || []).length;
    var flat = complete && sd < ((V.thresholds && V.thresholds.flatSd) || 0.2); // registro parcial: sem aviso de "tudo igual"

    var sorted = list.slice().sort(function (a, b) { return (b.nivel - a.nivel) || (b.rel - a.rel) || (a.i - b.i); });
    var meanNivel = list.reduce(function (a, x) { return a + x.nivel; }, 0) / list.length;
    return { list: flat ? list : sorted, top: flat ? [] : sorted.slice(0, 2), low: flat || sorted.length < 3 ? null : sorted[sorted.length - 1],
      flat: flat, meanNivel: meanNivel, complete: complete };
  }
  function valoresTopNames(vals) {
    var r = valoresRead(vals);
    return r && r.top.length === 2 ? r.top[0].name + " e " + r.top[1].name : "";
  }

  function valoresSVG(rd) {
    var W = 360, rowH = 52, top = 22, H = top + rd.list.length * rowH + 6;
    var s = '<svg class="val-chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Níveis dos valores motivadores: ' +
      rd.list.map(function (x) { return esc(x.name) + " " + x.nivel + " (" + x.pontos + " pontos, " + FAIXA[x.faixa] + ")"; }).join(", ") + '">';
    var rx = Math.round(rd.meanNivel / 100 * W * 10) / 10;
    rd.list.forEach(function (x, i) {
      var y = top + i * rowH, bw = Math.max(4, x.nivel / 100 * W);
      var bx = W - 52; // selo da faixa (direita)
      s += '<text class="vc-name" x="0" y="' + (y + 13) + '">' + esc(x.name) + ' <tspan class="vc-motor">(' + esc(x.motor) + ")</tspan></text>";
      s += '<text class="vc-pts" x="' + (bx - 8) + '" y="' + (y + 13) + '" text-anchor="end">' + x.pontos + '<tspan class="vc-pts-u"> pts</tspan></text>';
      s += '<rect class="vc-badge vc-' + x.faixa + '" x="' + bx + '" y="' + (y) + '" width="52" height="18" rx="9" style="--c:' + esc(x.color) + '"/>' +
        '<text class="vc-badge-t vc-' + x.faixa + '" x="' + (bx + 26) + '" y="' + (y + 12.5) + '" text-anchor="middle" style="--c:' + esc(x.color) + '">' + FAIXA[x.faixa] + "</text>";
      s += '<rect class="vc-track" x="0" y="' + (y + 22) + '" width="' + W + '" height="14" rx="7"/>';
      s += '<rect class="vc-bar" style="animation-delay:' + (0.2 + i * 0.08) + 's" x="0" y="' + (y + 22) + '" width="' + bw.toFixed(1) + '" height="14" rx="7" fill="' + esc(x.color) + '"/>';
    });
    s += '<line class="vc-ref" x1="' + rx + '" y1="' + (top - 4) + '" x2="' + rx + '" y2="' + (H - 4) + '"/>' +
      '<text class="vc-ref-t" x="' + rx + '" y="10" text-anchor="' + (rx > W - 60 ? "end" : rx < 60 ? "start" : "middle") + '">média · 40</text>';
    return s + "</svg>";
  }

  /* Seção completa de valores (gráfico + cards + aviso). discMain = estilo principal do DISC. */
  function valoresHTML(vals, discMain) {
    var rd = valoresRead(vals); if (!rd) return "";
    var R = V.results || {};
    var h = '<section class="val-sec" id="valores">' +
      '<div class="layer-title"><div class="eyebrow">Parte 2 · Valores motivadores</div><h2>O que <em>te move</em></h2>' +
      (V.sectionIntro ? "<p>" + richText(V.sectionIntro) + "</p>" : "") + "</div>" +
      '<section class="card val-card"><div class="eyebrow">Seus valores</div><h2>Níveis de motivação</h2>' +
      '<p class="lead">Barra = nível de cada valor (0 a 100). À direita, os pontos no formato clássico (média 40) e a faixa. A linha tracejada marca a sua média.</p>' +
      valoresSVG(rd) + "</section>";
    if (rd.flat) {
      h += '<div class="tiles val-tiles"><article class="tile impact"><div class="tag">Leitura</div><p>' + richText(V.flatMessage || "") + "</p></article></div>";
    } else if (rd.top.length) {
      var pairKey = rd.top.length === 2 ? [rd.top[0].id, rd.top[1].id].sort().join("+") : "";
      var pair = pairKey && V.pairs && V.pairs[pairKey];
      if (pair) {
        h += '<section class="card val-pair"><div class="eyebrow">A sua combinação</div><h2>' + esc(rd.top[0].name) + " + " + esc(rd.top[1].name) +
          '</h2><p class="style-text">' + richText(pair) + "</p></section>";
      }
      var cross = discMain && V.discCross && V.discCross[discMain] && V.discCross[discMain][rd.top[0].id];
      if (cross) {
        var ds = (D.disc && D.disc.styles && D.disc.styles[discMain]) || {};
        h += '<section class="card val-cross" style="--c:' + esc(ds.color || "#C9A45C") + '"><div class="eyebrow">Seu DISC × seu valor principal</div>' +
          "<h2>" + esc(discMain) + " × " + esc(rd.top[0].name) + '</h2><p class="style-text">' + richText(cross) + "</p></section>";
      }
    }
    // os valores, do mais alto ao mais baixo (no caso "tudo igual": ordem fixa e texto "medio")
    h += '<div class="section-title val-list-title"><h2>Os seus 6 valores</h2></div><div class="val-cards">';
    h += rd.list.map(function (x, i) {
      var r = R[x.id] || {}, faixa = rd.flat ? "medio" : x.faixa, open = i < 2;
      var row = function (label, t) { return t ? '<div class="vrow"><h4>' + esc(label) + "</h4><p>" + richText(t) + "</p></div>" : ""; };
      return '<article class="vcard' + (open ? " open" : "") + '" style="--c:' + esc(x.color) + '">' +
        '<header class="vhead"><div class="vtitle"><h3>' + esc(x.name) + ' <span>(' + esc(x.motor) + ")</span></h3>" +
        '<div class="vmeta"><span class="vbadge vb-' + x.faixa + '">' + FAIXA[x.faixa] + '</span><span class="vpts">' + x.pontos + "<small> pts</small></span></div></div>" +
        (r.definicao ? '<p class="vdef">' + richText(r.definicao) + "</p>" : "") + "</header>" +
        '<div class="vbody">' +
        (r.motivador ? '<p class="vmot">' + richText(r.motivador) + "</p>" : "") +
        row("Em você", r[faixa]) + row("Na carreira", r.carreira) + row("Nos relacionamentos", r.relacoes) +
        row("Nas decisões", r.decisoes) + row("Ponto de atenção", r.atencao) + row("Como usar a seu favor", r.favor) +
        "</div>" +
        '<button type="button" class="vmore no-print" data-vmore aria-expanded="' + open + '">' + (open ? "ver menos" : "ver mais") + "</button></article>";
    }).join("") + "</div>";
    if (V.disclaimer) h += '<p class="disclaimer">' + ICON.info + "<span>" + esc(V.disclaimer) + "</span></p>";
    return h + "</section>";
  }
  function inviteHTML() {
    if (!V || !V.invite) return "";
    var iv = V.invite;
    return '<section class="val-invite no-print" id="val-invite"><div class="eyebrow">Mapa VP · Parte 2 · Valores motivadores</div><h2>' + esc(iv.title || "") + "</h2>" +
      "<p>" + richText(iv.text || "") + "</p>" +
      '<button type="button" class="btn btn-gold btn-block" data-val-start>' + esc(iv.cta || "Começar") + "</button>" +
      '<button type="button" class="linkish" data-val-skip>' + esc(iv.skip || "Agora não") + "</button></section>";
  }

  /* ---------- WhatsApp ---------- */
  function waHref(nome, short, link, valTop) {
    var t = String(D.whatsapp && D.whatsapp.text || "Oi! Sou {nome}. Meu perfil: {perfil}")
      .replace(/\{nome\}/g, nome || "").replace(/\{perfil\}/g, short || "");
    if (valTop) t += " Valores que mais me movem: " + valTop + ".";
    if (link) t = /\{link\}/.test(t) ? t.replace(/\{link\}/g, link) : t + " Meu resultado: " + link;
    else t = t.replace(/\s*\{link\}/g, "");
    var n = String(D.whatsapp && D.whatsapp.number || "").replace(/\D/g, "");
    return "https://wa.me/" + n + "?text=" + encodeURIComponent(t);
  }

  /* ---------- Gráficos ---------- */
  function discSVG(d, o, combo) {
    var cx = 180, cy = 175, R = 130, S = D.disc.styles;
    var quad = { D: [180, 270], I: [270, 360], S: [0, 90], C: [90, 180] };
    var rad = function (a) { return a * Math.PI / 180; };
    var p = function (a, r) { return [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))]; };
    var mx = Math.max(1, d.D, d.I, d.S, d.C); // raio relativo ao estilo mais forte (leitura DISC é relativa)
    var s = '<svg class="radar disc" viewBox="-10 -5 380 360" role="img" aria-label="Gráfico DISC: ' +
      ["D", "I", "S", "C"].map(function (k) { return k + " " + Math.round(d[k]); }).join(", ") + '">';
    [0.25, 0.5, 0.75, 1].forEach(function (f) { s += '<circle class="grid-ring" cx="' + cx + '" cy="' + cy + '" r="' + R * f + '"/>'; });
    s += '<line class="axis" x1="' + (cx - R - 8) + '" y1="' + cy + '" x2="' + (cx + R + 8) + '" y2="' + cy + '"/>' +
      '<line class="axis" x1="' + cx + '" y1="' + (cy - R - 8) + '" x2="' + cx + '" y2="' + (cy + R + 8) + '"/>';
    ["D", "I", "S", "C"].forEach(function (k, i) {
      var a = quad[k], r = R * Math.max(0.18, 0.95 * d[k] / mx), a0 = p(a[0], r), a1 = p(a[1], r);
      var main = combo ? combo.indexOf(k) >= 0 : k === o[0]; // fatores do perfil (acima de 50) em destaque
      s += '<path class="wedge' + (main ? " on" : "") + '" style="animation-delay:' + (0.15 + i * 0.12) + 's" fill="' + esc(S[k].color) + '" fill-opacity="' + (main ? 0.88 : 0.28) +
        '" d="M' + cx + "," + cy + " L" + a0.join(",") + " A" + r + "," + r + " 0 0 1 " + a1.join(",") + ' Z"/>';
      var lp = p((a[0] + a[1]) / 2, R + 4), lx = lp[0] + (lp[0] < cx ? -6 : 6);
      s += '<text class="q-k" text-anchor="' + (lp[0] < cx ? "end" : "start") + '" x="' + lx + '" y="' + (lp[1] + (lp[1] < cy ? -2 : 18)) + '" fill="' + esc(S[k].color) + '">' + k +
        '<tspan class="q-v" dx="5">' + Math.round(d[k]) + "</tspan></text>";
    });
    // referência: 50 pontos (corte do perfil)
    var r50 = Math.min(R, R * 0.95 * corte() / mx);
    s += '<circle class="ref50" cx="' + cx + '" cy="' + cy + '" r="' + r50.toFixed(1) + '"/>' +
      '<text class="ref50-t" x="' + (cx + r50 * 0.71 + 4).toFixed(1) + '" y="' + (cy - r50 * 0.71 - 4).toFixed(1) + '">' + corte() + "</text>";
    var vx = ((d.I + d.S) - (d.D + d.C)) / mx, vy = ((d.D + d.I) - (d.S + d.C)) / mx, vl = Math.sqrt(vx * vx + vy * vy), sc = vl > 1 ? 1 / vl : 1;
    var px = cx + vx * sc * R * 0.8, py = cy - vy * sc * R * 0.8;
    s += '<circle class="disc-pt" cx="' + px + '" cy="' + py + '" r="7"/>';
    s += '<text class="ax" x="' + cx + '" y="' + (cy - R - 14) + '" text-anchor="middle">ATIVO</text>' +
      '<text class="ax" x="' + cx + '" y="' + (cy + R + 24) + '" text-anchor="middle">RESERVADO</text>';
    return s + "</svg>";
  }

  function radarSVG(list, scores) {
    var n = list.length, cx = 180, cy = 175, R = 112;
    if (n < 3) return "";
    var pt = function (i, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    var s = '<svg class="radar" viewBox="-30 0 420 350" role="img" aria-label="Gráfico radar da personalidade: ' +
      list.map(function (x) { return esc(x.name) + " " + scores[x.id] + "%"; }).join(", ") + '">';
    [25, 50, 75, 100].forEach(function (p) {
      s += '<polygon class="grid-ring" points="' + list.map(function (_, i) { return pt(i, R * p / 100).join(","); }).join(" ") + '"/>';
    });
    list.forEach(function (_, i) { var e = pt(i, R); s += '<line class="axis" x1="' + cx + '" y1="' + cy + '" x2="' + e[0] + '" y2="' + e[1] + '"/>'; });
    var poly = list.map(function (x, i) { return pt(i, Math.max(4, R * scores[x.id] / 100)); });
    s += '<polygon class="shape" points="' + poly.map(function (p) { return p.join(","); }).join(" ") + '"/>';
    poly.forEach(function (p) { s += '<circle class="pt" cx="' + p[0] + '" cy="' + p[1] + '" r="4.5"/>'; });
    list.forEach(function (x, i) {
      var p = pt(i, R + 24), anchor = Math.abs(p[0] - cx) < 10 ? "middle" : p[0] > cx ? "start" : "end";
      var words = x.name.split(" "), lines = [];
      words.forEach(function (w) { var l = lines[lines.length - 1]; if (l && (l + " " + w).length <= 13) lines[lines.length - 1] = l + " " + w; else lines.push(w); });
      var y0 = p[1] - (lines.length - 1) * 7 + (p[1] < cy - 20 ? -8 : p[1] > cy + 20 ? 8 : 0);
      s += '<text class="lbl" text-anchor="' + anchor + '" x="' + p[0] + '" y="' + y0 + '">';
      lines.forEach(function (l, k) { s += '<tspan x="' + p[0] + '" dy="' + (k ? 14 : 0) + '">' + esc(l) + "</tspan>"; });
      s += '<tspan class="val" x="' + p[0] + '" dy="15">' + scores[x.id] + "</tspan></text>";
    });
    return s + "</svg>";
  }

  var ICON = {
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8v5M12 16.5v.5"/><circle cx="12" cy="12" r="9"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>'
  };

  function tile(kind, tag, r) {
    return '<article class="tile ' + kind + '"><div class="tag">' + esc(tag) + "</div><h3>" + esc(r.title || "") + "</h3><p>" + esc(kind === "impact" ? (r.impact || "") : (r.text || "")) + "</p></article>";
  }

  /* Barra de ações (PDF / aviso do navegador do Instagram / copiar link). */
  function actionsHTML(link) {
    if (isInApp()) {
      return '<div class="pdf-box no-print"><p>' + ICON.pdf + '<span>Para salvar em PDF, toque em <b>⋯</b> e em <b>“Abrir no navegador”</b>.</span></p>' +
        (link ? '<button type="button" class="btn btn-ghost btn-block" data-copy-link="' + esc(link) + '">' + ICON.link + '<span>Copiar link do meu resultado</span></button>' : "") + "</div>";
    }
    return '<div class="pdf-box no-print"><button type="button" class="btn btn-ghost btn-block" data-print>' + ICON.pdf + "<span>Salvar em PDF</span></button></div>";
  }

  /* ---------- HTML completo da tela de resultado ----------
     o = {nome, scores|answers, bands, saved, date, link, footerHTML, ctaText} */
  function html(o) {
    var r = compute(o), ctx = r.ctx, sum = r.sum, nome = o.nome || "";
    var big5 = ctx.scales.filter(function (s) { return s.group === "big5"; });
    var emo = ctx.scales.filter(function (s) { return s.group === "emocional"; });

    var strongTiles = ctx.strengths.map(function (s) { return tile("strong", s.name, resOf(s.id, ctx.bands[s.id])); });
    var weakTiles = ctx.weaknesses.map(function (s) { return tile("weak", s.name, resOf(s.id, ctx.bands[s.id])); });
    arr(D.strengthRules).forEach(function (x) { if (ruleMatches(x, ctx.bands)) strongTiles.unshift(tile("strong", "Combinação", x)); });
    var impactTiles = [];
    arr(D.weakPointRules).forEach(function (x) { if (ruleMatches(x, ctx.bands)) { weakTiles.unshift(tile("weak", "Combinação", x)); impactTiles.push(tile("impact", "Combinação", { title: x.title, impact: x.impact })); } });
    ctx.byFavAsc.forEach(function (s) {
      if (impactTiles.length >= 3) return;
      if (pol(s) === "neutral" && ctx.bands[s.id] !== "high") return; // estilo baixo não é tratado como risco
      var x = resOf(s.id, ctx.bands[s.id]); if (!x.impact) return;
      impactTiles.push(tile("impact", s.name, { title: x.title, impact: x.impact }));
    });

    var h = '<div class="res">';
    h += '<div class="print-head"><span>Mapa VP · ' + esc(nome) + " · " + esc(fmtDate(o.date)) + "</span><span>@izaquetrindade_</span></div>";
    if (sum.disc) {
      var d = sum.disc, od = sum.discOrder || D.disc.order(d), combo = sum.combo || od[0];
      var st = D.disc.styles[od[0]] || {};
      var comboName = combo.split("").map(function (k) { return (D.disc.styles[k] || {}).label || k; }).join("-");
      h += '<header class="res-hero"><div class="eyebrow">Mapa VP · ' + esc(nome) + "</div>" +
        "<h1>" + esc(D.disc.title || "Seu perfil DISC") + "</h1>" +
        '<div class="disc-seal" style="--c:' + esc(st.color || "#C9A45C") + '"><span class="seal-k">' + esc(combo) + '</span><span class="seal-n">' + esc(comboName) + "</span></div>" +
        '<div class="summary">' + richText(sum.text || "") + "</div>" + actionsHTML(o.link) + "</header>" + (o.invite ? inviteHTML() : "");
      h += '<div class="grid grid-2">' +
        '<section class="card"><div class="eyebrow">Mapa VP · Parte 1 · Perfil comportamental DISC</div><h2>Como você age</h2><p class="lead">Quanto maior a área, mais presente o estilo. Os fatores acima da linha de ' + corte() + ' pontos formam o seu perfil. O ponto dourado mostra para onde o seu jeito tende.</p>' +
        '<div class="radar-wrap">' + discSVG(d, od, combo) + "</div>" +
        '<ul class="disc-legend">' + ["D", "I", "S", "C"].map(function (k) {
          var s = D.disc.styles[k] || {};
          return '<li class="' + (combo.indexOf(k) >= 0 ? "on" : "off") + '" style="--c:' + esc(s.color || "#2FB38A") + '"><b>' + k + "</b><span>" + esc(s.name || k) + "</span><em>" + Math.round(d[k]) + "</em></li>";
        }).join("") + "</ul></section>" +
        '<section class="card style-card" style="--c:' + esc(st.color || "#2FB38A") + '"><div class="eyebrow">Seu estilo principal</div>' +
        "<h2>" + esc(od[0]) + " · " + esc(st.name || "") + '</h2><p class="lead">' + esc(st.eixo || "") + "</p>" +
        '<p class="style-text">' + esc(st.text || "") + "</p>" +
        '<div class="style-cols"><div><h3>Suas forças</h3><ul class="ticks">' + arr(st.forcas).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>" +
        '<div><h3>Seus riscos</h3><ul class="ticks warn">' + arr(st.riscos).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div></div>" +
        (st.pressao ? '<div class="style-note"><span>Sob pressão</span>' + esc(st.pressao) + "</div>" : "") +
        (st.cresce ? '<div class="style-note grow"><span>Como você cresce</span>' + esc(st.cresce) + "</div>" : "") +
        "</section></div>";
      var ci = sum.comboInfo;
      if (ci) {
        var li = function (xs, cls) { return '<ul class="ticks' + (cls || "") + '">' + arr(xs).map(function (x) { return "<li>" + richText(G(x)) + "</li>"; }).join("") + "</ul>"; };
        var note = function (lab, t, cls) { return t ? '<div class="style-note' + (cls || "") + '"><span>' + esc(lab) + "</span>" + richText(G(t)) + "</div>" : ""; };
        h += '<section class="card combo-card" style="--c:' + esc(st.color || "#C9A45C") + '"><div class="eyebrow">Perfil ' + esc(combo) + "</div>" +
          "<h2>Seu perfil combinado: " + esc(G(ci.nome || comboName)) + "</h2>" +
          (ci.essencia ? '<p class="style-text">' + richText(G(ci.essencia)) + "</p>" : "") +
          '<div class="style-cols"><div><h3>Forças da combinação</h3>' + li(ci.forcas) + "</div><div><h3>Pontos de atenção</h3>" + li(ci.riscos, " warn") + "</div></div>" +
          note("Sob pressão", ci.pressao) + note("Onde você rende mais", ci.ambiente, " info") + note("Como se comunicar com você", ci.comunicar, " info") + note("Como você cresce", ci.cresce, " grow") +
          "</section>";
      }
      h += '<div class="layer-title"><div class="eyebrow">Camada de aprofundamento</div><h2>Por baixo do seu <em>DISC</em></h2><p>A sua personalidade e as suas emoções explicam por que o seu perfil se manifesta do jeito que se manifesta.</p></div>';
    } else {
      h += '<header class="res-hero"><div class="eyebrow">Resultado</div>' +
        "<h1>" + esc(nome) + ", este é o <em>seu mapa</em>.</h1>" +
        '<div class="summary">' + richText(sum.text || "") + "</div>" + actionsHTML(o.link) + "</header>" + (o.invite ? inviteHTML() : "");
    }

    h += '<div class="grid grid-2">';
    if (big5.length >= 3) {
      h += '<section class="card"><div class="eyebrow">Personalidade · Big Five</div><h2>Como você é</h2><p class="lead">Quanto mais longe do centro, mais forte o traço.</p>' +
        '<div class="radar-wrap">' + radarSVG(big5, ctx.scores) + '</div><ul class="trait-list">' +
        big5.map(function (s) { var b = ctx.bands[s.id]; return "<li><span><b>" + esc(s.name) + "</b> · " + esc(b === "low" ? s.descLow : b === "high" ? s.descHigh : "equilíbrio entre os dois polos") + '</span><span class="num">' + ctx.scores[s.id] + "</span></li>"; }).join("") +
        "</ul></section>";
    }
    if (emo.length) {
      h += '<section class="card"><div class="eyebrow">Emoções</div><h2>Quão presente isso está na sua vida</h2><p class="lead">Intensidade de cada padrão emocional no seu dia a dia.</p><div class="bars">' +
        emo.map(function (s) {
          var v = ctx.scores[s.id], b = ctx.bands[s.id], c = s.color || "#2FB38A";
          return '<div class="bar"><div class="bar-top"><span class="bar-name">' + esc(s.name) + '</span><span class="bar-pct" style="color:' + esc(c) + '">' + v + '%</span></div>' +
            '<div class="bar-track" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + v + '" aria-label="' + esc(s.name) + '"><div class="bar-fill" style="width:' + v + '%;background:' + esc(c) + '"></div></div>' +
            '<div class="bar-desc">' + esc(b === "low" ? s.descLow : b === "high" ? s.descHigh : (resOf(s.id, b).title || "presença moderada")) + "</div></div>";
        }).join("") + "</div></section>";
    }
    h += "</div>";

    if (strongTiles.length) h += '<div class="tiles-block"><div class="section-title"><span class="ic ic-strong">' + ICON.up + '</span><h2>Seus pontos fortes</h2></div><div class="tiles">' + strongTiles.join("") + "</div></div>";
    if (weakTiles.length) h += '<div class="tiles-block"><div class="section-title"><span class="ic ic-weak">' + ICON.alert + '</span><h2>Pontos que pedem cuidado</h2></div><div class="tiles">' + weakTiles.join("") + "</div></div>";
    if (impactTiles.length) h += '<div class="tiles-block"><div class="section-title"><span class="ic ic-impact">' + ICON.wave + '</span><h2>O que isso pode impactar na sua vida</h2></div><div class="tiles">' + impactTiles.join("") + "</div></div>";

    if (o.valores) h += valoresHTML(o.valores, sum.disc ? (sum.discOrder || D.disc.order(sum.disc))[0] : null);

    if (o.m360) h += '<section class="card m360" id="m360" data-m360></section>';
    var wa = waHref(nome, sum.short, o.link, valoresTopNames(o.valores));
    h += '<section class="cta-box"><div class="eyebrow">Próximo passo</div><h2>Isso é só o mapa. <span class="gold"><em>O caminho</em></span> a gente faz junto.</h2>' +
      "<p>" + esc(o.ctaText || "Me chama no WhatsApp com o seu resultado, e eu te mostro o que fazer a partir dele.") + "</p>" +
      '<a class="btn btn-gold btn-block no-print" data-wa href="' + esc(wa) + '" target="_blank" rel="noopener">' + ICON.wa + esc(D.cta || "Quero me compreender melhor") + "</a>" +
      '<p class="print-only print-contact">WhatsApp do Izaque: (21) 96901-3920 · Instagram @izaquetrindade_</p></section>';
    h += '<p class="disclaimer">' + ICON.info + "<span>" + esc(D.disclaimer || "Ferramenta de autoconhecimento. Não substitui acompanhamento psicológico.") + "</span></p>";
    if (o.footerHTML) h += '<nav class="res-foot no-print">' + o.footerHTML + "</nav>";
    h += "</div>";
    return { html: h, ctx: ctx, sum: sum, wa: wa };
  }

  /* Cabeçalho/rodapé de cada página do PDF (margens da página, Chrome 131+). */
  function setPrintMeta(nome, date) {
    // cabeçalho "Mapa VP · nome · data" fica no fluxo (.print-head), para funcionar também no Safari;
    // rodapé e número de página nas margens (Chrome/Edge 131+)
    var css = '@page{size:A4;margin:14mm 13mm 17mm;' +
      '@bottom-left{content:"Ferramenta de autoconhecimento. Não substitui acompanhamento psicológico. · @izaquetrindade_";font:7pt Montserrat,Arial,sans-serif;color:#6b7a73}' +
      '@bottom-right{content:counter(page) " / " counter(pages);font:7pt Montserrat,Arial,sans-serif;color:#6b7a73}}';
    var el = document.getElementById("print-meta");
    if (!el) { el = document.createElement("style"); el.id = "print-meta"; document.head.appendChild(el); }
    el.textContent = css;
  }

  function copyText(t, btn) {
    var done = function () { if (btn) { var s = btn.querySelector("span"); if (s) { var old = s.textContent; s.textContent = "Link copiado!"; setTimeout(function () { s.textContent = old; }, 2500); } } };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, function () { fallback(); });
    else fallback();
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) { window.prompt("Copie o link:", t); } ta.remove();
    }
  }

  /* Coloca a tela no `root` e liga os botões. Devolve {ctx, sum}. */
  function mount(root, o) {
    var r = html(o);
    root.innerHTML = r.html;
    setPrintMeta(o.nome, o.date);
    wire(root, o);
    mount360(root, o, r.sum && r.sum.disc);
    return r;
  }
  function wire(root, o) {
    [].forEach.call(root.querySelectorAll("[data-print]"), function (b) { b.onclick = function () { if (o.onPrint) o.onPrint(); window.print(); }; });
    [].forEach.call(root.querySelectorAll("[data-copy-link]"), function (b) { b.onclick = function () { copyText(b.getAttribute("data-copy-link"), b); }; });
    [].forEach.call(root.querySelectorAll("[data-wa]"), function (a) { a.addEventListener("click", function () { if (o.onWhatsApp) o.onWhatsApp(); }); });
    [].forEach.call(root.querySelectorAll("[data-vmore]"), function (b) {
      b.onclick = function () {
        var c = b.closest(".vcard"), on = !c.classList.contains("open");
        c.classList.toggle("open", on); b.textContent = on ? "ver menos" : "ver mais"; b.setAttribute("aria-expanded", on);
      };
    });
    [].forEach.call(root.querySelectorAll("[data-val-start]"), function (b) { b.onclick = function () { if (o.onValoresStart) o.onValoresStart(); }; });
    [].forEach.call(root.querySelectorAll("[data-val-skip]"), function (b) { b.onclick = function () { var c = root.querySelector("#val-invite"); if (c) c.remove(); if (o.onValoresSkip) o.onValoresSkip(); }; });
  }
  /* Depois do POST: troca o link do WhatsApp e, no app do Instagram, mostra "Copiar link". */
  function attachLink(root, o, link) {
    o.link = link;
    var r = compute(o);
    [].forEach.call(root.querySelectorAll("[data-wa]"), function (a) { a.href = waHref(o.nome, r.sum.short, link, valoresTopNames(o.valores)); });
    var box = root.querySelector(".pdf-box");
    if (box) { var tmp = document.createElement("div"); tmp.innerHTML = actionsHTML(link); box.parentNode.replaceChild(tmp.firstChild, box); wire(root, o); }
  }

  /* ---------- Relatório pago (Cakto): prévia grátis + embaçado + CTA ----------
     O texto embaçado é FALSO (só forma visual): o conteúdo real nunca vai para a tela antes do pagamento. */
  /* Assinante do Devocional (chega com ?origem=devocional pelo app) paga a oferta de R$ 27. A marca fica 30 dias no aparelho. */
  var DV_KEY = "mapaDisc:devocional", ehDv = false;
  try {
    if (/[?&]origem=devocional(&|$)/.test(location.search)) localStorage.setItem(DV_KEY, String(Date.now()));
    ehDv = Date.now() - (+localStorage.getItem(DV_KEY) || 0) < 30 * 864e5;
  } catch (e) {}
  var CHECKOUT = ehDv ? "https://pay.cakto.com.br/95nt7qi"            // oferta "Mapa VP - Assinante do Devocional" (R$ 27)
                      : "https://pay.cakto.com.br/3c33f6z_1407300";  // link do produto "Mapa VP" na Cakto (R$ 37)
  var PRICE = ehDv ? "R$ 27" : "R$ 37";
  var IDS_KEY = "mapaDisc:compras";
  function rememberId(id) {
    try { var a = JSON.parse(localStorage.getItem(IDS_KEY) || "[]"); if (a.indexOf(id) < 0) a.unshift(id); localStorage.setItem(IDS_KEY, JSON.stringify(a.slice(0, 5))); } catch (e) {}
  }
  function rememberedIds() { try { return JSON.parse(localStorage.getItem(IDS_KEY) || "[]") || []; } catch (e) { return []; } }
  var FAKE = [
    ["Seu estilo principal", "Este trecho do relatório explica com detalhes a forma como você toma decisões, se relaciona com as pessoas e reage quando o ambiente muda de ritmo."],
    ["Seu perfil combinado", "A combinação dos seus fatores mostra forças que aparecem juntas, os pontos de atenção e o tipo de ambiente onde você rende mais."],
    ["Personalidade e emoções", "Os seus traços de personalidade e a intensidade de cada padrão emocional, com o gráfico completo e a leitura de cada um."],
    ["Pontos fortes e cuidados", "Onde você se destaca, o que pede cuidado e o que isso pode impactar na sua vida, no trabalho e nos relacionamentos."]
  ];
  function fakeBlock() {
    return FAKE.map(function (f) {
      return '<section class="card"><div class="eyebrow">' + esc(f[0]) + "</div><h2>" + esc(f[0]) + '</h2><p class="lead">' + esc(f[1]) + "</p>" +
        '<div class="fake-lines"><i></i><i></i><i></i><i class="s"></i></div><div class="fake-bars"><b style="width:82%"></b><b style="width:64%"></b><b style="width:47%"></b><b style="width:71%"></b></div><p>' + esc(f[1]) + " " + esc(f[1]) + "</p></section>";
    }).join("");
  }
  function lockIcon() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'; }
  function paywallHTML(o) {
    return '<div class="paywall" id="paywall"><div class="pw-box">' +
      '<div class="pw-lock" aria-hidden="true">' + lockIcon() + "</div>" +
      '<div class="eyebrow">Mapa VP · Perfil comportamental DISC + Valores motivadores</div>' +
      '<h2><a href="#pw-form" class="pw-link" data-pw-open>Acesse o restante do relatório aqui</a></h2>' +
      '<p class="pw-sub">Seu perfil comportamental DISC completo (estilo, perfil combinado, emoções, pontos fortes e cuidados)' + (o.hasValores ? ' e os seus valores motivadores, o que realmente te move. Tudo liberado, sem nada embaçado.' : '. Tudo liberado, sem nada embaçado. Para incluir os seus valores motivadores, faça antes a Parte 2 (3 minutos).') + '</p>' +
      '<button type="button" class="btn btn-gold btn-block" data-pw-open>Liberar meu Mapa VP completo · ' + esc(PRICE) + "</button>" +
      '<form class="pw-form" id="pw-form" novalidate hidden>' +
      '<label for="pw-email">Seu melhor e-mail (o link do seu Mapa VP chega nele)</label>' +
      '<input id="pw-email" type="email" inputmode="email" autocomplete="email" placeholder="voce@email.com" required value="' + esc(o.email || "") + '">' +
      '<button type="submit" class="btn btn-gold btn-block">Ir para o pagamento · ' + esc(PRICE) + "</button>" +
      '<p class="pw-err" role="alert" hidden></p>' +
      '<p class="pw-note">Pix ou cartão, pagamento seguro pela Cakto. Use o mesmo e-mail no pagamento: depois da confirmação, o link do seu Mapa VP completo chega nele.</p>' +
      "</form>" +
      '<p class="pw-note">No pagamento, você pode incluir a leitura do seu Mapa VP 360 por R$ 17,97.</p>' +
      '<p class="pw-note"><a href="relatorio.html">Já paguei: abrir meu Mapa VP</a></p>' +
      "</div></div>";
  }
  /* o = {nome, scores|answers|summaryText, combo, disc, date, invite, hasValores, email, onCheckout(email, done)} */
  function previewHTML(o) {
    var nome = o.nome || "", d = o.disc, combo = o.combo || "", text = o.summaryText;
    var od = null;
    if (o.scores || o.answers) {
      var r = compute(o); text = r.sum.text; if (r.sum.disc) { d = r.sum.disc; od = r.sum.discOrder || D.disc.order(d); combo = r.sum.combo || od[0]; }
    }
    if (!od && discOk(d)) od = D.disc.order(d);
    o._disc = discOk(d) ? d : null;
    if (!combo && od) combo = od[0];
    var st = (od && D.disc.styles[od[0]]) || (combo && D.disc.styles[combo[0]]) || {};
    var comboName = comboNames(combo);
    var h = '<div class="res res-preview">';
    h += '<header class="res-hero"><div class="eyebrow">Mapa VP · ' + esc(nome) + "</div>" +
      "<h1>" + esc(D.disc && D.disc.title || "Seu perfil DISC") + "</h1>" +
      (combo ? '<div class="disc-seal" style="--c:' + esc(st.color || "#C9A45C") + '"><span class="seal-k">' + esc(combo) + '</span><span class="seal-n">' + esc(comboName) + "</span></div>" : "") +
      '<div class="summary">' + richText(text || "") + "</div></header>" + (o.invite ? inviteHTML() : "");
    // "Como você age": só as 2 primeiras linhas aparecem
    h += '<section class="card peek"><div class="eyebrow">Mapa VP · Parte 1 · Perfil comportamental DISC</div><h2>Como você age</h2>' +
      '<p class="lead peek-2">' + esc(st.text || st.eixo || "Quanto maior a área, mais presente o estilo. Os fatores acima da linha de " + corte() + " pontos formam o seu perfil.") + "</p></section>";
    if (o.m360) h += '<section class="card m360" id="m360" data-m360></section>';
    h += '<div class="locked"><div class="blurred" aria-hidden="true">' + fakeBlock() + "</div>" + paywallHTML(o) + "</div>";
    h += '<p class="disclaimer">' + ICON.info + "<span>" + esc(D.disclaimer || "Ferramenta de autoconhecimento. Não substitui acompanhamento psicológico.") + "</span></p>";
    if (o.footerHTML) h += '<nav class="res-foot no-print">' + o.footerHTML + "</nav>";
    return h + "</div>";
  }
  function mountPreview(root, o) {
    root.innerHTML = previewHTML(o);
    wire(root, o);
    mount360(root, o, o._disc);
    var f = root.querySelector("#pw-form"), err = root.querySelector(".pw-err");
    [].forEach.call(root.querySelectorAll("[data-pw-open]"), function (b) {
      b.onclick = function (e) {
        e.preventDefault();
        var openBtn = root.querySelector("button[data-pw-open]"); if (openBtn) openBtn.hidden = true;
        f.hidden = false; if (o.onOpen) o.onOpen();
        var i = root.querySelector("#pw-email"); i.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(function () { i.focus(); }, 350);
      };
    });
    if (f) f.addEventListener("submit", function (e) {
      e.preventDefault();
      var inp = f.querySelector("input"), btn = f.querySelector("button"), email = inp.value.trim().toLowerCase();
      err.hidden = true;
      if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) { err.textContent = "Confira o e-mail: ele precisa estar completo, como nome@gmail.com."; err.hidden = false; inp.focus(); return; }
      var old = btn.textContent; btn.disabled = true; btn.textContent = "Abrindo o pagamento…";
      o.onCheckout(email, function (fail) {
        btn.disabled = false; btn.textContent = old;
        if (fail) { err.textContent = fail; err.hidden = false; }
      });
    });
  }
  /* Mapa VP 360 (js/m360.js): o.m360 = {id, paid, body(), onId(id)} */
  function mount360(root, o, self) {
    var el = o.m360 && root.querySelector("[data-m360]");
    if (!el) return;
    if (!window.Mapa360) { el.remove(); return; }
    var opt = {}; for (var k in o.m360) opt[k] = o.m360[k];
    opt.nome = o.nome; opt.self = discOk(self) ? self : null;
    safe(function () { window.Mapa360.mount(el, opt); });
  }
  /* POST do checkout. payload: {id?} ou o resultado completo. Redireciona para a Cakto. */
  function startCheckout(payload, done) {
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 12000);
    payload.action = "checkout"; payload.consent_buy = true;
    fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(timer); return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        var j = x.j || {};
        if (!x.ok || !j.id) throw new Error(j.error || "erro");
        rememberId(j.id);
        if (j.paid) { location.href = resultUrl(j.id, GENDER); return; }
        done && done(null, j.id);
        var t = encodeURIComponent(j.callback), em = encodeURIComponent(payload.email || "");
        location.href = CHECKOUT + (CHECKOUT.indexOf("?") < 0 ? "?" : "&") + "callback=" + t + "&sck=" + t + (em ? "&email=" + em : "");
      })
      .catch(function (e) {
        clearTimeout(timer);
        done && done(e && e.message === "e-mail inválido" ? "Confira o e-mail digitado." : "Não deu para abrir o pagamento agora. Verifique a internet e tente de novo.");
      });
  }

  window.MapaResult = {
    API: API, SITE: SITE, LIKERT: LIKERT,
    G: G, setGender: setGender, gender: function () { return GENDER; }, GENDER_LABEL: GENDER_LABEL,
    esc: esc, isInApp: isInApp, fmtDate: fmtDate, resultUrl: resultUrl,
    scoreAnswers: scoreAnswers, compute: compute, waHref: waHref,
    html: html, mount: mount, discSVG: discSVG, attachLink: attachLink, setPrintMeta: setPrintMeta,
    VALORES: V, valoresCompute: valoresCompute, valoresRead: valoresRead, valoresTopNames: valoresTopNames, valoresHTML: valoresHTML,
    previewHTML: previewHTML, mountPreview: mountPreview, startCheckout: startCheckout, rememberId: rememberId, rememberedIds: rememberedIds, CHECKOUT: CHECKOUT, PRICE: PRICE
  };
})();
