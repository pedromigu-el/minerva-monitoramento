# Minerva — demonstração de monitoramento industrial

Aplicação estática em HTML, CSS e JavaScript para explorar telemetria simulada, empresas fictícias, alertas, ordens de serviço e estimativas logísticas. Leaflet e OpenStreetMap fornecem o mapa.

## Escopo atual

- Painel com clientes, máquinas e sensores fictícios.
- Navegação Empresa → Máquina → Sensor e gráfico de leituras simuladas.
- Cadastro de perfil cliente para demonstração local.
- Gestão de empresas e Kanban de OS no navegador.
- Exportação CSV/JSON compatível com importação manual no Notion.
- Distância aproximada baseada em Haversine multiplicada por fator fixo. Não é rota rodoviária nem previsão de trânsito.

## Segurança e dados

Este repositório é uma demonstração estática. Senhas, sessão, empresas e OS são mantidas no `localStorage`. Qualquer pessoa com acesso ao navegador pode alterar esses dados. Perfil e isolamento de empresas não são controles de segurança. Não use dados industriais, pessoais ou credenciais reais. Uso operacional exige backend, autenticação, autorização no servidor e persistência apropriada.

Todas as leituras são simuladas; não existe integração física com sensores, PLC, MQTT, Modbus ou OPC UA. Exportação Notion não sincroniza dados automaticamente.

## Executar localmente

Requer Python 3 para servir os arquivos estáticos:

```powershell
python -m http.server 8000
```

Abra `http://localhost:8000`. Conta de demonstração: `cliente@metalurgica.com.br` / `123456`.

## Validar

```powershell
node --check js/auth.js
node --check js/data.js
node --check js/app.js
node --test tests/*.test.js
```

## Estrutura

- `index.html`: acesso e cadastro demonstrativo.
- `dashboard.html`: mapa, monitoramento, logística, gestão, OS e exportação.
- `js/data.js`: dados fictícios e parâmetros do veículo.
- `js/auth.js`: login/cadastro locais, sem autenticação segura.
- `js/app.js`: interface e regras de demonstração.
- `.agents/skills/`: contexto do produto e orientações visuais/Notion.
- `docs/`: auditoria, backlog e handoff entre agentes.

## Publicação

O repositório declara GitHub Pages. Verifique a configuração da branch e o site antes de publicar mudanças. A versão hospedada não foi validada nesta revisão.

## Desenvolvimento

Consulte `AGENTS.md`, `docs/backlog.md` e `docs/handoff.md`. Mudanças em segurança e comportamento devem ser acompanhadas de testes e documentação atualizada.

Repositório: https://github.com/pedromigu-el/minerva-monitoramento
Site: https://pedromigu-el.github.io/minerva-monitoramento/
