---
name: objetivo-minerva
description: Explica o sistema Minerva, os sensores monitorados e o cálculo de rota da Strada.
---

# Objetivo do Minerva

**Descrição:** Explica o que é o Minerva, os tipos de sensores monitorados e o cálculo de distância e combustível até os clientes. Usar quando for mexer nas regras do sistema ou nos dados das máquinas.

## Como funciona o sistema
O Minerva é o site de uma startup brasileira que acompanha o monitoramento com sensores simulados de vários tipos de maquinários, como temperatura, posicionamento, NA, NF, indutivos, capacitivos, PNP e NPN.

O site é usado por funcionários do Minerva e por funcionários dos nossos clientes, mostrando as informações das máquinas em tempo real com números simulados, mas condizentes com a realidade.

## Passo a passo das regras
1. Usar empresas fictícias mostrando cidade, nome da máquina e setor onde ela fica na fábrica.
2. Separar o acesso: funcionário do Minerva vê todas as empresas e abas; funcionário do cliente vê apenas a própria empresa.
3. Calcular a distância de carro, o tempo, os litros gastos e o custo estimado em reais (ida e volta, com preço do litro editável) saindo da nossa sede na Rua Niterói, em São Caetano do Sul, até a empresa do cliente, usando os dados do nosso carro:
   - Fiat Strada Endurance Cabine Plus 1.3 MT 2027
   - Consumo urbano: 9,1 km/l a 9,3 km/l (etanol) | 13,0 km/l a 13,1 km/l (gasolina)
   - Consumo rodoviário: 10,0 km/l a 10,1 km/l (etanol) | 14,2 km/l a 14,7 km/l (gasolina)
4. Permitir abrir Ordens de Serviço (OS) já trazendo a rota e o combustível estimado.

## Regras que não podem ser quebradas
- Não inventar outro endereço para a sede nem mudar a tabela de consumo da Strada.
- Não misturar dados de um cliente com outro quando o login for de empresa cliente.
- Não mexer em arquivos que não tenham relação com a mudança pedida.
