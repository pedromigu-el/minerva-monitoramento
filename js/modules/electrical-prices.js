/* Referência de preços do módulo Elétrica Residencial e Predial (origem: Electron 2026).
 * Valores em centavos; representam apenas referências de mão de obra e não orçamento oficial.
 * Migrado para js/modules/ mantendo compatibilidade com window.ELECTRON_PRICE_DATA.
 */
(() => {
  'use strict';

  const electricalPrices = {
    title: 'Tabela de preços médios de serviços elétricos — 2026',
    source: 'Tabela de preços médios de serviços elétricos — material enviado pelo usuário',
    disclaimer: 'Valores de referência da fonte, não um orçamento confirmado da Linha Técnica. A tabela não confirma que a empresa ofereça todos os serviços listados. Consulte a equipe para confirmar escopo, região e preço antes de apresentar uma cotação.',
    notes: [
      'Os valores se referem somente à mão de obra; materiais não estão incluídos.',
      'A fonte informa que os preços podem variar conforme a região e as condições do serviço.',
      'A observação geral da fonte limita a passagem de cabos a circuitos de até 20 metros.',
      'A fonte informa reajuste anual conforme o IGP-M de 2026.'
    ],
    categories: [
      {
        id: 'iluminacao', name: 'Iluminação', items: [
          { service: 'Instalação de interruptor simples ou pulsador', min: 5500, max: 8000, average: 6800 },
          { service: 'Instalação de interruptor tree-way ou four-way', min: 7000, max: 9000, average: 8000 },
          { service: 'Instalação de interruptor duplo ou bipolar', min: 7000, max: 9000, average: 8000 },
          { service: 'Instalação de interruptor e tomada juntos', min: 7000, max: 9000, average: 8000 },
          { service: 'Instalação de arandela, pendente ou spot comum', min: 7500, max: 11000, average: 9300 },
          { service: 'Instalação de lâmpada fluorescente ou LED tubular', min: 8000, max: 10500, average: 9300 },
          { service: 'Instalação de lustre simples ou luminária', min: 10500, max: 13500, average: 12000 },
          { service: 'Instalação de lustre grande ou luminária', min: 16000, max: 20000, average: 18000 },
          { service: 'Instalação de refletor de jardim', min: 11500, max: 15000, average: 13300 },
          { service: 'Instalação de refletor de poste comum', min: 14500, max: 20000, average: 17300 },
          { service: 'Instalação de refletor de poste com lâmpada a vapor', min: 14500, max: 20000, average: 17300 },
          { service: 'Instalação de reator de lâmpada a vapor', min: 9000, max: 12000, average: 10550 },
          { service: 'Instalação de fotocélula ou sensor de presença', min: 9000, max: 14000, average: 11500 },
          { service: 'Instalação de refletor LED com fotocélula ou sensor de presença', min: 8000, max: 13000, average: 10500 },
          { service: 'Instalação de luminária de emergência de sobrepor', min: 9000, max: 14000, average: 11500 },
          { service: 'Instalação de luminária de emergência de embutir (caixinha 2×4)', min: 7000, max: 10500, average: 8800 },
          { service: 'Instalação de perfil de LED', unit: 'por metro linear', min: 18000, max: 23000, average: 20500 },
          { service: 'Instalação de luminária tubular ou troca de reator por LED', min: 9000, max: 13000, average: 11000 }
        ]
      },
      {
        id: 'pontos', name: 'Pontos de utilização', items: [
          { service: 'Instalação de tomada simples', min: 4500, max: 7000, average: 5800 },
          { service: 'Instalação de tomada dupla', min: 5500, max: 8000, average: 6800 },
          { service: 'Instalação de tomada tripla', min: 7000, max: 9000, average: 8000 },
          { service: 'Instalação de tomada de piso e/ou telefone', min: 7000, max: 9000, average: 8000 },
          { service: 'Instalação de tomada industrial (3P+T)', min: 10500, max: 15000, average: 12800 },
          { service: 'Instalação de tomada de sobrepor com canaleta', min: 7000, max: 9000, average: 8000 },
          { service: 'Instalação de chave de boia superior e inferior em residência', min: 13500, max: 17500, average: 15500 },
          { service: 'Instalação de ventilador de teto', min: 16000, max: 20000, average: 18000 },
          { service: 'Instalação de ventilador de parede', min: 10500, max: 12500, average: 11500 },
          { service: 'Instalação de chuveiro elétrico simples', min: 10500, max: 12500, average: 11500 },
          { service: 'Instalação de chuveiro luxo (eletrônico, pressurizado ou ducha)', min: 16000, max: 18000, average: 17000 },
          { service: 'Troca de resistência de chuveiro elétrico ou eletrônico', min: 9000, max: 11500, average: 10300 },
          { service: 'Instalação de torneira elétrica', min: 10500, max: 12000, average: 11300 },
          { service: 'Instalação de campainha até 20 metros', min: 8000, max: 10000, average: 9000 },
          { service: 'Instalação de interfone de 1 chamada', min: 17000, max: 23000, average: 20000 },
          { service: 'Instalação de interfone de 2 chamadas', min: 22000, max: 17000, average: 19500, issue: 'Na fonte, o preço mínimo (R$ 220,00) está acima do máximo (R$ 170,00). Os valores foram mantidos como publicados e precisam de confirmação.' },
          { service: 'Instalação de interfone de 4 chamadas', min: 48000, max: 55000, average: 51500 },
          { service: 'Instalação de vídeo porteiro', min: 20500, max: 23000, average: 21800 },
          { service: 'Instalação de câmera CFTV Wi-Fi (1 câmera, sem ponto elétrico)', min: 17000, max: 21000, average: 19000 },
          { service: 'Instalação de câmeras CFTV Wi-Fi (3 câmeras, sem ponto elétrico)', min: 41000, max: 45000, average: 43000 },
          { service: 'Instalação de portão eletrônico deslizante', min: 30000, max: 35000, average: 32500 },
          { service: 'Instalação de portão eletrônico pivotante e/ou basculante', min: 56000, max: 61000, average: 58500 },
          { service: 'Instalação de botoeira para fechadura eletrônica (portão social)', min: 7000, max: 10000, average: 8500 },
          { service: 'Instalação de fechadura eletrônica (portão social)', min: 17000, max: 20000, average: 18500 },
          { service: 'Instalação de exaustor de cozinha ou banheiro', min: 26000, max: 30000, average: 28000 },
          { service: 'Instalação de sistema de alarme residencial', min: 90000, max: 120000, average: 105000 },
          { service: 'Instalação de aquecedor elétrico com passagem de cabos', min: 233000, max: 320000, average: 276500 },
          { service: 'Instalação de detector de fumaça', min: 129000, max: 180000, average: 154500, note: 'A fonte informa que depende das dificuldades, altura e distância do local.' },
          { service: 'Instalação de cerca elétrica', unit: 'por metro de cerca', min: 7000, max: 11000, average: 9000 },
          { service: 'Instalação de nobreak', min: 32500, max: 36000, average: 34300 },
          { service: 'Instalação de aquecedor a gás', min: 35000, max: 45000, average: 40000 },
          { service: 'Instalação de termostato ou temporizador', min: 10500, max: 15000, average: 12800 }
        ]
      },
      {
        id: 'quadros', name: 'Quadros de distribuição e painéis', items: [
          { service: 'Substituição de disjuntor monofásico', min: 6000, max: 8000, average: 7000 },
          { service: 'Substituição de disjuntor bifásico', min: 8000, max: 10000, average: 9000 },
          { service: 'Substituição de disjuntor trifásico', min: 12000, max: 13000, average: 11500, issue: 'Na fonte, a média (R$ 115,00) está abaixo do mínimo (R$ 120,00). Os valores foram mantidos como publicados e precisam de confirmação.' },
          { service: 'Instalação de IDR (interruptor diferencial residual)', min: 15000, max: 17000, average: 16000 },
          { service: 'Instalação de DPS (dispositivo de proteção contra surtos)', min: 12000, max: 14000, average: 13000 },
          { service: 'Instalação de barramento pente monopolar no QDC', min: 7000, max: 9000, average: 8000 },
          { service: 'Instalação de barramento pente bipolar no QDC', min: 8000, max: 10000, average: 9000 },
          { service: 'Instalação de barramento pente tripolar no QDC', min: 9000, max: 11000, average: 10000 },
          { service: 'Instalação de barramento de neutro e/ou terra', min: 10000, max: 12000, average: 11000 },
          { service: 'Instalação de haste de aterramento', min: 25000, max: 50000, average: 35000 },
          { service: 'Instalação de contator e/ou relé térmico', min: 20000, max: 25000, average: 23000 },
          { service: 'Instalação e montagem de QDC (6 circuitos + DR + DPS)', min: 65000, max: 80000, average: 72500 },
          { service: 'Instalação e montagem de QDC (12 circuitos + DR + DPS)', min: 85000, max: 100000, average: 92500 },
          { service: 'Instalação e montagem de QDC (18 circuitos + DR + DPS)', min: 100000, max: 150000, average: 125000 },
          { service: 'Instalação e montagem de QDC (24 circuitos + DR + DPS)', min: 150000, max: 300000, average: 230000 }
        ]
      },
      {
        id: 'cabos', name: 'Passagem de cabos', items: [
          { service: 'Entrada monofásica (QM para QDC)', min: 22000, max: 25000, average: 23000 },
          { service: 'Entrada bifásica ou trifásica (QM para QDC)', min: 25000, max: 30000, average: 28000 },
          { service: 'Alimentação para motores', min: 30000, max: 35000, average: 32500 }
        ]
      },
      {
        id: 'problemas', name: 'Solução de problemas elétricos', items: [
          { service: 'Curto-circuito monofásico', min: 13000, max: 60000, average: 40000 },
          { service: 'Curto-circuito bifásico', min: 20000, max: 100000, average: 60000 },
          { service: 'Curto-circuito trifásico', min: 30000, max: 120000, average: 80000 }
        ]
      },
      {
        id: 'entrada', name: 'Padrão de entrada', items: [
          { service: 'Instalação de medidor (padrão monofásico 127 V ou 220 V)', min: 120000, max: 180000, average: 150000 },
          { service: 'Instalação de medidor (padrão bifásico 220 V)', min: 140000, max: 200000, average: 170000 },
          { service: 'Instalação de medidor (padrão trifásico 220 V)', min: 200000, max: 250000, average: 225000 }
        ]
      },
      {
        id: 'carregador', name: 'Carregador veicular', note: 'A fonte considera instalação residencial simples. O valor pode variar pelo tipo de carregador, infraestrutura existente, localização da vaga e necessidade de reforço na rede elétrica.', items: [
          { service: 'Instalação de carregador veicular', min: 120000, max: 180000, average: 150000 }
        ]
      },
      {
        id: 'automacao', name: 'Automação residencial', note: 'A fonte considera situações básicas. Os valores podem variar pela dificuldade, marca e modelo do equipamento e necessidade de ajustes na fiação.', items: [
          { service: 'Instalação de interruptor inteligente', min: 15000, max: 30000, average: 22500 },
          { service: 'Instalação de mini relé interruptor', min: 20000, max: 30000, average: 25000 },
          { service: 'Instalação de relé de impulso', min: 15000, max: 22000, average: 17500 },
          { service: 'Instalação de relé dimmer', min: 20000, max: 30000, average: 25000 },
          { service: 'Instalação e configuração de controle remoto universal', min: 11000, max: 15000, average: 13000 },
          { service: 'Instalação de tomada inteligente', min: 15000, max: 20000, average: 17500 },
          { service: 'Instalação de mini relé para controle de persiana', min: 20000, max: 30000, average: 25000 },
          { service: 'Instalação e configuração de hub', min: 20000, max: 25000, average: 22500 },
          { service: 'Instalação e configuração de roteador', min: 15000, max: 30000, average: 22500 },
          { service: 'Instalação e configuração de fechadura inteligente', min: 25000, max: 40000, average: 32500 },
          { service: 'Instalação e configuração de assistente virtual', min: 20000, max: 30000, average: 25000 }
        ]
      }
    ]
  };

  window.MinervaElectricalPrices = electricalPrices;
  window.ELECTRON_PRICE_DATA = electricalPrices;
})();
