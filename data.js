/* =====================================================================
   MAPA VP · data.js (conteúdo REAL, v2 — 24/11/2026)
   ---------------------------------------------------------------------
   Base científica (ver "01 - Pesquisa cientifica.md" no vault):
   • Big Five: Mini-IPIP, 20 itens (Donnellan, Oswald, Baird & Lucas,
     2006, Psychological Assessment 18(2):192-203). Itens do IPIP
     (domínio público, uso comercial livre — ipip.ori.org). Tradução
     pt-BR de K. Brockveld (listada no IPIP), revisada.
   • Dimensões emocionais: facetas de Neuroticismo do IPIP-NEO
     (Goldberg, 1999; chave em ipip.ori.org/newNEOKey.htm), 4 itens por
     faceta (2 diretos, 2 invertidos). Tradução própria.
   • Faixas: provisórias (média ≤2,6 baixo · 2,6–3,7 médio · ≥3,7 alto,
     convertidas para 0-100). Não há normas brasileiras para o IPIP:
     recalibrar com as respostas reais após 300+ pessoas.
   • Posicionamento: ferramenta de AUTOCONHECIMENTO. Não chamar de
     "teste psicológico" nem "diagnóstico" (Res. CFP 31/2022).
   ===================================================================== */

/* GÊNERO: textos podem ter {g:masculino|feminino|neutro}. O app pergunta no início
   ("Como prefere que eu me refira a você?": Masculino / Feminino / Prefiro não informar)
   e resolve TODOS os textos (tela, WhatsApp, PDF e o que for salvo) com o valor escolhido. */
