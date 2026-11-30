/* =====================================================================
   MAPA DISC · valores.js — Parte 2 (opcional): VALORES MOTIVADORES
   ---------------------------------------------------------------------
   Base teórica: os 6 valores de Eduard Spranger (Lebensformen, 1914/1928),
   na leitura usada em Análise de Perfil Comportamental. Itens e textos
   ORIGINAIS (não copiam AVL/TTI/relatórios comerciais). Instrumento em
   fase de piloto: ver "09 - Pesquisa valores motivadores.md".

   PONTUAÇÃO
   • Escala 1–6 (sem meio-termo).
   • m[v]  = média dos 4 itens do valor.
   • nivel[v] = (m-1)/5*100  → barra do gráfico (0–100).
   • rel[v]  = m[v] - média geral dos 24 itens (leitura ipsativa: o que pesa
               MAIS e MENOS para a pessoa, em relação a ela mesma).
   • Faixa: Alto se rel ≥ +0.40 · Baixo se rel ≤ -0.40 · senão Médio.
   • Pontos no formato clássico (média 40, soma ≈ 240):
       pontos[v] = round(40 + 25*rel[v]), limitado a 10–70.
   • Se o desvio-padrão entre os 6 valores < 0.20 (respondeu tudo igual),
     não mostrar ranking: mostrar o aviso `flatMessage`.
   ===================================================================== */

