---
sidebar_position: 1
title: Template de projeto MTA
sidebar_label: Template de projeto
---

# Template padrão para documentação de projetos MTA

> Este template deve ser copiado para cada novo projeto MTA. Preencha as seções conforme o projeto avança. Não trave em seções sem informação — use placeholders e atualize depois.

---

## 1. Overview

| Campo | Detalhe |
|-------|---------|
| **Cliente** | [Nome] |
| **Setor** | [Banco / Varejo / E-commerce / etc.] |
| **Objetivo de negócio** | [O que o cliente quer responder com MTA?] |
| **Status atual** | [Em andamento / Concluído / Pausado] |
| **Stack principal** | [Ex: AWS Glue + Trino + AppsFlyer] |
| **Modelo de atribuição** | [Ex: Last-click + Linear comparativo] |
| **Sprint/fase atual** | [Ex: Fase 2 - Journey mapping] |
| **Responsável atual** | [Nome] |
| **Início do projeto** | [AAAA-MM-DD] |

---

## 2. Contexto de negócio

### Problema
Descreva o problema de atribuição que o cliente enfrenta.

### Canais envolvidos
- [ ] Google Ads
- [ ] Meta Ads
- [ ] TikTok Ads
- [ ] Orgânico
- [ ] Email
- [ ] Outros: ___

### Eventos de conversão analisados
- Ex: `install`, `account_opened`, `first_transaction`

### Stakeholders
| Nome | Papel | Time |
|------|-------|------|
| [Nome] | PO do cliente | [Cliente] |
| [Nome] | Tech Lead | DP6 |

---

## 3. Arquitetura

### Diagrama
*Inserir diagrama (Mermaid, draw.io, ou imagem).*

### Componentes
- **Ingestão:** [ferramenta + frequência]
- **Storage:** [datasets/buckets]
- **Processamento:** [Dataflow / dbt / Trino / etc.]
- **Orquestração:** [Composer / Cloud Scheduler / etc.]
- **Visualização:** [Looker Studio / Power BI / etc.]

---

## 4. Fontes de dados

| Fonte | Tabela/Endpoint | Granularidade | Atualização | Acesso |
|-------|-----------------|---------------|-------------|--------|
| AppsFlyer | `glue.marketing_curated.appsflyer_events` | Evento | Diária | Solicitar via [canal] |

### Restrições e limitações conhecidas
- Ex: Sem acesso a base transacional do cliente
- Ex: API do AppsFlyer com rate limit de X req/min

---

## 5. Lógica de atribuição

### Janelas
- **Click window:** [ex: 7 dias]
- **View window:** [ex: 1 dia]
- **Conversion window pós-install:** [ex: 30 dias]

### Regras de deduplicação
Descrever como jornadas duplicadas são tratadas.

### Tratamento de jornadas
- Como organic é tratado?
- Como touchpoints sem `campaign_id` entram?
- Cross-device é considerado?

---

## 6. Queries e código

### Repositório
- **Git:** [link]
- **Branch principal:** `main`

### Queries-chave
- `journey_mapping.sql` - Constrói jornada completa por usuário
- `first_vs_last_click.sql` - Comparativo entre modelos

---

## 7. Decisões técnicas

> Esta seção é o coração da documentação. Registre **por que** as escolhas foram feitas.

### Decisão 1: [Título]
- **Contexto:** Qual problema precisava ser resolvido
- **Opções consideradas:** A, B, C
- **Escolha:** B
- **Justificativa:** Por quê
- **Trade-offs aceitos:** O que abrimos mão

---

## 8. Lessons learned & gotchas

### O que funcionou bem
- ...

### Armadilhas (avise o próximo!)
- Ex: Tabela X tem timezone em UTC, não BRT — sempre converter

### Débitos técnicos
- [ ] [Descrição] - prioridade [alta/média/baixa]

---

## 9. Handoff & contatos

### Acessos necessários
- [ ] [Sistema] - solicitar via [canal]

### Pontos de contato
| Assunto | Quem procurar | Como |
|---------|---------------|------|
| Dúvidas técnicas | [Nome] | Slack |
| Dúvidas de negócio | [Nome] | Reunião |

---

## Histórico de atualizações

| Data | Autor | O que mudou |
|------|-------|-------------|
| AAAA-MM-DD | [Nome] | Criação do documento |
