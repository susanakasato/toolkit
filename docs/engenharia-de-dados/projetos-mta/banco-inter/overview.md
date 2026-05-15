---
sidebar_position: 1
title: Banco Inter - Overview
sidebar_label: Overview
---

# Banco Inter — Projeto MTA

> **TL;DR:** Projeto piloto da biblioteca de documentação MTA. Preencher conforme avança.

---

## 1. Overview

| Campo | Detalhe |
|-------|---------|
| **Cliente** | Banco Inter |
| **Setor** | Banco / Fintech |
| **Objetivo de negócio** | [A preencher] |
| **Status atual** | Em andamento |
| **Stack principal** | AWS Glue + Trino + AppsFlyer |
| **Modelo de atribuição** | [A preencher] |
| **Responsável atual** | Sara Santana |

---

## 2. Contexto de negócio

### Problema
[A preencher]

### Canais envolvidos
[A preencher]

### Eventos de conversão analisados
[A preencher]

---

## 3. Arquitetura

[A preencher com diagrama]

### Componentes principais
- **Ingestão:** AppsFlyer Pull API
- **Storage:** AWS S3 + Glue Catalog
- **Processamento:** Trino
- **Visualização:** [A preencher]

---

## 4. Fontes de dados

| Fonte | Tabela | Acesso |
|-------|--------|--------|
| AppsFlyer | `glue.marketing_curated.appsflyer_events` | Limitado |

### Restrições conhecidas
- Acesso limitado ao DB
- [Adicionar outras conforme descobrir]

---

## 5. Lógica de atribuição

[A preencher]

---

## 6. Queries e código

[A preencher]

---

## 7. Decisões técnicas

[A preencher conforme decisões forem tomadas]

---

## 8. Lessons learned & gotchas

### Armadilhas conhecidas
- [Adicionar conforme descobre]

---

## 9. Handoff & contatos

[A preencher]

---

## Histórico de atualizações

| Data | Autor | O que mudou |
|------|-------|-------------|
| 2026-05-15 | Sara Santana | Criação do documento (piloto) |
