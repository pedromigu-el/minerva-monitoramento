# Área Elétrica do Minerva (Elétrica Residencial e Predial)

A integração do projeto **Electron (Linha Técnica)** ao **Minerva** foi concluída em módulos dedicados dentro de `js/modules/`, com separação clara entre os domínios **Industrial** e **Elétrica Residencial e Predial** por meio do seletor de domínio no topo do painel (`#domain-switcher`).

## Como acessar
1. Abra `index.html` e entre com o perfil administrador de demonstração (`admin@minerva.com.br` / `123456`).
2. No seletor de domínio no topo do painel, alterne para **Elétrica Residencial e Predial** (disponível apenas para o perfil `minerva`; o perfil `client` permanece isolado no domínio Industrial).

## Recursos integrados
- **Atendimento & OS:** catálogo de preços de referência 2026 (mão de obra), separação explícita entre mão de obra confirmada e materiais estimados, fluxo de OS (`Orçamento → OS aberta → Em execução → Concluída`), filtros por status/busca e histórico de transições.
- **Imóveis & Quadros:** cadastro local de clientes, imóveis, ambientes, quadros (QDC), disjuntor geral, IDR, DPS, circuitos e automação residencial (Alexa / Google Home).
- **Triagem Comercial:** classificador local de mensagens para apoiar o atendimento inicial.
- **Marketing e Conteúdo:** calendário editorial, campanhas sazonais, sequências de stories, roteiros de reels e estratégias de engajamento.
- **Base Técnica Minerva:** checklists técnicos, procedimentos operacionais e explicações educativas para clientes.
- **Identidade & Serviços:** posicionamento e escopo da Linha Técnica.

## Armazenamento e limitações do ambiente estático
- Os orçamentos e OS elétricas ficam no `localStorage` sob `minerva_electrical_jobs_v1`.
- Os imóveis, quadros e circuitos ficam no `localStorage` sob `minerva_electrical_assets_v1`.
- Os dados JS de runtime foram migrados para `js/modules/electrical-data.js`, `js/modules/electrical-prices.js`, `js/modules/minerva-knowledge.js` e `js/modules/electrical-assets.js` (o painel não depende de `referencias/Electron/` em execução).
- O material original do Electron (documentação, app React, testes e migrations Supabase) permanece preservado em `referencias/Electron/` para consulta e evolução futura.
- Os valores do catálogo são **referências de mão de obra** e exigem confirmação técnica e comercial. Para uso em produção com dados reais, implemente autenticação e autorização no servidor, banco de dados com RLS e backup.
