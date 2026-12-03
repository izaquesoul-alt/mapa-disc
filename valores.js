/* =====================================================================
   MAPA VP · valores.js — Parte 2: VALORES MOTIVADORES (v2, completa)
   ---------------------------------------------------------------------
   Base teórica: os 6 valores de Eduard Spranger (Lebensformen, 1914/1928),
   na leitura usada em Análise de Perfil Comportamental (definições
   alinhadas com o Izaque). Itens e textos ORIGINAIS (não copiam
   AVL/TTI/relatórios comerciais). Instrumento em fase de piloto.

   GÊNERO: {g:masculino|feminino|neutro} — resolvido pelo app com a
   escolha da pessoa (mesma regra do data.js).

   PONTUAÇÃO (inalterada)
   • Escala 1–6.  m[v] = média dos 4 itens.  nivel = (m-1)/5*100.
   • rel = m[v] - média geral dos 24 itens.  Alto ≥ +0.40 · Baixo ≤ -0.40.
   • pontos = round(40 + 25*rel), limitado a 10–70 (média 40).
   • desvio-padrão entre valores < 0.20 → flatMessage, sem ranking.

   EXIBIÇÃO (v2)
   1. Gráfico de níveis (6 barras ordenadas, pontos, faixa, linha 40).
   2. "A sua combinação": pairs[chave dos 2 valores mais altos].
   3. "Seu DISC × seu valor principal": discCross[estilo][valor].
   4. Os 6 valores, do mais alto ao mais baixo, cada um com:
      definicao · motivador · leitura do SEU nível (alto|medio|baixo) ·
      carreira · relacoes · decisoes · atencao · favor (como usar a seu favor).
      Os 2 mais altos abertos; os demais em acordeão ("ver mais").
   ===================================================================== */

