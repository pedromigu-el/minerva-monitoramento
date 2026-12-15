# Segurança, Qualidade e Testes do Minerva

## Regras de Segurança
- Nunca publicar senhas reais, tokens, chaves privadas ou dados pessoais no frontend, no GitHub, no GitHub Pages ou no Notion.
- Sanitizar toda inserção dinâmica de texto em HTML usando `window.MinervaCore.escapeHtml` / `escHtml` (ou construir elementos via `document.createElement` e `textContent`, como em `js/electrical.js`).
- Manter o isolamento de perfil (`minerva` vs. `client`): o perfil cliente visualiza apenas a própria empresa no domínio Industrial e não acessa o domínio Elétrica, CRUD, Logística ou Notion Sync.
- Documentar claramente que a autenticação atual (`js/auth.js`) e o armazenamento em `localStorage` são de modo demonstração estático (GitHub Pages) e não substituem autenticação/autorização de servidor (ex.: Supabase Auth + RLS) em produção.

## Chaves Preservadas do `localStorage`
- `minerva_users`
- `minerva_session`
- `minerva_companies_v1`
- `minerva_tickets_v1`
- `minerva_electrical_jobs_v1`
- `minerva_electrical_assets_v1`

## Validação e Testes
- Executar a suíte nativa sem dependências: `node --test tests/minerva.test.js`.
- Verificar sintaxe de todos os arquivos JS: `node --check`.
- Verificar formatação de diff antes de commitar: `git diff --check`.
