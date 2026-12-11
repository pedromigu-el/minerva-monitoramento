# Telas e Fluxos do Minerva

## 1. Tela de Login e Cadastro (`index.html`)
- Desenvolvida em HTML, CSS e JavaScript com validação de campos e mensagens de erro claras.
- **Login**: valida e-mail e senha, iniciando sessão com perfil de acesso (RBAC).
- **Cadastro**: recebe **Nome completo**, **E-mail**, **Perfil de acesso** (Funcionário Minerva com acesso total ou Funcionário de Empresa Cliente vinculado a uma empresa), **Senha** e **Confirmação de senha**.

## 2. Mapa & Clientes (Tela Inicial)
- Painel com 4 indicadores principais: **Empresas Parceiras**, **Máquinas Monitoradas**, **Sensores Ativos** e **Alertas Críticos**.
- Mapa do Brasil com pinos estilo Google Maps e cards de empresas abaixo com *badges* alinhados pelo topo e pluralização correta (`1 máquina monitorada` / `2 máquinas monitoradas`).

## 3. Monitoramento em Tempo Real (Drill-down)
- Navegação progressiva: **Empresa → Máquinas e Setores → Sensores → Detalhe do Sensor**.
- Filtro rápido por **Status** (`Todos`, `Criticidade`, `Atenção`, `Normal`) e seletor de empresa.
- Atualização inteligente no `setInterval` (atualiza apenas leitura, *badge* e gráfico Canvas no detalhe do sensor, sem reconstruir o DOM).
- Botões para **Abrir Ordem de Serviço (OS)** (com prevenção de OS duplicada) e **Simular Falha / Normalizar Leitura**.

## 4. Chamados (OS) — Quadro Kanban
- Quadro estilo Monday.com com 3 colunas: **Aberta → Em Deslocamento → Resolvida**, exibindo rota e consumo estimado de combustível da frota.

## 5. Logística & Distância
- Cálculo de distância, tempo de viagem e consumo/custo de combustível (gasolina e etanol) saindo da **Rua Niterói, São Caetano do Sul - SP** com os dados do **Fiat Strada Endurance Cabine Plus 1.3 MT 2027**.

## 6. Gestão de Empresas (CRUD) e Notion Sync
- **CRUD completo** (criar, consultar, editar e excluir empresas) com validação de coordenadas do Brasil e persistência em `localStorage`.
- **Notion Sync**: configuração de ID do Database e exportação em **CSV** e **JSON** compatíveis com o Notion.
