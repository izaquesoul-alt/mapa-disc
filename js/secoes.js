/* Seções editáveis · tipos, campos (para o /admin) e conteúdo padrão de cada página.
   Usado pelo site (para desenhar) e pelo painel (para montar os formulários de edição). */
(function () {
  "use strict";

  /* Tipos de campo: texto | area | rico (aceita <b>, <em>, <br>, <a>) | cor | url | numero | lista | itens | escolha | bool */
  var ESTILO = [
    { k: "fundo", l: "Cor de fundo", t: "cor" },
    { k: "cor_texto", l: "Cor do texto", t: "cor" },
    { k: "cor_destaque", l: "Cor de destaque", t: "cor" },
    { k: "alinhamento", l: "Alinhamento", t: "escolha", op: [["", "Padrão"], ["left", "Esquerda"], ["center", "Centro"]] },
    { k: "espaco", l: "Espaço em cima e embaixo", t: "escolha", op: [["", "Padrão"], ["p", "Pequeno"], ["m", "Médio"], ["g", "Grande"]] }
  ];

  var TIPOS = {
    /* ---- Página do Mapa (tela inicial, cadastro e resultado) ---- */
    marca: { nome: "Marca", campos: [{ k: "sigla", l: "Sigla no círculo", t: "texto" }, { k: "nome", l: "Nome (use <br> para quebrar linha)", t: "rico" }] },
    selo: { nome: "Selo (texto pequeno)", campos: [{ k: "texto", l: "Texto", t: "texto" }] },
    titulo: { nome: "Título", campos: [{ k: "texto", l: "Título (palavra entre <em> fica em destaque)", t: "rico" }] },
    paragrafo: { nome: "Parágrafo", campos: [{ k: "texto", l: "Texto", t: "rico" }] },
    beneficios: { nome: "Lista de benefícios", campos: [{ k: "itens", l: "Itens (um por linha). {minutos} vira o tempo estimado.", t: "lista" }] },
    consentimento: { nome: "Consentimento (LGPD)", fixo: true, campos: [{ k: "texto", l: "Texto da caixa obrigatória", t: "rico" }, { k: "opcional", l: "Texto da caixa opcional (devolutiva)", t: "rico" }, { k: "mostrar_opcional", l: "Mostrar a caixa opcional", t: "bool" }] },
    botao_inicio: { nome: "Botão começar", fixo: true, campos: [{ k: "texto", l: "Texto do botão", t: "texto" }, { k: "continuar", l: "Texto quando a pessoa já começou", t: "texto" }] },
    rodape: { nome: "Rodapé", campos: [{ k: "texto", l: "Texto", t: "rico" }] },
    cadastro: {
      nome: "Formulário de cadastro", fixo: true, campos: [
        { k: "titulo", l: "Título", t: "rico" }, { k: "subtitulo", l: "Subtítulo", t: "rico" },
        { k: "nome", l: "Rótulo do nome", t: "texto" }, { k: "email", l: "Rótulo do e-mail", t: "texto" },
        { k: "telefone", l: "Rótulo do WhatsApp", t: "texto" }, { k: "botao", l: "Texto do botão", t: "texto" },
        { k: "aviso", l: "Aviso abaixo do botão", t: "rico" }
      ]
    },
    oferta: {
      nome: "Oferta (no resultado)", campos: [
        { k: "selo", l: "Selo", t: "texto" }, { k: "titulo", l: "Título", t: "rico" }, { k: "texto", l: "Texto", t: "rico" },
        { k: "itens", l: "O que a pessoa recebe (um por linha)", t: "lista" },
        { k: "preco_de", l: "Preço riscado (opcional)", t: "texto" }, { k: "preco", l: "Preço", t: "texto" },
        { k: "botao", l: "Texto do botão", t: "texto" },
        { k: "url", l: "Link do checkout (Cakto) ou da página de vendas", t: "url" },
        { k: "posicao", l: "Posição", t: "escolha", op: [["depois", "Depois do WhatsApp"], ["antes", "Antes do WhatsApp"]] }
      ]
    },

    /* ---- Páginas livres (site, vendas, infoproduto) ---- */
    hero: {
      nome: "Capa (topo)", campos: [
        { k: "selo", l: "Selo", t: "texto" }, { k: "titulo", l: "Título", t: "rico" }, { k: "subtitulo", l: "Subtítulo", t: "rico" },
        { k: "botao", l: "Texto do botão", t: "texto" }, { k: "url", l: "Link do botão", t: "url" },
        { k: "rastrear", l: "O botão leva para", t: "escolha", op: [["cta_click", "Outra página"], ["offer_click", "Checkout / compra"], ["whatsapp_click", "WhatsApp"]] },
        { k: "imagem", l: "Imagem (link)", t: "url" }
      ]
    },
    texto: { nome: "Texto", campos: [{ k: "titulo", l: "Título", t: "rico" }, { k: "texto", l: "Texto (linha em branco separa parágrafos)", t: "rico" }] },
    lista: { nome: "Lista com ícones", campos: [{ k: "titulo", l: "Título", t: "rico" }, { k: "itens", l: "Itens (um por linha)", t: "lista" }] },
    cards: { nome: "Cartões", campos: [{ k: "titulo", l: "Título", t: "rico" }, { k: "itens", l: "Cartões", t: "itens", sub: [{ k: "titulo", l: "Título" }, { k: "texto", l: "Texto" }] }] },
    depoimentos: { nome: "Depoimentos", campos: [{ k: "titulo", l: "Título", t: "rico" }, { k: "itens", l: "Depoimentos (reais)", t: "itens", sub: [{ k: "texto", l: "Depoimento" }, { k: "nome", l: "Nome" }, { k: "info", l: "Cidade / profissão" }] }] },
    faq: { nome: "Perguntas frequentes", campos: [{ k: "titulo", l: "Título", t: "rico" }, { k: "itens", l: "Perguntas", t: "itens", sub: [{ k: "pergunta", l: "Pergunta" }, { k: "resposta", l: "Resposta" }] }] },
    preco: {
      nome: "Oferta / preço", campos: [
        { k: "selo", l: "Selo", t: "texto" }, { k: "titulo", l: "Título", t: "rico" }, { k: "itens", l: "O que está incluso (um por linha)", t: "lista" },
        { k: "preco_de", l: "Preço riscado", t: "texto" }, { k: "preco", l: "Preço", t: "texto" }, { k: "parcelas", l: "Parcelamento", t: "texto" },
        { k: "botao", l: "Texto do botão", t: "texto" }, { k: "url", l: "Link do checkout (Cakto)", t: "url" }, { k: "garantia", l: "Garantia", t: "rico" }
      ]
    },
    cta: {
      nome: "Chamada para ação", campos: [
        { k: "titulo", l: "Título", t: "rico" }, { k: "texto", l: "Texto", t: "rico" }, { k: "botao", l: "Texto do botão", t: "texto" }, { k: "url", l: "Link", t: "url" },
        { k: "rastrear", l: "O botão leva para", t: "escolha", op: [["cta_click", "Outra página"], ["offer_click", "Checkout / compra"], ["whatsapp_click", "WhatsApp"]] }
      ]
    },
    imagem: { nome: "Imagem", campos: [{ k: "url", l: "Link da imagem", t: "url" }, { k: "alt", l: "Descrição da imagem", t: "texto" }, { k: "legenda", l: "Legenda", t: "texto" }] },
    video: { nome: "Vídeo (YouTube)", campos: [{ k: "titulo", l: "Título", t: "rico" }, { k: "url", l: "Link do YouTube", t: "url" }] },
    espaco: { nome: "Espaço / divisória", campos: [{ k: "altura", l: "Altura (px)", t: "numero" }, { k: "linha", l: "Mostrar linha", t: "bool" }] }
  };
  var LIVRES = ["hero", "texto", "lista", "cards", "depoimentos", "faq", "preco", "cta", "imagem", "video", "espaco"];

  var TEMA = [
    { k: "bg", l: "Fundo", d: "#060D0A" }, { k: "card", l: "Cartões", d: "#0E1F19" },
    { k: "emerald", l: "Verde (apoio)", d: "#1F8A6E" }, { k: "emeraldHi", l: "Verde (texto)", d: "#2FB38A" },
    { k: "gold", l: "Dourado", d: "#C9A45C" }, { k: "goldHi", l: "Dourado do botão", d: "#E4C47F" },
    { k: "text", l: "Texto", d: "#EEF3EF" }, { k: "muted", l: "Texto secundário", d: "#A3B5AC" }
  ];
  var TEMA_VAR = { bg: "--bg", card: "--card", emerald: "--emerald", emeraldHi: "--emerald-hi", gold: "--gold", goldHi: "--gold-hi", text: "--text", muted: "--muted" };

  function s(id, tipo, grupo, campos, extra) { var o = { id: id, tipo: tipo, grupo: grupo, visivel: true, campos: campos, estilo: {} }; for (var k in extra || {}) o[k] = extra[k]; return o; }

  var PADRAO = {
    mapa: {
      titulo: "Mapa VP (página do funil)",
      grupos: ["Tela inicial", "Cadastro", "Resultado"],
      tema: {},
      secoes: [
        s("marca", "marca", "Tela inicial", { sigla: "CT", nome: "Comportamento<br>Transformado" }),
        s("selo", "selo", "Tela inicial", { texto: "Comece grátis · por Izaque" }),
        s("titulo", "titulo", "Tela inicial", { texto: "Mapa <em>VP</em>" }),
        s("subtitulo", "paragrafo", "Tela inicial", { texto: "A análise do seu <b>perfil comportamental DISC</b> e da <b>Teoria dos Valores Motivadores</b>: como você age e o que realmente te move." }),
        s("beneficios", "beneficios", "Tela inicial", { itens: ["Cerca de {minutos} minutos, em formato de conversa", "Parte 1: perfil comportamental DISC · Parte 2: valores motivadores", "Seus dados protegidos, conforme a LGPD"] }),
        s("consentimento", "consentimento", "Tela inicial", {
          texto: 'Li e concordo com a <a href="privacidade.html" target="_blank" rel="noopener">Política de Privacidade</a> e autorizo o uso dos meus dados para gerar o meu resultado (LGPD).',
          opcional: '<b>Opcional:</b> quero receber a devolutiva do Izaque. Autorizo enviar meu resultado para ele (guardado com segurança por até 12 meses). <a href="privacidade.html#devolutiva" target="_blank" rel="noopener">Saiba mais</a>',
          mostrar_opcional: true
        }),
        s("botao_inicio", "botao_inicio", "Tela inicial", { texto: "Começar meu mapa", continuar: "Continuar de onde parei" }),
        s("rodape", "rodape", "Tela inicial", { texto: "Ferramenta de autoconhecimento. Não substitui acompanhamento psicológico." }),
        s("cadastro", "cadastro", "Cadastro", {
          titulo: "Para onde eu envio o <em>seu Mapa VP</em>?",
          subtitulo: "Deixe seus contatos para eu te mandar o resultado e conversar com você depois, se quiser.",
          nome: "Seu nome", email: "Seu melhor e-mail", telefone: "Seu WhatsApp", botao: "Continuar para as perguntas",
          aviso: 'Seus dados ficam só comigo e você pode pedir para apagar quando quiser. <a href="privacidade.html" target="_blank" rel="noopener">Privacidade</a>'
        }),
        s("oferta", "oferta", "Resultado", {
          selo: "Para ir além do mapa", titulo: "Seu <em>Mapa VP</em> completo",
          texto: "O Mapa VP é a análise do seu perfil comportamental DISC + Teoria dos Valores Motivadores. O relatório completo mostra tudo, sem cortes: como você age, o que te move e o que fazer com isso.",
          itens: ["Leitura completa do seu perfil", "Plano prático para os próximos 30 dias"],
          preco_de: "", preco: "", botao: "Quero o meu Mapa VP", url: "", posicao: "depois"
        }, { visivel: false })
      ]
    },
    inicio: {
      titulo: "Site principal",
      tema: {},
      secoes: [
        s("hero", "hero", "", { selo: "Comportamento Transformado", titulo: "Entenda o seu comportamento e <em>transforme</em> a sua vida", subtitulo: "Autoconhecimento com método, para você viver com propósito.", botao: "Começar o meu Mapa VP grátis", url: "/", rastrear: "cta_click" }),
        s("sobre", "texto", "", { titulo: "Quem é o <em>Izaque</em>", texto: "Analista de perfil comportamental e coach integral sistêmico. Escreva aqui a sua história." }),
        s("cta", "cta", "", { titulo: "Comece pelo seu <em>Mapa VP</em>", texto: "Perfil comportamental DISC + Teoria dos Valores Motivadores. Você começa de graça.", botao: "Começar agora", url: "/", rastrear: "cta_click" })
      ]
    },
    vendas: {
      titulo: "Página de vendas · Mapa VP",
      tema: {},
      secoes: [
        s("hero", "hero", "", { selo: "Mapa VP", titulo: "Do seu perfil ao seu <em>propósito</em>", subtitulo: "Escreva aqui a promessa principal do Mapa VP.", botao: "Quero o meu Mapa VP", url: "#oferta", rastrear: "cta_click" }),
        s("dor", "lista", "", { titulo: "Isso é pra você se...", itens: ["Escreva aqui a primeira dor", "Escreva aqui a segunda dor", "Escreva aqui a terceira dor"] }),
        s("entrega", "cards", "", { titulo: "O que você <em>recebe</em>", itens: [{ titulo: "Entrega 1", texto: "Descreva" }, { titulo: "Entrega 2", texto: "Descreva" }, { titulo: "Entrega 3", texto: "Descreva" }] }),
        s("depoimentos", "depoimentos", "", { titulo: "Quem já fez", itens: [] }, { visivel: false }),
        s("oferta", "preco", "", { selo: "Oferta", titulo: "Mapa VP", itens: ["Item incluso 1", "Item incluso 2"], preco_de: "", preco: "R$ 0", parcelas: "", botao: "Quero o meu Mapa VP", url: "", garantia: "Garantia de 7 dias." }),
        s("faq", "faq", "", { titulo: "Perguntas frequentes", itens: [{ pergunta: "Como recebo?", resposta: "Escreva a resposta." }] })
      ]
    }
  };

  window.SECOES = { TIPOS: TIPOS, LIVRES: LIVRES, ESTILO: ESTILO, TEMA: TEMA, TEMA_VAR: TEMA_VAR, PADRAO: PADRAO };
})();
