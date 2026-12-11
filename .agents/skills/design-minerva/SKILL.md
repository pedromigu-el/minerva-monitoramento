# Design do Minerva

## Identidade Visual e Cores
- O site do Minerva deve ter um aspecto claro, limpo e profissional (inspirado em plataformas como Tractian e Monday.com), predominantemente **branco** (`#ffffff` / `#f8fafc`) e **azul escuro** (`#0f2942` / `#1e3a8a`), com as informações divididas em abas.
- Tipografia com `font-variant-numeric: tabular-nums` nas métricas, leituras de sensores e relógio ao vivo (`AO VIVO`) para evitar tremores durante atualizações em tempo real.
- Micro-interações suaves no *hover* dos cards e contorno de foco visível (`:focus-visible`) para acessibilidade.

## Semáforo de Sensores e Alertas
- **Verde**: estado normal.
- **Amarelo**: ponto de atenção.
- **Vermelho**: criticidade — em caso de criticidade, deve aparecer um alerta vermelho pulsante ao lado do sensor indicando que há falha naquela máquina.
- **Gráfico e Notificações**: na tela de detalhe do sensor, exibir gráfico de histórico de leituras em tempo real (HTML5 Canvas) com faixa normal e linha crítica tracejada, além de notificações visuais (sino no topo com contador e no máximo 3 alertas *toast* simultâneos com `role="alert"`).

## Mapa do Brasil e Pinos
- Mapa focado no Brasil (abrindo no enquadramento Sudeste/Sul com zoom `6`), com altura otimizada (`380px` no desktop e `320px` no mobile).
- **Pino da Minerva Matriz**: formato de gota estilo Google Maps em **azul (`#1e3a8a`)** com a letra **`M` em branco**.
- **Pinos das Empresas Clientes**: formato de gota com a **inicial da empresa em branco** e a cor do pino refletindo a criticidade atual das máquinas (verde, amarelo ou vermelho), com `zIndexOffset: 1000` para pinos críticos ficarem sempre visíveis por cima.

## Responsividade
- Layout totalmente responsivo para desktop, tablet e mobile (`@media (max-width: 768px)`), sem quebras de texto, cortes em tabelas ou desalinhamento de cards e *badges*.
