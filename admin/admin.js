/* Painel /admin · login, dashboard do funil, leads e editor de páginas. */
(function () {
  "use strict";
  var CFG = window.SITE_CFG, SEC = window.SECOES, C = window.Conteudo;
  var sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, storageKey: "ct-admin" } });
  var $ = function (id) { return document.getElementById(id); };
  var esc = C.esc;
  var BASE = location.href.replace(/admin\/.*$/, "");
  var fmt = new Intl.NumberFormat("pt-BR");
  var brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  var pct = function (a, b) { return b ? (a / b * 100) : null; };
  var pctTxt = function (v) { return v == null ? "–" : (v >= 10 || v === 0 ? Math.round(v) : v.toFixed(1).replace(".", ",")) + "%"; };
  var dataHora = function (s) { return s ? new Date(s).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" }) : "–"; };
  function toast(t) { var e = $("toast"); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { e.hidden = true; }, 3200); }
  var ICON = {
    olho: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    olhoX: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
    cima: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>',
    baixo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    copia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    lixo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>'
  };

  /* =================== LOGIN =================== */
  var criando = false;
  $("login-alterna").onclick = function () {
    criando = !criando;
    $("login-titulo").textContent = criando ? "Criar minha senha" : "Entrar";
    $("login-sub").textContent = criando ? "Primeiro acesso: use o seu e-mail de administrador e escolha uma senha." : "Use o seu e-mail e a sua senha.";
    $("login-senha2-wrap").hidden = !criando;
    $("login-senha").autocomplete = criando ? "new-password" : "current-password";
    $("login-bt").textContent = criando ? "Criar senha e entrar" : "Entrar";
    $("login-alterna").textContent = criando ? "Já tenho senha: entrar" : "Primeiro acesso? Criar minha senha";
    $("login-erro").hidden = true;
  };
  /* Esqueci a senha: manda um link para o e-mail; ao voltar pelo link, a pessoa cria uma senha nova. */
  var recuperando = false;
  $("login-esqueci").onclick = function () {
    var email = $("login-email").value.trim().toLowerCase(), erro = $("login-erro"), ok = $("login-ok");
    erro.hidden = true; ok.hidden = true;
    if (!email) { erro.textContent = "Digite o seu e-mail acima e toque de novo em \"Esqueci minha senha\"."; erro.hidden = false; return; }
    $("login-esqueci").disabled = true;
    sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }).then(function (r) {
      $("login-esqueci").disabled = false;
      if (r.error) { erro.textContent = /rate|seconds/i.test(r.error.message || "") ? "Aguarde um minuto e tente de novo." : "Não consegui enviar: " + r.error.message; erro.hidden = false; return; }
      ok.textContent = "Pronto! Enviei um link para " + email + ". Abra o e-mail (veja também o spam), toque no link e crie a sua senha nova.";
      ok.hidden = false;
    });
  };
  function modoNovaSenha() {
    recuperando = true; criando = false;
    $("tela-login").hidden = false; $("app").hidden = true;
    $("login-titulo").textContent = "Criar uma senha nova";
    $("login-sub").textContent = "Escolha a sua nova senha de acesso ao painel.";
    $("login-email").closest("label").hidden = true; $("login-email").required = false;
    $("login-senha2-wrap").hidden = false; $("login-senha").autocomplete = "new-password";
    $("login-bt").textContent = "Salvar senha e entrar";
    $("login-alterna").hidden = true; $("login-esqueci").hidden = true; $("login-ok").hidden = true; $("login-erro").hidden = true;
  }
  sb.auth.onAuthStateChange(function (ev) { if (ev === "PASSWORD_RECOVERY") modoNovaSenha(); });
  if (/type=recovery/.test(location.hash)) modoNovaSenha();

  $("form-login").addEventListener("submit", function (e) {
    e.preventDefault();
    if (recuperando) {
      var s1 = $("login-senha").value, er = $("login-erro"), b1 = $("login-bt");
      er.hidden = true;
      if (s1 !== $("login-senha2").value) { er.textContent = "As senhas não são iguais."; er.hidden = false; return; }
      b1.disabled = true;
      sb.auth.updateUser({ password: s1 }).then(function (r) {
        b1.disabled = false;
        if (r.error) { er.textContent = /should be|at least/i.test(r.error.message || "") ? "A senha precisa ter pelo menos 6 caracteres." : /expired|invalid|session/i.test(r.error.message || "") ? "O link venceu. Volte e peça outro em \"Esqueci minha senha\"." : "Não consegui salvar: " + r.error.message; er.hidden = false; return; }
        recuperando = false; history.replaceState(null, "", location.pathname); iniciar();
      });
      return;
    }
    var email = $("login-email").value.trim().toLowerCase(), senha = $("login-senha").value, erro = $("login-erro");
    erro.hidden = true;
    if (criando && senha !== $("login-senha2").value) { erro.textContent = "As senhas não são iguais."; erro.hidden = false; return; }
    var bt = $("login-bt"); bt.disabled = true;
    var p = criando ? sb.auth.signUp({ email: email, password: senha }) : sb.auth.signInWithPassword({ email: email, password: senha });
    p.then(function (r) {
      bt.disabled = false;
      if (r.error) {
        var m = r.error.message || "";
        erro.textContent = /Invalid login/i.test(m) ? "E-mail ou senha incorretos." :
          /already registered|already exists/i.test(m) ? "Esse e-mail já tem senha. Use \"Entrar\"." :
          /Database error|Cadastro fechado/i.test(m) ? "Esse e-mail não é de administrador." :
          /Password should be/i.test(m) ? "A senha precisa ter pelo menos 6 caracteres." : "Não consegui entrar: " + m;
        erro.hidden = false; return;
      }
      if (criando && !r.data.session) return sb.auth.signInWithPassword({ email: email, password: senha }).then(function () { iniciar(); });
      iniciar();
    });
  });
  $("sair").onclick = function () { sb.auth.signOut().then(function () { location.reload(); }); };

  function iniciar() {
    sb.auth.getSession().then(function (r) {
      if (recuperando) return;
      var s = r.data.session;
      if (!s) { $("tela-login").hidden = false; $("app").hidden = true; return; }
      sb.rpc("is_admin").then(function (x) {
        if (!x.data) { sb.auth.signOut(); $("tela-login").hidden = false; $("login-erro").textContent = "Esse usuário não é administrador."; $("login-erro").hidden = false; return; }
        $("tela-login").hidden = true; $("app").hidden = false;
        $("quem").textContent = s.user.email;
        abrirAba(location.hash.replace("#", "") || "painel");
      });
    });
  }

  /* =================== ABAS =================== */
  var abertas = {};
  [].forEach.call(document.querySelectorAll("[data-aba]"), function (b) { b.onclick = function () { abrirAba(b.getAttribute("data-aba")); }; });
  function abrirAba(a) {
    if (!$("aba-" + a)) a = "painel";
    if (abertas.atual === "paginas" && a !== "paginas" && ED.sujo && !confirm("Há mudanças não salvas na página. Sair mesmo assim?")) return;
    abertas.atual = a;
    history.replaceState(null, "", "#" + a);
    [].forEach.call(document.querySelectorAll("[data-aba]"), function (b) { b.classList.toggle("on", b.getAttribute("data-aba") === a); });
    ["painel", "leads", "reels", "whatsapp", "shorts", "devocional", "parceiros", "paginas", "config"].forEach(function (x) { if ($("aba-" + x)) $("aba-" + x).hidden = x !== a; });
    if (a === "reels") carregarReels();
    if (a === "whatsapp") carregarWhatsapp();
    if (a === "shorts") carregarShorts();
    if (a === "painel") carregarPainel();
    if (a === "leads") carregarLeads();
    if (a === "devocional") carregarDevocional();
    if (a === "parceiros") carregarParceiros();
    if (a === "paginas" && !abertas.paginas) { abertas.paginas = 1; iniciarEditor(); }
    if (a === "config") montarConfig();
  }
  window.addEventListener("beforeunload", function (e) { if (ED.sujo) { e.preventDefault(); e.returnValue = ""; } });


  /* =================== REELS (Instagram) =================== */
  /* Posts dos últimos N dias (função ig-metricas → ig_midias) cruzados com o funil (admin_reels). */
  var IGM_API = CFG.supabaseUrl + "/functions/v1/ig-metricas";
  function carregarReels() {
    var dias = +$("r-periodo").value || 45, conta = $("r-conta").value;
    var terra = conta !== "izaquetrindade_", cta = terra ? "RODA" : "MAPA";
    $("r-th-palavra").textContent = cta;
    $("r-legenda").textContent = (terra ? "RODA = pessoas que comentaram a palavra-chave e foram atendidas no direct" : "MAPA = pessoas que comentaram a palavra-chave no post") +
      " · Links = receberam o link no direct · Leads e Compras = cadastros e compras que vieram desse post. Atualiza sozinho 4 vezes por dia.";
    // limpa o perfil anterior para os números de um não aparecerem no outro
    $("r-kpis").innerHTML = ""; $("r-tabela").querySelector("tbody").innerHTML = ""; $("r-aviso").hidden = true;
    $("r-status").textContent = "Carregando…";
    sb.rpc("admin_reels", { p_dias: dias, p_conta: conta }).then(function (r) {
      if (conta !== $("r-conta").value) return;
      if (r.error) { $("r-status").textContent = "Não deu para carregar: " + r.error.message; return; }
      var d = r.data || {}, ms = d.midias || [];
      $("r-status").textContent = d.atualizado ? "Atualizado " + dataHora(d.atualizado) : "Ainda sem dados";
      var av = $("r-aviso");
      av.hidden = !!d.insights_ok || !ms.length;
      av.textContent = "Visualizações, alcance, salvos e compartilhamentos aparecem quando o token do Instagram ganhar a permissão de métricas (instagram_manage_insights). Por enquanto: curtidas, comentários e o funil de cada post.";
      var reels = ms.filter(function (m) { return m.formato === "REELS"; });
      var seg = d.seguidores || [], ult = seg.length ? seg[seg.length - 1].n : null, pri = seg.length ? seg[0].n : null;
      var soma = function (l, k) { return l.reduce(function (a, m) { return a + (+m[k] || 0); }, 0); };
      var comCta = ms.filter(function (m) { return (+m.comentaram_mapa || 0) > 0; }).length;
      var semLeg = reels.filter(function (m) { return !m.legenda; }).length;
      var t = [
        ["Posts no período", fmt.format(ms.length), fmt.format(reels.length) + " Reels"],
        ["Seguidores", ult != null ? fmt.format(ult) : "–", pri != null && seg.length > 1 ? (ult - pri >= 0 ? "+" : "") + fmt.format(ult - pri) + " no período" : "histórico começa hoje"],
        ["Curtidas por Reels", reels.length ? fmt.format(Math.round(soma(reels, "curtidas") / reels.length)) : "–", "média do período"],
        ["Posts que geraram " + cta, fmt.format(comCta), fmt.format(soma(ms, "comentaram_mapa")) + " pessoas comentaram · " + fmt.format(soma(ms, "links")) + " links"],
        ["Leads vindos de posts", fmt.format(soma(ms, "leads")), fmt.format(soma(ms, "compras")) + " compra(s)"],
        ["Reels sem legenda", fmt.format(semLeg), semLeg ? "sem chamada para comentar " + cta : "todos com legenda"]
      ];
      $("r-kpis").innerHTML = t.map(function (x) { return '<div class="kpi"><div class="r">' + x[0] + '</div><div class="v">' + x[1] + '</div><div class="d">' + esc(x[2]) + "</div></div>"; }).join("");
      var n = function (v) { return v == null ? '<span class="nota">–</span>' : fmt.format(v); };
      $("r-tabela").querySelector("tbody").innerHTML = ms.length ? ms.map(function (m) {
        var leg = m.legenda ? esc(m.legenda.split("\n")[0].slice(0, 70)) : '<span class="nota">(sem legenda)</span>';
        return "<tr><td>" + dataHora(m.publicado_em) + "</td><td>" + (m.formato === "REELS" ? "🎬 " : "🖼️ ") +
          (m.link ? '<a href="' + esc(m.link) + '" target="_blank" rel="noopener">' + leg + "</a>" : leg) + "</td>" +
          ["views", "views_24h", "alcance", "curtidas", "comentarios", "salvos", "compartilhamentos", "comentaram_mapa", "links", "leads", "compras"].map(function (k) { return '<td class="num">' + n(m[k]) + "</td>"; }).join("") + "</tr>";
      }).join("") : '<tr><td colspan="13" class="vazio">Nenhum post neste período.</td></tr>';
    });
  }
  $("r-periodo").onchange = carregarReels;
  $("r-conta").onchange = carregarReels;
  $("r-atualizar").onclick = function () {
    var b = this; b.disabled = true; $("r-status").textContent = "Buscando no Instagram…";
    sb.auth.getSession().then(function (r) {
      var tk = r.data && r.data.session && r.data.session.access_token;
      return fetch(IGM_API, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + tk }, body: JSON.stringify({ dias: 45, conta: $("r-conta").value }) });
    }).then(function (r) { return r.json(); }).then(function (j) {
      b.disabled = false;
      if (j && j.ok) carregarReels(); else $("r-status").textContent = "Não deu: " + ((j && (j.erro || j.error)) || "erro desconhecido");
    }).catch(function () { b.disabled = false; $("r-status").textContent = "Não consegui falar com o servidor."; });
  };

  /* =================== WHATSAPP (API oficial) =================== */
  /* Conversas do número da API (função whatsapp → wa_contatos/wa_mensagens) cruzadas com o funil (admin_whatsapp). */
  function carregarWhatsapp() {
    var dias = +$("w-periodo").value || 30;
    $("w-status").textContent = "Carregando…";
    sb.rpc("admin_whatsapp", { p_dias: dias }).then(function (r) {
      if (r.error) { $("w-status").textContent = "Não deu para carregar: " + r.error.message; return; }
      var d = r.data || {}, k = d.kpis || {}, cs = d.contatos || [];
      $("w-status").textContent = d.ultimo_webhook ? "Última mensagem recebida " + dataHora(d.ultimo_webhook) : "Nenhuma mensagem recebida ainda";
      var av = $("w-aviso"), erro = null;
      try { erro = d.ultimo_erro ? JSON.parse(d.ultimo_erro) : null; } catch (e) { erro = null; }
      av.hidden = !erro;
      if (erro) av.textContent = "Atenção: a última resposta automática falhou (" + dataHora(erro.quando) + "): " + erro.erro;
      var t = [
        ["Conversas", fmt.format(k.conversas || 0), fmt.format(k.novos || 0) + " pessoas novas"],
        ["Pediram o link", fmt.format(k.pediram || 0), "Mapa " + fmt.format(k.pediram_mapa || 0) + " · Roda " + fmt.format(k.pediram_roda || 0) + " · " + fmt.format(k.links || 0) + " receberam"],
        ["Vieram de anúncio", fmt.format(k.de_anuncio || 0), k.conversas ? pctTxt(pct(k.de_anuncio || 0, k.conversas)) + " das conversas" : "–"],
        ["Abriram o link", fmt.format(k.clicaram || 0), k.links ? pctTxt(pct(k.clicaram || 0, k.links)) + " de quem recebeu" : "–"],
        ["Cadastros", fmt.format(k.cadastros || 0), k.clicaram ? pctTxt(pct(k.cadastros || 0, k.clicaram)) + " de quem abriu" : "–"],
        ["Compras", fmt.format(k.compras || 0), k.cadastros ? pctTxt(pct(k.compras || 0, k.cadastros)) + " de quem se cadastrou" : "–"],
        ["Mensagens", fmt.format(k.msgs_recebidas || 0), fmt.format(k.msgs_enviadas || 0) + " enviadas pelo sistema"]
      ];
      $("w-kpis").innerHTML = t.map(function (x) { return '<div class="kpi"><div class="r">' + x[0] + '</div><div class="v">' + x[1] + '</div><div class="d">' + esc(x[2]) + "</div></div>"; }).join("");
      $("w-funil").innerHTML = dvBarras([
        { nome: "Pediram o link", n: k.pediram || 0 }, { nome: "Receberam o link", n: k.links || 0 },
        { nome: "Abriram o link", n: k.clicaram || 0 }, { nome: "Fizeram o cadastro", n: k.cadastros || 0 }, { nome: "Compraram", n: k.compras || 0 }
      ]);
      var NOME_FUNIL = { mapa: "Mapa VP", roda: "Roda VP" };
      var linhaFunil = function (x) {
        return "<tr><td><b>" + esc(x.nome) + "</b>" + (x.produto ? '<br><span class="nota">' + esc(NOME_FUNIL[x.produto] || x.produto) + "</span>" : "") + "</td>" +
          '<td class="num">' + fmt.format(x.conversas != null ? x.conversas : x.pediram || 0) + '</td><td class="num">' + fmt.format(x.links || 0) + '</td><td class="num">' + fmt.format(x.clicaram || 0) +
          '</td><td class="num">' + fmt.format(x.cadastros || 0) + '</td><td class="num">' + fmt.format(x.compras || 0) + "</td></tr>";
      };
      var fs = (d.funis || []).map(function (x) { return { nome: NOME_FUNIL[x.funil] || x.funil, pediram: x.pediram, links: x.links, clicaram: x.clicaram, cadastros: x.cadastros, compras: x.compras }; });
      $("w-funis").querySelector("tbody").innerHTML = fs.length ? fs.map(linhaFunil).join("") : '<tr><td colspan="6" class="vazio">Ninguém pediu link neste período.</td></tr>';
      var an = d.anuncios || [];
      $("w-anuncios").querySelector("tbody").innerHTML = an.length ? an.map(linhaFunil).join("") : '<tr><td colspan="6" class="vazio">Nenhuma conversa veio de anúncio neste período.</td></tr>';
      var ok = function (v) { return v ? "✓ " + dataHora(v) : '<span class="nota">–</span>'; };
      $("w-tabela").querySelector("tbody").innerHTML = cs.length ? cs.map(function (c) {
        return "<tr><td><b>" + esc(c.nome || "Sem nome") + "</b><br>" + zap("+" + c.wa_id) + "</td>" +
          "<td>" + esc(c.ultima_msg || "") + '<br><span class="nota">' + dataHora(c.ultima) + " · " + fmt.format(c.msgs || 0) + " msg</span></td>" +
          "<td>" + (c.funil ? esc(NOME_FUNIL[c.funil] || c.funil) + (c.palavra ? '<br><span class="nota">' + esc(c.palavra) + "</span>" : "") : '<span class="nota">–</span>') + "</td>" +
          "<td>" + (c.anuncio ? esc(c.anuncio) : '<span class="nota">orgânico</span>') + "</td><td>" + ok(c.link_em) + "</td><td>" + ok(c.clicou_em) + "</td>" +
          "<td>" + (c.lead_id ? "✓" : '<span class="nota">–</span>') + "</td><td>" + ok(c.comprou_em) + "</td></tr>";
      }).join("") : '<tr><td colspan="8" class="vazio">Ninguém escreveu para o número neste período.</td></tr>';
    });
  }
  $("w-periodo").onchange = carregarWhatsapp;
  $("w-atualizar").onclick = carregarWhatsapp;

  /* =================== SHORTS (YouTube) =================== */
  /* Vídeos do canal (função youtube → yt_videos, com retenção do YouTube Analytics) via admin_shorts. */
  var YT_API = CFG.supabaseUrl + "/functions/v1/youtube";
  function tempo(s) { s = Math.round(+s || 0); return s >= 60 ? Math.floor(s / 60) + "min" + String(s % 60).padStart(2, "0") : s + "s"; }
  function carregarShorts() {
    var dias = +$("y-periodo").value || 45, so = $("y-so-shorts").checked;
    $("y-status").textContent = "Carregando…";
    sb.rpc("admin_shorts", { p_dias: dias }).then(function (r) {
      if (r.error) { $("y-status").textContent = "Não deu para carregar: " + r.error.message; return; }
      var d = r.data || {}, info = null;
      try { info = d.atualizado ? JSON.parse(d.atualizado) : null; } catch (e) { info = null; }
      $("y-status").textContent = (d.canal ? d.canal + " · " : "") + (info && info.quando ? "atualizado " + dataHora(info.quando) : "ainda sem dados");
      var av = $("y-aviso"), msg = !d.conectado ? "O canal ainda não foi conectado. Peça o link de autorização do YouTube." : info && info.ok === false ? "A última atualização falhou: " + info.erro : info && info.analytics === false ? "Retenção indisponível: " + (info.erro_analytics || "sem permissão de estatísticas") : "";
      av.hidden = !msg; av.textContent = msg;
      var vs = (d.videos || []).filter(function (v) { return !so || v.eh_short; });
      var soma = function (k) { return vs.reduce(function (a, v) { return a + (+v[k] || 0); }, 0); };
      var comRet = vs.filter(function (v) { return v.media_s != null; });
      var mediaS = comRet.length ? comRet.reduce(function (a, v) { return a + (+v.media_s || 0); }, 0) / comRet.length : null;
      var mediaPct = comRet.length ? comRet.reduce(function (a, v) { return a + (+v.media_pct || 0); }, 0) / comRet.length : null;
      var melhor = vs.slice().sort(function (a, b) { return (b.views || 0) - (a.views || 0); })[0];
      var ins = d.inscritos || [], ult = ins.length ? ins[ins.length - 1].n : null, pri = ins.length ? ins[0].n : null;
      var t = [
        [so ? "Shorts no período" : "Vídeos no período", fmt.format(vs.length), fmt.format(soma("views")) + " views no total"],
        ["Views por vídeo", vs.length ? fmt.format(Math.round(soma("views") / vs.length)) : "–", melhor ? "melhor: " + fmt.format(melhor.views) : "–"],
        ["Assistido em média", mediaS != null ? tempo(mediaS) : "–", mediaPct != null ? pctTxt(mediaPct) + " do vídeo" : "retenção ainda não disponível"],
        ["Inscritos ganhos", fmt.format(soma("inscritos")), ult != null ? fmt.format(ult) + " no canal" + (pri != null && ins.length > 1 ? " (" + (ult - pri >= 0 ? "+" : "") + fmt.format(ult - pri) + ")" : "") : "–"],
        ["Leads do YouTube", fmt.format(d.leads || 0), "cadastros com origem YouTube"]
      ];
      $("y-kpis").innerHTML = t.map(function (x) { return '<div class="kpi"><div class="r">' + x[0] + '</div><div class="v">' + x[1] + '</div><div class="d">' + esc(x[2]) + "</div></div>"; }).join("");
      var n = function (v) { return v == null ? '<span class="nota">–</span>' : fmt.format(v); };
      $("y-tabela").querySelector("tbody").innerHTML = vs.length ? vs.map(function (v) {
        return "<tr><td>" + dataHora(v.publicado_em) + '</td><td><a href="https://youtube.com/shorts/' + esc(v.id) + '" target="_blank" rel="noopener">' + esc((v.titulo || "").slice(0, 70)) + "</a></td>" +
          '<td class="num">' + tempo(v.duracao_s) + '</td><td class="num">' + n(v.views) + '</td><td class="num">' + (v.media_s != null ? tempo(v.media_s) : '<span class="nota">–</span>') +
          '</td><td class="num">' + (v.media_pct != null ? pctTxt(+v.media_pct) : '<span class="nota">–</span>') + '</td><td class="num">' + n(v.curtidas) + '</td><td class="num">' + n(v.comentarios) + '</td><td class="num">' + n(v.inscritos) + "</td></tr>";
      }).join("") : '<tr><td colspan="9" class="vazio">Nenhum vídeo neste período.</td></tr>';
    });
  }
  $("y-periodo").onchange = carregarShorts;
  $("y-so-shorts").onchange = carregarShorts;
  $("y-atualizar").onclick = function () {
    var b = this; b.disabled = true; $("y-status").textContent = "Buscando no YouTube…";
    sb.auth.getSession().then(function (r) {
      var tk = r.data && r.data.session && r.data.session.access_token;
      return fetch(YT_API, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + tk }, body: "{}" });
    }).then(function (r) { return r.json(); }).then(function (j) {
      b.disabled = false;
      if (j && j.ok) carregarShorts(); else $("y-status").textContent = "Não deu: " + ((j && (j.erro || j.error)) || "erro desconhecido");
    }).catch(function () { b.disabled = false; $("y-status").textContent = "Não consegui falar com o servidor."; });
  };

  /* =================== DEVOCIONAL =================== */
  /* Visitas e cliques vêm deste banco (eventos com pagina='devocional'); vendas, assinantes e uso do app
     vêm do banco do Devocional pela função dv-metricas, que confere o login deste painel. */
  var DV_API = "https://lrmagkeylspfjkbqdjcb.supabase.co/functions/v1/dv-metricas";
  var dvPeriodo = "30", dvTimer = null;
  var DV_AREA = { saude: "Saúde", intelectual: "Intelectual", emocional: "Emoções", carreira: "Profissional", financeiro: "Financeiro", social_contrib: "Servir ao próximo", amor: "Vida a dois", familia: "Família", vida_social: "Vida social", diversao: "Lazer e descanso", felicidade: "Plenitude", espiritualidade: "Espiritual" };
  var DV_STATUS = { ativo: "Ativo", cortesia: "Cortesia", cancelado: "Cancelou", atrasado: "Pagamento recusado", reembolsado: "Reembolsado" };
  var DV_EVENTO = { purchase_approved: "Compra aprovada", checkout_abandonment: "Abandonou o checkout", pix_gerado: "Pix gerado", boleto_gerado: "Boleto gerado", purchase_refused: "Compra recusada", refund: "Reembolso", chargeback: "Chargeback", subscription_renewed: "Renovação", subscription_canceled: "Cancelou a assinatura", subscription_cancelled: "Cancelou a assinatura", subscription_renewal_refused: "Renovação recusada" };
  [].forEach.call(document.querySelectorAll("#dv-periodo button"), function (b) {
    b.onclick = function () { dvPeriodo = b.getAttribute("data-p"); [].forEach.call(document.querySelectorAll("#dv-periodo button"), function (x) { x.classList.toggle("on", x === b); }); carregarDevocional(); };
  });
  function dvIntervalo() {
    var ate = new Date(Date.now() + 1000), de = new Date();
    if (dvPeriodo === "hoje") de.setHours(0, 0, 0, 0);
    else if (dvPeriodo === "tudo") de = new Date("2026-12-01T00:00:00");
    else { de.setDate(de.getDate() - (+dvPeriodo - 1)); de.setHours(0, 0, 0, 0); }
    return { de: de, ate: ate };
  }
  function carregarDevocional() {
    clearTimeout(dvTimer);
    var iv = dvIntervalo();
    $("dv-atualizado").textContent = "Atualizando…";
    var local = sb.rpc("admin_devocional", { p_desde: iv.de.toISOString(), p_ate: iv.ate.toISOString() });
    var remoto = sb.auth.getSession().then(function (s) {
      var tok = s.data && s.data.session && s.data.session.access_token;
      return fetch(DV_API, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify({ desde: iv.de.toISOString(), ate: iv.ate.toISOString() }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || r.status); return j; }); });
    });
    Promise.all([local, remoto]).then(function (rs) {
      if (rs[0].error) throw rs[0].error;
      desenharDevocional(rs[0].data || {}, rs[1] || {});
      $("dv-atualizado").textContent = "Atualizado às " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) + " · atualiza sozinho a cada minuto";
      if (abertas.atual === "devocional") dvTimer = setTimeout(carregarDevocional, 60000);
    }).catch(function (e) { $("dv-atualizado").textContent = "Erro: " + (e && e.message || e); });
  }
  function dvBarras(arr, nota) {
    var topo = Math.max.apply(null, arr.map(function (x) { return x.n; }).concat([1]));
    var maior = null, maiorPerda = 0;
    arr.forEach(function (x, i) { if (i > 0 && arr[i - 1].n - x.n > maiorPerda) { maiorPerda = arr[i - 1].n - x.n; maior = i; } });
    return arr.map(function (x, i) {
      var ant = i > 0 ? arr[i - 1].n : null, taxa = ant != null ? pct(x.n, ant) : null, perda = ant != null ? ant - x.n : 0;
      return '<div class="f-linha' + (i === maior ? " maior" : "") + '" title="' + esc(x.ajuda || x.nome) + '"><div class="f-nome">' + esc(x.nome) + '</div><div class="f-barra"><i style="width:' + (x.n / topo * 100) + '%"></i><b>' + fmt.format(x.n) + "</b></div>" +
        '<div class="f-taxa">' + (taxa != null ? pctTxt(taxa) + " passaram" : "início") + (perda > 0 ? '<span class="perda">−' + fmt.format(perda) + " pararam aqui</span>" : "") + "</div></div>";
    }).join("") + (maior != null ? '<div class="f-resumo">Maior perda: <b>' + esc(arr[maior].nome) + "</b> (" + fmt.format(maiorPerda) + " pessoas).</div>" : "") + (nota ? '<p class="nota">' + nota + "</p>" : "");
  }
  function zap(t) { var d = String(t || "").replace(/\D/g, ""); if (!d) return "–"; if (d.length <= 11) d = "55" + d; return '<a href="https://wa.me/' + d + '" target="_blank" rel="noopener">' + esc(t) + "</a>"; }
  function dvCupons(lista) {
    var el = $("dv-cupons"); if (!el) return;
    lista = lista || [];
    var agora = Date.now();
    el.innerHTML = lista.length ? '<table class="mini-tab"><tr><th>Código</th><th>Desconto</th><th>Quem</th><th>WhatsApp</th><th>Ganhou em</th><th>Situação</th><th></th></tr>' + lista.map(function (c) {
      var venc = !c.usado_em && Date.parse(c.valido_ate) < agora;
      var sit = c.usado_em ? "Usado em " + dataHora(c.usado_em) + (c.obs ? " · " + esc(c.obs) : "") : venc ? "Vencido" : "Válido até " + dataHora(c.valido_ate);
      return "<tr><td><b>" + esc(c.codigo) + "</b></td><td>" + c.pct + "%</td><td>" + esc(c.nome || c.email || "–") + "</td><td>" + zap(c.telefone) + "</td><td>" + dataHora(c.criado_em) + "</td><td>" + sit + "</td><td>" +
        (!c.usado_em && !venc ? '<button class="btn-mini" data-usar-cupom="' + esc(c.codigo) + '">Marcar como usado</button>' : "") + "</td></tr>";
    }).join("") + "</table>" : '<p class="vazio">Nenhum cupom ganho ainda. O primeiro sai quando alguém completar 30 devocionais.</p>';
    Array.prototype.forEach.call(el.querySelectorAll("[data-usar-cupom]"), function (b) {
      b.onclick = function () {
        var cod = b.getAttribute("data-usar-cupom");
        var obs = prompt("Cupom " + cod + ": em que foi usado? (ex.: processo de coaching)", "Processo de coaching");
        if (obs === null) return;
        b.disabled = true;
        sb.auth.getSession().then(function (s) {
          var tok = s.data && s.data.session && s.data.session.access_token;
          return fetch(DV_API, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify({ acao: "usar_cupom", codigo: cod, obs: obs }) });
        }).then(function (r) { return r.json(); }).then(function (r) {
          if (!r.ok) { alert(r.erro || r.error || "Não consegui marcar."); b.disabled = false; return; }
          carregarDevocional();
        }).catch(function (e) { alert("Erro: " + (e && e.message || e)); b.disabled = false; });
      };
    });
  }
  function desenharDevocional(v, m) {
    dvCupons(m.cupons);
    var vd = m.vendas || {}, as = m.assinantes || {}, uso = m.uso || {};
    var checkouts = Math.max(vd.checkouts || 0, vd.compras || 0);
    var tiles = [
      ["Visitantes", fmt.format(v.visitantes || 0), fmt.format(v.visualizacoes || 0) + " visualizações", "Pessoas diferentes que abriram a página do Devocional sem estar logadas."],
      ["Clicaram em assinar", fmt.format(v.clicaram_assinar || 0), pctTxt(pct(v.clicaram_assinar, v.visitantes)) + " dos visitantes", "Tocaram no botão que leva ao checkout da Cakto."],
      ["Checkouts iniciados", fmt.format(checkouts), fmt.format(vd.abandonos || 0) + " abandonos · " + fmt.format(vd.pix_boleto || 0) + " Pix/boleto", "Cakto: preencheram os dados (abandono), geraram Pix/boleto ou pagaram."],
      ["Compras", fmt.format(vd.compras || 0), pctTxt(pct(vd.compras, checkouts)) + " dos checkouts", "Assinaturas aprovadas na Cakto no período."],
      ["Receita no período", brl.format(+vd.receita || 0), fmt.format(vd.renovacoes || 0) + " renovações", "Compras + renovações pagas no período."],
      ["Assinantes ativos", fmt.format(as.ativos || 0), fmt.format(as.pagantes || 0) + " pagantes · " + fmt.format(as.cortesia || 0) + " cortesia", "Com acesso hoje (inclui quem cancelou e ainda tem dias pagos)."],
      ["Receita mensal recorrente", brl.format(+as.mrr || 0), fmt.format(as.mensal || 0) + " mensal · " + fmt.format(as.anual || 0) + " anual", "Quanto entra por mês com os pagantes ativos (anual dividido por 12)."],
      ["Cancelamentos", fmt.format(vd.cancelamentos || 0), fmt.format(vd.reembolsos || 0) + " reembolsos · " + fmt.format(as.atrasados || 0) + " pagamento recusado", "No período, pela Cakto."],
      ["Devocionais feitos", fmt.format(uso.devocionais_feitos || 0), fmt.format(uso.tarefas_feitas || 0) + " tarefas marcadas", "Devocionais concluídos no app no período."]
    ];
    $("dv-kpis").innerHTML = tiles.map(function (t) {
      return '<div class="kpi"><div class="r">' + esc(t[0]) + ' <span class="dica" title="' + esc(t[3]) + '">?</span></div><div class="v">' + esc(t[1]) + '</div><div class="d">' + esc(t[2]) + "</div></div>";
    }).join("");
    $("dv-funil").innerHTML = dvBarras([
      { nome: "Visitaram a página", n: v.visitantes || 0 },
      { nome: "Clicaram em assinar", n: v.clicaram_assinar || 0 },
      { nome: "Iniciaram o checkout", n: checkouts },
      { nome: "Compraram", n: vd.compras || 0 }
    ], "Visitas e cliques contam aparelhos diferentes. O checkout vem da Cakto (abandono, Pix/boleto gerado ou compra). Antes de abrir as vendas o botão leva ao WhatsApp: " + fmt.format(v.whatsapp || 0) + " cliques no WhatsApp no período.");
    $("dv-jornada").innerHTML = (m.jornada || []).length ? dvBarras(m.jornada) : '<p class="vazio">Nenhum assinante ainda.</p>';
    var sv = {}, serie = [];
    (v.serie || []).forEach(function (x) { sv[x.dia] = x; });
    (m.serie || []).forEach(function (x) { var a = sv[x.dia] || {}; serie.push({ dia: x.dia, visitantes: a.visitantes || 0, compras: x.compras || 0, abandonos: x.abandonos || 0, feitos: x.feitos || 0 }); });
    $("dv-serie").innerHTML = "";
    [["visitantes", "Visitantes"], ["compras", "Compras"], ["abandonos", "Abandonos"], ["feitos", "Devocionais feitos"]].forEach(function (k) { $("dv-serie").appendChild(miniLinha(serie, k[0], k[1])); });
    var ab = m.abandonos || [];
    $("dv-abandonos").innerHTML = ab.length ? '<table class="mini-tab"><tr><th>Quando</th><th>Nome</th><th>E-mail</th><th>WhatsApp</th><th>Oferta</th><th>Depois</th></tr>' + ab.map(function (x) {
      return "<tr><td>" + dataHora(x.quando) + "</td><td>" + esc(x.nome || "–") + "</td><td>" + esc(x.email || "–") + "</td><td>" + zap(x.telefone) + "</td><td>" + esc(x.oferta || "–") + "</td><td>" + (x.comprou_depois ? '<span class="etq">Comprou depois</span>' : "Não comprou") + "</td></tr>";
    }).join("") + "</table>" : '<p class="vazio">Ninguém abandonou o checkout neste período.</p>';
    var ps = m.pessoas || [];
    $("dv-pessoas").innerHTML = ps.length ? '<table class="mini-tab"><tr><th>Nome</th><th>E-mail</th><th>WhatsApp</th><th>Situação</th><th>Plano</th><th>Desde</th><th>Último acesso</th><th class="num">Feitos</th><th>Onde parou</th></tr>' + ps.map(function (x) {
      return "<tr><td>" + esc(x.nome || "–") + "</td><td>" + esc(x.email) + "</td><td>" + zap(x.telefone) + '</td><td><span class="etq">' + esc(DV_STATUS[x.status] || x.status) + "</span></td><td>" + esc(x.plano || "–") + "</td><td>" + dataHora(x.criado_em) + "</td><td>" + dataHora(x.ultimo_login) + '</td><td class="num">' + fmt.format(x.feitos || 0) + "</td><td>" + esc(x.onde) + "</td></tr>";
    }).join("") + "</table>" : '<p class="vazio">Nenhum assinante ainda.</p>';
    var o = v.origens || [];
    $("dv-origens").innerHTML = o.length ? '<table class="mini-tab"><tr><th>Origem</th><th>Conteúdo</th><th class="num">Visitantes</th><th class="num">Clicaram</th></tr>' + o.map(function (x) {
      return "<tr><td>" + esc(x.origem) + "</td><td>" + esc(x.conteudo) + '</td><td class="num">' + x.visitantes + '</td><td class="num">' + x.cliques + "</td></tr>";
    }).join("") + "</table>" : '<p class="vazio">Sem visitas no período.</p>';
    var ar = Object.keys(uso.areas || {}).map(function (k) { return [DV_AREA[k] || k, uso.areas[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    var topoA = Math.max.apply(null, ar.map(function (x) { return x[1]; }).concat([1]));
    $("dv-areas").innerHTML = ar.length ? '<div class="hb">' + ar.map(function (x) {
      return '<div class="hb-l" style="grid-template-columns:130px 1fr 36px"><span class="t">' + esc(x[0]) + '</span><span class="b"><i style="width:' + (x[1] / topoA * 100) + '%"></i></span><span class="n">' + x[1] + "</span></div>";
    }).join("") + "</div>" : '<p class="vazio">Ninguém escolheu áreas ainda.</p>';
    var evs = m.eventos || [];
    $("dv-eventos").innerHTML = evs.length ? '<table class="mini-tab"><tr><th>Quando</th><th>Evento</th><th>Quem</th><th>Oferta</th><th class="num">Valor</th></tr>' + evs.map(function (x) {
      return "<tr><td>" + dataHora(x.criado_em) + "</td><td>" + esc(DV_EVENTO[x.evento] || x.evento) + "</td><td>" + esc(x.nome || x.email || "–") + "</td><td>" + esc(x.oferta || "–") + '</td><td class="num">' + (x.valor != null ? brl.format(x.valor) : "–") + "</td></tr>";
    }).join("") + "</table>" : '<p class="vazio">Nenhum evento da Cakto do Devocional neste período.</p>';
  }

  /* =================== PAINEL =================== */
  var periodo = "7";
  [].forEach.call(document.querySelectorAll("#periodo button"), function (b) {
    b.onclick = function () { periodo = b.getAttribute("data-p"); $("p-de").value = ""; $("p-ate").value = ""; marcarPeriodo(); carregarPainel(); };
  });
  $("p-de").onchange = $("p-ate").onchange = function () { if ($("p-de").value) { periodo = "custom"; marcarPeriodo(); carregarPainel(); } };
  function marcarPeriodo() { [].forEach.call(document.querySelectorAll("#periodo button"), function (b) { b.classList.toggle("on", b.getAttribute("data-p") === periodo); }); }
  function intervalo() {
    var ate = new Date(), de = new Date();
    if (periodo === "custom") {
      de = new Date($("p-de").value + "T00:00:00");
      ate = $("p-ate").value ? new Date($("p-ate").value + "T23:59:59") : new Date();
    } else if (periodo === "hoje") { de.setHours(0, 0, 0, 0); }
    else if (periodo === "tudo") { de = new Date("2026-11-20T00:00:00"); }
    else { de.setDate(de.getDate() - (+periodo - 1)); de.setHours(0, 0, 0, 0); }
    ate = new Date(ate.getTime() + 1000);
    return { de: de, ate: ate };
  }
  var timerPainel = null;
  function carregarPainel() {
    clearTimeout(timerPainel);
    var iv = intervalo();
    $("atualizado").textContent = "Atualizando…";
    sb.rpc("admin_dashboard", { p_desde: iv.de.toISOString(), p_ate: iv.ate.toISOString() }).then(function (r) {
      if (r.error) { $("atualizado").textContent = "Erro: " + r.error.message; return; }
      desenharPainel(r.data);
      $("atualizado").textContent = "Atualizado às " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) + " · atualiza sozinho a cada minuto";
      if (abertas.atual === "painel") timerPainel = setTimeout(carregarPainel, 60000);
    });
  }

  function desenharPainel(d) {
    var k = d.kpis || {}, f = d.funil || [], n = {};
    f.forEach(function (x) { n[x.id] = x.n; });
    var compras = Math.max(k.compras || 0, n.compra || 0);
    var tiles = [
      ["Visitantes únicos", fmt.format(k.visitantes || 0), fmt.format(k.visualizacoes || 0) + " visualizações", "Pessoas diferentes (por aparelho) que abriram qualquer página sua."],
      ["Leads cadastrados", fmt.format(k.leads || 0), pctTxt(pct(n.cadastro, n.visitas)) + " de quem visitou o Mapa", "Deixaram nome, e-mail e WhatsApp. Taxa = cadastros ÷ visitantes da página do Mapa."],
      ["Cadastros incompletos", fmt.format(k.parciais || 0), "começaram e não enviaram", "Preencheram pelo menos um campo (nome, e-mail ou WhatsApp) e desistiram antes de enviar. Ficam salvos com o que deixaram: aparecem em Leads como \u201cCadastro incompleto\u201d."],
      ["Resgataram o material", fmt.format(n.resultado || 0), pctTxt(pct(n.resultado, n.cadastro)) + " dos leads", "Chegaram à tela de resultado do Mapa."],
      ["Clicaram no WhatsApp", fmt.format(k.whatsapp || 0), pctTxt(pct(k.whatsapp, n.cadastro)) + " dos leads", "Tocaram no botão de falar com você."],
      ["Clicaram na oferta", fmt.format(n.oferta || 0), pctTxt(pct(n.oferta, n.resultado)) + " de quem viu o resultado", "Clicaram no botão da oferta ou do checkout."],
      ["Checkouts iniciados", fmt.format(Math.max(k.checkouts || 0, n.checkout || 0)), "Cakto: dados preenchidos, Pix ou boleto", "Vem do webhook da Cakto (abandono de checkout, Pix ou boleto gerado)."],
      ["Compras", fmt.format(compras), pctTxt(pct(compras, Math.max(k.checkouts || 0, n.checkout || 0))) + " dos checkouts", "Compras aprovadas na Cakto."],
      ["Receita", brl.format(+k.receita || 0), compras ? "ticket médio " + brl.format((+k.receita || 0) / compras) : "–", "Soma das compras aprovadas no período."],
      ["Receita por lead", k.leads ? brl.format((+k.receita || 0) / k.leads) : "–", "quanto vale cada cadastro", "Receita ÷ leads do período. Ajuda a decidir quanto investir para trazer um lead."],
      ["Investimento em anúncios", brl.format(+k.investimento || 0), k.ads_atualizado ? "Meta Ads · atualizado " + dataHora(k.ads_atualizado) : "Meta Ads ainda não conectado", "Quanto foi gasto no Meta Ads no período (puxado da Meta a cada 3 horas)."],
      ["ROAS", k.roas != null ? String(k.roas).replace(".", ",") + "x" : "–", k.roas != null ? "cada R$ 1 investido voltou " + brl.format(+k.roas) : "precisa de investimento no período", "Receita das compras aprovadas na Cakto ÷ investimento em anúncios. Acima de 1x, os anúncios se pagaram."],
      ["Custo por lead", k.cpl != null ? brl.format(+k.cpl) : "–", "investimento ÷ leads cadastrados", "Quanto custou, em média, cada lead cadastrado no período."],
      ["Tempo até o resultado", k.min_ate_resultado != null ? String(k.min_ate_resultado).replace(".", ",") + " min" : "–", "mediana, do cadastro ao resultado", "Metade das pessoas leva menos que isso."]
    ];
    $("kpis").innerHTML = tiles.map(function (t) {
      return '<div class="kpi"><div class="r">' + esc(t[0]) + ' <span class="dica" title="' + esc(t[3]) + '">?</span></div><div class="v">' + esc(t[1]) + '</div><div class="d">' + esc(t[2]) + "</div></div>";
    }).join("");

    // ----- Funil -----
    var ig = d.instagram || [];
    var todos = ig.concat(f);
    var topo = Math.max.apply(null, todos.map(function (x) { return x.n; }).concat([1]));
    var maior = null, maiorPerda = -1;
    f.forEach(function (x, i) { if (i > 0) { var perda = f[i - 1].n - x.n; if (perda > maiorPerda) { maiorPerda = perda; maior = x.id; } } });
    function linhas(arr, grupo) {
      return '<div class="funil-grupo">' + grupo + "</div>" + arr.map(function (x, i) {
        var ant = i > 0 ? arr[i - 1].n : null;
        var taxa = ant != null ? pct(x.n, ant) : null;
        var perda = ant != null ? ant - x.n : null;
        return '<div class="f-linha' + (x.id === maior && maiorPerda > 0 ? " maior" : "") + '" title="' + esc(x.nome) + ": " + fmt.format(x.n) + (taxa != null ? " · " + pctTxt(taxa) + " da etapa anterior" : "") + '">' +
          '<div class="f-nome">' + esc(x.nome) + '</div><div class="f-barra"><i style="width:' + (x.n / topo * 100) + '%"></i><b>' + fmt.format(x.n) + "</b></div>" +
          '<div class="f-taxa">' + (taxa != null ? pctTxt(taxa) + " passaram" : "início") + (perda != null && perda > 0 ? '<span class="perda">−' + fmt.format(perda) + " pararam aqui (" + pctTxt(100 - taxa) + ")</span>" : "") + "</div></div>";
      }).join("");
    }
    var resumo = "";
    if (n.cadastro) {
      var nm = (f.filter(function (x) { return x.id === maior; })[0] || {}).nome;
      resumo = '<div class="f-resumo">Conversão total (visita → compra): <b>' + pctTxt(pct(n.compra, n.visitas)) + "</b> · lead → compra: <b>" + pctTxt(pct(n.compra, n.cadastro)) + "</b>" +
        (nm && maiorPerda > 0 ? " · Maior perda em número de pessoas: <b>" + esc(nm) + "</b> (" + fmt.format(maiorPerda) + " pessoas)." : "") + "</div>";
    }
    $("funil").innerHTML = (ig.some(function (x) { return x.n; }) ? linhas(ig, "Instagram") : "") + linhas(f, "Site e checkout") + resumo +
      '<p class="nota">As etapas do site acompanham os leads que se cadastraram no período (o que cada um fez depois). Visitas contam visitantes únicos da página do Mapa.</p>';

    // ----- Dia a dia -----
    var serie = d.serie || [];
    $("serie").innerHTML = "";
    [["visitantes", "Visitantes"], ["leads", "Leads"], ["resultados", "Resultados"], ["compras", "Compras"], ["investimento", "Investimento (R$)"]].forEach(function (m) {
      $("serie").appendChild(miniLinha(serie, m[0], m[1]));
    });

    // ----- Abandono por pergunta -----
    var ab = (d.abandono_perguntas || []).filter(function (x) { return x.n > 0; });
    var abv = (d.abandono_valores || []);
    $("abandono").innerHTML = ab.length || abv.length ? barrasPerguntas(ab, "Mapa VP · Parte 1 (DISC)", 46) + (abv.length ? '<h3 class="mini-tit">Parte 2 · Valores (quem começou e não terminou)</h3>' + barrasPerguntas(abv, "Valores", 24) : "") :
      '<p class="vazio">Ninguém parou no meio das perguntas neste período.</p>';

    // ----- Checkout -----
    var ofertas = n.oferta || 0, ck = Math.max(k.checkouts || 0, n.checkout || 0);
    var linhasCk = [
      ["Viram o resultado", n.resultado || 0], ["Clicaram na oferta", ofertas], ["Iniciaram o checkout", ck], ["Compraram", compras]
    ];
    var topoCk = Math.max(1, linhasCk[0][1], ofertas, ck);
    $("checkout").innerHTML = '<div class="hb">' + linhasCk.map(function (l) {
      return '<div class="hb-l" style="grid-template-columns:150px 1fr 46px" title="' + esc(l[0]) + ": " + l[1] + '"><span class="t" style="text-align:left">' + esc(l[0]) + '</span><span class="b"><i style="width:' + (l[1] / topoCk * 100) + '%"></i></span><span class="n">' + fmt.format(l[1]) + "</span></div>";
    }).join("") + "</div>" +
      '<table class="mini-tab" style="margin-top:14px"><tr><td>Abandono do checkout</td><td class="num">' + (ck ? pctTxt(100 - pct(compras, ck)) : "–") + "</td></tr>" +
      "<tr><td>Clique na oferta → compra</td><td class=\"num\">" + pctTxt(pct(compras, ofertas)) + "</td></tr>" +
      "<tr><td>Reembolsos / chargebacks</td><td class=\"num\">" + fmt.format(k.reembolsos || 0) + "</td></tr>" +
      "<tr><td>Tempo até a compra (mediana)</td><td class=\"num\">" + (k.horas_ate_compra != null ? String(k.horas_ate_compra).replace(".", ",") + " h" : "–") + "</td></tr></table>" +
      ((d.vendas || []).length ? '<h3 class="mini-tit">Últimos eventos da Cakto</h3><table class="mini-tab"><tr><th>Quando</th><th>Evento</th><th>Quem</th><th class="num">Valor</th></tr>' +
        d.vendas.slice(0, 8).map(function (v) { return "<tr><td>" + dataHora(v.created_at) + "</td><td>" + esc(NOME_CAKTO[v.evento] || v.evento) + "</td><td>" + esc(v.nome || v.email || "–") + '</td><td class="num">' + (v.valor != null ? brl.format(v.valor) : "–") + "</td></tr>"; }).join("") + "</table>" :
        '<p class="nota">Nenhum evento da Cakto ainda. Ligue o webhook em Configurações.</p>');

    // ----- Anúncios (Meta Ads) -----
    var cp = d.campanhas || [];
    $("anuncios").innerHTML = (cp.length ? '<table class="mini-tab"><tr><th>Campanha</th><th class="num">Investido</th><th class="num">Cliques</th><th class="num">Leads (Meta)</th><th class="num">Compras (Meta)</th></tr>' +
      cp.map(function (c) { return "<tr><td>" + esc(c.nome || "–") + '</td><td class="num">' + brl.format(+c.investimento || 0) + '</td><td class="num">' + fmt.format(c.cliques || 0) + '</td><td class="num">' + fmt.format(c.leads_meta || 0) + '</td><td class="num">' + fmt.format(c.compras_meta || 0) + "</td></tr>"; }).join("") + "</table>" +
      '<p class="nota">Leads e compras "(Meta)" são o que a Meta atribui aos anúncios. O ROAS do topo usa as vendas reais da Cakto.</p>' :
      '<p class="vazio">' + (k.ads_atualizado ? "Nenhum investimento em anúncios neste período." : "O Meta Ads ainda não está conectado.") + "</p>") +
      '<button class="bt" id="ads-atualizar" type="button">Atualizar anúncios agora</button> <span class="nota" id="ads-msg"></span>';
    $("ads-atualizar").onclick = atualizarAnuncios;

    // ----- Origens -----
    var o = d.origens || [];
    $("origens").innerHTML = o.length ? '<table class="mini-tab"><tr><th>Origem</th><th>Conteúdo</th><th class="num">Leads</th><th class="num">Resultado</th><th class="num">Oferta</th><th class="num">Compras</th></tr>' +
      o.map(function (x) { return "<tr><td>" + esc(x.origem) + (x.meio !== "-" ? " <small style=\"color:var(--txt3)\">/ " + esc(x.meio) + "</small>" : "") + "</td><td>" + esc(x.conteudo) + '</td><td class="num">' + x.leads + '</td><td class="num">' + x.resultados + " <small>(" + pctTxt(pct(x.resultados, x.leads)) + ')</small></td><td class="num">' + x.ofertas + '</td><td class="num">' + x.compras + "</td></tr>"; }).join("") + "</table>" :
      '<p class="vazio">Sem leads no período.</p>';

    // ----- Páginas e aparelhos -----
    var pg = d.paginas || [];
    $("paginas-acessos").innerHTML = pg.length ? '<table class="mini-tab"><tr><th>Página</th><th class="num">Visualizações</th><th class="num">Visitantes</th></tr>' +
      pg.map(function (x) { return "<tr><td>" + esc(NOME_PAG[x.pagina] || x.pagina) + '</td><td class="num">' + fmt.format(x.visitas) + '</td><td class="num">' + fmt.format(x.unicos) + "</td></tr>"; }).join("") + "</table>" :
      '<p class="vazio">Sem acessos registrados no período.</p>';
    var disp = d.dispositivos || {}, totD = 0; Object.keys(disp).forEach(function (x) { totD += disp[x]; });
    $("dispositivos").innerHTML = totD ? '<div class="hb">' + Object.keys(disp).sort(function (a, b) { return disp[b] - disp[a]; }).map(function (x) {
      return '<div class="hb-l" style="grid-template-columns:150px 1fr 46px"><span class="t" style="text-align:left">' + esc(x.replace("·", " · ")) + '</span><span class="b"><i style="width:' + (disp[x] / totD * 100) + '%"></i></span><span class="n">' + pctTxt(pct(disp[x], totD)) + "</span></div>";
    }).join("") + "</div>" : '<p class="vazio">–</p>';
  }
  var NOME_CAKTO = { purchase_approved: "Compra aprovada", checkout_abandonment: "Abandonou o checkout", pix_gerado: "Pix gerado", boleto_gerado: "Boleto gerado", purchase_refused: "Compra recusada", refund: "Reembolso", chargeback: "Chargeback", refund_requested: "Pediu reembolso", picpay_gerado: "PicPay gerado" };
  var NOME_PAG = { mapa: "Mapa VP", inicio: "Site principal", vendas: "Página de vendas", checkout: "Checkout (Cakto)" };

  function barrasPerguntas(arr, nome, total) {
    var max = Math.max.apply(null, arr.map(function (x) { return x.n; }).concat([1]));
    var tot = arr.reduce(function (s, x) { return s + x.n; }, 0);
    return '<div class="hb">' + arr.map(function (x) {
      var rot = x.pergunta === 0 ? "0" : String(x.pergunta);
      var dica = x.pergunta === 0 ? "Fizeram o cadastro e não responderam nenhuma pergunta" : "Pararam depois da pergunta " + x.pergunta + "/" + total + (x.texto ? ": “" + x.texto + "”" : "");
      return '<div class="hb-l" title="' + esc(dica) + " · " + x.n + " pessoa(s) · " + pctTxt(pct(x.n, tot)) + '"><span class="t">' + rot + '</span><span class="b"><i style="width:' + (x.n / max * 100) + '%"></i></span><span class="n">' + x.n + "</span></div>";
    }).join("") + '</div><p class="nota">Número à esquerda = última pergunta respondida (0 = parou antes da primeira). Passe o mouse para ler a pergunta.</p>';
  }

  /* Gráfico de linha pequeno (uma série, um eixo) com cruz e dica ao passar o mouse. */
  var tip = document.createElement("div"); tip.className = "tip"; tip.hidden = true; document.body.appendChild(tip);
  function atualizarAnuncios() {
    var b = $("ads-atualizar"), m = $("ads-msg"); b.disabled = true; m.textContent = "Buscando na Meta…";
    sb.auth.getSession().then(function (r) {
      var tk = r.data && r.data.session && r.data.session.access_token;
      return fetch(CFG.supabaseUrl + "/functions/v1/meta-ads", { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + tk }, body: JSON.stringify({ dias: 30 }) });
    }).then(function (r) { return r.json(); }).then(function (j) {
      b.disabled = false;
      if (j && j.ok) { m.textContent = "Pronto: " + j.linhas + " linha(s), " + brl.format(j.investimento || 0) + " nos últimos 30 dias."; carregarPainel(); }
      else m.textContent = "Não deu: " + ((j && (j.erro || j.error)) || "erro desconhecido");
    }).catch(function () { b.disabled = false; m.textContent = "Não consegui falar com o servidor."; });
  }
  function miniLinha(serie, chave, nome) {
    var box = document.createElement("div"); box.className = "mult";
    var tot = serie.reduce(function (s, x) { return s + (x[chave] || 0); }, 0);
    var W = 300, H = 110, pl = 26, pr = 6, pt = 8, pb = 18;
    var max = Math.max(1, Math.max.apply(null, serie.map(function (x) { return x[chave] || 0; })));
    var nice = max <= 4 ? max : Math.ceil(max / 4) * 4;
    var X = function (i) { return pl + (serie.length <= 1 ? (W - pl - pr) / 2 : i * (W - pl - pr) / (serie.length - 1)); };
    var Y = function (v) { return pt + (H - pt - pb) * (1 - v / nice); };
    var pts = serie.map(function (x, i) { return [X(i), Y(x[chave] || 0)]; });
    var path = pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1); }).join("");
    var area = pts.length ? path + "L" + pts[pts.length - 1][0] + "," + Y(0) + "L" + pts[0][0] + "," + Y(0) + "Z" : "";
    var dia = function (s) { var p = String(s).split("-"); return p[2] + "/" + p[1]; };
    var svg = '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="' + esc(nome) + " por dia, total " + tot + '">' +
      [0, .5, 1].map(function (f) { var y = Y(nice * f); return '<line class="grid" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '"/><text class="eixo" x="' + (pl - 5) + '" y="' + (y + 3) + '" text-anchor="end">' + Math.round(nice * f) + "</text>"; }).join("") +
      (serie.length ? '<text class="eixo" x="' + pl + '" y="' + (H - 3) + '">' + dia(serie[0].dia) + '</text><text class="eixo" x="' + (W - pr) + '" y="' + (H - 3) + '" text-anchor="end">' + dia(serie[serie.length - 1].dia) + "</text>" : "") +
      '<path class="area" d="' + area + '"/><path class="linha" d="' + path + '"/>' +
      (pts.length === 1 ? '<circle class="ponto" cx="' + pts[0][0] + '" cy="' + pts[0][1] + '" r="4"/>' : "") +
      '<line class="cruz" y1="' + pt + '" y2="' + (H - pb) + '" x1="-10" x2="-10"/><circle class="ponto foco" r="4.5" cx="-10" cy="-10" style="visibility:hidden"/>' +
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="transparent"/></svg>';
    box.innerHTML = "<h3>" + esc(nome) + '</h3><div class="tot">' + fmt.format(tot) + "</div>" + svg;
    var s = box.querySelector("svg"), cruz = s.querySelector(".cruz"), pto = s.querySelector(".foco");
    function mover(ev) {
      if (!serie.length) return;
      var r = s.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * W;
      var i = Math.max(0, Math.min(serie.length - 1, Math.round((x - pl) / ((W - pl - pr) / Math.max(1, serie.length - 1)))));
      cruz.setAttribute("x1", pts[i][0]); cruz.setAttribute("x2", pts[i][0]);
      pto.setAttribute("cx", pts[i][0]); pto.setAttribute("cy", pts[i][1]); pto.style.visibility = "visible";
      tip.innerHTML = esc(new Date(serie[i].dia + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" })) + "<br>" + esc(nome) + ": <b>" + fmt.format(serie[i][chave] || 0) + "</b>";
      tip.hidden = false; tip.style.left = Math.min(innerWidth - 160, ev.clientX + 12) + "px"; tip.style.top = (ev.clientY - 46) + "px";
    }
    s.addEventListener("pointermove", mover);
    s.addEventListener("pointerdown", mover);
    s.addEventListener("pointerleave", function () { tip.hidden = true; cruz.setAttribute("x1", -10); cruz.setAttribute("x2", -10); pto.style.visibility = "hidden"; });
    return box;
  }

  $("glossario").innerHTML = [
    ["Taxa entre etapas", "Quantos % de uma etapa chegaram à seguinte. Onde a taxa cai mais é onde mexer primeiro."],
    ["Maior perda", "A etapa onde mais pessoas param, em número absoluto (não em %). É o critério do Amplitude para achar o maior vazamento."],
    ["Funil por coorte", "As etapas do site acompanham quem se cadastrou no período, até onde cada pessoa chegou, mesmo que tenha avançado depois."],
    ["Visitantes únicos", "Contados por aparelho, sem cookies de terceiros. A mesma pessoa em dois aparelhos conta duas vezes."],
    ["Lead", "Quem deixou nome, e-mail e WhatsApp válidos. O e-mail é conferido no formato e no domínio; o telefone, pelo país."],
    ["Abandono de checkout", "Checkouts iniciados que não viraram compra. Na média do mercado, cerca de 70% abandonam (Baymard Institute)."],
    ["Receita por lead", "Quanto cada cadastro rende em vendas. Use para decidir quanto pagar por um lead em anúncios."],
    ["Mediana de tempo", "Metade das pessoas leva menos que esse tempo. Não é distorcida por quem volta dias depois."],
    ["Referências de mercado", "Quiz: ~65% de quem começa termina (Interact). Landing pages: mediana de 6,6% (Unbounce) e 11% no Brasil (RD Station). Compare com cautela: o seu funil é diferente."]
  ].map(function (g) { return "<div><b>" + esc(g[0]) + "</b>" + esc(g[1]) + "</div>"; }).join("");

  /* =================== LEADS =================== */
  var ETAPAS = [["parcial", "Cadastro incompleto"], ["cadastro", "Cadastrou"], ["perguntas", "Nas perguntas"], ["perguntas_ok", "Terminou as perguntas"], ["resultado", "Viu o resultado"], ["material", "Salvou o PDF"], ["whatsapp", "Chamou no WhatsApp"], ["oferta", "Clicou na oferta"], ["checkout", "Iniciou o checkout"], ["comprou", "Comprou"]];
  var ETAPA_NOME = {}; ETAPAS.forEach(function (e, i) { ETAPA_NOME[e[0]] = e[1]; });
  $("l-etapa").innerHTML += ETAPAS.map(function (e) { return '<option value="' + e[0] + '">' + e[1] + "</option>"; }).join("");
  var leads = [];
  $("l-busca").oninput = desenharLeads; $("l-etapa").onchange = desenharLeads; $("l-periodo").onchange = carregarLeads;
  function carregarLeads() {
    var q = sb.from("leads").select("*").order("created_at", { ascending: false }).limit(2000);
    var d = $("l-periodo").value;
    if (d) { var de = new Date(); de.setDate(de.getDate() - +d); q = q.gte("created_at", de.toISOString()); }
    $("l-total").textContent = "Carregando…";
    q.then(function (r) { if (r.error) { $("l-total").textContent = "Erro: " + r.error.message; return; } leads = r.data || []; desenharLeads(); });
  }
  function filtrados() {
    var b = $("l-busca").value.trim().toLowerCase(), e = $("l-etapa").value, bd = b.replace(/\D/g, "");
    return leads.filter(function (l) {
      if (e && l.etapa !== e) return false;
      if (!b) return true;
      return (l.nome || "").toLowerCase().indexOf(b) >= 0 || (l.email || "").indexOf(b) >= 0 || (bd.length >= 3 && (l.telefone || "").indexOf(bd) >= 0);
    });
  }
  function telFmt(t) { return t || ""; }
  function ondeParou(l) {
    if (l.comprou_at) return "Comprou" + (l.valor_compra ? " · " + brl.format(l.valor_compra) : "") + (l.produto ? " · " + l.produto : "");
    if (l.checkout_at) return "Iniciou o checkout e não pagou";
    if (l.oferta_click_at) return "Clicou na oferta, não iniciou o checkout";
    if (l.resultado_at) return "Viu o resultado" + (l.combo ? " (" + l.combo + ")" : "") + (l.whatsapp_at ? " e chamou no WhatsApp" : "");
    if (l.perguntas_ok_at) return "Terminou as perguntas";
    if (l.perguntas_respondidas || l.ultima_pergunta) {
      var p = l.parte === "valores" ? "Valores " + l.ultima_pergunta + "/24" : "Pergunta " + (l.ultima_pergunta || l.perguntas_respondidas) + "/" + (l.total_perguntas || 46);
      return "Parou na " + p + (l.ultima_pergunta_texto ? ": “" + l.ultima_pergunta_texto + "”" : "");
    }
    if (l.etapa === "parcial") return "Começou o cadastro e não enviou (deixou: " + [l.nome && "nome", l.email && "e-mail", l.telefone && "WhatsApp"].filter(Boolean).join(", ") + ")";
    return "Cadastrou e não respondeu nenhuma pergunta";
  }
  function jornada(l) {
    var J = [["C", "Cadastro", l.created_at], ["P", "Perguntas completas", l.perguntas_ok_at], ["R", "Resultado", l.resultado_at], ["W", "WhatsApp", l.whatsapp_at], ["O", "Oferta", l.oferta_click_at], ["K", "Checkout", l.checkout_at], ["$", "Compra", l.comprou_at]];
    return '<div class="jornada">' + J.map(function (j) { return '<span class="' + (j[2] ? "on" : "") + '" title="' + j[1] + (j[2] ? ": " + dataHora(j[2]) : ": não") + '">' + j[0] + "</span>"; }).join("") + "</div>";
  }
  function origem(l) { var u = l.utm || {}; return esc(u.source || "direto") + (u.content ? "<small>" + esc(u.content) + "</small>" : ""); }
  function desenharLeads() {
    var L = filtrados();
    $("l-total").textContent = fmt.format(L.length) + " lead(s)";
    $("l-tabela").querySelector("tbody").innerHTML = L.length ? L.map(function (l) {
      var wa = "https://wa.me/" + String(l.telefone || "").replace(/\D/g, "");
      return '<tr data-id="' + l.id + '"><td><b>' + esc(l.nome || "(sem nome)") + "</b><small>" + esc(l.pais || "") + "</small></td>" +
        "<td>" + '<a href="' + wa + '" target="_blank" rel="noopener" onclick="event.stopPropagation()">' + esc(telFmt(l.telefone)) + "</a><small>" + esc(l.email) + (l.email_ok === false ? " ⚠" : "") + "</small></td>" +
        "<td>" + dataHora(l.created_at) + "</td>" +
        '<td><span class="etq e' + (l.etapa_n != null ? l.etapa_n : 1) + '">' + esc(ETAPA_NOME[l.etapa] || l.etapa) + "</span></td>" +
        "<td>" + esc(ondeParou(l)) + "<small>última atividade " + dataHora(l.ultima_atividade) + "</small></td>" +
        "<td>" + jornada(l) + "</td><td>" + origem(l) + "</td></tr>";
    }).join("") : '<tr><td colspan="7" class="vazio">Nenhum lead encontrado.</td></tr>';
  }
  $("l-tabela").addEventListener("click", function (e) { var tr = e.target.closest("tr[data-id]"); if (tr) abrirLead(tr.getAttribute("data-id")); });
  $("l-csv").onclick = function () {
    var L = filtrados();
    var cols = [["nome", "Nome"], ["email", "E-mail"], ["telefone", "Telefone"], ["pais", "País"], ["created_at", "Cadastro"], ["etapa", "Etapa"], ["onde", "Onde parou"], ["combo", "Perfil"], ["resultado_at", "Resultado"], ["pdf_at", "PDF"], ["whatsapp_at", "WhatsApp"], ["oferta_click_at", "Clicou oferta"], ["checkout_at", "Checkout"], ["comprou_at", "Comprou"], ["valor_compra", "Valor"], ["origem", "Origem"], ["conteudo", "Conteúdo (Reel)"]];
    var linhas = [cols.map(function (c) { return c[1]; })].concat(L.map(function (l) {
      return cols.map(function (c) {
        var v = c[0] === "onde" ? ondeParou(l) : c[0] === "etapa" ? ETAPA_NOME[l.etapa] : c[0] === "origem" ? (l.utm || {}).source : c[0] === "conteudo" ? (l.utm || {}).content : /_at$/.test(c[0]) ? (l[c[0]] ? dataHora(l[c[0]]) : "") : l[c[0]];
        return v == null ? "" : String(v);
      });
    }));
    var csv = "﻿" + linhas.map(function (r) { return r.map(function (v) { return /[";\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(";"); }).join("\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "leads-mapa-disc-" + new Date().toISOString().slice(0, 10) + ".csv"; a.click();
  };

  var NOME_EV = { page_view: "Abriu a página", lead_form_view: "Viu o formulário", lead_parcial: "Preencheu um campo do cadastro", lead: "Fez o cadastro", quiz_start: "Começou o mapa", question: "Respondeu", quiz_complete: "Terminou as perguntas", valores_start: "Começou a Parte 2 (valores)", valores_complete: "Terminou a Parte 2", result_view: "Viu o resultado", result_saved: "Resultado salvo para a devolutiva", pdf: "Salvou o PDF", whatsapp_click: "Clicou no WhatsApp", offer_click: "Clicou na oferta", cta_click: "Clicou num botão", checkout_start: "Iniciou o checkout", purchase: "Comprou", form_error: "Erro no formulário", scroll_50: "Leu metade da página", scroll_90: "Leu a página até o fim" };
  function abrirLead(id) {
    var l = leads.filter(function (x) { return x.id === id; })[0]; if (!l) return;
    $("gaveta").hidden = false;
    var g = $("gaveta-in");
    var u = l.utm || {};
    g.innerHTML = '<button class="bt-link" data-fechar>Fechar ✕</button><h2>' + esc(l.nome || "(sem nome)") + "</h2>" +
      '<span class="etq e' + l.etapa_n + '">' + esc(ETAPA_NOME[l.etapa] || l.etapa) + "</span>" +
      '<dl class="gav-dados"><dt>WhatsApp</dt><dd><a href="https://wa.me/' + String(l.telefone).replace(/\D/g, "") + '" target="_blank" rel="noopener">' + esc(l.telefone) + "</a></dd>" +
      "<dt>E-mail</dt><dd>" + esc(l.email) + (l.email_ok === false ? " (domínio sem confirmação)" : "") + "</dd>" +
      "<dt>Cadastro</dt><dd>" + dataHora(l.created_at) + "</dd><dt>Onde está</dt><dd>" + esc(ondeParou(l)) + "</dd>" +
      "<dt>Origem</dt><dd>" + esc([u.source, u.medium, u.campaign, u.content].filter(Boolean).join(" · ") || "direto") + "</dd>" +
      "<dt>Aparelho</dt><dd>" + esc(l.dispositivo || "–") + "</dd>" +
      (l.resultado_id ? '<dt>Resultado</dt><dd><a href="' + BASE + "r.html?id=" + l.resultado_id + '" target="_blank" rel="noopener">abrir o resultado completo ↗</a></dd>' : "") +
      "</dl>" +
      '<label class="campo"><span>Anotações</span><textarea id="lead-notas">' + esc(l.notas || "") + '</textarea></label>' +
      '<div class="gav-acoes"><button class="bt" id="lead-salvar-notas">Salvar anotação</button><button class="bt bt-perigo" id="lead-apagar">Apagar lead (pedido LGPD)</button></div>' +
      '<h3 class="mini-tit">Linha do tempo</h3><ul class="linha-tempo" id="lead-tempo"><li>Carregando…</li></ul>';
    g.querySelector("[data-fechar]").onclick = fecharGaveta;
    $("lead-salvar-notas").onclick = function () {
      var v = $("lead-notas").value; sb.from("leads").update({ notas: v }).eq("id", id).then(function (r) { if (r.error) return toast("Erro: " + r.error.message); l.notas = v; toast("Anotação salva."); });
    };
    $("lead-apagar").onclick = function () {
      if (!confirm("Apagar " + l.nome + " e todo o histórico dele? Não dá para desfazer.")) return;
      sb.from("eventos").delete().eq("lead_id", id).then(function () { return sb.from("leads").delete().eq("id", id); }).then(function (r) {
        if (r.error) return toast("Erro: " + r.error.message);
        leads = leads.filter(function (x) { return x.id !== id; }); desenharLeads(); fecharGaveta(); toast("Lead apagado.");
      });
    };
    sb.from("eventos").select("created_at,evento,pagina,dados").eq("lead_id", id).order("created_at", { ascending: true }).limit(500).then(function (r) {
      var ev = r.data || [], out = [], q = null;
      ev.forEach(function (e) {
        if (e.evento === "question") { // agrupa respostas seguidas
          if (q && q.parte === ((e.dados || {}).parte || "disc")) { q.ate = e; return; }
          q = { parte: (e.dados || {}).parte || "disc", de: e, ate: e }; out.push(q); return;
        }
        q = null; out.push(e);
      });
      $("lead-tempo").innerHTML = out.length ? out.map(function (e) {
        if (e.de) {
          var a = (e.de.dados || {}).n, b = (e.ate.dados || {}).n;
          return "<li><time>" + dataHora(e.de.created_at) + "</time>Respondeu " + (e.parte === "valores" ? "valores " : "perguntas ") + a + (b !== a ? " a " + b : "") + "</li>";
        }
        var extra = e.evento === "purchase" && e.dados ? " · " + (e.dados.valor != null ? brl.format(e.dados.valor) : "") : e.evento === "page_view" ? " · " + (NOME_PAG[e.pagina] || e.pagina) : "";
        return "<li><time>" + dataHora(e.created_at) + "</time>" + esc(NOME_EV[e.evento] || e.evento) + esc(extra) + "</li>";
      }).join("") : "<li>Sem eventos.</li>";
    });
  }
  function fecharGaveta() { $("gaveta").hidden = true; }
  $("gaveta").addEventListener("click", function (e) { if (e.target === $("gaveta")) fecharGaveta(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fecharGaveta(); });

  /* =================== EDITOR DE PÁGINAS =================== */
  var ED = { slug: null, conteudo: null, publicado: true, titulo: "", sel: null, sujo: false, lista: [] };
  var PAGS_FIXAS = [["mapa", "Mapa VP (funil)"], ["inicio", "Site principal"], ["vendas", "Página de vendas · Mapa VP"]];
  function urlPagina(slug, previa) {
    var q = previa ? "previa=1" : "";
    if (slug === "mapa") return BASE + (q ? "?" + q : "");
    if (slug === "inicio" || slug === "vendas") return BASE + slug + "/" + (q ? "?" + q : "");
    return BASE + "p/?s=" + encodeURIComponent(slug) + (q ? "&" + q : "");
  }
  function iniciarEditor() {
    var tipos = SEC.LIVRES;
    sb.from("paginas").select("slug,titulo,publicado,updated_at").then(function (r) {
      var db = r.data || [];
      var lista = PAGS_FIXAS.map(function (p) { return { slug: p[0], titulo: p[1] }; });
      db.forEach(function (p) { if (!lista.some(function (x) { return x.slug === p.slug; })) lista.push({ slug: p.slug, titulo: p.titulo }); });
      ED.lista = lista;
      $("pg-sel").innerHTML = lista.map(function (p) { return '<option value="' + esc(p.slug) + '">' + esc(p.titulo) + "</option>"; }).join("");
      abrirPagina(lista[0].slug);
    });
    $("pg-sel").onchange = function () {
      if (ED.sujo && !confirm("Há mudanças não salvas. Trocar de página mesmo assim?")) { $("pg-sel").value = ED.slug; return; }
      abrirPagina($("pg-sel").value);
    };
    $("pg-publicada").onchange = function () { ED.publicado = this.checked; sujar(); };
    $("pg-salvar").onclick = salvarPagina;
    $("pg-nova").onclick = novaPagina;
    $("pg-hist").onclick = historico;
    $("pg-add").onclick = adicionarSecao;
    [].forEach.call(document.querySelectorAll(".previa-tam button"), function (b) {
      b.onclick = function () { [].forEach.call(document.querySelectorAll(".previa-tam button"), function (x) { x.classList.toggle("on", x === b); }); ajustarPrevia(); };
    });
    window.addEventListener("resize", ajustarPrevia);
    window.addEventListener("message", function (e) {
      if (e.origin !== location.origin || !e.data) return;
      if (e.data.tipo === "previa-pronta") enviarPrevia();
    });
  }
  function abrirPagina(slug) {
    ED.slug = slug; ED.sel = null; ED.sujo = false;
    $("pg-sel").value = slug;
    sb.from("paginas").select("*").eq("slug", slug).maybeSingle().then(function (r) {
      var row = r.data;
      ED.conteudo = C.juntar(slug, row ? row.conteudo : null);
      ED.publicado = row ? row.publicado : (slug === "mapa");
      ED.titulo = (row && row.titulo) || (PAGS_FIXAS.filter(function (p) { return p[0] === slug; })[0] || [0, slug])[1];
      ED.existe = !!row;
      $("pg-publicada").checked = ED.publicado;
      $("pg-abrir").href = urlPagina(slug);
      $("pg-estado").textContent = row ? "Salva em " + dataHora(row.updated_at) + (row.updated_by ? " por " + row.updated_by : "") : "Ainda não salva (mostrando o padrão)";
      $("pg-estado").classList.remove("sujo");
      $("pg-salvar").disabled = !!row;
      var livres = slug !== "mapa";
      $("pg-add-tipo").innerHTML = (livres ? SEC.LIVRES : ["paragrafo", "beneficios"]).map(function (t) { return '<option value="' + t + '">' + esc(SEC.TIPOS[t].nome) + "</option>"; }).join("");
      desenharLista(); desenharCampos(); desenharTema();
      var f = $("previa"); f.src = urlPagina(slug, true); ajustarPrevia();
    });
  }
  function sujar() {
    ED.sujo = true; $("pg-salvar").disabled = false;
    $("pg-estado").textContent = "Mudanças não salvas"; $("pg-estado").classList.add("sujo");
    clearTimeout(sujar.t); sujar.t = setTimeout(enviarPrevia, 180);
  }
  function enviarPrevia() {
    var f = $("previa"); if (!f.contentWindow || !ED.conteudo) return;
    var s = secPorId(ED.sel);
    f.contentWindow.postMessage({ tipo: "previa", conteudo: compactar(ED.conteudo), tela: s ? s.grupo : null }, location.origin);
  }
  function ajustarPrevia() {
    var b = document.querySelector(".previa-tam button.on"), w = +(b ? b.getAttribute("data-w") : 390);
    var m = $("previa-moldura"), f = $("previa"), esc2 = Math.min(1, (m.clientWidth - 2) / w);
    f.style.width = w + "px"; f.style.transform = "scale(" + esc2 + ")"; f.style.height = (m.clientHeight / esc2) + "px";
  }
  function secPorId(id) { return (ED.conteudo && ED.conteudo.secoes || []).filter(function (s) { return s.id === id; })[0] || null; }
  function resumo(s) {
    var c = s.campos || {}, t = c.titulo || c.texto || c.selo || c.nome || (c.itens && c.itens[0] && (c.itens[0].titulo || c.itens[0].pergunta || c.itens[0])) || "";
    var d = document.createElement("div"); d.innerHTML = String(t); return (d.textContent || "").slice(0, 60);
  }
  function desenharLista() {
    var box = $("pg-secoes"), secoes = ED.conteudo.secoes, grupos = ED.conteudo.grupos || [""];
    var h = "";
    grupos.forEach(function (g) {
      var doGrupo = secoes.filter(function (s) { return (s.grupo || "") === g; });
      if (!doGrupo.length) return;
      if (g) h += '<div class="grupo-tit">' + esc(g) + "</div>";
      doGrupo.forEach(function (s, i) {
        var tipo = SEC.TIPOS[s.tipo] || { nome: s.tipo }, fixo = !!tipo.fixo, oculta = s.visivel === false;
        h += '<div class="sec-item' + (s.id === ED.sel ? " sel" : "") + (oculta ? " oculta" : "") + '" draggable="true" data-id="' + esc(s.id) + '">' +
          '<span class="alca" title="Arraste para mudar a ordem">⋮⋮</span>' +
          '<span class="sec-nome">' + esc(tipo.nome) + "<small>" + esc(resumo(s)) + "</small></span>" +
          '<button class="ic" data-a="olho" title="' + (fixo ? "Esta seção é obrigatória" : oculta ? "Mostrar seção" : "Esconder seção") + '"' + (fixo ? " disabled" : "") + ">" + (oculta ? ICON.olhoX : ICON.olho) + "</button>" +
          '<button class="ic" data-a="cima" title="Subir"' + (i === 0 ? " disabled" : "") + ">" + ICON.cima + "</button>" +
          '<button class="ic" data-a="baixo" title="Descer"' + (i === doGrupo.length - 1 ? " disabled" : "") + ">" + ICON.baixo + "</button>" +
          (fixo ? "" : '<button class="ic" data-a="dup" title="Duplicar">' + ICON.copia + '</button><button class="ic" data-a="del" title="Excluir">' + ICON.lixo + "</button>") +
          "</div>";
      });
    });
    box.innerHTML = h;
    [].forEach.call(box.querySelectorAll(".sec-item"), function (it) {
      var id = it.getAttribute("data-id");
      it.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-a]");
        if (b) { e.stopPropagation(); acao(id, b.getAttribute("data-a")); return; }
        ED.sel = id; desenharLista(); desenharCampos(); enviarPrevia();
      });
      it.addEventListener("dragstart", function (e) { e.dataTransfer.setData("text/plain", id); e.dataTransfer.effectAllowed = "move"; it.classList.add("arrastando"); });
      it.addEventListener("dragend", function () { it.classList.remove("arrastando"); });
      it.addEventListener("dragover", function (e) { e.preventDefault(); it.classList.add("alvo"); });
      it.addEventListener("dragleave", function () { it.classList.remove("alvo"); });
      it.addEventListener("drop", function (e) {
        e.preventDefault(); it.classList.remove("alvo");
        var de = e.dataTransfer.getData("text/plain"); if (!de || de === id) return;
        var arr = ED.conteudo.secoes, a = secPorId(de), alvo = secPorId(id);
        if ((a.grupo || "") !== (alvo.grupo || "")) { toast("Só dá para mover dentro da mesma tela."); return; }
        arr.splice(arr.indexOf(a), 1); arr.splice(arr.indexOf(alvo), 0, a);
        sujar(); desenharLista();
      });
    });
  }
  function acao(id, a) {
    var arr = ED.conteudo.secoes, s = secPorId(id), i = arr.indexOf(s);
    var mesmo = function (j) { return arr[j] && (arr[j].grupo || "") === (s.grupo || ""); };
    if (a === "olho") s.visivel = s.visivel === false;
    if (a === "cima") { var j = i - 1; while (j >= 0 && !mesmo(j)) j--; if (j >= 0) { arr[i] = arr[j]; arr[j] = s; } }
    if (a === "baixo") { var k = i + 1; while (k < arr.length && !mesmo(k)) k++; if (k < arr.length) { arr[i] = arr[k]; arr[k] = s; } }
    if (a === "dup") { var c = JSON.parse(JSON.stringify(s)); c.id = s.tipo + "-" + Date.now().toString(36); arr.splice(i + 1, 0, c); ED.sel = c.id; }
    if (a === "del") { if (!confirm("Excluir a seção \"" + (SEC.TIPOS[s.tipo] || {}).nome + "\"?")) return; arr.splice(i, 1); if (ED.sel === id) ED.sel = null; }
    sujar(); desenharLista(); desenharCampos();
  }
  function adicionarSecao() {
    var t = $("pg-add-tipo").value, tipo = SEC.TIPOS[t];
    var campos = {}; tipo.campos.forEach(function (c) { campos[c.k] = c.t === "lista" || c.t === "itens" ? [] : c.t === "bool" ? false : c.t === "numero" ? 40 : ""; });
    if (campos.titulo !== undefined) campos.titulo = "Novo título";
    var sel = secPorId(ED.sel), grupo = sel ? sel.grupo : (ED.conteudo.grupos || [""])[0];
    var nova = { id: t + "-" + Date.now().toString(36), tipo: t, grupo: grupo || "", visivel: true, campos: campos, estilo: {} };
    var arr = ED.conteudo.secoes, pos = sel ? arr.indexOf(sel) + 1 : arr.length;
    arr.splice(pos, 0, nova); ED.sel = nova.id;
    sujar(); desenharLista(); desenharCampos();
  }

  function desenharCampos() {
    var box = $("pg-campos"), s = secPorId(ED.sel);
    if (!s) { box.innerHTML = '<p class="vazio">Escolha uma seção à esquerda para editar. Use o olho para esconder, as setas (ou arraste) para mudar a ordem.</p>'; return; }
    var tipo = SEC.TIPOS[s.tipo] || { nome: s.tipo, campos: [] };
    box.innerHTML = "<h3>" + esc(tipo.nome) + '</h3><p class="tipo">' + (s.grupo ? esc(s.grupo) + " · " : "") + (s.visivel === false ? "escondida" : "visível") + "</p>";
    var form = document.createElement("div");
    tipo.campos.forEach(function (c) { form.appendChild(campoUI(c, s.campos, function () { sujar(); desenharListaLeve(); })); });
    box.appendChild(form);
    var fs = document.createElement("fieldset"); fs.innerHTML = "<legend>Aparência desta seção</legend>";
    if (!s.estilo) s.estilo = {};
    SEC.ESTILO.forEach(function (c) {
      if (ED.slug === "mapa" && c.k === "fundo") return;
      if (ED.slug === "mapa" && c.k === "espaco") return;
      fs.appendChild(campoUI(c, s.estilo, sujar));
    });
    box.appendChild(fs);
    if (s.tipo === "oferta") box.insertAdjacentHTML("beforeend", '<p class="ajuda">A oferta só aparece no resultado quando está visível (olho aberto) e tem link. O link recebe sozinho o código do lead (sck) e as UTMs, para a venda da Cakto cair no lead certo.</p>');
  }
  function desenharListaLeve() { clearTimeout(desenharListaLeve.t); desenharListaLeve.t = setTimeout(desenharLista, 400); }

  function campoUI(c, obj, mudou) {
    var w = document.createElement("label"); w.className = "campo";
    var v = obj[c.k];
    var span = '<span>' + esc(c.l) + "</span>";
    if (c.t === "texto" || c.t === "url" || c.t === "numero") {
      w.innerHTML = span + '<input type="' + (c.t === "numero" ? "number" : c.t === "url" ? "url" : "text") + '">';
      var i = w.querySelector("input"); i.value = v == null ? "" : v;
      if (c.t === "url") i.placeholder = "https://";
      i.oninput = function () { obj[c.k] = c.t === "numero" ? +i.value : i.value; mudou(); };
    } else if (c.t === "area" || c.t === "rico") {
      w.innerHTML = span + "<textarea rows=\"3\"></textarea>" + (c.t === "rico" ? '<p class="ajuda">&lt;em&gt;destaque&lt;/em&gt; · &lt;b&gt;negrito&lt;/b&gt; · &lt;br&gt; quebra linha</p>' : "");
      var t = w.querySelector("textarea"); t.value = v == null ? "" : v;
      t.oninput = function () { obj[c.k] = t.value; mudou(); };
    } else if (c.t === "lista") {
      w.innerHTML = span + '<textarea rows="4"></textarea><p class="ajuda">Um item por linha.</p>';
      var tl = w.querySelector("textarea"); tl.value = (v || []).join("\n");
      tl.oninput = function () { obj[c.k] = tl.value.split("\n").map(function (x) { return x.trim(); }).filter(Boolean); mudou(); };
    } else if (c.t === "bool") {
      w.className = "chk campo"; w.innerHTML = '<input type="checkbox"> ' + esc(c.l);
      var cb = w.querySelector("input"); cb.checked = !!v; cb.onchange = function () { obj[c.k] = cb.checked; mudou(); };
    } else if (c.t === "escolha") {
      w.innerHTML = span + "<select>" + c.op.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + "</option>"; }).join("") + "</select>";
      var se = w.querySelector("select"); se.value = v || c.op[0][0]; se.onchange = function () { obj[c.k] = se.value; mudou(); };
    } else if (c.t === "cor") {
      w.innerHTML = span + '<div class="campo-cor"><input type="color"><input type="text" placeholder="padrão"><button type="button" class="bt-link">limpar</button></div>';
      var pc = w.querySelector("input[type=color]"), tx = w.querySelector("input[type=text]");
      pc.value = /^#[0-9a-f]{6}$/i.test(v || "") ? v : "#000000"; tx.value = v || "";
      pc.oninput = function () { tx.value = pc.value; obj[c.k] = pc.value; mudou(); };
      tx.oninput = function () { if (C.corOk(tx.value) || !tx.value) { obj[c.k] = tx.value; if (/^#[0-9a-f]{6}$/i.test(tx.value)) pc.value = tx.value; mudou(); } };
      w.querySelector("button").onclick = function (e) { e.preventDefault(); tx.value = ""; obj[c.k] = ""; mudou(); };
    } else if (c.t === "itens") {
      w = document.createElement("div"); w.className = "campo"; w.innerHTML = span;
      if (!Array.isArray(obj[c.k])) obj[c.k] = [];
      var lista = obj[c.k];
      var desenhar = function () {
        [].slice.call(w.querySelectorAll(".item-sub, .bt")).forEach(function (x) { x.remove(); });
        lista.forEach(function (it, idx) {
          var bx = document.createElement("div"); bx.className = "item-sub";
          c.sub.forEach(function (sc) {
            var long = /texto|resposta|depoimento/i.test(sc.k);
            bx.insertAdjacentHTML("beforeend", '<label class="campo" style="margin:0"><span>' + esc(sc.l) + "</span>" + (long ? '<textarea rows="2" data-k="' + sc.k + '"></textarea>' : '<input type="text" data-k="' + sc.k + '">') + "</label>");
          });
          [].forEach.call(bx.querySelectorAll("[data-k]"), function (inp) { var k = inp.getAttribute("data-k"); inp.value = it[k] || ""; inp.oninput = function () { it[k] = inp.value; mudou(); }; });
          var ac = document.createElement("div"); ac.className = "acoes";
          ac.innerHTML = '<button type="button" class="ic" data-m="-1" title="Subir">' + ICON.cima + '</button><button type="button" class="ic" data-m="1" title="Descer">' + ICON.baixo + '</button><button type="button" class="ic" data-m="x" title="Remover">' + ICON.lixo + "</button>";
          ac.onclick = function (e) {
            var b = e.target.closest("button"); if (!b) return; var m = b.getAttribute("data-m");
            if (m === "x") lista.splice(idx, 1); else { var j = idx + +m; if (j < 0 || j >= lista.length) return; lista[idx] = lista[j]; lista[j] = it; }
            mudou(); desenhar();
          };
          bx.appendChild(ac); w.appendChild(bx);
        });
        var add = document.createElement("button"); add.type = "button"; add.className = "bt"; add.textContent = "+ Adicionar";
        add.onclick = function () { var n = {}; c.sub.forEach(function (sc) { n[sc.k] = ""; }); lista.push(n); mudou(); desenhar(); };
        w.appendChild(add);
      };
      desenhar();
    }
    return w;
  }

  function desenharTema() {
    var box = $("pg-tema"); box.innerHTML = "";
    if (!ED.conteudo.tema) ED.conteudo.tema = {};
    SEC.TEMA.forEach(function (t) { box.appendChild(campoUI({ k: t.k, l: t.l + " (padrão " + t.d + ")", t: "cor" }, ED.conteudo.tema, sujar)); });
  }

  function compactar(c) {
    return {
      titulo: c.titulo, tema: c.tema || {}, seo: c.seo || {},
      secoes: c.secoes.map(function (s) { return { id: s.id, tipo: s.tipo, grupo: s.grupo || "", visivel: s.visivel !== false, campos: s.campos || {}, estilo: s.estilo || {} }; })
    };
  }
  function salvarPagina() {
    var bt = $("pg-salvar"); bt.disabled = true; bt.textContent = "Salvando…";
    sb.from("paginas").upsert({ slug: ED.slug, titulo: ED.titulo, conteudo: compactar(ED.conteudo), publicado: ED.publicado }, { onConflict: "slug" }).select().single().then(function (r) {
      bt.textContent = "Salvar e publicar";
      if (r.error) { bt.disabled = false; toast("Não salvou: " + r.error.message); return; }
      ED.sujo = false; ED.existe = true;
      $("pg-estado").textContent = "Salva às " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) + (ED.publicado ? " · no ar" : " · não publicada");
      $("pg-estado").classList.remove("sujo");
      toast(ED.publicado ? "Salvo e no ar. Quem abrir a página já vê a nova versão." : "Salvo (a página não está publicada).");
    });
  }
  function novaPagina() {
    var nome = prompt("Nome da nova página (ex.: Mapa VP · infoproduto):"); if (!nome) return;
    var slug = nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
    if (!slug || ED.lista.some(function (p) { return p.slug === slug; })) { toast("Já existe uma página com esse nome."); return; }
    var base = JSON.parse(JSON.stringify(SEC.PADRAO.vendas));
    base.titulo = nome;
    sb.from("paginas").insert({ slug: slug, titulo: nome, conteudo: compactar(base), publicado: false }).then(function (r) {
      if (r.error) return toast("Erro: " + r.error.message);
      ED.lista.push({ slug: slug, titulo: nome });
      $("pg-sel").insertAdjacentHTML("beforeend", '<option value="' + esc(slug) + '">' + esc(nome) + "</option>");
      abrirPagina(slug); toast("Página criada (ainda não publicada). Endereço: " + urlPagina(slug));
    });
  }
  function historico() {
    $("gaveta").hidden = false;
    var g = $("gaveta-in");
    g.innerHTML = '<button class="bt-link" data-fechar>Fechar ✕</button><h2>Histórico</h2><p class="nota">Cada vez que você salva, a versão anterior fica guardada aqui.</p><ul class="hist-lista" id="hist"><li>Carregando…</li></ul>';
    g.querySelector("[data-fechar]").onclick = fecharGaveta;
    sb.from("paginas_historico").select("id,salvo_em,salvo_por,conteudo").eq("slug", ED.slug).order("salvo_em", { ascending: false }).limit(40).then(function (r) {
      var h = r.data || [];
      $("hist").innerHTML = h.length ? h.map(function (x, i) { return "<li><span>" + dataHora(x.salvo_em) + "<small style=\"display:block;color:var(--txt3)\">" + esc(x.salvo_por || "") + '</small></span><button class="bt" data-i="' + i + '">Restaurar</button></li>'; }).join("") : "<li>Nenhuma versão anterior ainda.</li>";
      [].forEach.call($("hist").querySelectorAll("[data-i]"), function (b) {
        b.onclick = function () { ED.conteudo = C.juntar(ED.slug, h[+b.getAttribute("data-i")].conteudo); ED.sel = null; sujar(); desenharLista(); desenharCampos(); desenharTema(); fecharGaveta(); toast("Versão restaurada no editor. Clique em Salvar para publicar."); };
      });
    });
  }

  /* =================== CONFIGURAÇÕES =================== */
  function montarConfig() {
    $("url-cakto").textContent = CFG.supabaseUrl + "/functions/v1/cakto-webhook";
    $("snippet").textContent = '<script src="' + BASE + 'js/funil.js" data-pagina="nome-da-pagina" defer></script>';
    $("links").innerHTML = [["Mapa VP", urlPagina("mapa")], ["Site principal", urlPagina("inicio")], ["Página de vendas", urlPagina("vendas")], ["Painel", BASE + "admin/"],
      ["Link do Mapa para a bio (com UTM)", BASE + "?utm_source=instagram&utm_medium=bio&utm_campaign=mapa"]].map(function (l) {
      return '<li>' + esc(l[0]) + ': <a href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[1]) + "</a></li>";
    }).join("");
  }
  [].forEach.call(document.querySelectorAll("[data-copiar]"), function (b) {
    b.onclick = function () { var t = $(b.getAttribute("data-copiar")).textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast("Copiado."); }, function () { prompt("Copie:", t); }); };
  });
  $("f-senha").addEventListener("submit", function (e) {
    e.preventDefault();
    var a = $("nova-senha").value, b = $("nova-senha2").value, m = $("senha-msg");
    if (a !== b) { m.hidden = false; m.className = "erro"; m.textContent = "As senhas não são iguais."; return; }
    sb.auth.updateUser({ password: a }).then(function (r) {
      m.hidden = false;
      if (r.error) { m.className = "erro"; m.textContent = "Não consegui trocar: " + r.error.message; return; }
      m.className = "ok"; m.textContent = "Senha trocada."; $("f-senha").reset();
    });
  });

  iniciar();

  /* =================== PARCEIROS DO PROPÓSITO =================== */
  /* Inscrições, decisão manual e dados da Cakto. Tudo pela função dv-parceiros (banco do Devocional),
     que confere o login deste painel. Comissão e pagamento: só na Cakto (aqui só o que a Cakto informou). */
  var PC_API = "https://lrmagkeylspfjkbqdjcb.supabase.co/functions/v1/dv-parceiros";
  var PC = { lista: [], aberto: null };
  var PC_EST = { recebida: "Recebida", em_analise: "Em análise", aprovado: "Aprovado", recusado: "Recusado", cakto_pendente: "Cakto pendente", cakto_concluido: "Cakto concluído", ativo: "Ativo", suspenso: "Suspenso" };
  var PC_PERFIL = { criador: "Criador(a) de conteúdo", pastor: "Pastor(a) / ministério", lider_celula: "Líder de célula / grupo", professor: "Professor(a) / mentor(a)", desenvolvimento: "Desenvolvimento humano", empreendedor: "Empreendedor(a)", outro: "Outro" };
  var PC_ACAO = { inscricao: "Inscrição", inscricao_atualizada: "Inscrição atualizada", status: "Situação", observacao: "Observação", complemento_pedido: "Complemento pedido", dados_cakto: "Dados da Cakto", link_informado: "Link informado pelo parceiro", acesso_reenviado: "Acesso reenviado" };
  var PC_CONS = { maioridade: "Maior de 18 anos", regulamento: "Regulamento", privacidade: "Privacidade", whatsapp_mensagens: "Mensagens no WhatsApp", grupo_whatsapp: "Grupo no WhatsApp" };
  function pcApi(corpo) {
    return sb.auth.getSession().then(function (s) {
      var tok = s.data && s.data.session && s.data.session.access_token;
      return fetch(PC_API, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify(corpo) });
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || ("erro " + r.status)); return j; }); });
  }
  function pcEstado(s) { return '<span class="pc-est pc-' + esc(s) + '">' + esc(PC_EST[s] || s) + "</span>"; }
  function carregarParceiros() {
    $("pc-atualizado").textContent = "Carregando…";
    pcApi({ acao: "listar" }).then(function (r) {
      PC.lista = r.parceiros || [];
      var c = r.config || {};
      $("pc-convite").value = c.convite_cakto || ""; $("pc-grupo").value = c.grupo || ""; $("pc-zap").value = c.whatsapp || "";
      $("pc-cfg-info").textContent = "Regulamento em vigor: " + (c.regulamento || "–");
      var n = function (f) { return PC.lista.filter(f).length; };
      var ativos = n(function (x) { return ["aprovado", "cakto_pendente", "cakto_concluido", "ativo"].indexOf(x.status) >= 0; });
      var kp = [
        ["Inscrições", PC.lista.length, "desde a abertura"],
        ["Para analisar", n(function (x) { return x.status === "recebida" || x.status === "em_analise"; }), "recebidas ou em análise"],
        ["Aprovados", ativos + " / 20", "vagas da primeira turma"],
        ["Vendas atribuídas", PC.lista.reduce(function (a, x) { return a + (x.vendas || 0); }, 0), (r.vendas_sem_parceiro ? r.vendas_sem_parceiro + " de afiliado sem cadastro" : "informadas pela Cakto")]
      ];
      $("pc-kpis").innerHTML = kp.map(function (k) { return '<div class="kpi"><div class="r">' + k[0] + '</div><div class="v">' + esc(String(k[1])) + '</div><div class="d">' + esc(k[2]) + "</div></div>"; }).join("");
      desenharListaPc();
      $("pc-atualizado").textContent = "Atualizado às " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
      if (PC.aberto) abrirParceiro(PC.aberto);
    }).catch(function (e) { $("pc-atualizado").textContent = "Erro: " + e.message; });
  }
  function desenharListaPc() {
    var f = $("pc-filtro").value, q = $("pc-busca").value.trim().toLowerCase();
    var l = PC.lista.filter(function (x) { return (!f || x.status === f) && (!q || [x.nome, x.email, x.cidade, x.rede].join(" ").toLowerCase().indexOf(q) >= 0); });
    $("pc-lista").innerHTML = l.length ? '<div class="tabela-wrap"><table class="tabela"><thead><tr><th>Inscrito em</th><th>Nome</th><th>Perfil</th><th>Cidade</th><th>Alcance</th><th>Situação</th><th class="num">Vendas</th></tr></thead><tbody>' +
      l.map(function (x) {
        return '<tr data-pc="' + esc(x.id) + '"><td>' + dataHora(x.criado_em) + "</td><td><b>" + esc(x.nome) + "</b><small>" + esc(x.email) + "</small></td><td>" + esc(PC_PERFIL[x.perfil] || x.perfil) +
          "</td><td>" + esc((x.cidade || "") + (x.estado ? "/" + x.estado : "")) + "</td><td>" + esc(x.alcance || "–") + "</td><td>" + pcEstado(x.status) + '</td><td class="num">' + (x.vendas || 0) + "</td></tr>";
      }).join("") + "</tbody></table></div>" : '<p class="vazio">' + (PC.lista.length ? "Nenhuma inscrição com esse filtro." : "Nenhuma inscrição ainda. Elas aparecem aqui assim que alguém se inscrever pela página.") + "</p>";
    Array.prototype.forEach.call($("pc-lista").querySelectorAll("[data-pc]"), function (tr) { tr.onclick = function () { abrirParceiro(tr.getAttribute("data-pc"), true); }; });
  }
  function abrirParceiro(id, rolar) {
    PC.aberto = id; var el = $("pc-detalhe"); el.hidden = false; el.innerHTML = '<p class="vazio">Carregando…</p>';
    if (rolar) el.scrollIntoView({ behavior: "smooth", block: "start" });
    pcApi({ acao: "detalhe", id: id }).then(function (r) {
      var p = r.parceiro, rs = r.resumo || {};
      var campo = function (t, v) { return v ? '<div class="pc-campo"><span>' + t + "</span><p>" + esc(v) + "</p></div>" : ""; };
      var cons = {}; (r.consentimentos || []).forEach(function (c) { if (!(c.tipo in cons)) cons[c.tipo] = c; });
      var botoes = {
        recebida: [["em_analise", "Colocar em análise"], ["aprovado", "Aprovar"], ["recusado", "Recusar"]],
        em_analise: [["aprovado", "Aprovar"], ["recusado", "Recusar"]],
        aprovado: [["cakto_pendente", "Marcar: Cakto pendente"], ["suspenso", "Suspender"]],
        cakto_pendente: [["cakto_concluido", "Marcar: Cakto concluído"], ["suspenso", "Suspender"]],
        cakto_concluido: [["ativo", "Ativar"], ["suspenso", "Suspender"]],
        ativo: [["suspenso", "Suspender"]],
        recusado: [["em_analise", "Reabrir análise"]],
        suspenso: [["ativo", "Reativar"]]
      }[p.status] || [];
      el.innerHTML = '<header class="pc-topo"><div><h2>' + esc(p.nome) + " " + pcEstado(p.status) + "</h2><p>" + esc(p.email) + " · " + zap(p.whatsapp) + " · " + esc([p.cidade, p.estado, p.pais].filter(Boolean).join(" / ")) +
        '</p></div><button class="bt" id="pc-fechar">Fechar</button></header>' +
        '<div class="pc-acoes">' + botoes.map(function (b) { return '<button class="bt' + (b[0] === "aprovado" || b[0] === "ativo" ? " bt-ouro" : b[0] === "recusado" || b[0] === "suspenso" ? " bt-perigo" : "") + '" data-st="' + b[0] + '">' + b[1] + "</button>"; }).join("") +
        '<button class="bt" id="pc-compl">Pedir complemento</button>' + (["aprovado", "cakto_pendente", "cakto_concluido", "ativo"].indexOf(p.status) >= 0 ? '<button class="bt" id="pc-reenviar">Reenviar e-mail de acesso</button>' : "") + "</div>" +
        '<div class="grade pc-grade"><div>' +
        '<h3 class="mini-tit">Inscrição</h3>' + campo("Perfil", (PC_PERFIL[p.perfil] || p.perfil) + (p.perfil_outro ? " · " + p.perfil_outro : "")) + campo("Rede principal", p.rede) + campo("Público", p.publico) + campo("Alcance", p.alcance) +
        campo("Por que quer ser parceiro(a)", p.motivo) + campo("Como pretende divulgar", p.como_divulgar) + campo("Canais", (p.canais || []).join(", ")) +
        (p.complemento_pedido ? campo("Complemento pedido", p.complemento_pedido) : "") + (p.motivo_decisao ? campo("Motivo da última decisão", p.motivo_decisao) : "") +
        '</div><div><h3 class="mini-tit">Cakto</h3><div class="pc-form">' +
        '<label>E-mail da conta na Cakto<input type="email" id="pc-ecakto" value="' + esc(p.email_cakto || "") + '" placeholder="' + esc(p.email) + '"></label>' +
        '<label>Link de afiliado<input type="url" id="pc-link" value="' + esc(p.link_afiliado || "") + '" placeholder="https://pay.cakto.com.br/..."></label>' +
        '<div><button class="bt" id="pc-salvar-cakto">Salvar dados da Cakto</button>' + (p.link_afiliado ? ' <a href="' + esc(p.link_afiliado) + '" target="_blank" rel="noopener">testar link</a>' : "") + "</div></div>" +
        '<p class="nota">Vendas: ' + (rs.vendas || 0) + " · reembolsos/chargebacks: " + (rs.estornos || 0) + " · comissão informada pela Cakto: " + brl.format(rs.comissao_informada || 0) + ". O valor oficial é o da Cakto.</p>" +
        '<h3 class="mini-tit">Consentimentos (regulamento ' + esc(p.versao_regulamento || "–") + ")</h3><ul class=\"pc-cons\">" +
        Object.keys(PC_CONS).map(function (k) { var c = cons[k]; return "<li>" + (c && c.concedido ? "✓" : "–") + " " + PC_CONS[k] + (c ? " <small>" + dataHora(c.em) + (c.origem === "revogacao" ? " · revogado" : "") + "</small>" : "") + "</li>"; }).join("") + "</ul>" +
        '<h3 class="mini-tit">Observações internas</h3><pre class="pc-obs">' + esc(p.observacoes || "Nenhuma.") + '</pre><textarea id="pc-obs-txt" placeholder="Anotação só para a equipe"></textarea><button class="bt" id="pc-obs-bt">Adicionar observação</button>' +
        "</div></div>" +
        '<h3 class="mini-tit">Histórico</h3><div class="pc-hist">' + (r.historico || []).map(function (h) {
          return "<div><small>" + dataHora(h.em) + " · " + esc(h.por || "") + "</small> " + esc(PC_ACAO[h.acao] || h.acao) + (h.de || h.para ? " " + esc(PC_EST[h.de] || h.de || "") + " → " + esc(PC_EST[h.para] || h.para || "") : "") + (h.detalhe && (h.detalhe.motivo || h.detalhe.texto) ? " · " + esc(h.detalhe.motivo || h.detalhe.texto) : "") + "</div>";
        }).join("") + "</div>" +
        '<p style="margin-top:18px"><button class="bt bt-perigo" id="pc-excluir">Excluir dados (pedido LGPD)</button></p>';
      $("pc-fechar").onclick = function () { PC.aberto = null; el.hidden = true; };
      Array.prototype.forEach.call(el.querySelectorAll("[data-st]"), function (b) {
        b.onclick = function () {
          var st = b.getAttribute("data-st"), dec = ["aprovado", "recusado", "suspenso"].indexOf(st) >= 0, motivo = "";
          if (dec) { motivo = prompt((PC_EST[st]) + " · motivo (fica no histórico" + (st === "suspenso" ? " e vai no e-mail" : "") + "):", ""); if (motivo === null) return; }
          var avisar = dec ? confirm("Enviar o e-mail de " + PC_EST[st].toLowerCase() + " para " + p.nome + "?") : false;
          b.disabled = true;
          pcApi({ acao: "status", id: id, status: st, motivo: motivo, avisar: avisar }).then(function (x) { toast("Situação: " + PC_EST[st] + (avisar ? (x.email ? " · e-mail enviado" : " · e-mail NÃO saiu") : "")); carregarParceiros(); })
            .catch(function (e) { alert(e.message); b.disabled = false; });
        };
      });
      $("pc-compl").onclick = function () { var t = prompt("O que falta? (vai por e-mail para a pessoa, e a inscrição volta para Em análise)"); if (!t) return; pcApi({ acao: "complemento", id: id, texto: t }).then(function (x) { toast(x.email ? "Pedido enviado por e-mail" : "Salvo, mas o e-mail não saiu"); carregarParceiros(); }).catch(function (e) { alert(e.message); }); };
      if ($("pc-reenviar")) $("pc-reenviar").onclick = function () { pcApi({ acao: "reenviar_acesso", id: id }).then(function (x) { toast(x.ok ? "E-mail de acesso reenviado" : "O e-mail não saiu"); }).catch(function (e) { alert(e.message); }); };
      $("pc-salvar-cakto").onclick = function () { pcApi({ acao: "cakto", id: id, email_cakto: $("pc-ecakto").value, link_afiliado: $("pc-link").value }).then(function () { toast("Dados da Cakto salvos"); carregarParceiros(); }).catch(function (e) { alert(e.message); }); };
      $("pc-obs-bt").onclick = function () { var t = $("pc-obs-txt").value.trim(); if (!t) return; pcApi({ acao: "observacao", id: id, texto: t }).then(function () { toast("Observação salva"); abrirParceiro(id); }).catch(function (e) { alert(e.message); }); };
      $("pc-excluir").onclick = function () {
        if (prompt("Isso apaga a inscrição, os consentimentos e o histórico de " + p.nome + " (as vendas ficam sem nome). Não dá para desfazer. Digite EXCLUIR para confirmar:") !== "EXCLUIR") return;
        pcApi({ acao: "excluir", id: id, confirmar: true }).then(function () { toast("Dados excluídos"); PC.aberto = null; el.hidden = true; carregarParceiros(); }).catch(function (e) { alert(e.message); });
      };
    }).catch(function (e) { el.innerHTML = '<p class="vazio">Erro: ' + esc(e.message) + "</p>"; });
  }
  $("pc-filtro").onchange = desenharListaPc;
  $("pc-busca").oninput = desenharListaPc;
  $("pc-salvar-cfg").onclick = function () {
    pcApi({ acao: "config", convite_cakto: $("pc-convite").value, grupo: $("pc-grupo").value, whatsapp: $("pc-zap").value }).then(function () { toast("Configurações salvas"); }).catch(function (e) { alert(e.message); });
  };

})();
