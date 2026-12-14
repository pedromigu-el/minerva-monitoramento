# Minerva: instruções para agentes

## Projeto e estado

Aplicação estática em HTML, CSS e JavaScript puro, publicada pelo GitHub Pages. Os dados são fictícios e persistem no `localStorage`. O login e o controle de perfil são demonstrações no navegador, não controles de segurança de produção.

## Prioridades

1. Segurança e integridade dos dados.
2. Correção funcional e isolamento de dados na interface.
3. Confiabilidade da telemetria simulada.
4. Arquitetura, experiência e performance.

## Regras de trabalho

- Leia `docs/handoff.md`, `docs/audit/technical-audit.md` e as Skills em `.agents/skills/` antes de mudanças amplas.
- Preserve o escopo estático e a publicação atual, a menos que uma decisão arquitetural documentada autorize mudança.
- Nunca descreva simulação como telemetria física, Haversine como rota real, exportação como sincronização ou autenticação frontend como segura.
- Escape dados dinâmicos antes de montar HTML. Não use entradas de usuário em atributos executáveis.
- Trate o perfil e o `localStorage` como dados controláveis pelo usuário. Isolamento real exige backend.
- Não inclua segredos nem dados industriais ou pessoais reais.
- Mantenha Skills com frontmatter YAML no início e conteúdo específico, sem duplicar este arquivo.

## Execução e validação

- Aplicação: sirva a raiz com `python -m http.server 8000` e abra `http://localhost:8000`.
- Sintaxe: `node --check js/auth.js`, `node --check js/data.js`, `node --check js/app.js`.
- Regressões: `node --test tests/*.test.js`.
- Não declare validação visual sem testar no navegador e dimensões responsivas.

## Git e continuidade

- Use branches de trabalho descritivas, commits pequenos e Conventional Commits.
- Confira `git status`, diff e segredos antes de commit/push. Não reescreva histórico nem faça force push.
- Atualize `docs/handoff.md` ao concluir uma etapa e leia `docs/antigravity-resume.md` ao retomar em outro agente.
- O estado autoritativo é o código e Git; Notion pode estar desatualizado e precisa de verificação.
