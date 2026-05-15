---
sidebar_position: 2
title: Arquitetura de referência - MTA
sidebar_label: Arquitetura de referência
---

# Arquitetura de referência para projetos MTA

> **Para quem é este documento:** Engenheiros de dados iniciando ou atuando em projetos de Multi-Touch Attribution.
> **O que cobre:** Padrões de arquitetura, escolhas de stack por cenário e fluxo de dados de ponta a ponta.
> **O que não cobre:** Lógica de negócio do MTA (ver [Processos de MTA](../processos-mta)) e schemas de tabelas (ver [Schema padrão MTA](./schema-padrao-mta)).

## 1. Camadas obrigatórias da arquitetura

Todo projeto de MTA, independente da nuvem, deve ter as seguintes camadas:

| Camada | Responsabilidade | Exemplos de tecnologia |
|--------|------------------|------------------------|
| **Ingestão** | Extrair dados das fontes externas (mídia, analytics, CRM) | Cloud Functions, Lambda, Airbyte, Fivetran, APIs nativas |
| **Raw (bronze)** | Armazenar dados brutos, sem transformação, com histórico | BigQuery, S3, GCS, ADLS |
| **Curated (silver)** | Dados limpos, normalizados, deduplicados | BigQuery, Redshift, Snowflake |
| **Modeled (gold)** | Tabelas analíticas — jornadas, atribuição, dimensões | BigQuery, Redshift, Snowflake |
| **Serving** | Consumo por BI, modelo estatístico, exportação | Looker Studio, Power BI, Trino |
| **Orquestração** | Coordenar execução, dependências e schedule | Cloud Composer, Airflow, Cloud Scheduler |
| **Observabilidade** | Monitorar qualidade, custo e SLAs | dbt tests, Great Expectations, Cloud Monitoring |

**Regra geral:** Cada camada só lê da camada imediatamente anterior. Não pular camadas (ex: serving lendo de raw direto).

---

## 2. Diagrama de referência

```
┌─────────────────────────────────────────────────────────────────┐
│                         FONTES EXTERNAS                          │
│   AppsFlyer  │  Google Ads  │  Meta Ads  │  GA4  │  CRM  │ ...  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  INGESTÃO  (Cloud Functions / Lambda / Airbyte / nativo)        │
│  - Pull APIs em batch (diário) ou streaming (eventos)           │
│  - Retry, backoff, idempotência                                  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  RAW LAYER  (BigQuery / S3+Glue / Snowflake raw)                │
│  - Estrutura espelhada da fonte                                  │
│  - Particionado por data de ingestão                             │
│  - Imutável, append-only                                         │
└────────────────────────────┬────────────────────────────────────┘
                             │  (transformação SQL / dbt)
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  CURATED LAYER                                                   │
│  - Normalização de UTMs via dicionário                           │
│  - Conversão de timezone, deduplicação, validação                │
│  - User stitching (cookie → user_id → global_id)                 │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  MODELED LAYER                                                   │
│  - fact_touchpoints (eventos atômicos)                           │
│  - fact_conversions (conversões com valor)                       │
│  - fact_journey (caminhos concatenados)                          │
│  - dim_channels, dim_users, dim_campaigns                        │
└────────────────────────────┬────────────────────────────────────┘
                             │
                ┌────────────┴───────────┐
                ▼                        ▼
┌─────────────────────┐      ┌──────────────────────────┐
│  MODELO ESTATÍSTICO │      │  SERVING / VISUALIZAÇÃO  │
│  (Markov / Shapley) │      │  Looker, Power BI, BI    │
│  Python / R / dbt   │      │                          │
└─────────────────────┘      └──────────────────────────┘
```

---

## 3. Stacks de referência por cenário

A escolha não é puramente técnica — depende do ambiente do cliente e do que ele já paga. Três cenários comuns:

### 3.1 Cenário GCP-native (recomendado quando GA4 é a fonte primária)

