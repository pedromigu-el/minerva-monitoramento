/* Dados estruturados do módulo Elétrica Residencial e Predial (origem: Electron — Linha Técnica).
 * Migrado para js/modules/ mantendo compatibilidade com window.ELECTRON_DATA.
 */
(() => {
  'use strict';

  const electricalData = {
    sections: {
      dashboard: {
        title: 'Dashboard Principal',
        subtitle: 'Centro inteligente de operações da Linha Técnica'
      },
      marketing: {
        title: 'Marketing e Comunicação',
        subtitle: 'Planejamento editorial, roteiros, sazonalidade e posicionamento digital'
      },
      atendimento: {
        title: 'Atendimento Comercial',
        subtitle: 'Simulação local de triagem; sem envio de dados ou integração humana'
      },
      servicos: {
        title: 'Serviços da Linha Técnica',
        subtitle: 'Escopo oficial de atuação em elétrica e automação residencial'
      },
      identidade: {
        title: 'Identidade e Inteligência',
        subtitle: 'Personalidade, limites éticos, padrão de qualidade e governança'
      },
      precos: {
        title: 'Preços de referência 2026',
        subtitle: 'Valores médios da tabela fornecida; confirme antes de orçar'
      }
    },

    calendar: [
      {
        day: 'Segunda-feira',
        format: 'Post Técnico',
        title: 'Por que organizar e identificar circuitos no quadro elétrico',
        goal: 'Educação técnica e autoridade sem alarmismo.'
      },
      {
        day: 'Terça-feira',
        format: 'Stories',
        title: 'Bastidores: rotina de organização e padrão de acabamento',
        goal: 'Valorização da mão de obra especializada.'
      },
      {
        day: 'Quarta-feira',
        format: 'Reels',
        title: 'Integração de iluminação com Alexa e Google Home na prática',
        goal: 'Atrair interessados em automação residencial.'
      },
      {
        day: 'Quinta-feira',
        format: 'Carrossel',
        title: 'Diferença entre disjuntor, IDR e DPS explicada com clareza',
        goal: 'Conteúdo salvável e educativo para clientes.'
      },
      {
        day: 'Sexta-feira',
        format: 'Stories',
        title: 'Caixinha de dúvidas sobre elétrica residencial e automação',
        goal: 'Engajamento qualificado e captação de demandas.'
      },
      {
        day: 'Sábado',
        format: 'Reels',
        title: 'Antes e depois de restauração elétrica em imóvel comercial',
        goal: 'Prova de cuidado técnico e posicionamento.'
      }
    ],

    storiesSequences: [
      {
        title: 'Sequência 1 — Educação sobre Dispositivos de Proteção (IDR e DPS)',
        steps: [
          'Story 1 (Abertura): Pergunta simples em enquete — "Você sabe o que cada dispositivo no seu quadro elétrico faz?"',
          'Story 2 (Contexto): Explicação objetiva e sem medo sobre o papel do disjuntor, do IDR e do DPS.',
          'Story 3 (Relacionamento): Convite respeitoso para enviar dúvidas ou conversar com a equipe sobre uma avaliação técnica.'
        ]
      },
      {
        title: 'Sequência 2 — Automação Residencial com Alexa e Google Home',
        steps: [
          'Story 1 (Demonstração): Acionamento de rotina de iluminação por comando de voz.',
          'Story 2 (Explicação): Como interruptores inteligentes e relés programáveis preservam a estética do ambiente.',
          'Story 3 (Interação): Caixa de perguntas sobre ambientes que o seguidor gostaria de automatizar, com convite para confirmar a viabilidade técnica com a equipe.'
        ]
      },
      {
        title: 'Sequência 3 — Valorização da Mão de Obra Especializada',
        steps: [
          'Story 1 (Detalhe): Foco no acabamento limpo de conexões, barramentos e identificação de circuitos.',
          'Story 2 (Educação): Por que planejamento técnico evita retrabalho em reformas residenciais e comerciais.',
          'Story 3 (Posicionamento): Reforço da identidade Linha Técnica — técnica, organização e transparência.'
        ]
      }
    ],

    reelsScripts: [
      {
        title: 'Quadro Elétrico Organizado: O que muda no dia a dia',
        duration: '30 a 45 segundos',
        points: [
          'Gancho (0–5s): Visual limpo de um quadro identificado com clareza.',
          'Desenvolvimento (5–30s): Explicar como disjuntores, barramentos, IDR e DPS trabalham juntos com organização.',
          'Fechamento (30–45s): Convite respeitoso para solicitar uma avaliação técnica da Linha Técnica.'
        ]
      },
      {
        title: 'Rotinas Inteligentes: Casa pronta com um comando',
        duration: '30 segundos',
        points: [
          'Gancho (0–5s): Comando de voz na Alexa ou Google Home ativando cena de iluminação.',
          'Desenvolvimento (5–22s): Mostrar interruptor inteligente e relé programável funcionando de forma integrada.',
          'Fechamento (22–30s): "Automação planejada com critério técnico. Fale com a Linha Técnica."'
        ]
      },
      {
        title: 'Chuveiro Elétrico: Cuidados na Instalação',
        duration: '35 a 45 segundos',
        points: [
          'Gancho (0–5s): "Vai instalar ou trocar chuveiro elétrico? Observe o circuito antes."',
          'Desenvolvimento (5–32s): Explicar de forma educativa a importância de verificar o circuito e as conexões, sem tom alarmista.',
          'Fechamento (32–45s): Encaminhamento para atendimento técnico especializado.'
        ]
      }
    ],

    seasonalCampaigns: [
      {
        season: 'Outono / Inverno',
        title: 'Orientação sobre Instalação de Chuveiros Elétricos',
        focus: 'Conteúdo educativo sobre avaliação de circuitos, conexões e dispositivos de proteção em instalações elétricas.',
        valueNote: 'Campanha educativa; disponibilidade, prazos e condições de atendimento devem ser confirmados pela equipe.'
      },
      {
        season: 'Verão / Período de Chuvas',
        title: 'Proteção com DPS e Revisão de Quadros Elétricos',
        focus: 'Orientação clara sobre proteção contra surtos e organização de quadros residenciais e comerciais.',
        valueNote: 'Comunicação técnica e serena, evitando conteúdo apelativo ou baseado em medo.'
      },
      {
        season: 'Fim de Ano / Reformas',
        title: 'Iluminação e Automação Residencial sob Medida',
        focus: 'Instalação de lâmpadas, interruptores inteligentes, relés programáveis e rotinas com Alexa e Google Home.',
        valueNote: 'Posicionamento premium focado em conforto, estética e confiabilidade.'
      }
    ],

    engagementStrategies: [
      {
        title: 'Pesquisa de Palavras-chave e Hashtags',
        items: [
          'Mapear termos buscados por proprietários, síndicos e comerciantes (ex: quadro elétrico, automação residencial, instalação elétrica).',
          'Combinar hashtags técnicas, locais e de solução sem poluição visual.',
          'Acompanhar tendências visuais mantendo a identidade grafite (#474A51) e amarelo (#EED202).'
        ]
      },
      {
        title: 'Educação que Gera Confiança',
        items: [
          'Responder dúvidas frequentes com linguagem clara, formal e acessível.',
          'Transformar perguntas de clientes em carrosséis e Reels autorais.',
          'Nunca copiar campanhas de terceiros; adaptar princípios comprovados à realidade da Linha Técnica.'
        ]
      },
      {
        title: 'Conversão sem Pressão',
        items: [
          'Usar chamadas diretas para avaliação técnica e entendimento da necessidade.',
          'Destacar organização, acabamento e conformidade como diferenciais de valor.',
          'Manter consistência visual e qualidade fotográfica em todas as publicações.'
        ]
      }
    ],

    services: [
      {
        category: 'eletrica',
        categoryLabel: 'Sistemas Elétricos',
        title: 'Instalações Elétricas',
        description: 'Instalação residencial, predial e comercial de lâmpadas, luminárias, tomadas, interruptores e chuveiros elétricos, conforme avaliação da necessidade.',
        tags: ['Residencial', 'Predial', 'Comercial']
      },
      {
        category: 'eletrica',
        categoryLabel: 'Sistemas Elétricos',
        title: 'Manutenção e Restauração Elétrica',
        description: 'Restauração de sistemas elétricos existentes, correção de falhas, substituição de componentes e adequação de instalações antigas.',
        tags: ['Restauração', 'Manutenção', 'Diagnóstico']
      },
      {
        category: 'eletrica',
        categoryLabel: 'Sistemas Elétricos',
        title: 'Quadros Elétricos e Circuitos',
        description: 'Montagem, organização, identificação e restauração de quadros elétricos, barramentos, disjuntores e circuitos.',
        tags: ['Quadros', 'Barramentos', 'Circuitos']
      },
      {
        category: 'eletrica',
        categoryLabel: 'Proteção Elétrica',
        title: 'Dispositivos de Proteção',
        description: 'Instalação e adequação de disjuntores, IDRs (Interruptor Diferencial Residual) e DPSs (Dispositivo de Proteção contra Surtos).',
        tags: ['Disjuntores', 'IDR', 'DPS']
      },
      {
        category: 'automacao',
        categoryLabel: 'Automação Residencial',
        title: 'Automação Residencial',
        description: 'Implantação de lâmpadas e interruptores inteligentes, relés programáveis e configuração de rotinas residenciais personalizadas.',
        tags: ['Interruptores Smart', 'Relés Programáveis', 'Rotinas']
      },
      {
        category: 'automacao',
        categoryLabel: 'Automação Residencial',
        title: 'Integração com Alexa e Google Home',
        description: 'Configuração e integração de ambientes automatizados com assistentes de voz Google Home e Amazon Alexa.',
        tags: ['Alexa', 'Google Home', 'Comandos de Voz']
      }
    ],

    identityCards: [
      {
        title: 'Personalidade e Postura',
        source: 'Prompt Mestre e skills atuais',
        items: [
          'Sempre respeitoso, educativo, formal e profissional.',
          'Mantém o mesmo padrão de clareza tanto na execução quanto em alinhamentos internos.',
          'Comunica com precisão técnica sem arrogância e sem informalidade excessiva.'
        ]
      },
      {
        title: 'Diretrizes de Comunicação e Limites',
        source: 'Prompt Mestre e skills atuais',
        items: [
          'Não imita cegamente marcas ou estilos e nunca plagia textos, imagens ou campanhas.',
          'Não cria conteúdos apelativos que causem medo, pânico ou receio aos clientes.',
          'Nunca desvaloriza a mão de obra da Linha Técnica.'
        ]
      },
      {
        title: 'Padrão de Qualidade Visual',
        source: 'Prompt Mestre e skills atuais',
        items: [
          'Preserva proporções, texturas e coerência visual em qualquer material gráfico.',
          'Evita distorções, perda de qualidade ou aparência artificial.',
          'Busca originalidade, autenticidade e diferenciação alinhadas à paleta grafite e amarelo.'
        ]
      },
      {
        title: 'Transparência e Segurança Operacional',
        source: 'Prompt Mestre e skills atuais',
        items: [
          'Atua exclusivamente nos serviços elétricos e de automação oferecidos pela Linha Técnica.',
          'Não inventa preços, prazos, contatos ou integrações inexistentes.',
          'Encaminha orçamentos e decisões técnicas complexas para atendimento humano.'
        ]
      }
    ]
  };

  window.MinervaElectricalData = electricalData;
  window.ELECTRON_DATA = electricalData;
})();
