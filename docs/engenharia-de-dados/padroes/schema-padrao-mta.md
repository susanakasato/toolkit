---
sidebar_position: 3
title: Schema padrão MTA
sidebar_label: Schema padrão
---

# Schema padrão para projetos MTA

> **Para quem é este documento:** Engenheiros de dados modelando as tabelas que sustentam um projeto de Multi-Touch Attribution.
> **O que cobre:** Estrutura de tabelas, campos obrigatórios, tipos de dados e convenções de nomenclatura.
> **O que não cobre:** Arquitetura de pipeline (ver [Arquitetura de referência](./arquitetura-referencia-mta)) e lógica de negócio (ver [Processos de MTA](../processos-mta)).

## 1. Convenções gerais

### 1.1 Nomenclatura

| Tipo de tabela | Prefixo | Exemplo |
|----------------|---------|---------|
| Raw | `raw_` | `raw_appsflyer_events` |
| Staging (curated) | `stg_` | `stg_touchpoints` |
| Dimensão | `dim_` | `dim_channels` |
| Fato | `fact_` | `fact_touchpoints` |
| Mart (consumo) | `mart_` | `mart_attribution_daily` |

**Regras:**
- Tabelas em `snake_case`, plural quando representa coleção (`events`, `users`, `channels`)
- Sem abreviações criativas — preferir `appsflyer_events` a `af_evts`
- Datasets/schemas separados por camada: `raw_mta`, `curated_mta`, `mart_mta`

### 1.2 Tipos de dados

| Conteúdo | Tipo recomendado (BigQuery) | Tipo recomendado (Redshift/Snowflake) |
|----------|------------------------------|----------------------------------------|
| IDs (hashes, UUIDs) | `STRING` | `VARCHAR` |
| Timestamps | `TIMESTAMP` (UTC) | `TIMESTAMP_TZ` |
| Datas | `DATE` | `DATE` |
| Valores monetários | `NUMERIC(18, 4)` | `DECIMAL(18, 4)` |
| Booleanos | `BOOL` | `BOOLEAN` |
| Strings curtas (canal, categoria) | `STRING` | `VARCHAR(100)` |
| JSON aninhado (raw) | `JSON` ou `STRING` | `VARIANT` (SF) / `SUPER` (RS) |

**Sempre armazenar timestamps em UTC.** Conversão para fuso local acontece na camada de visualização, nunca antes.

### 1.3 Campos de auditoria obrigatórios

Toda tabela `stg_`, `fact_` e `mart_` deve ter:

```sql
_ingested_at      TIMESTAMP   -- quando o registro entrou na camada raw
_processed_at     TIMESTAMP   -- quando foi processado para esta camada
_source_system    STRING      -- origem (appsflyer, ga4, google_ads, etc.)
_pipeline_run_id  STRING      -- ID da execução da DAG que gerou o registro
```

**Justificativa:** Sem isso, debug de problemas vira arqueologia. Esses 4 campos resolvem 80% das investigações de "por que esse dado está estranho?".

---

## 2. Modelo de dados de referência

Estrutura mínima recomendada. Adaptar conforme o projeto, mas manter os conceitos centrais.

```
                    ┌─────────────────────┐
                    │   dim_users         │
                    │ - global_id (PK)    │
                    └──────────┬──────────┘
                               │
                ┌──────────────┼──────────────┐
                ▼              ▼              ▼
    ┌─────────────────┐ ┌──────────────┐ ┌──────────────────┐
    │ fact_touchpoints│ │fact_conversions│ │ fact_journey     │
    │ - touchpoint_id │ │ - conversion_id│ │ - journey_id     │
    │ - global_id     │ │ - global_id    │ │ - global_id      │
    │ - event_ts      │ │ - conversion_ts│ │ - path_string    │
    │ - channel_id    │ │ - value        │ │ - first_touch_ts │
    └────────┬────────┘ └──────────────┘ │ - last_touch_ts  │
             │                            │ - touchpoint_ids │
             ▼                            └──────────────────┘
    ┌─────────────────┐
    │ dim_channels    │
    │ - channel_id    │
    │ - channel_name  │
    │ - funnel_stage  │
    │ - is_paid       │
    └─────────────────┘
```

---

## 3. Tabelas de dimensão

### 3.1 `dim_users` — Identidade unificada

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `global_id` | STRING | Sim | Chave mestra de identidade (gerada pelo stitching) |
| `client_ids` | ARRAY\<STRING\> | Sim | Lista de cookies/device IDs vinculados |
| `user_id_crm` | STRING | Não | ID do CRM quando disponível (logado) |
| `email_hash` | STRING | Não | Hash do email (LGPD-compliant) |
| `first_seen_at` | TIMESTAMP | Sim | Primeira vez que o usuário foi visto |
| `last_seen_at` | TIMESTAMP | Sim | Última atividade |
| `is_identified` | BOOL | Sim | TRUE se conseguiu match com user_id |
| `_processed_at` | TIMESTAMP | Sim | Auditoria |