| Camada | Tecnologia | Justificativa |
|--------|-----------|---------------|
| Ingestão | Cloud Functions + Cloud Scheduler | Serverless, custo baixo para batches diários |
| Raw | BigQuery (dataset `raw_*`) | GA4 export nativo, sem ETL |
| Transformação | dbt + BigQuery | SQL-first, versionado, testável |
| Orquestração | Cloud Composer (Airflow) | Padrão de mercado, integra bem com GCP |
| Modelagem estatística | Vertex AI Workbench / Cloud Run | Python para Markov/Shapley |
| Visualização | Looker Studio | Integração nativa, custo zero |
| Observabilidade | dbt tests + Cloud Monitoring | Cobertura mínima de qualidade |

**Quando usar:** Cliente já tem GA4 + BigQuery; volume médio (< 10M eventos/dia).

### 3.2 Cenário AWS-native (recomendado quando dados vêm de AppsFlyer/S3)

| Camada | Tecnologia | Justificativa |
|--------|-----------|---------------|
| Ingestão | Lambda + EventBridge ou AppsFlyer Pull API | Eventos chegam em S3 |
| Raw | S3 + Glue Catalog | Data lake barato, schema-on-read |
| Transformação | Glue Jobs (PySpark) ou Trino + dbt | Trino para queries ad-hoc, Glue para pipelines |
| Orquestração | Step Functions ou MWAA (Airflow gerenciado) | Step Functions para fluxos simples |
| Modelagem estatística | SageMaker ou EC2 | Python para Markov/Shapley |
| Visualização | QuickSight ou Power BI via conector | Depende do que o cliente já usa |
| Observabilidade | CloudWatch + Great Expectations | Logs e qualidade |

**Quando usar:** Cliente já tem AppsFlyer integrado com S3 (caso comum em mobile/bancos).

### 3.3 Cenário multicloud (AWS + GCP ou Azure + GCP)

Comum quando o cliente tem analytics em GCP (GA4) mas dados transacionais em AWS/Azure.

**Padrão recomendado:**
- Manter dados na nuvem de origem (não mover sem necessidade)
- Usar **federated queries** (BigQuery Omni, Trino, Athena) para joins cross-cloud
- Centralizar a camada `modeled` em UMA nuvem (a que tem maior volume)
- Exportar resultado final para a nuvem onde fica o BI

**Quando NÃO usar:** Se o volume cross-cloud justificar custo de egress significativo, migrar para uma nuvem só.

---

## 4. Padrão de orquestração

### 4.1 Frequência por tipo de pipeline

| Pipeline | Frequência recomendada | Latência aceitável |
|----------|------------------------|---------------------|
| Ingestão de mídia (Google/Meta/TikTok) | Diária (D+1, 8h) | 24h |
| Ingestão AppsFlyer (eventos) | Horária ou diária | 1-24h |
| Ingestão GA4 export | Diária (depende do export) | 24-48h |
| Normalização UTMs + curated | Diária, após ingestão | 24h |
| Construção de jornadas | Diária | 24-48h |
| Modelo estatístico (Markov/Shapley) | Semanal ou quinzenal | 7-15 dias |
| Dashboards | Diária ou near-real-time | Depende do KPI |

**Justificativa:** MTA não é caso de uso real-time. Dados de mídia das próprias plataformas têm D+1 de defasagem. Pipelines mais frequentes que isso geralmente são desperdício de custo.

### 4.2 Estrutura mínima de DAG (Airflow/Composer)

Toda DAG de MTA deve ter no mínimo essas tasks, na ordem:

```
1. validate_sources          → checa se fontes externas estão disponíveis
2. ingest_<fonte>            → extrai dados (uma task por fonte)
3. validate_raw              → testes de schema e completude
4. transform_curated         → normalização e limpeza
5. validate_curated          → testes de qualidade
6. user_stitching            → unificação de identidade
7. build_journeys            → construção de caminhos
8. validate_journeys         → testes de consistência
9. notify_success / failure  → alerta para o time
```

