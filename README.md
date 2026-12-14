# Minerva — Monitoramento Industrial & Inteligência de Sensores

![Status](https://img.shields.io/badge/Status-Online-16a34a?style=flat-square)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Ativo-1e3a8a?style=flat-square)
![Stack](https://img.shields.io/badge/Stack-HTML%20%7C%20CSS%20%7C%20JS-0f2942?style=flat-square)

Plataforma web para acompanhamento em tempo real de sensores industriais simulados (**Temperatura, Posicionamento, NA, NF, Indutivo, Capacitivo, PNP e NPN**) em empresas clientes pelo Brasil, com cálculo logístico a partir da matriz da Minerva em **São Caetano do Sul (Rua Niterói)**.

🔗 **Acesse agora:** [pedromigu-el.github.io/minerva-monitoramento](https://pedromigu-el.github.io/minerva-monitoramento/)  
📦 **Repositório:** [github.com/pedromigu-el/minerva-monitoramento](https://github.com/pedromigu-el/minerva-monitoramento)

---

## Principais Funcionalidades

| Módulo | Descrição |
| :--- | :--- |
| **Autenticação & RBAC** | Login e Cadastro (`index.html`) com validação e perfis **Minerva (Admin)** e **Cliente**. |
| **Mapa do Brasil** | Visualização geográfica das empresas parceiras com pinos coloridos por status e contagem de KPIs. |
| **Monitoramento (Drill-down)** | Navegação **Empresa → Máquinas/Setores → Sensores → Detalhe** com gráfico Canvas em tempo real. |
| **Semáforo de Sensores** | 🟢 **Normal** &bull; 🟡 **Ponto de Atenção** &bull; 🔴 **Criticidade** (com alerta pulsante e notificação *toast*). |
| **Chamados (OS) & Kanban** | Abertura de Ordens de Serviço com quadro **Aberta → Em Deslocamento → Resolvida** e cálculo de rota. |
| **Logística & Distância** | Distância, tempo estimado e consumo de combustível saindo da Rua Niterói, São Caetano do Sul - SP. |
| **Gestão (CRUD) & Notion** | Criar, consultar, editar e excluir empresas no `localStorage` + exportação CSV/JSON na aba **Notion Sync**. |

---

## Capturas de Tela

| Tela | Visualização |
| :--- | :--- |
| **Login** | ![Login](Prints/Login.png) |
| **Mapa do Brasil** | ![Mapa do Brasil](Prints/Mapas.png) |
| **Sensor Crítico** | ![Sensor Crítico](Prints/Sensor%20Critico.png) |
| **Veículo da Frota** | ![Carro](Prints/Carro.png) |

---

## Veículo Padrão da Frota (Cálculo Logístico)

**Fiat Strada Endurance Cabine Plus 1.3 MT 2027**
- **Consumo urbano:** `9,1–9,3 km/l` (etanol) | `13,0–13,1 km/l` (gasolina)
- **Consumo rodoviário:** `10,0–10,1 km/l` (etanol) | `14,2–14,7 km/l` (gasolina)

---

## Limites da demonstração

Este projeto é uma demonstração estática. Contas, sessão e dados ficam no `localStorage` do navegador; isso não oferece autenticação ou autorização segura para produção. O cadastro público cria apenas usuários de cliente. Não use dados reais nem confie no perfil do navegador como controle de acesso.

---

## Estrutura do Projeto

```text
Minerva/
├── index.html          # Login e Cadastro (RBAC)
├── dashboard.html      # Painel principal com 6 abas
├── css/
│   └── styles.css      # Identidade visual (branco e azul escuro) + responsivo
├── js/
│   ├── auth.js         # Validação de login, cadastro e sessão
│   ├── data.js         # Empresas fictícias, sensores e specs do veículo
│   └── app.js          # Mapa, drill-down, Canvas, Kanban OS, logística e CRUD
└── README.md
```