**Atenção:** Nunca armazenar email/CPF/telefone em plaintext. Sempre hash (SHA-256) e seguir LGPD.

### 3.2 `dim_channels` — Canais normalizados

Implementa o **dicionário de UTMs** descrito na fase 1 do processo MTA.

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `channel_id` | STRING | Sim | ID único do canal (ex: `paid_search_google`) |
| `channel_name` | STRING | Sim | Nome legível (ex: "Google Search Paid") |
| `utm_source_raw` | STRING | Sim | Source bruto da UTM |
| `utm_medium_raw` | STRING | Sim | Medium bruto |
| `funnel_stage` | STRING | Sim | `awareness` / `consideration` / `conversion` |
| `is_paid` | BOOL | Sim | Canal pago ou orgânico |
| `is_owned` | BOOL | Sim | Canal próprio (email, push) |
| `match_rule_regex` | STRING | Não | Regex usado para mapear UTMs |
| `active_from` | DATE | Sim | Início da validade da regra |
| `active_to` | DATE | Não | Fim da validade (null = ativa) |

**Padrão crítico:** Manter `_raw` e `_normalized` separados. Permite reclassificar histórico sem perder origem.

### 3.3 `dim_campaigns` — Campanhas

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `campaign_id` | STRING | Sim | ID único da campanha |
| `campaign_name_raw` | STRING | Sim | utm_campaign original |
| `campaign_name_parsed` | STRING | Sim | Nome legível parseado |
| `country` | STRING | Não | Parseado da nomenclatura (ex: "BR") |
| `objective` | STRING | Não | Prospecção, branding, retargeting |
| `platform` | STRING | Sim | Meta, Google, TikTok |
| `start_date` | DATE | Não | Início da campanha |
| `end_date` | DATE | Não | Fim |

---

## 4. Tabelas de fato

### 4.1 `fact_touchpoints` — Eventos de contato

Cada linha = um touchpoint atômico (clique, view, abertura de email).

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `touchpoint_id` | STRING | Sim | UUID único do toque |
| `global_id` | STRING | Sim | FK para `dim_users` |
| `client_id` | STRING | Sim | ID anônimo no momento do toque |
| `event_ts` | TIMESTAMP | Sim | Timestamp do evento em UTC |
| `event_type` | STRING | Sim | `click`, `view`, `email_open`, `app_install` |
| `channel_id` | STRING | Sim | FK para `dim_channels` |
| `campaign_id` | STRING | Não | FK para `dim_campaigns` |
| `utm_source` | STRING | Não | Source bruto |
| `utm_medium` | STRING | Não | Medium bruto |
| `utm_campaign` | STRING | Não | Campaign bruto |
| `referrer` | STRING | Não | URL de origem (quando aplicável) |
| `device_category` | STRING | Não | mobile, desktop, tablet |
| `session_id` | STRING | Não | ID da sessão (quando aplicável) |
| `_ingested_at` | TIMESTAMP | Sim | Auditoria |
| `_source_system` | STRING | Sim | Auditoria |

**Particionamento:** `DATE(event_ts)`
**Clustering:** `global_id`, `channel_id`

### 4.2 `fact_conversions` — Conversões

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `conversion_id` | STRING | Sim | ID único da conversão |
| `global_id` | STRING | Sim | FK para `dim_users` |
| `conversion_ts` | TIMESTAMP | Sim | Timestamp UTC |
| `conversion_type` | STRING | Sim | `purchase`, `lead`, `signup`, etc. |
| `value` | NUMERIC(18,4) | Não | Valor monetário (quando aplicável) |
| `currency` | STRING | Não | ISO 4217 (BRL, USD) |
| `transaction_id` | STRING | Não | ID da transação no sistema de origem |
| `is_first_conversion` | BOOL | Sim | Se é a primeira do usuário |
| `is_cancelled` | BOOL | Sim | Cancelamento/estorno posterior |
| `_ingested_at` | TIMESTAMP | Sim | Auditoria |

**Particionamento:** `DATE(conversion_ts)`
**Atenção:** Atualizar `is_cancelled` quando houver estorno — não deletar registros.

### 4.3 `fact_journey` — Jornadas reconstruídas

Tabela analítica derivada das duas anteriores. Cada linha = uma jornada (convertida ou não).

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `journey_id` | STRING | Sim | UUID |
| `global_id` | STRING | Sim | FK para `dim_users` |
| `conversion_id` | STRING | Não | NULL se jornada não-conversora |
| `first_touch_ts` | TIMESTAMP | Sim | Primeiro toque da janela |
| `last_touch_ts` | TIMESTAMP | Sim | Último toque |
| `conversion_ts` | TIMESTAMP | Não | Quando converteu (se converteu) |
| `path_string` | STRING | Sim | Canais concatenados: `social > search > direct` |
| `path_length` | INT | Sim | Número de toques distintos |
| `time_to_conversion_hours` | NUMERIC | Não | Diff entre primeiro toque e conversão |
| `touchpoint_ids` | ARRAY\<STRING\> | Sim | Lista ordenada de FKs para `fact_touchpoints` |
| `lookback_window_days` | INT | Sim | Janela aplicada na construção |
| `is_converted` | BOOL | Sim | TRUE = conversora |
| `value` | NUMERIC(18,4) | Não | Valor da conversão |