**Regras:**
- Cada task deve ser **idempotente** (rodar de novo não duplica dados)
- Falhas críticas (validate_*) devem **abortar** a DAG, não passar adiante
- Retry automático apenas em tasks de ingestão (falhas de rede)
- Alertas de falha vão para canal Slack específico do projeto

---

## 5. Padrão de armazenamento

### 5.1 Particionamento

| Tabela | Coluna de partição | Granularidade |
|--------|-------------------|---------------|
| Tabelas raw | `ingestion_date` | Diária |
| Tabelas de eventos (touchpoints) | `event_date` | Diária |
| Tabelas de conversões | `conversion_date` | Diária |
| Tabelas de jornada | `conversion_date` | Diária |
| Dimensões (small) | Sem partição | — |

**Justificativa:** Particionamento por data reduz custo de query drasticamente (BigQuery cobra por dados escaneados). Sem particionamento, queries varrem TB de dados desnecessariamente.

### 5.2 Clustering (BigQuery) / Sort Keys (Redshift)

Adicionar clustering por colunas usadas em filtros frequentes:
- `global_id` (lookup de usuário)
- `channel_normalized` (agregações por canal)
- `client_id` (identidade anônima)

### 5.3 Retenção

| Camada | Retenção sugerida | Motivo |
|--------|-------------------|--------|
| Raw | 12-24 meses | Reprocessamento histórico, auditoria |
| Curated | 24 meses | Análises retroativas |
| Modeled | 36 meses | Comparação ano a ano |
| Logs de pipeline | 90 dias | Debug recente apenas |

**Atenção:** Cliente pode ter requisitos de LGPD que reduzem retenção. Validar com legal antes de definir.

---

## 6. Custos: armadilhas comuns

Projetos de MTA podem ter custos explosivos se mal arquitetados. Pontos de atenção:

| Armadilha | Impacto | Como evitar |
|-----------|---------|-------------|
| Query sem partição em tabela de eventos | Pode varrer TB → centenas de dólares por query | Sempre filtrar por coluna de partição |
| `SELECT *` em tabela de jornadas | Custo proporcional ao tamanho da tabela | Selecionar apenas colunas necessárias |
| dbt rodando full-refresh diário | Custo de transformação alto | Usar incrementalidade onde possível |
| Cross-cloud queries frequentes | Egress fees significativos | Materializar tabelas na nuvem destino |
| Modelo Markov rodando em BigQuery via UDF | Lento e caro | Rodar em Python fora do warehouse |
| Pipelines hourly desnecessários | Custo de orquestração + compute | Frequência diária na maioria dos casos |

**Recomendação:** Configurar billing alerts no primeiro dia. Acompanhar custo por projeto/dataset semanalmente.

---

## 7. Decisões que sempre devem ser documentadas

Antes de iniciar a implementação, documentar no `overview.md` do projeto:

- [ ] **Stack escolhido** (cenário 3.1, 3.2, 3.3 ou híbrido)
- [ ] **Fontes de dados confirmadas** e tipo de ingestão (batch/streaming)
- [ ] **Janela de lookback** (impacta volume e estrutura das tabelas de jornada)
- [ ] **Frequência de cada pipeline**
- [ ] **Estratégia de user stitching** (que IDs estão disponíveis)
- [ ] **Modelo estatístico planejado** (Markov, Shapley, heurístico)
- [ ] **Ferramenta de BI** que vai consumir
- [ ] **Estimativa de custo mensal**
- [ ] **Quem é responsável por cada camada**

Sem isso, a arquitetura vira "o que cada um achou melhor no dia" — e fica impossível justificar decisões no futuro.

---

## 8. Referências internas

- [Schema padrão MTA](./schema-padrao-mta) — modelo de dados detalhado
- [Padrões de qualidade e testes](./qualidade-testes-mta) — *(em construção)*
- [Padrões de observabilidade](./observabilidade-mta) — *(em construção)*
- [Template de projeto MTA](./template-projeto-mta) — onde preencher as decisões acima
