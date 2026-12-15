/* Base Técnica Meridian integrada ao módulo Elétrica Residencial e Predial.
 * Fornece checklists, procedimentos operacionais e explicações educativas para clientes.
 */
(() => {
  'use strict';

  const meridianKnowledge = {
    source: 'Meridian — Base de Conhecimento Técnico (Elétrica Residencial e Predial)',
    checklists: [
      {
        id: 'chk-qdc',
        title: 'Checklist de Inspeção de Quadro de Distribuição (QDC)',
        category: 'Quadros e Proteção',
        items: [
          'Verificar identificação clara e legível de todos os circuitos.',
          'Conferir estado físico, aperto e aquecimento dos disjuntores e barramentos.',
          'Validar presença e atuação do IDR (botão de teste) nos circuitos aplicáveis.',
          'Verificar integridade do DPS (indicador de status) e conexão ao barramento de terra.',
          'Confirmar separação física entre barramento de neutro e barramento de proteção (terra).'
        ]
      },
      {
        id: 'chk-chuveiro',
        title: 'Checklist de Instalação / Revisão de Chuveiro Elétrico',
        category: 'Pontos de Utilização',
        items: [
          'Confirmar tensão do circuito (127 V ou 220 V) e potência do aparelho.',
          'Verificar seção dos condutores e compatibilidade do disjuntor exclusivo.',
          'Avaliar conectores apropriados (evitar emendas precárias ou fita isolante em alta corrente).',
          'Confirmar presença de condutor de proteção (aterramento) e proteção diferencial (IDR).',
          'Realizar teste funcional com água fria antes de energizar o aquecimento.'
        ]
      },
      {
        id: 'chk-automacao',
        title: 'Checklist de Automação Residencial (Alexa / Google Home)',
        category: 'Automação Residencial',
        items: [
          'Verificar disponibilidade de condutor neutro na caixa de passagem do interruptor.',
          'Avaliar espaço físico na caixa 4x2 ou 4x4 para módulos/relés programáveis.',
          'Conferir estabilidade da rede Wi-Fi 2.4 GHz ou hub Zigbee no ambiente.',
          'Testar acionamento físico manual e acionamento remoto/voz de forma independente.',
          'Documentar rotinas configuradas e orientar o cliente sobre o uso diário.'
        ]
      }
    ],
    procedures: [
      {
        id: 'proc-desenergizacao',
        title: 'Procedimento de Desenergização Segura',
        category: 'Segurança',
        steps: [
          'Comunicar o cliente/responsável antes do desligamento do circuito ou quadro geral.',
          'Desligar o disjuntor do circuito alvo e, quando necessário, o disjuntor geral.',
          'Sinalizar o quadro para evitar religamento acidental durante a intervenção.',
          'Confirmar ausência de tensão com instrumento calibrado antes de tocar nos condutores.',
          'Após concluir, revisar conexões, religar gradualmente e testar o funcionamento.'
        ]
      },
      {
        id: 'proc-identificacao',
        title: 'Mapeamento e Identificação de Circuitos',
        category: 'Quadros e Proteção',
        steps: [
          'Listar todos os ambientes e pontos atendidos pelo quadro de distribuição.',
          'Testar circuito por circuito, registrando tomadas, iluminação e cargas dedicadas.',
          'Verificar correspondência entre amperagem do disjuntor e seção do cabo.',
          'Aplicar etiquetas duráveis e entregar esquema atualizado na tampa do QDC.'
        ]
      }
    ],
    clientExplanations: [
      {
        id: 'exp-protecao',
        title: 'Diferença entre Disjuntor, IDR e DPS',
        category: 'Educação do Cliente',
        summary: 'Cada dispositivo protege contra um risco diferente e eles trabalham juntos no quadro elétrico.',
        text: 'O disjuntor protege os cabos contra sobrecarga e curto-circuito. O IDR (Interruptor Diferencial Residual) protege as pessoas contra choques elétricos ao detectar fugas de corrente. Já o DPS (Dispositivo de Proteção contra Surtos) protege os equipamentos contra picos de tensão vindos da rede ou de descargas atmosféricas.'
      },
      {
        id: 'exp-referencia',
        title: 'Por que o valor de referência não é orçamento definitivo',
        category: 'Transparência Comercial',
        summary: 'Valores de referência servem apenas como parâmetro médio de mão de obra.',
        text: 'Os valores exibidos no catálogo são referências médias apenas de mão de obra, sem materiais inclusos. O orçamento definitivo depende da avaliação técnica do imóvel, infraestrutura existente, distância de passagem de cabos, altura de instalação e lista de materiais necessários.'
      },
      {
        id: 'exp-automacao',
        title: 'Como funciona a automação residencial sem grandes reformas',
        category: 'Automação Residencial',
        summary: 'Interruptores inteligentes e relés programáveis modernizam a casa preservando o acabamento.',
        text: 'Com interruptores inteligentes e mini relés instalados nas próprias caixas de passagem, é possível controlar iluminação e tomadas pelo celular ou por voz (Alexa e Google Home), mantendo o acionamento manual tradicional funcionando normalmente.'
      }
    ]
  };

  window.MinervaMeridian = Object.freeze(meridianKnowledge);
})();
