# Minerva — Monitoramento Industrial & Elétrica Residencial e Predial

![Status](https://img.shields.io/badge/Status-Online-16a34a?style=flat-square)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Ativo-1e3a8a?style=flat-square)
![Stack](https://img.shields.io/badge/Stack-HTML%20%7C%20CSS%20%7C%20JS-0f2942?style=flat-square)

Plataforma web unificada com dois domínios operacionais claramente separados pelo seletor de domínio no painel:

1. **Industrial:** acompanhamento em tempo real de sensores industriais simulados (**Temperatura, Posicionamento, NA, NF, Indutivo, Capacitivo, PNP e NPN**) em empresas clientes pelo Brasil, Kanban de Ordens de Serviço e cálculo logístico a partir da matriz da Minerva em **São Caetano do Sul (Rua Niterói)**.
2. **Elétrica Residencial e Predial (Elétrica Minerva):** área especializada resultante da integração do projeto **Electron (Linha Técnica)**, reunindo orçamentos com valores de referência (mão de obra + materiais), OS elétricas com filtros e histórico, imóveis/quadros (disjuntores, IDR, DPS e automação residencial), triagem comercial, marketing e **Base Técnica Minerva**.

🔗 **Acesse agora (GitHub Pages):** [pedromigu-el.github.io/minerva-monitoramento](https://pedromigu-el.github.io/minerva-monitoramento/)  
📦 **Repositório:** [github.com/pedromigu-el/minerva-monitoramento](https://github.com/pedromigu-el/minerva-monitoramento)

---

## Principais Módulos

| Domínio | Módulo | Descrição |
| :--- | :--- | :--- |
| **Compartilhado** | **Autenticação & RBAC** | Login e Cadastro (`index.html`) com perfis **Minerva (Admin)** e **Cliente** (isolamento por empresa). |
| **Compartilhado** | **Seletor de Domínio** | Alternância entre **Industrial** e **Elétrica Residencial e Predial** com navegação por teclado (`ArrowLeft`/`ArrowRight`). |
| **Industrial** | **Mapa do Brasil** | Pinos coloridos por criticidade, filtros de status e saúde operacional dos sensores. |
| **Industrial** | **Monitoramento (Drill-down)** | Navegação **Empresa → Máquinas/Setores → Sensores → Detalhe** com gráfico Canvas em tempo real. |
| **Industrial** | **Chamados (OS) & Kanban** | Quadro **Aberta → Em Deslocamento → Resolvida** com rota e combustível estimado. |
| **Industrial** | **Logística & Distância** | Cálculo saindo da Rua Niterói, São Caetano do Sul - SP com **Fiat Strada Endurance Cabine Plus 1.3 MT 2027**. |
| **Industrial** | **Empresas (CRUD) & Notion Sync** | Gestão local de empresas no `localStorage` + exportação CSV/JSON compatível com Notion. |
| **Elétrica Minerva** | **Atendimento, Orçamentos & OS** | Catálogo de preços de referência 2026 (mão de obra), materiais estimados separados, filtros e histórico de status. |
| **Elétrica Minerva** | **Imóveis, Quadros & Automação** | Cadastro local de clientes, imóveis, ambientes, QDC, disjuntores, IDR, DPS, circuitos e automação residencial. |
| **Elétrica Minerva** | **Triagem, Marketing & Base Técnica** | Triagem comercial local, calendário editorial/stories/reels/campanhas e **Base Técnica Minerva** (checklists, procedimentos e explicações para clientes). |

---

## Arquitetura e Estrutura do Projeto

```text
Minerva/
├── index.html                        # Login e Cadastro (RBAC)
├── dashboard.html                    # Painel principal com seletor de domínio
├── css/
│   └── styles.css                    # Design system IAS unificado, responsivo e acessível
├── js/
│   ├── auth.js                       # Login, cadastro e sessão local
│   ├── data.js                       # Empresas demo, sensores e specs da Fiat Strada 2027
│   ├── app.js                        # Domínio Industrial (mapa, drill-down, Canvas, Kanban, logística, CRUD, XSS-safe)
│   ├── workspace.js                  # Visão operacional contextual por perfil (Admin / Cliente)
│   ├── electrical.js                 # Controlador do domínio Elétrica Residencial e Predial
│   └── modules/
│       ├── core.js                   # Núcleo compartilhado (chaves localStorage, domínios, escapeHtml)
│       ├── domain-switcher.js        # Alternador de domínio Industrial ↔ Elétrica
│       ├── electrical-data.js        # Serviços, identidade e conteúdo de marketing
│       ├── electrical-prices.js      # Catálogo de preços de referência 2026 (mão de obra)
│       ├── electrical-assets.js      # Imóveis, ambientes, quadros (IDR/DPS) e automação
│       └── minerva-knowledge.js      # Base Técnica Minerva (checklists, procedimentos, explicações)
├── tests/
│   └── minerva.test.js               # Suíte automatizada nativa (node:test, sem dependências)
├── .agents/skills/                   # Skills técnicas atualizadas do projeto
├── MIGRACAO-ELETRICA.md              # Documentação detalhada da integração do Electron
└── README.md
```

---

## Como Executar Localmente e Rodar Testes

Não é necessário instalar dependências (`node_modules`) para executar o painel ou os testes:

1. **Abrir a aplicação:** abra `index.html` diretamente no navegador (ou sirva a pasta raiz com qualquer servidor estático).
2. **Acesso Rápido (Dados Fictícios):**
   - **Minerva (Admin):** `admin@minerva.com.br` / `123456`
   - **Cliente (Demo):** `cliente@metalurgica.com.br` / `123456`
3. **Executar a suíte de testes automatizados (Node.js 18+):**
   ```bash
   node --test tests/minerva.test.js
   ```
4. **Verificar sintaxe dos scripts:**
   ```bash
   node --check js/app.js js/electrical.js js/modules/core.js
   ```

---

## Armazenamento Local e Limitações do Ambiente Estático (GitHub Pages)

- **Chaves preservadas no `localStorage`:** `minerva_users`, `minerva_session`, `minerva_companies_v1`, `minerva_tickets_v1`, `minerva_electrical_jobs_v1` e `minerva_electrical_assets_v1`.
- **Variáveis de ambiente:** nenhuma chave secreta ou variável de ambiente é usada no frontend estático.
- **Limitações conhecidas:** por rodar estaticamente no GitHub Pages, os dados permanecem no navegador do usuário (sem sincronização entre dispositivos) e o RBAC é demonstrativo (client-side). Todos os preços exibidos no módulo Elétrica são **valores de referência de mão de obra** e não representam orçamento definitivo.

---

## Changelog — Evolução com Integração do Electron

- **Etapa 1:** Separação estrutural dos domínios Industrial e Elétrica Residencial e Predial, seletor `#domain-switcher` e migração dos dados JS para `js/modules/`.
- **Etapa 2:** Evolução completa do módulo Elétrica Minerva (mão de obra + materiais, imóveis/quadros/IDR/DPS/automação, OS com filtros e histórico, triagem comercial, marketing e Base Técnica Minerva).
- **Etapa 3:** Refinamento visual IAS unificado, responsividade (desktop/tablet/mobile), navegação por teclado, foco visível e sanitização XSS em HTML dinâmico.
- **Etapa 4:** Suíte de testes automatizados com `node:test` (`tests/minerva.test.js`) cobrindo autenticação, RBAC, domínios, OS, XSS e estados vazios.
- **Etapa 5:** Atualização das skills, documentação, Notion, GitHub e publicação no GitHub Pages.
