# Handoff Minerva — Codex / Antigravity

Atualizado em 2026-12-14. Branch atual: `codex/minerva-ias-evolution`. Baseline: `ba5f3e1`. Commit desta etapa: `HEAD` da branch.

## Estado

Projeto estático (HTML, CSS, JavaScript), Leaflet/OSM via CDN e `localStorage`; publicação pretendida no GitHub Pages. Os quatro Skills do projeto ficam em `.agents/skills/`. O Notion possui uma página “Minerva”, mas seu conteúdo consultado em 2026-12-14 contém alegações de funcionalidades que não existem neste checkout e requer correção.

## Alterações desta etapa

- Conta padrão de administrador removida; cadastro público cria perfil cliente.
- Avisos de modo demonstrativo adicionados ao login e painel.
- Regras de visibilidade para KPI, seleção de empresa e OS reforçadas na interface.
- Escape de HTML aplicado a dados dinâmicos nos componentes principais.
- Auditoria e backlog adicionados em `docs/`.

## Validação

- Aprovados: `node --check` em `js/auth.js`, `js/data.js`, `js/app.js`; `node --test tests/*.test.js` (1 teste); `git diff --check`.
- Revisão visual não concluída: navegador recebeu `ERR_CONNECTION_REFUSED` e `ERR_CONNECTION_TIMED_OUT` ao abrir `localhost:8000`.
- Notion: a gravação da auditoria foi rejeitada pela revisão automática por não considerar estabelecida a propriedade/confiança do destino. Não contornar; manter relatório local.
- Push e PR: registrar o resultado após tentativa.

## Próxima prioridade

Revisar a interpolação remanescente e adicionar testes de regressão para HTML/handlers; testar login, perfil cliente, alertas, OS e exportação. Não considerar isolamento frontend como segurança real.

## Limitações e rollback

Sem backend não há autenticação segura, isolamento multiempresa confiável ou persistência compartilhada. Simulação e distância por fator Haversine são aproximadas. Para rollback desta etapa, reverter apenas commits da branch de trabalho; preservar `main` e evitar reset/force push.