window.VALORES_DATA = {
  version: "valores-1",

  invite: {
    title: "Quer ir mais fundo?",
    text: "O DISC mostra <b>como</b> você age. Agora descubra <b>por que</b> você age: os seus <b>valores motivadores</b>, aquilo que realmente te move. São 24 frases rápidas, uns 3 minutos.",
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

  // ordem intercalada (nunca dois itens seguidos do mesmo valor)
  questions: [
    { id: "v01", value: "teorico",   text: "Preciso entender a razão das coisas antes de aceitá-las." },
    { id: "v02", value: "politico",  text: "Ocupar posições de comando e liderança é importante para mim." },
    { id: "v03", value: "social",    text: "Fico realizado(a) quando o que faço alivia a dor ou melhora a vida de alguém." },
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

  results: {
    teorico: {
      short: "move-se pela busca da verdade e do conhecimento",
      high: "Você é movido(a) pela <b>busca da verdade</b>. Precisa entender o porquê de tudo, gosta de estudar, questionar e organizar o conhecimento. Decisões sem lógica te incomodam.",
      low:  "Conhecimento pelo conhecimento não é o que te move. Você aprende o que precisa, quando precisa, e prefere agir a ficar teorizando.",
      carreira: "Rende mais onde há espaço para pesquisar, analisar e aprender continuamente.",
      risco: "Pode adiar decisões esperando ter todas as informações (paralisia por análise)."
    },
    economico: {
      short: "move-se pela utilidade, pelo resultado e pelo retorno",
      high: "Você é movido(a) pela <b>utilidade</b>. Pensa em custo-benefício, retorno sobre tempo e dinheiro, e se realiza construindo resultados concretos e patrimônio.",
      low:  "Retorno financeiro não é o seu principal motor. Você toma decisões por outros critérios, e às vezes deixa o lado prático e financeiro em segundo plano.",
      carreira: "Rende mais com metas claras, resultados mensuráveis e ganhos proporcionais ao esforço.",
      risco: "Pode medir tudo pelo retorno e desvalorizar o que não dá lucro imediato, inclusive descanso e relações."
    },
    estetico: {
      short: "move-se pela harmonia e pela qualidade de vida",
      high: "Você é movido(a) pela <b>harmonia</b>. Valoriza qualidade de vida, beleza, criatividade e experiências que tenham significado para você. Cada momento importa do seu jeito.",
      low:  "Harmonia e estética não são prioridade para você. Você foca no funcional e tolera bem ambientes e rotinas sem tanto cuidado com a forma.",
      carreira: "Rende mais em ambientes agradáveis, com liberdade criativa e equilíbrio entre trabalho e vida.",
      risco: "Pode evitar conflitos e ambientes pesados a ponto de fugir de decisões necessárias."
    },
    social: {
      short: "move-se pelo altruísmo e por ajudar pessoas",
      high: "Você é movido(a) pelo <b>altruísmo</b>. Sente-se realizado(a) ajudando, e muitas vezes coloca o bem-estar dos outros acima do seu.",
      low:  "Ajudar os outros é importante, mas não é o que mais te move. Você protege o seu tempo e a sua energia, e espera que cada um cuide da sua parte.",
      carreira: "Rende mais quando enxerga o impacto do seu trabalho na vida das pessoas.",
      risco: "Pode se doar até o esgotamento e ter dificuldade de dizer não ou de cobrar pelo próprio valor."
    },
    politico: {
      short: "move-se pelo poder, pela influência e pelo destaque",
      high: "Você é movido(a) pelo <b>poder</b>: posição, influência, reconhecimento e crescimento. Liderar é importante para você, e você tem clareza sobre onde quer chegar.",
      low:  "Status e poder não são o que te move. Você não precisa estar no comando para se sentir realizado(a) e pode recusar posições de destaque.",
      carreira: "Rende mais com perspectiva de crescimento, autonomia e espaço para liderar.",
      risco: "Pode transformar relações em disputa e confundir valor pessoal com posição."
    },
    religioso: {
      short: "move-se por princípios, crenças e tradição",
      high: "Você é movido(a) por <b>princípios</b>. Vive por um sistema claro de crenças e valores, seja fé, doutrina ou filosofia de vida, e isso orienta as suas escolhas e a sua família.",
      low:  "Regras e tradições não são o que te guia. Você decide caso a caso, valoriza a flexibilidade e questiona normas que não fazem sentido para você.",
      carreira: "Rende mais em ambientes alinhados com os seus valores, com regras claras e coerência.",
      risco: "Pode ficar rígido(a) com quem pensa diferente e ter dificuldade de se adaptar a mudanças."
    }
  },

  // cruzamento DISC (estilo principal) × valor mais alto → frase de devolutiva
  discCross: {
    D: { politico: "Dominante movido(a) a poder: liderança natural e ambição. Cuidado para não atropelar pessoas no caminho.",
         social: "Dominante movido(a) a altruísmo: usa a força e a decisão para defender quem precisa.",
         economico: "Dominante movido(a) a utilidade: executor(a) focado(a) em resultado. Cuidado para não medir pessoas só por números.",
         teorico: "Dominante movido(a) a conhecimento: decide rápido, mas precisa de lógica. Pode ser impaciente com quem não acompanha o raciocínio.",
         estetico: "Dominante movido(a) a harmonia: quer fazer acontecer, mas do jeito certo e bonito. Pode viver em tensão entre pressa e qualidade de vida.",
         religioso: "Dominante movido(a) a princípios: firme e coerente, defende com força aquilo em que acredita. Cuidado com a rigidez." },
    I: { politico: "Influente movido(a) a poder: carisma a serviço do destaque. Brilha em vendas e liderança de pessoas.",
         social: "Influente movido(a) a altruísmo: conecta e inspira pessoas para ajudar. Cuidado com promessas demais.",
         economico: "Influente movido(a) a utilidade: comunicador(a) com olho no resultado. Excelente para negócios.",
         teorico: "Influente movido(a) a conhecimento: ensina e comunica ideias com entusiasmo.",
         estetico: "Influente movido(a) a harmonia: criativo(a) e expressivo(a). Busca ambientes leves e inspiradores.",
         religioso: "Influente movido(a) a princípios: inspira os outros a viverem seus valores." },
    S: { politico: "Estável movido(a) a poder: lidera pela constância e pela lealdade, não pela imposição.",
         social: "Estável movido(a) a altruísmo: o porto seguro de todos. Cuidado redobrado para não se anular.",
         economico: "Estável movido(a) a utilidade: constrói patrimônio com paciência e segurança.",
         teorico: "Estável movido(a) a conhecimento: aprende com profundidade e no seu ritmo.",
         estetico: "Estável movido(a) a harmonia: protege a paz do ambiente. Pode evitar conflitos necessários.",
         religioso: "Estável movido(a) a princípios: guardião(ã) da tradição e da família." },
    C: { politico: "Analítico(a) movido(a) a poder: influencia pela competência técnica e pela autoridade do conhecimento.",
         social: "Analítico(a) movido(a) a altruísmo: ajuda resolvendo problemas com cuidado e precisão.",
         economico: "Analítico(a) movido(a) a utilidade: otimiza recursos e processos como ninguém.",
         teorico: "Analítico(a) movido(a) a conhecimento: pesquisador(a) nato(a). Cuidado com o perfeccionismo e a paralisia por análise.",
         estetico: "Analítico(a) movido(a) a harmonia: exigente com qualidade e detalhes de forma.",
         religioso: "Analítico(a) movido(a) a princípios: segue regras com rigor. Cuidado com a autocrítica e a rigidez." }
  },

  disclaimer: "Os valores motivadores são uma leitura de autoconhecimento baseada na teoria de Eduard Spranger. As frases são próprias e estão em fase de validação. Não é teste psicológico."
};