window.MAPA_DATA = {
  version: "disc-1",

  intro: [
    "Oi! Aqui é o Izaque. 👋",
    "Que bom que você veio fazer o seu <b>Mapa VP</b>.",
    "O Mapa VP é a análise do seu <b>perfil comportamental DISC</b> (como você age) e dos seus <b>valores motivadores</b> (o que te move). Começamos pelo DISC. As perguntas vêm do <b>IPIP</b>, o banco científico internacional de itens de personalidade, usado em pesquisas do mundo inteiro.",
    "Não existe resposta certa ou errada. Responda pensando em como você <b>realmente é hoje</b>, não em como gostaria de ser.",
    "São 46 frases rápidas, uns 6 minutos. Se precisar parar, eu guardo o seu progresso."
  ],
  askName: "Antes de começar: qual é o seu primeiro nome?",
  afterName: [
    "Prazer, {nome}! 😊",
    "Para cada frase, toque no quanto ela combina com você. Vai no primeiro impulso, sem pensar demais."
  ],
  outro: [
    "Pronto, {nome}. Você foi até o fim, e isso já diz muito sobre você. 💛",
    "Estou cruzando as suas 46 respostas e montando o seu Mapa VP…"
  ],

  likert: [
    "Discordo totalmente",
    "Discordo",
    "Nem concordo, nem discordo",
    "Concordo",
    "Concordo totalmente"
  ],

  sections: [
    { id: "jeito", title: "Seu jeito de ser",
      transition: ["Vamos começar pelo seu jeito de ser no dia a dia."] },
    { id: "relacoes", title: "Você e as pessoas",
      transition: ["Boa, {nome}! Agora quero entender como você se relaciona com as pessoas."] },
    { id: "emocoes", title: "Suas emoções",
      transition: ["Você já passou da metade! 🙌", "Agora vamos olhar para as suas emoções. É a parte mais importante do Mapa.", "Respira e responde com calma. Ninguém além de você vê essas respostas."] },
    { id: "pressao", title: "Você sob pressão",
      transition: ["Falta pouco! Últimas frases: como você reage quando a vida aperta."] }
  ],

  /* polarity: positive = alto é recurso · negative = alto é ponto de atenção · neutral = estilo (alto vira ponto forte, baixo nunca vira ponto fraco) */
  scales: [
    // ---- Big Five (Mini-IPIP) ----
    { id: "extroversao", name: "Extroversão", group: "big5", color: "#E0A74A", polarity: "neutral",
      descLow: "{g:mais reservado|mais reservada|com mais reserva}, que recarrega a energia no silêncio",
      descHigh: "{g:expansivo|expansiva|com expansividade}, que ganha energia com as pessoas" },
    { id: "amabilidade", name: "Amabilidade", group: "big5", color: "#2FB38A", polarity: "positive",
      descLow: "{g:direto e objetivo|direta e objetiva|com franqueza e objetividade}, que prioriza a razão",
      descHigh: "{g:acolhedor|acolhedora|com acolhimento}, que sente e cuida das pessoas" },
    { id: "conscienciosidade", name: "Conscienciosidade", group: "big5", color: "#C9A24B", polarity: "positive",
      descLow: "{g:flexível e espontâneo|flexível e espontânea|com flexibilidade e espontaneidade}, que funciona por impulso",
      descHigh: "{g:organizado e responsável|organizada e responsável|com organização e responsabilidade}, que entrega o que promete" },
    { id: "estabilidade", name: "Equilíbrio emocional", group: "big5", color: "#5FA8D3", polarity: "positive",
      descLow: "{g:intenso|intensa|com intensidade}, que sente tudo com muita força",
      descHigh: "{g:sereno|serena|com serenidade}, que se mantém de pé quando a vida balança" },
    { id: "abertura", name: "Abertura e imaginação", group: "big5", color: "#B07CC6", polarity: "neutral",
      descLow: "{g:prático e concreto|prática e concreta|com praticidade}, com os pés no chão",
      descHigh: "{g:criativo, curioso e cheio de ideias|criativa, curiosa e cheia de ideias|com criatividade, curiosidade e muitas ideias}" },

    // ---- Apoio ao DISC (faceta Assertividade, IPIP-NEO E3) — não aparece no radar ----
    { id: "assertividade", name: "Assertividade", group: "apoio", color: "#C0566B", polarity: "positive",
      descLow: "que prefere deixar os outros tomarem a frente", descHigh: "que assume o comando" },

    // ---- Dimensões emocionais (facetas de Neuroticismo, IPIP-NEO) ----
    { id: "ansiedade", name: "Ansiedade", group: "emocional", color: "#E0A74A", polarity: "negative",
      descLow: "{g:tranquilo|tranquila|com tranquilidade} diante do futuro", descHigh: "{g:preocupado|preocupada|com preocupação} com o que pode dar errado" },
    { id: "irritabilidade", name: "Irritabilidade", group: "emocional", color: "#D9785F", polarity: "negative",
      descLow: "paciente", descHigh: "de pavio curto" },
    { id: "desanimo", name: "Desânimo e autocrítica", group: "emocional", color: "#8C7AB8", polarity: "negative",
      descLow: "em paz consigo", descHigh: "com cobrança dura sobre si" },
    { id: "inseguranca", name: "Insegurança", group: "emocional", color: "#5FA8D3", polarity: "negative",
      descLow: "com segurança para se posicionar", descHigh: "com medo de errar e de se expor" },
    { id: "sobrecarga", name: "Sobrecarga emocional", group: "emocional", color: "#C0566B", polarity: "negative",
      descLow: "firme sob pressão", descHigh: "que sente as emoções tomarem conta" }
  ],

  /* Ordem = ordem no chat (escalas intercaladas). reverse:true → 6 - resposta.
     Código entre colchetes = item original do IPIP. */
  questions: [
    // Seção 1 · jeito de ser (E, C, O)
    { id: "q01", section: "jeito", scale: "extroversao", reverse: false, text: "Eu sou a alma da festa." },                                    // Am the life of the party
    { id: "q02", section: "jeito", scale: "conscienciosidade", reverse: false, text: "Eu faço minhas tarefas logo, sem deixar para depois." }, // Get chores done right away
    { id: "q03", section: "jeito", scale: "abertura", reverse: false, text: "Eu tenho uma imaginação muito viva." },                          // Have a vivid imagination
    { id: "q04", section: "jeito", scale: "extroversao", reverse: true, text: "Eu não falo muito." },                                         // Don't talk a lot
    { id: "q05", section: "jeito", scale: "conscienciosidade", reverse: true, text: "Frequentemente esqueço de colocar as coisas de volta no lugar." }, // Often forget to put things back
    { id: "q06", section: "jeito", scale: "abertura", reverse: true, text: "Eu não me interesso por ideias abstratas." },                      // Am not interested in abstract ideas
    { id: "q07", section: "jeito", scale: "extroversao", reverse: false, text: "Em festas e encontros, eu converso com muitas pessoas diferentes." }, // Talk to a lot of different people at parties
    { id: "q08", section: "jeito", scale: "conscienciosidade", reverse: false, text: "Eu gosto de ordem e organização." },                     // Like order
    { id: "q09", section: "jeito", scale: "abertura", reverse: true, text: "Eu tenho dificuldade para entender ideias abstratas." },          // Have difficulty understanding abstract ideas
    { id: "q10", section: "jeito", scale: "extroversao", reverse: true, text: "Eu prefiro ficar nos bastidores, em segundo plano." },          // Keep in the background
    { id: "q11", section: "jeito", scale: "conscienciosidade", reverse: true, text: "Eu costumo bagunçar as coisas." },                       // Make a mess of things
    { id: "q12", section: "jeito", scale: "abertura", reverse: true, text: "Eu não tenho uma boa imaginação." },                              // Do not have a good imagination

    // Seção 2 · relações (A)
    { id: "q13", section: "relacoes", scale: "amabilidade", reverse: false, text: "Eu me solidarizo com o que os outros sentem." },             // Sympathize with others' feelings
    { id: "q14", section: "relacoes", scale: "amabilidade", reverse: true, text: "Eu não me interesso pelos problemas dos outros." },          // Am not interested in other people's problems
    { id: "q15", section: "relacoes", scale: "amabilidade", reverse: false, text: "Eu sinto as emoções das outras pessoas." },                 // Feel others' emotions
    { id: "q16", section: "relacoes", scale: "amabilidade", reverse: true, text: "No fundo, eu não me interesso muito pelas pessoas." },       // Am not really interested in others
    { id: "q16a", section: "relacoes", scale: "assertividade", reverse: false, text: "Eu assumo o comando das situações." },                // Take charge
    { id: "q16b", section: "relacoes", scale: "amabilidade", reverse: false, text: "Eu dedico tempo aos outros." },                         // Make time for others (IPIP-50)
    { id: "q16c", section: "relacoes", scale: "assertividade", reverse: true, text: "Eu espero que os outros tomem a frente." },             // Wait for others to lead the way
    { id: "q16d", section: "relacoes", scale: "assertividade", reverse: false, text: "Eu procuro liderar as pessoas." },                     // Try to lead others
    { id: "q16e", section: "relacoes", scale: "amabilidade", reverse: true, text: "Eu sinto pouca preocupação pelos outros." },              // Feel little concern for others (IPIP-50)
    { id: "q16f", section: "relacoes", scale: "assertividade", reverse: true, text: "Eu guardo as minhas opiniões para mim." },              // Hold back my opinions

    // Seção 3 · emoções (Estabilidade + Ansiedade, Irritabilidade, Desânimo, Insegurança)
    { id: "q17", section: "emocoes", scale: "estabilidade", reverse: true, text: "Meu humor muda com frequência." },                           // Have frequent mood swings (N+)
    { id: "q18", section: "emocoes", scale: "ansiedade", reverse: false, text: "Eu me preocupo com as coisas." },                             // Worry about things
    { id: "q19", section: "emocoes", scale: "irritabilidade", reverse: false, text: "Eu me irrito com facilidade." },                         // Get irritated easily
    { id: "q20", section: "emocoes", scale: "desanimo", reverse: false, text: "Eu sinto que a minha vida está sem direção." },                // Feel that my life lacks direction
    { id: "q21", section: "emocoes", scale: "inseguranca", reverse: false, text: "Eu me intimido com facilidade." },               // Am easily intimidated
    { id: "q22", section: "emocoes", scale: "estabilidade", reverse: false, text: "Na maior parte do tempo, consigo relaxar e ficar em paz." },        // Am relaxed most of the time (N−)
    { id: "q23", section: "emocoes", scale: "ansiedade", reverse: true, text: "Eu não me deixo abalar facilmente pelas coisas." },            // Am not easily bothered by things
    { id: "q24", section: "emocoes", scale: "irritabilidade", reverse: true, text: "Raramente eu fico com raiva." },                           // Seldom get mad
    { id: "q25", section: "emocoes", scale: "desanimo", reverse: true, text: "Eu me sinto bem comigo." },                            // Feel comfortable with myself
    { id: "q26", section: "emocoes", scale: "inseguranca", reverse: true, text: "Eu não fico sem graça com facilidade." },                    // Am not embarrassed easily
    { id: "q27", section: "emocoes", scale: "estabilidade", reverse: true, text: "Eu me chateio com facilidade." },                     // Get upset easily (N+)
    { id: "q28", section: "emocoes", scale: "ansiedade", reverse: false, text: "Eu sempre espero o pior." },                                 // Fear for the worst
    { id: "q29", section: "emocoes", scale: "irritabilidade", reverse: false, text: "Eu perco a paciência e explodo." },                      // Lose my temper
    { id: "q30", section: "emocoes", scale: "desanimo", reverse: false, text: "Eu não gosto de mim." },                                       // Dislike myself
    { id: "q31", section: "emocoes", scale: "inseguranca", reverse: false, text: "Eu tenho medo de fazer a coisa errada." },                   // Am afraid that I will do the wrong thing
    { id: "q32", section: "emocoes", scale: "estabilidade", reverse: false, text: "Raramente eu me sinto triste." },                          // Seldom feel blue (N−)

    // Seção 4 · sob pressão (Sobrecarga + fechamentos das facetas)
    { id: "q33", section: "pressao", scale: "sobrecarga", reverse: false, text: "Os acontecimentos me sobrecarregam." },       // Become overwhelmed by events
    { id: "q34", section: "pressao", scale: "ansiedade", reverse: true, text: "Eu me adapto com facilidade a situações novas." },             // Adapt easily to new situations
    { id: "q35", section: "pressao", scale: "sobrecarga", reverse: true, text: "Eu mantenho a calma sob pressão." },                          // Remain calm under pressure
    { id: "q36", section: "pressao", scale: "irritabilidade", reverse: true, text: "Eu mantenho a cabeça fria." },                            // Keep my cool
    { id: "q37", section: "pressao", scale: "sobrecarga", reverse: false, text: "Minhas emoções tomam conta de mim." },                       // Get overwhelmed by emotions
    { id: "q38", section: "pressao", scale: "inseguranca", reverse: true, text: "Eu consigo me posicionar e me defender." },                  // Am able to stand up for myself
    { id: "q39", section: "pressao", scale: "desanimo", reverse: true, text: "Tenho satisfação com quem eu sou." },                              // Am very pleased with myself
    { id: "q40", section: "pressao", scale: "sobrecarga", reverse: true, text: "Eu me recupero rápido dos contratempos." }                     // Readily overcome setbacks
  ],

  /* média ≤2,6 → 40 · média ≥3,7 → 67,5 */
  bands: { low: [0, 40], mid: [40, 67.5], high: [67.5, 100] },

  results: {
    extroversao: {
      low: { title: "Energia que vem de dentro",
        text: "Você recarrega no silêncio e prefere poucas conversas profundas a muitas conversas rápidas. Isso não é timidez: é um jeito de funcionar.",
        impact: "Ambientes barulhentos e agendas sociais cheias drenam você mais rápido. Sem pausas planejadas, o cansaço vira irritação ou isolamento." },
      mid: { title: "Social na medida certa",
        text: "Você transita bem entre estar com as pessoas e ficar no seu canto, conforme o momento pede.",
        impact: "Sua flexibilidade é um recurso. O risco é não perceber quando já passou do seu limite social e seguir no automático." },
      high: { title: "Energia que vem das pessoas",
        text: "Você se acende perto de gente, puxa conversa e ocupa o espaço com naturalidade.",
        impact: "Na pesquisa, a extroversão aparece ligada a mais emoções positivas e à liderança. O ponto de atenção é decidir no calor do momento e ter dificuldade de ficar só com os próprios pensamentos." }
    },
    amabilidade: {
      low: { title: "Objetividade acima de tudo",
        text: "Você fala de forma direta, diz o que pensa e não se deixa levar pela emoção dos outros com facilidade.",
        impact: "Isso ajuda a negociar e a dizer não. Mas pode soar frio e gerar atritos em casa e no trabalho, quando as pessoas precisavam primeiro se sentir ouvidas." },
      mid: { title: "Equilíbrio entre cuidar e se posicionar",
        text: "Você sabe acolher, mas também sabe defender o que é seu.",
        impact: "Seu desafio é perceber em quais relações você cede demais e em quais endurece demais." },
      high: { title: "Coração que acolhe",
        text: "Você sente o que os outros sentem e cuida das pessoas ao seu redor.",
        impact: "A pesquisa liga a amabilidade a relacionamentos mais estáveis e satisfatórios. O risco é carregar o peso de todo mundo, ter dificuldade de dizer não e se colocar sempre em último lugar." }
    },
    conscienciosidade: {
      low: { title: "Espontaneidade sem trilho",
        text: "Você funciona por impulso e inspiração, e rotinas rígidas te sufocam.",
        impact: "Dos cinco fatores, este é o que mais prevê desempenho no trabalho e até saúde a longo prazo. Quando está baixo, a procrastinação e a sensação de 'começo e não termino' costumam pesar na autoestima." },
      mid: { title: "Organizada quando importa",
        text: "Você dá conta do que é prioridade, mas nem sempre sustenta a disciplina em tudo.",
        impact: "Pequenos sistemas (agenda, listas, rituais) fazem uma grande diferença no seu caso: a base você já tem." },
      high: { title: "Força realizadora",
        text: "Você tem organização e responsabilidade, e entrega o que promete.",
        impact: "É o traço mais ligado a desempenho profissional e longevidade. O ponto de atenção é a autoexigência: quando ela se junta à ansiedade, vira perfeccionismo e culpa por descansar." }
    },
    estabilidade: {
      low: { title: "Emoções em alta intensidade",
        text: "Você sente tudo com muita força: o que é bom e o que é ruim. Seu humor oscila e as coisas te atingem com facilidade.",
        impact: "Na pesquisa, a baixa estabilidade emocional é um dos fatores mais ligados ao estresse, aos conflitos nos relacionamentos e à queda da qualidade de vida. A boa notícia: é a dimensão que mais responde a treino de regulação emocional." },
      mid: { title: "Estável, com alguns gatilhos",
        text: "No geral você se mantém de pé, mas há situações específicas que te tiram do eixo.",
        impact: "Identificar com clareza os seus gatilhos é o que separa um dia ruim de uma semana inteira perdida." },
      high: { title: "Calma interior",
        text: "Você mantém o equilíbrio quando a vida balança e se recupera bem dos golpes.",
        impact: "Esse é um recurso enorme para a saúde, a carreira e as relações. Atenção apenas para não confundir calma com engolir o que sente." }
    },
    abertura: {
      low: { title: "Pés no chão",
        text: "Você prefere o concreto e o prático ao abstrato e à teoria.",
        impact: "Você executa com objetividade. Em momentos de mudança, porém, pode resistir ao novo e se apegar a um jeito antigo de fazer as coisas." },
      mid: { title: "Curiosidade com propósito",
        text: "Você se abre para ideias novas quando enxerga utilidade nelas.",
        impact: "Seu equilíbrio entre imaginar e executar é raro. Use isso para planejar mudanças pessoais com realismo." },
      high: { title: "Mente criativa",
        text: "Você tem curiosidade, imaginação e vive com a cabeça cheia de ideias.",
        impact: "A abertura está ligada à criatividade e à adaptação a mudanças. O risco é começar muitos projetos e se frustrar com a distância entre a ideia e a realidade." }
    },

    ansiedade: {
      low: { title: "Pouca preocupação", text: "O futuro não costuma tirar o seu sono.", impact: "Recurso de tranquilidade. Só fique atenta a riscos reais que pedem planejamento." },
      mid: { title: "Preocupação moderada", text: "Você se preocupa, mas na maior parte do tempo consegue seguir em frente.", impact: "Em fases de pressão, essa preocupação pode crescer e roubar o seu foco e o seu sono." },
      high: { title: "Mente em alerta constante", text: "Você se preocupa muito e tende a esperar o pior.", impact: "A preocupação crônica cansa o corpo, atrapalha o sono e trava as decisões: você gasta energia com o que ainda não aconteceu." }
    },
    irritabilidade: {
      low: { title: "Paciência", text: "Você raramente perde a cabeça.", impact: "Isso protege as suas relações. Cuide só para não acumular raiva calada." },
      mid: { title: "Raiva sob controle, na maioria das vezes", text: "Você se irrita em alguns contextos específicos.", impact: "Mapear o que te tira do sério evita explosões nas horas e com as pessoas erradas." },
      high: { title: "Pavio curto", text: "Você se irrita com facilidade e às vezes explode.", impact: "As explosões geram culpa e desgaste nos relacionamentos mais próximos. Muitas vezes, a raiva é a capa de um cansaço ou de uma dor que não foi cuidada." }
    },
    desanimo: {
      low: { title: "Paz consigo {g:mesmo|mesma|}", text: "Você gosta de quem é e sente que a sua vida tem direção.", impact: "Essa é a base de uma autoestima saudável. Proteja-a." },
      mid: { title: "Autoestima oscilante", text: "Tem dias em que você se gosta e tem dias em que se cobra demais.", impact: "Quando a autocrítica aparece, ela pesa nas escolhas: você pode deixar oportunidades passarem por achar que ainda não chegou a sua hora." },
      high: { title: "Autocrítica pesada", text: "Você tem se cobrado com muita dureza e sente a vida meio sem direção.", impact: "Esse peso costuma minar a motivação e a confiança. Se a tristeza estiver frequente ou intensa, converse com um profissional de saúde: você não precisa carregar isso {g:sozinho|sozinha|sem apoio}." }
    },
    inseguranca: {
      low: { title: "Segurança para se posicionar", text: "Você se coloca, discorda e se defende sem grande desconforto.", impact: "Esse recurso abre portas na carreira e nas relações." },
      mid: { title: "Segurança seletiva", text: "Em alguns ambientes você se posiciona bem; em outros, se encolhe.", impact: "Perceber onde você se diminui mostra onde está o seu próximo nível de crescimento." },
      high: { title: "Medo de errar e de se expor", text: "Você se intimida com facilidade e tem medo de fazer a coisa errada.", impact: "A insegurança faz você calar opiniões, aceitar menos do que merece e adiar decisões, e isso alimenta ainda mais a sensação de não ser capaz." }
    },
    sobrecarga: {
      low: { title: "Firme sob pressão", text: "Você mantém a calma e se recupera rápido quando a vida aperta.", impact: "É a sua maior proteção nas fases difíceis." },
      mid: { title: "Aguenta, mas sente", text: "Você dá conta da pressão, mas ela cobra um preço.", impact: "Sem pausas e válvulas de escape, a conta chega em forma de cansaço e irritação." },
      high: { title: "Emoções que transbordam", text: "Em momentos de pressão, as emoções tomam conta e você sente o peso da sobrecarga.", impact: "A sobrecarga frequente é um caminho comum para o esgotamento. Aprender a regular as emoções no momento da pressão é uma das habilidades que mais mudam a qualidade de vida." }
    }
  },

  /* Combinações (todas as condições precisam bater) */
  weakPointRules: [
    { when: { conscienciosidade: "high", ansiedade: "high" },
      title: "Perfeccionismo ansioso",
      text: "Você se cobra muito e ainda vive esperando o pior.",
      impact: "Essa combinação costuma levar à culpa por descansar e ao esgotamento: nada parece bom o suficiente." },
    { when: { conscienciosidade: "low", ansiedade: "high" },
      title: "Procrastinação ansiosa",
      text: "A preocupação trava a ação, e a ação adiada aumenta a preocupação.",
      impact: "É um ciclo que rouba produtividade e autoestima ao mesmo tempo." },
    { when: { amabilidade: "high", inseguranca: "high" },
      title: "Dificuldade de dizer não",
      text: "Você cuida de todo mundo e tem medo de desagradar.",
      impact: "Com o tempo, isso gera ressentimento silencioso e a sensação de viver para os outros." },
    { when: { irritabilidade: "high", sobrecarga: "high" },
      title: "Explosões por acúmulo",
      text: "A pressão vai enchendo o copo até transbordar em irritação.",
      impact: "Quem mais sente costuma ser quem está mais perto de você." },
    { when: { extroversao: "low", desanimo: "high" },
      title: "Risco de isolamento",
      text: "Quando você se sente mal, a tendência é se fechar.",
      impact: "O isolamento aumenta o peso da autocrítica. Ter com quem conversar faz diferença." }
  ],
  strengthRules: [
    { when: { estabilidade: "high", amabilidade: "high" },
      title: "Porto seguro",
      text: "Você acolhe as pessoas sem perder o próprio equilíbrio.",
      impact: "Isso te torna referência para quem está perto." },
    { when: { conscienciosidade: "high", sobrecarga: "low" },
      title: "Execução sob pressão",
      text: "Você entrega e mantém a calma quando a cobrança aumenta.",
      impact: "É um perfil de liderança natural em momentos de crise." },
    { when: { abertura: "high", inseguranca: "low" },
      title: "Coragem criativa",
      text: "Você tem ideias e coragem para colocá-las no mundo.",
      impact: "Essa combinação é motor de mudança na carreira e na vida." }
  ],

  /* ===================== DISC =====================
     O DISC (Marston, 1928) é um modelo de 2 eixos: dominância (ativo ×
     reservado) e afiliação (pessoas × tarefas). Esses eixos coincidem com o
     circumplexo interpessoal, que é uma rotação de Extroversão e Amabilidade
     do Big Five (McCrae & Costa, 1989, JPSP 56:586-595; Wiggins, 1979).
     Por isso o DISC aqui é CALCULADO a partir de itens IPIP validados:
       dom   = média(Assertividade, Extroversão)
       calor = Amabilidade
       D = média(dom, 100-calor)
       I = média(dom, calor)
       S = média(100-dom, calor, Equilíbrio emocional)
       C = média(100-dom, 100-calor, Conscienciosidade)
     Estilo principal = maior escore; estilo combinado quando o 2º fica a
     até 8 pontos do 1º (ex.: "DI").  */
  disc: {
    title: "Seu perfil DISC",
    compute: function (sc) {
      function m() { var t = 0; for (var i = 0; i < arguments.length; i++) t += arguments[i]; return t / arguments.length; }
      var dom = m(sc.assertividade, sc.extroversao), calor = sc.amabilidade;
      return {
        D: m(dom, 100 - calor),
        I: m(dom, calor),
        S: m(100 - dom, calor, sc.estabilidade),
        C: m(100 - dom, 100 - calor, sc.conscienciosidade)
      };
    },
    order: function (d) { return ["D", "I", "S", "C"].sort(function (a, b) { return d[b] - d[a]; }); },
    corte: 50,
    /* PERFIS COMBINADOS — todo fator acima de 50 pontos compõe o perfil.
       Chave na ordem D-I-S-C (ex.: "DI", "SC"); a exibição segue a ordem dos pontos.
       D×S e I×C são opostos no modelo: DS e IC são raros; triplas, mais ainda. */
    combos: {
      DI: { nome: "Dominante-Influente", essencia: "Força com carisma. Você une decisão rápida com poder de persuasão: lidera pela iniciativa e arrasta as pessoas pelo entusiasmo.",
        forcas: ["Iniciativa e coragem para começar", "Persuasão e presença", "Velocidade para agir e mobilizar pessoas"],
        riscos: ["Impulsividade: decide e fala antes de ouvir", "Pouca paciência com detalhes e rotina", "Pode prometer muito e delegar o acompanhamento"],
        pressao: "Sob pressão, tende a ficar impaciente, falar mais alto e assumir tudo para fazer do próprio jeito.",
        ambiente: "Rende mais com desafios, metas ousadas, visibilidade e liberdade para agir: vendas, liderança, empreendedorismo, palco.",
        comunicar: "Com você, funciona ser direto e animado: vá ao ponto, mostre o desafio e dê espaço para você decidir.",
        cresce: "Cresce quando desacelera para ouvir, se cerca de pessoas detalhistas e termina o que começa." },
      DC: { nome: "{g:Dominante-Analítico|Dominante-Analítica|Dominante-Analítico}", essencia: "Força com precisão. Você une foco em resultado com exigência de qualidade: decide com firmeza, mas baseado em lógica e padrões altos.",
        forcas: ["Alto padrão de entrega", "Decisão baseada em fatos", "Visão estratégica e capacidade de resolver problemas complexos"],
        riscos: ["Crítica dura, consigo e com os outros", "Pode passar uma imagem fria e distante", "Perfeccionismo com pressa: cobra rápido e cobra perfeito"],
        pressao: "Sob pressão, tende a controlar tudo, criticar e se isolar para resolver do seu jeito.",
        ambiente: "Rende mais com autonomia, metas claras, problemas complexos e autoridade técnica: gestão, engenharia, finanças, estratégia.",
        comunicar: "Com você, funciona chegar com dados, objetividade e competência; enrolação e improviso tiram a sua paciência.",
        cresce: "Cresce quando reconhece o esforço das pessoas, e não só o resultado, e aceita o 'bom o suficiente' quando o prazo pede." },
      IS: { nome: "Influente-Estável", essencia: "Calor humano. Você une simpatia com lealdade: conecta pessoas, cria clima bom e é presença constante para quem ama.",
        forcas: ["Empatia e escuta", "Relações duradouras", "Clima positivo e trabalho em equipe"],
        riscos: ["Dificuldade de dizer não e de confrontar", "Evita conflitos necessários", "Pode priorizar agradar em vez de decidir"],
        pressao: "Sob pressão, tende a ceder, buscar aprovação e engolir o que sente para manter a paz.",
        ambiente: "Rende mais em ambientes acolhedores, com pessoas, colaboração e reconhecimento: atendimento, educação, saúde, RH, comunidade.",
        comunicar: "Com você, funciona ser gentil, pessoal e paciente; cobranças duras e ambientes frios te esgotam.",
        cresce: "Cresce quando aprende que dizer não também é cuidar, e que conflito bem conduzido fortalece as relações." },
      SC: { nome: "{g:Estável-Analítico|Estável-Analítica|Estável-Analítico}", essencia: "Constância com qualidade. Você une paciência com precisão: entrega com consistência, segue processos e é a pessoa em quem se pode confiar.",
        forcas: ["Confiabilidade e constância", "Organização, método e atenção aos detalhes", "Calma e prudência nas decisões"],
        riscos: ["Resistência a mudanças e ao improviso", "Demora para decidir e para se expor", "Autocrítica e medo de errar"],
        pressao: "Sob pressão, tende a se fechar, adiar decisões e se cobrar em silêncio.",
        ambiente: "Rende mais com rotina previsível, regras claras, tempo para fazer bem feito e pouca exposição: administração, qualidade, finanças, tecnologia, pesquisa.",
        comunicar: "Com você, funciona avisar com antecedência, explicar o porquê e dar tempo para pensar; mudanças bruscas te desestabilizam.",
        cresce: "Cresce quando se arrisca um pouco mais, se posiciona e aceita começar antes de ter tudo pronto." },
      DS: { nome: "Dominante-Estável", essencia: "Combinação rara: firmeza com paciência. Você sabe decidir com firmeza quando precisa e constante no dia a dia, alternando entre impulso e cautela.",
        forcas: ["Firmeza com lealdade", "Persistência", "Liderança protetora"],
        riscos: ["Conflito interno entre agir rápido e preservar a estabilidade", "Pode parecer imprevisível para os outros"],
        pressao: "Sob pressão, pode oscilar entre impor e recuar.",
        ambiente: "Rende mais onde há metas claras e equipes estáveis para cuidar.",
        comunicar: "Com você, funciona ser claro sobre o objetivo e respeitar o seu ritmo de decisão.",
        cresce: "Cresce quando percebe em que situações cada lado seu ajuda mais e escolhe com consciência." },
      IC: { nome: "{g:Influente-Analítico|Influente-Analítica|Influente-Analítico}", essencia: "Combinação rara: comunicação com precisão. Você une sociabilidade com exigência de qualidade, transitando entre o entusiasmo e o detalhe.",
        forcas: ["Comunica ideias complexas com clareza", "Criatividade com critério", "Persuasão baseada em argumentos"],
        riscos: ["Conflito interno entre espontaneidade e perfeccionismo", "Pode se cobrar por não ser sempre os dois"],
        pressao: "Sob pressão, pode oscilar entre dispersar e travar por excesso de análise.",
        ambiente: "Rende mais ensinando, apresentando e vendendo soluções técnicas.",
        comunicar: "Com você, funciona unir conversa leve com conteúdo bem fundamentado.",
        cresce: "Cresce quando aceita que pode ser ter leveza e rigor ao mesmo tempo, sem culpa." },
      MULTI: { nome: "Perfil amplo", essencia: "Três ou mais fatores acima de 50: você transita por diferentes estilos conforme a situação. É versátil, mas pode sentir que não tem um 'jeito próprio' definido.",
        forcas: ["Versatilidade", "Adaptação a pessoas e contextos diferentes"],
        riscos: ["Dificuldade de saber o que realmente prefere", "Cansaço por se adaptar o tempo todo"],
        pressao: "Sob pressão, o estilo predominante (o de maior pontuação) tende a aparecer mais.",
        ambiente: "Rende mais em funções que pedem jogo de cintura e contato com públicos diferentes.",
        comunicar: "Com você, funciona perguntar o que precisa naquele momento, porque depende do contexto.",
        cresce: "Cresce quando descobre quais estilos usa por escolha e quais usa por pressão. É um ótimo ponto para a devolutiva." }
    },
    styles: {
      D: { name: "Dominância", label: "Dominante", color: "#C0566B", eixo: "Ativo + foco em resultado",
        text: "{g:Você é movido a desafio|Você é movida a desafio|O que te move é o desafio}. Decide rápido, vai direto ao ponto e não tem medo de assumir o comando.",
        forcas: ["Decisão e coragem", "Foco em resultado", "Assume responsabilidades"],
        riscos: ["Impaciência com o ritmo dos outros", "Pode atropelar sentimentos", "Dificuldade de pedir ajuda"],
        pressao: "Sob pressão, tende a endurecer, impor e querer controlar tudo.",
        cresce: "Cresce quando aprende a ouvir antes de decidir e a confiar nas pessoas." },
      I: { name: "Influência", label: "Influente", color: "#E0A74A", eixo: "Ativo + foco em pessoas",
        text: "{g:Você é movido por conexão|Você é movida por conexão|O que te move é a conexão com as pessoas}. Comunica, entusiasma e contagia quem está por perto.",
        forcas: ["Comunicação e carisma", "Otimismo", "Cria conexões com facilidade"],
        riscos: ["Começar muito e terminar pouco", "Sensibilidade à rejeição", "Decidir pela emoção do momento"],
        pressao: "Sob pressão, tende a se dispersar e a buscar aprovação.",
        cresce: "Cresce quando transforma entusiasmo em rotina e aprende a sustentar o 'não'." },
      S: { name: "Estabilidade", label: "Estável", color: "#2FB38A", eixo: "Reservado + foco em pessoas",
        text: "{g:Você é movido por segurança e harmonia|Você é movida por segurança e harmonia|O que te move é a segurança e a harmonia}. É leal, paciente e o porto seguro de muita gente.",
        forcas: ["Lealdade e constância", "Escuta e acolhimento", "Calma no dia a dia"],
        riscos: ["Dificuldade de dizer não", "Resistência a mudanças", "Engolir o que sente para evitar conflito"],
        pressao: "Sob pressão, tende a ceder, se calar e acumular por dentro.",
        cresce: "Cresce quando aprende a se posicionar e a se colocar também na lista de prioridades." },
      C: { name: "Conformidade", label: "{g:Analítico|Analítica|Analítico}", color: "#5FA8D3", eixo: "Reservado + foco em tarefas",
        text: "{g:Você é movido por qualidade e precisão|Você é movida por qualidade e precisão|O que te move é a qualidade e a precisão}. Analisa, planeja e quer fazer do jeito certo.",
        forcas: ["Organização e método", "Senso crítico", "Qualidade na entrega"],
        riscos: ["Perfeccionismo", "Medo de errar trava a ação", "Autocrítica pesada"],
        pressao: "Sob pressão, tende a se fechar, se cobrar demais e adiar decisões.",
        cresce: "Cresce quando aceita o 'bom o suficiente' e age antes de ter todas as respostas." }
    }
  },

  profileSummary: function (ctx) {
    var DISC = window.MAPA_DATA.disc, d = DISC.compute(ctx.scores), o = DISC.order(d);
    // REGRA (Izaque, analista de perfil): todo fator DISC ACIMA de 50 pontos entra no perfil,
    // do mais alto para o mais baixo (ex.: D 58 + I 53 → "DI"). Se nenhum passar de 50, vale o mais alto.
    var acima = o.filter(function (k) { return d[k] > (DISC.corte || 50); });
    var combo = (acima.length ? acima : [o[0]]).join("");
    var nomes = combo.split("").map(function (k) { return DISC.styles[k].label; }).join("-");
    var emo = ctx.scales.filter(function (s) { return s.group === "emocional"; })
      .sort(function (a, b) { return ctx.scores[b.id] - ctx.scores[a.id]; });
    var pressao = emo[0], temPressao = pressao && ctx.bands[pressao.id] !== "low";
    var st = DISC.styles[o[0]];
    var t = ctx.nome + ", o seu perfil DISC é <b>" + combo + " (" + nomes + ")</b>. " + st.text + " " + st.pressao;
    if (temPressao) t += " Hoje, o que mais está presente na sua vida emocional é <b>" + pressao.name.toLowerCase() + " (" + Math.round(ctx.scores[pressao.id]) + "%)</b>. É aí que está a sua maior oportunidade de transformação.";
    else t += " As suas emoções estão, no geral, sob controle: uma base excelente para crescer.";
    t += " " + st.cresce;
    var short = "perfil DISC " + combo + " (" + nomes + ")" + (temPressao ? ", com " + pressao.name.toLowerCase() + " em " + Math.round(ctx.scores[pressao.id]) + "%" : "");
    // devolutiva do perfil combinado (2+ fatores acima de 50)
    var chave = combo.split("").sort(function (a, b) { return "DISC".indexOf(a) - "DISC".indexOf(b); }).join("");
    var comb = combo.length >= 2 ? (DISC.combos[chave] || DISC.combos.MULTI) : null;
    return { title: "Perfil " + combo + " · " + nomes, text: t, short: short, disc: d, discOrder: o, combo: combo, comboInfo: comb, comboKey: chave };
  },

  disclaimer: "O Mapa VP é uma ferramenta de autoconhecimento. O perfil DISC é calculado a partir de itens do International Personality Item Pool (IPIP, domínio público) pelos eixos do circumplexo interpessoal (McCrae & Costa, 1989), junto com o modelo dos Cinco Grandes Fatores (Mini-IPIP, Donnellan et al., 2006) e as facetas emocionais do IPIP-NEO. Não é teste psicológico, avaliação psicológica nem diagnóstico, e não substitui o acompanhamento de psicólogo ou psiquiatra. As faixas são provisórias, sem normas brasileiras publicadas. Se você está em sofrimento intenso, procure um profissional de saúde ou ligue 188 (CVV, gratuito, 24h).",

  whatsapp: {
    number: "5521969013920",
    text: "Oi, Izaque! Sou {nome} e acabei de fazer o meu Mapa VP. Meu perfil DISC deu {perfil}. Quero me compreender melhor."
  },

  cta: "{g:Compreenda mais a si mesmo|Compreenda mais a si mesma|Compreenda-se melhor}"
};
