# Minerva — Monitoramento Industrial & Inteligência de Sensores

Plataforma web para acompanhamento em tempo real de sensores industriais simulados (Temperatura, Posicionamento, NA, NF, Indutivo, Capacitivo, PNP e NPN) em empresas clientes pelo Brasil, com cálculo logístico a partir da matriz da Minerva em **São Caetano do Sul (Rua Niterói)**.

## Funcionalidades

- **Autenticação (`index.html`)**: Tela de Login e Cadastro (Nome completo, E-mail, Senha e Confirmação de senha) com validação e redirecionamento.
- **Mapa do Brasil & Clientes**: Visualização geográfica das empresas parceiras com contagem de parceiros, máquinas e alertas.
- **Monitoramento em Tempo Real (Drill-down)**: Navegação progressiva de **Empresa → Máquinas e Setores → Sensores → Detalhe do Sensor**, com atualização simulada em tempo real e semáforo de status:
  - 🟢 **Verde**: Estado normal
  - 🟡 **Amarelo**: Ponto de atenção
  - 🔴 **Vermelho**: Criticidade (com alerta visual pulsante ao lado do sensor)
- **Logística & Distância**: Cálculo de distância, tempo estimado de viagem e consumo de combustível (gasolina e etanol) saindo da Rua Niterói, São Caetano do Sul - SP, utilizando os dados do **Fiat Strada Endurance Cabine Plus 1.3 MT 2027**:
  - Urbano: 9,1–9,3 km/l (etanol) | 13,0–13,1 km/l (gasolina)
  - Rodoviário: 10,0–10,1 km/l (etanol) | 14,2–14,7 km/l (gasolina)
- **Gestão (CRUD)**: Criação, consulta, edição e exclusão de empresas clientes persistidas no navegador (`localStorage`), pronto para integração futura com banco de dados no Notion via backend/API.

## Estrutura do Projeto

```text
Minerva/
├── index.html          # Login e Cadastro
├── dashboard.html      # Painel principal com abas
├── css/
│   └── styles.css      # Identidade visual (branco e azul escuro)
├── js/
│   ├── auth.js         # Validação de login e cadastro
│   ├── data.js         # Dados fictícios, coordenadas e specs do veículo
│   └── app.js          # Mapa, drill-down, simulação, logística e CRUD
└── README.md
```

## Como publicar no GitHub Pages

1. Crie um repositório no GitHub (ex: `minerva-monitoramento`).
2. Conecte e envie os arquivos:
   ```bash
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/minerva-monitoramento.git
   git push -u origin main
   ```
3. No GitHub, acesse **Settings → Pages**, selecione a branch `main` e a pasta `/ (root)` e clique em **Save**.