window.VALORES_DATA = {
  version: "valores-2",

  invite: {
    title: "Agora, os seus valores motivadores",
    text: "O seu Mapa VP tem duas partes. O DISC mostrou <b>como</b> você age. A Parte 2, da Teoria dos Valores Motivadores, mostra <b>por que</b> você age: aquilo que realmente te move. São 24 frases rápidas, uns 3 minutos.",
    cta: "Descobrir meus valores",
    skip: "Agora não"
  },
  intro: [
    "Boa, {nome}! 🔥",
    "Agora é sobre o que te move por dentro. Responda pensando no que é <b>importante para você de verdade</b>, não no que seria bonito responder."
  ],
  likert: ["Nada a ver comigo", "Pouco a ver", "Um pouco menos que mais", "Um pouco mais que menos", "Muito a ver", "Totalmente eu"],
  outro: ["Pronto! Montando o seu mapa de valores…"],

  values: [
    { id: "teorico",   name: "Teórico",   motor: "Conhecimento", color: "#5FA8D3" },
    { id: "economico", name: "Econômico", motor: "Utilidade",    color: "#C9A24B" },
    { id: "estetico",  name: "Estético",  motor: "Harmonia",     color: "#B07CC6" },
    { id: "social",    name: "Social",    motor: "Altruísmo",    color: "#2FB38A" },
    { id: "politico",  name: "Político",  motor: "Poder",        color: "#C0566B" },
    { id: "religioso", name: "Religioso", motor: "Princípios",   color: "#E0A74A" }
  ],

  // ordem intercalada (nunca dois itens seguidos do mesmo valor) — frases neutras
  questions: [
    { id: "v01", value: "teorico",   text: "Preciso entender a razão das coisas antes de aceitá-las." },
    { id: "v02", value: "politico",  text: "Ocupar posições de comando e liderança é importante para mim." },
    { id: "v03", value: "social",    text: "Sinto realização quando o que faço alivia a dor ou melhora a vida de alguém." },
    { id: "v04", value: "economico", text: "Antes de investir tempo ou dinheiro em algo, penso no retorno que isso vai me trazer." },
    { id: "v05", value: "religioso", text: "Sigo um conjunto claro de crenças e princípios que orienta a minha vida." },
    { id: "v06", value: "estetico",  text: "A harmonia e a beleza dos lugares onde estou fazem diferença no meu bem-estar." },
    { id: "v07", value: "teorico",   text: "Tenho prazer em aprender e organizar o que aprendo, mesmo sem uso prático imediato." },
    { id: "v08", value: "economico", text: "Prefiro o que é útil e prático ao que é apenas bonito ou interessante." },
    { id: "v09", value: "politico",  text: "Busco reconhecimento, destaque e crescimento de status." },
    { id: "v10", value: "estetico",  text: "Qualidade de vida pesa mais para mim do que ganhar mais." },
    { id: "v11", value: "social",    text: "Muitas vezes coloco o bem-estar dos outros acima do meu." },
    { id: "v12", value: "religioso", text: "Regras, normas e tradições são importantes para manter as coisas no lugar certo." },
    { id: "v13", value: "teorico",   text: "Antes de aceitar uma ideia, gosto de questioná-la e testar se ela se sustenta." },
    { id: "v14", value: "social",    text: "Dedicar tempo e recursos a uma causa ou a alguém que precisa faz sentido para mim." },
    { id: "v15", value: "economico", text: "Construir patrimônio e segurança financeira é uma grande motivação para mim." },
    { id: "v16", value: "politico",  text: "Gosto de ter influência sobre as decisões e os rumos das pessoas ao meu redor." },
    { id: "v17", value: "estetico",  text: "Gosto de expressar a minha criatividade, do meu jeito, no que faço." },
    { id: "v18", value: "religioso", text: "Tenho convicções firmes e não abro mão delas, mesmo sob pressão." },
    { id: "v19", value: "economico", text: "Desperdício de recursos, de tempo ou de dinheiro me incomoda muito." },
    { id: "v20", value: "teorico",   text: "Estudar um assunto a fundo é uma das coisas que mais me realizam." },
    { id: "v21", value: "estetico",  text: "Contemplar a natureza, uma obra ou um momento especial me renova por dentro." },
    { id: "v22", value: "religioso", text: "Quero que a minha família viva de acordo com os mesmos princípios que eu." },
    { id: "v23", value: "politico",  text: "Tenho objetivos ambiciosos e quero chegar ao topo naquilo que faço." },
    { id: "v24", value: "social",    text: "Eu escolheria um trabalho que pagasse menos se ele me permitisse ajudar mais pessoas." }
  ],

  thresholds: { high: 0.40, low: -0.40, flatSd: 0.20 },
  flatMessage: "Você deu a mesma importância a quase tudo. Isso pode indicar um momento de transição ou dificuldade de priorizar, e é um ótimo ponto para explorar na devolutiva.",

  sectionIntro: "Os valores motivadores explicam a <b>energia</b> por trás do seu comportamento. Todo mundo tem os 6, em intensidades diferentes. Os mais altos são o seu combustível: quando estão presentes, você se engaja e se realiza. Os mais baixos não são defeitos, apenas pesam pouco nas suas escolhas. E quando o seu dia a dia contraria o seu valor principal, vem o desgaste.",

  results: {
    teorico: {
      definicao: "Valoriza a busca da verdade, o conhecimento e o crescimento intelectual.",
      motivador: "CONHECIMENTO: entender a razão de tudo e organizar o que se aprende.",
      alto: "Você precisa entender o porquê das coisas. Questiona, pesquisa e só se convence com lógica e evidência. Aprender é, por si só, uma fonte de prazer, e você costuma ser a pessoa que estuda o assunto mais a fundo.",
      medio: "Você valoriza o conhecimento quando ele tem propósito. Estuda com gosto o que te interessa ou o que precisa, mas não sente necessidade de dominar tudo.",
      baixo: "Teoria pela teoria não te move. Você aprende o necessário, na hora em que precisa, e prefere agir e experimentar a ficar analisando.",
      carreira: "Rende mais onde há espaço para pesquisar, analisar, ensinar ou resolver problemas complexos, com aprendizado contínuo.",
      relacoes: "Conecta-se por meio de boas conversas e troca de ideias. Pode passar uma imagem fria ou crítica quando corrige ou questiona demais.",
      decisoes: "Decide pela lógica e pelos dados. Desconfia de decisões tomadas só pela emoção ou pela pressa.",
      atencao: "Paralisia por análise: esperar ter todas as informações para agir, e desvalorizar o que não é racional, como sentimentos e intuição.",
      favor: "Use o seu poder de análise para decidir mais rápido: defina antes quanta informação é suficiente e então aja."
    },
    economico: {
      definicao: "Valoriza a utilidade, a praticidade e o retorno sobre o tempo, a energia e os recursos investidos.",
      motivador: "UTILIDADE: transformar esforço em resultado concreto e patrimônio.",
      alto: "Você pensa em custo-benefício o tempo todo. Quer saber o retorno de cada investimento de tempo, energia e dinheiro, e se realiza construindo resultados concretos e segurança financeira.",
      medio: "Você cuida do lado prático e financeiro, mas ele não decide tudo. Equilibra o retorno com outros critérios, como propósito, pessoas ou qualidade de vida.",
      baixo: "Dinheiro e retorno não são o seu principal motor. Você decide por outros critérios e às vezes deixa o lado prático e financeiro em segundo plano, o que pode cobrar um preço lá na frente.",
      carreira: "Rende mais com metas claras, resultados mensuráveis e ganhos proporcionais ao esforço, como em vendas, negócios, gestão e empreendedorismo.",
      relacoes: "Demonstra cuidado de forma prática: resolvendo, provendo, facilitando. Pode passar uma imagem fria ou interesseira quando mede tudo pelo retorno.",
      decisoes: "Decide pelo custo-benefício. Corta o que não traz resultado.",
      atencao: "Medir tudo pelo retorno e desvalorizar o que não dá lucro imediato, como descanso, relações e propósito.",
      favor: "Inclua na sua conta de retorno a saúde, a família e a paz: são os ativos que sustentam todos os outros."
    },
    estetico: {
      definicao: "Valoriza a harmonia, a qualidade de vida, a beleza e as experiências que têm significado.",
      motivador: "HARMONIA: viver bem, com equilíbrio, beleza e expressão própria.",
      alto: "Você precisa de harmonia para funcionar bem. Valoriza qualidade de vida, ambientes agradáveis, natureza, arte e criatividade, e vive cada experiência do seu jeito, de forma muito pessoal.",
      medio: "Você aprecia a harmonia e a qualidade de vida, mas consegue funcionar bem mesmo quando o ambiente não é o ideal.",
      baixo: "Forma e estética não são prioridade. Você foca no funcional, tolera bem ambientes simples ou desorganizados e não vê problema em abrir mão de conforto por um objetivo.",
      carreira: "Rende mais em ambientes agradáveis, com liberdade criativa, flexibilidade e equilíbrio entre trabalho e vida pessoal.",
      relacoes: "Busca relações leves e harmoniosas. Pode evitar conversas difíceis para não quebrar o clima.",
      decisoes: "Decide também pelo que sente e pelo impacto na sua qualidade de vida, não só pela lógica ou pelo dinheiro.",
      atencao: "Fugir de conflitos e de decisões necessárias para preservar a paz, e perder o foco em metas de longo prazo.",
      favor: "Use a sua sensibilidade para criar ambientes e soluções que as pessoas amam, e lembre que algumas conversas difíceis protegem a harmonia de verdade."
    },
    social: {
      definicao: "Valoriza a oportunidade de contribuir com o outro e com causas que tornam o mundo melhor.",
      motivador: "ALTRUÍSMO: ajudar, servir e aliviar a dor do próximo.",
      alto: "Você se realiza ajudando. Tem generosidade e empatia, e muitas vezes coloca o bem-estar dos outros acima do seu. Para você, a melhor forma de se relacionar é contribuindo de alguma maneira.",
      medio: "Você gosta de ajudar e se importa com as pessoas, mas sabe proteger o seu tempo e a sua energia.",
      baixo: "Ajudar é importante, mas não é o que mais te move. Você espera que cada um cuide da sua parte e coloca as suas prioridades em primeiro lugar sem culpa.",
      carreira: "Rende mais quando enxerga o impacto do seu trabalho na vida das pessoas: saúde, educação, causas sociais, atendimento, coaching e liderança servidora.",
      relacoes: "É o porto seguro de muita gente: escuta, acolhe, apoia. Atrai quem precisa de ajuda.",
      decisoes: "Pergunta \"isso faz bem para as pessoas?\" antes de \"isso é bom para mim?\".",
      atencao: "Doar-se até o esgotamento, ter dificuldade de dizer não e de cobrar pelo próprio valor.",
      favor: "Inclua você na lista de pessoas que merecem cuidado. Quem se cuida ajuda por mais tempo e com mais qualidade."
    },
    politico: {
      definicao: "Valoriza o poder, a influência, o destaque e o crescimento de posição.",
      motivador: "PODER: liderar, influenciar e chegar ao topo.",
      alto: "Você dá muita importância a liderar e a ter influência. Tem clareza sobre onde quer chegar, tem ambição e busca posições de destaque. Não é só gostar de mandar: liderar é algo que você valoriza.",
      medio: "Você gosta de ter voz e reconhecimento, mas não precisa estar no comando para sentir realização.",
      baixo: "Status e poder não te movem. Você prefere contribuir sem holofote e pode recusar posições de liderança, mesmo tendo capacidade.",
      carreira: "Rende mais com perspectiva de crescimento, autonomia, metas ambiciosas e espaço para liderar e decidir.",
      relacoes: "Assume a frente e protege o grupo. Pode transformar conversas em disputa e ter dificuldade de ceder.",
      decisoes: "Decide pensando em posição, influência e no impacto sobre o próprio crescimento.",
      atencao: "Confundir o próprio valor com a posição ocupada, e atropelar pessoas na busca por resultado e destaque.",
      favor: "Use a sua força de liderança para fazer as pessoas crescerem junto: influência que eleva os outros dura mais."
    },
    religioso: {
      definicao: "Valoriza a tradição e um sistema de vida guiado por crenças, princípios e regras bem definidos.",
      motivador: "PRINCÍPIOS: viver de acordo com um sistema de crenças e valores firmes.",
      alto: "Você vive por um sistema claro de crenças, seja fé, doutrina ou filosofia de vida. Princípios, regras e tradições orientam as suas escolhas e a sua família, e você tem convicções firmes.",
      medio: "Você tem princípios importantes, mas é flexível na forma de vivê-los e se adapta quando a situação pede.",
      baixo: "Regras e tradições não são o que te guia. Você decide caso a caso, valoriza a liberdade e questiona normas que não fazem sentido para você.",
      carreira: "Rende mais em ambientes coerentes com os seus valores, com regras claras, ética e propósito.",
      relacoes: "É uma pessoa leal, fiel e confiável. Pode ter dificuldade de conviver com quem pensa muito diferente.",
      decisoes: "Decide pelo que é certo de acordo com os seus princípios, mesmo quando custa caro.",
      atencao: "Rigidez com quem pensa diferente, resistência a mudanças e julgamento de si e dos outros.",
      favor: "Seus princípios são uma bússola: use-os para guiar, não para julgar. Firmeza nos valores, flexibilidade nos métodos."
    }
  },

  /* A SUA COMBINAÇÃO (2 valores mais altos). Chave = ids em ordem alfabética, unidos por "+". */
  pairs: {
    "economico+teorico": "Conhecimento que vira resultado. Você aprende para aplicar e transforma informação em vantagem prática. Combina muito com estratégia, consultoria e negócios.",
    "estetico+teorico": "Mente curiosa e sensível. Você une profundidade e beleza: aprende com prazer e busca a forma mais harmoniosa de expressar o que entende. Combina com criação, design e ensino.",
    "social+teorico": "Saber para servir. Você estuda para ajudar melhor as pessoas. Combina com educação, saúde, terapia e mentoria.",
    "politico+teorico": "Autoridade pelo conhecimento. Você conquista influência por saber mais e explicar melhor. Combina com liderança técnica, especialista de referência e consultoria.",
    "religioso+teorico": "Busca de verdade com princípios. Você quer entender a fundo aquilo em que acredita e viver de forma coerente com isso. Combina com estudo, ensino e liderança de comunidade.",
    "economico+estetico": "Resultado com qualidade de vida. Você quer prosperar sem abrir mão do bem-estar e da beleza do caminho. Tensão comum: trabalhar mais para ganhar mais ou viver melhor agora.",
    "economico+social": "Prosperar ajudando. Você quer gerar resultado e impacto ao mesmo tempo, em negócios com propósito. Tensão comum: cobrar o justo pelo que faz por amor.",
    "economico+politico": "Crescimento e conquista. O que te move é resultado, patrimônio e posição: perfil de quem empreende e executa com ambição. Atenção ao custo pessoal da ambição.",
    "economico+religioso": "Prosperidade com princípios. Você constrói patrimônio com ética e para sustentar a família e os seus valores. Combina com negócios familiares e gestão responsável.",
    "estetico+social": "Cuidar com sensibilidade. Você ajuda criando ambientes e experiências que fazem bem às pessoas. Combina com saúde, bem-estar, artes e acolhimento.",
    "estetico+politico": "Destaque com estilo. Você quer influenciar e ter reconhecimento pelo que cria e pela forma única como faz. Combina com marca pessoal, comunicação e liderança criativa.",
    "estetico+religioso": "Harmonia com sentido. Você busca uma vida bonita e coerente com os seus princípios, com ritos, tradições e momentos que tenham significado.",
    "politico+social": "Liderança que serve. Você quer poder e influência para melhorar a vida das pessoas. Combina com liderança de equipes, projetos sociais e política no sentido amplo.",
    "religioso+social": "Fé em ação. Você ajuda as pessoas com a orientação dos seus princípios e pela sua visão de mundo. Combina com trabalho comunitário, voluntariado e cuidado com a família.",
    "politico+religioso": "Liderança com convicção. Você quer influenciar para defender aquilo em que acredita. Perfil de quem guia pessoas e instituições por valores. Atenção à rigidez."
  },

  /* DISC (estilo principal) × valor mais alto. Texto neutro. */
  discCross: {
    D: { politico: "Dominância + Político: liderança natural e muita ambição. Você vai à frente e quer chegar ao topo. Cuidado para não atropelar pessoas no caminho.",
         social: "Dominância + Social: você usa a força e a decisão para defender quem precisa. Lidera causas e protege o grupo.",
         economico: "Dominância + Econômico: execução focada em resultado. Você entrega muito. Cuidado para não medir pessoas só por números.",
         teorico: "Dominância + Teórico: você decide rápido, mas precisa de lógica. Pode ter pouca paciência com quem não acompanha o raciocínio.",
         estetico: "Dominância + Estético: você quer fazer acontecer, mas do jeito certo e bonito. Pode viver em tensão entre a pressa e a qualidade de vida.",
         religioso: "Dominância + Religioso: firmeza e coerência. Você defende com força aquilo em que acredita. Cuidado com a rigidez." },
    I: { politico: "Influência + Político: carisma a serviço do destaque. Você brilha em vendas, palco e liderança de pessoas.",
         social: "Influência + Social: você conecta e inspira pessoas para ajudar. Cuidado com prometer mais do que consegue entregar.",
         economico: "Influência + Econômico: comunicação com olho no resultado. Excelente para negócios e vendas.",
         teorico: "Influência + Teórico: você ensina e comunica ideias com entusiasmo. Transforma conhecimento em inspiração.",
         estetico: "Influência + Estético: criatividade e expressão. Você busca ambientes leves e inspiradores, e encanta pela forma.",
         religioso: "Influência + Religioso: você inspira os outros a viverem os seus valores. Liderança de comunidade e de propósito." },
    S: { politico: "Estabilidade + Político: você lidera pela constância e pela lealdade, não pela imposição.",
         social: "Estabilidade + Social: o porto seguro de todos. Cuidado redobrado para não se anular pelos outros.",
         economico: "Estabilidade + Econômico: você constrói patrimônio com paciência, segurança e consistência.",
         teorico: "Estabilidade + Teórico: você aprende com profundidade e no seu ritmo, e se torna referência pela consistência.",
         estetico: "Estabilidade + Estético: você protege a paz do ambiente. Pode evitar conflitos que precisam acontecer.",
         religioso: "Estabilidade + Religioso: você guarda a tradição e a família, com lealdade e fidelidade." },
    C: { politico: "Conformidade + Político: você influencia pela competência técnica e pela autoridade do conhecimento.",
         social: "Conformidade + Social: você ajuda resolvendo problemas com cuidado e precisão.",
         economico: "Conformidade + Econômico: você otimiza recursos e processos como ninguém.",
         teorico: "Conformidade + Teórico: espírito de pesquisa. Cuidado com o perfeccionismo e a paralisia por análise.",
         estetico: "Conformidade + Estético: muita exigência com qualidade e detalhes de forma. Você entrega com excelência.",
         religioso: "Conformidade + Religioso: você segue regras e princípios com rigor. Cuidado com a autocrítica e a rigidez." }
  },

  disclaimer: "Os valores motivadores são uma leitura de autoconhecimento baseada na teoria de Eduard Spranger. As frases são próprias e estão em fase de validação. Não é teste psicológico."
};

/* Compatibilidade com o código anterior (high/low/short/risco) até a tela v2 ser publicada */
(function () {
  var R = window.VALORES_DATA.results;
  Object.keys(R).forEach(function (k) {
    var r = R[k];
    if (!r.high) r.high = r.alto;
    if (!r.low) r.low = r.baixo;
    if (!r.short) r.short = r.motivador;
    if (!r.risco) r.risco = r.atencao;
  });
})();
