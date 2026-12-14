# Auditoria técnica — baseline e etapa Codex

Data: 2026-12-14
Branch de trabalho: `codex/minerva-ias-evolution`
Baseline local: `ba5f3e1` (`main`, limpa, alinhada a `origin/main` na inspeção)

## Escopo e evidências

Inspecionados integralmente os HTMLs, JavaScript, README e quatro Skills locais. O repositório contém HTML/CSS/JS estáticos, Leaflet por CDN e persistência no `localStorage`; não há backend, configuração de dependências ou testes no baseline. A branch GitHub Pages não foi verificada no painel. O navegador e o site publicado não foram validados nesta etapa.

## Achados confirmados

| ID | Severidade | Evidência | Estado/ação |
|---|---|---|---|
| SEC-01 | Crítica para produção | `js/auth.js` guarda senhas e sessão em texto no `localStorage`; credenciais de demonstração estão no cliente | Cadastro público deixa de criar perfil Minerva e a conta admin pública padrão foi removida. Frontend segue somente demonstrativo; backend é necessário para autenticação real. |
| SEC-02 | Alta | `js/app.js` interpolava nomes de empresas, sensores e OS em `innerHTML` | Escape de conteúdo dinâmico aplicado aos principais cartões, detalhes e tabelas. Revisar handlers inline ainda presentes. |
| SEC-03 | Alta para produção | Autorização baseada em sessão modificável no navegador | Filtros de interface e OS por empresa reforçados; isto não é autorização confiável. |
| FUN-01 | Média | Indicador de empresas usava contagem global; cliente sem `companyId` recebia todas as empresas | Contagem e fallback passam a usar empresas visíveis; perfil cliente sem empresa vê lista vazia. |
| FUN-02 | Média | Logística era exibida para cliente e consultava empresas globais | Opções e cálculo passam a usar empresas visíveis. |
| OPS-01 | Média | Nome da aba “Notion Sync” e descrições podiam sugerir sincronização efetiva | A implementação existente é exportação CSV/JSON e cópia local, sem sincronização com API. |
| OPS-02 | Média | Logística converte distância em linha reta por fator 1,22 | É uma aproximação demonstrativa; não corresponde a rota ou duração rodoviária verificada. |
| DOC-01 | Alta | Página Notion afirma controles e funções não encontrados neste checkout | Atualização do Notion em andamento; código local é fonte de verdade nesta auditoria. |

## Limitações

Sem backend, não é possível garantir isolamento multiempresa, autenticação, RBAC, retenção, trilha de auditoria ou integridade contra alteração do `localStorage`. Dados de sensores são simulados. Nenhuma conexão a PLC, MQTT, Modbus ou OPC UA foi encontrada. Não foram encontrados testes automatizados no baseline.
