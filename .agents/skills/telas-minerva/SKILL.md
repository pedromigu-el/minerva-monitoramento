---
name: telas-minerva
description: Descreve as telas principais do site Minerva (login, cadastro, mapa, monitoramento, chamados e empresas).
---

# Telas do Minerva

**Descrição:** Descreve as telas principais do site (login, cadastro, mapa, monitoramento, chamados e cadastro de empresas). Usar quando for criar ou ajustar alguma tela.

## Passo a passo das telas
1. **Login:** feito em HTML, CSS e JavaScript, validando e-mail e senha e levando para o painel conforme o perfil (funcionário Minerva ou cliente).
2. **Cadastro:** recebe nome completo, e-mail, perfil de acesso (Minerva ou cliente vinculado a uma empresa), senha e confirmação de senha, valida os campos e já entra no sistema.
3. **Tela inicial (Mapa):** mostra o mapa do Brasil com os pinos coloridos por status em cada cidade onde temos clientes e a quantidade de empresas parceiras. Clicando na empresa, abre as máquinas dela, depois os sensores e por fim a tela com os detalhes diretos, gráfico, botão para abrir OS e botão de "Simular Falha" / "Normalizar Leitura" para testar alarmes na hora.
4. **Monitoramento:** para o perfil da Minerva, deixar um seletor rápido no topo para trocar de empresa sem precisar voltar ao mapa.
5. **Chamados (OS):** aba para acompanhar e resolver as Ordens de Serviço em quadro Kanban (Aberta, Em Deslocamento e Resolvida), mostrando distância e combustível.
6. **Empresas:** cadastro completo (criar, consultar, editar e excluir) com validação de nome, cidade e coordenadas, salvo no navegador, junto com a aba Notion Sync para exportar os dados.

## Regras que não podem ser quebradas
- Manter o projeto em HTML, CSS e JavaScript puro, sem adicionar frameworks.
- Não quebrar o fluxo de login nem perder os dados salvos no navegador.
- Sempre mostrar mensagem de erro clara quando algum campo obrigatório estiver inválido.