**Particionamento:** `DATE(COALESCE(conversion_ts, last_touch_ts))`
**Clustering:** `is_converted`, `path_length`

---

## 5. Tabelas de mart (consumo)

Tabelas finais consumidas por BI e modelos. Agregadas, otimizadas para leitura.

### 5.1 `mart_attribution_daily`

Crédito atribuído por canal e dia, com múltiplos modelos lado a lado.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `date` | DATE | Dia da conversão |
| `channel_id` | STRING | Canal |
| `conversions_last_click` | NUMERIC | Crédito pelo modelo last-click |
| `conversions_first_click` | NUMERIC | Crédito pelo modelo first-click |
| `conversions_linear` | NUMERIC | Linear |
| `conversions_time_decay` | NUMERIC | Time-decay |
| `conversions_markov` | NUMERIC | Markov (quando disponível) |
| `conversions_shapley` | NUMERIC | Shapley (quando disponível) |
| `revenue_last_click` | NUMERIC | Receita atribuída last-click |
| `revenue_markov` | NUMERIC | Receita atribuída Markov |
| `cost` | NUMERIC | Custo importado da plataforma |
| `cpa_last_click` | NUMERIC | Calculado |
| `cpa_markov` | NUMERIC | Calculado |

**Por que múltiplos modelos na mesma tabela:** Permite comparação direta no dashboard e cálculo do *delta de atribuição* (fase 4 do processo MTA).

### 5.2 `mart_channel_overlap`

Sobreposição entre canais (alimenta diagrama de Venn).

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `date` | DATE | Período de análise |
| `channel_combination` | ARRAY\<STRING\> | Combinação ordenada de canais |
| `unique_users` | INT | Usuários únicos nessa combinação |
| `converters` | INT | Quantos converteram |
| `conversion_rate` | NUMERIC | Taxa |

---

## 6. Regras de qualidade obrigatórias

Toda implementação do schema acima deve incluir, no mínimo, esses testes (via dbt tests, Great Expectations ou SQL custom):

### 6.1 Testes de unicidade
- `dim_users.global_id` único
- `fact_touchpoints.touchpoint_id` único
- `fact_conversions.conversion_id` único

### 6.2 Testes de integridade referencial
- Todo `fact_touchpoints.channel_id` deve existir em `dim_channels`
- Todo `fact_touchpoints.global_id` deve existir em `dim_users`
- Todo `fact_conversions.global_id` deve existir em `dim_users`

### 6.3 Testes de não-nulidade
- Todos os campos marcados como **Obrigatório** acima

### 6.4 Testes de consistência temporal
- `event_ts` não pode ser futuro
- `conversion_ts` não pode ser anterior ao `first_seen_at` do usuário
- `first_touch_ts` ≤ `last_touch_ts` ≤ `conversion_ts`

### 6.5 Testes de domínio
- `event_type` deve estar na lista permitida
- `funnel_stage` em `[awareness, consideration, conversion]`
- `currency` em ISO 4217 válido

---

## 7. Diferenças por nuvem — pontos de atenção

### BigQuery
- Usar `PARTITION BY` na criação da tabela (não dá pra particionar depois sem recriar)
- `CLUSTER BY` no máximo 4 colunas
- Arrays nativos (`ARRAY<STRING>`) funcionam bem
- Custo por bytes lidos — sempre selecionar colunas específicas

### Redshift
- Usar `DISTKEY` para colunas de join frequente (`global_id`)
- `SORTKEY` na coluna temporal (`event_ts`)
- Arrays via tipo `SUPER` (mais limitado que BigQuery)
- Custo por compute, não por query

### Snowflake
- Clustering automático em muitos casos
- Tipo `VARIANT` para JSON aninhado é excelente
- Time-travel built-in (útil pra debug)
- Custo por warehouse + storage

---

## 8. Próximos passos para um projeto novo

1. Decidir stack (ver [Arquitetura de referência](./arquitetura-referencia-mta))
2. Adaptar os schemas acima ao caso específico
3. Documentar as adaptações no `overview.md` do projeto (seção "Modelo de dados")
4. Criar os scripts de DDL (idealmente via dbt)
5. Implementar os testes da seção 6 antes de processar dados em produção
6. Validar com BA se os campos de negócio fazem sentido

---

## 9. Referências internas

- [Arquitetura de referência](./arquitetura-referencia-mta)
- [Template de projeto MTA](./template-projeto-mta)
- [Padrões de qualidade e testes](./qualidade-testes-mta) — *(em construção)*
