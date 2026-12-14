---
name: telas-minerva
description: Requisitos das telas, acesso e fluxo operacional do Minerva.
---

A tela de login do site do Minerva deve ser feita em HTML, CSS e JavaScript.

Tela de Log-in:
Tela de login que valida as credenciais do usuário e redireciona para a página inicial do sistema, respeitando o perfil de acesso (Funcionário Minerva com acesso total ou Funcionário de Empresa Cliente com acesso restrito à sua empresa).

Tela de Cadastro:
O sistema deve implementar uma tela de cadastro que receba as seguintes informações do usuário:

Nome completo;
E-mail;
Perfil de acesso (Minerva ou Cliente vinculado a uma empresa);
Senha;
Confirmação de senha;

O sistema deve validar as informações do usuário e encaminhar para a página inicial.

Pelo menos um cadastro completo: criar, consultar, editar e excluir.
Banco de dados no Notion, para que as informações continuem salvas (com aba Notion Sync para configuração de ID e exportação CSV/JSON compatível com o Notion).

Telas de monitoramento:
Quero que a tela inicial seja o mapa do Brasil com um ponto em cada cidade em que temos clientes, onde estará escrito quantas empresas temos como parceiros. Clicando em uma empresa em específico, mostrará todas as máquinas e sensores monitorados daquela empresa, e conforme formos clicando em cada especificação, vai ficando mais específico até chegar a uma tela onde as informações fiquem mais diretas (incluindo gráfico de histórico de leituras e botão para abrir Ordem de Serviço).

Tela de Chamados (OS):
Aba para acompanhamento e resolução de Ordens de Serviço abertas a partir dos sensores, com quadro Kanban de alinhamento de equipes (Aberta, Em Deslocamento e Resolvida), exibindo a distância e o consumo estimado de combustível da frota.

