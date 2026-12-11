---
name: design-minerva
description: Define o visual, as cores dos sensores e a organização das telas do Minerva.
---

# Design do Minerva

**Descrição:** Define o visual, as cores dos sensores e a organização das telas do site Minerva. Usar sempre que for mexer na aparência ou no layout.

## Como aplicar
1. Manter o site com aspecto claro, predominando branco e azul escuro, com as informações divididas em abas usando ícones limpos no lugar de emojis soltos.
2. Mostrar sensores em criticidade na cor vermelha, ponto de atenção na cor amarela e estado normal na cor verde.
3. No mapa do Brasil, destacar a sede da Minerva com um pino azul escuro "M" e colorir os pinos dos clientes conforme o status da fábrica (verde normal, amarelo atenção e vermelho piscando quando tiver falha crítica).
4. Quando um sensor entrar em criticidade, mostrar um alerta vermelho ao lado dele avisando que tem algo errado naquela máquina, além do aviso no sino do topo e alerta na tela.
5. Na tela de detalhe do sensor, mostrar o gráfico de histórico em tempo real com a faixa normal, a linha tracejada vermelha marcando o limite crítico e o ponto da leitura atual.
6. Mostrar no topo um indicador "AO VIVO" com o horário da última leitura e conferir se o layout funciona bem no computador e no celular, sem texto quebrando ou saindo do card.

## Regras que não podem ser quebradas
- Não mudar a paleta clara com azul escuro.
- Não tirar o semáforo de cores (verde, amarelo e vermelho) dos sensores nem dos pinos do mapa.
- Não deixar textos em inglês nem termos de teste aparecendo na tela.
