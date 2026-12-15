# Elétrica Residencial e Predial (Elétrica Minerva)

O domínio **Elétrica Residencial e Predial** (origem: projeto Electron — Linha Técnica) é uma área especializada dentro do Minerva, separada visual e estruturalmente do monitoramento industrial por meio do seletor de domínio (`#domain-switcher`), acessível apenas ao perfil administrador (`minerva`).

## Módulos e Dados
- `js/modules/core.js`: núcleo compartilhado (`window.MinervaCore`) com chaves preservadas do `localStorage` e utilitário `escapeHtml`.
- `js/modules/electrical-data.js`: serviços, identidade da Linha Técnica e conteúdo de marketing (calendário editorial, campanhas sazonais, stories, reels e engajamento).
- `js/modules/electrical-prices.js`: catálogo de preços médios de referência 2026 (valores em centavos, somente mão de obra).
- `js/modules/minerva-knowledge.js`: Base Técnica Minerva (`window.MinervaKnowledge`) com checklists técnicos, procedimentos operacionais e explicações educativas para clientes.
- `js/modules/electrical-assets.js`: cadastro local de clientes, imóveis, ambientes, quadros (QDC), disjuntor geral, IDR, DPS, circuitos e automação residencial (`minerva_electrical_assets_v1`).
- `js/electrical.js`: controlador da aba `#tab-electrical` com 6 sub-abas, orçamentos separando mão de obra e materiais, OS elétricas (`minerva_electrical_jobs_v1`) com filtros e histórico, triagem comercial local, marketing e Base Técnica Minerva.

## Regras de Negócio
- Todos os valores do catálogo devem ser exibidos explicitamente como **valores de referência de mão de obra**, nunca como orçamento definitivo.
- Mão de obra e materiais estimados devem ser registrados separadamente.
- Não existe backend nem sincronização em nuvem nesta versão estática; os dados permanecem no navegador em modo demonstração local.
- O material original do Electron permanece preservado em `referencias/Electron/` apenas para consulta histórica e evolução futura.
