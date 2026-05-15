---
sidebar_position: 3
title: Mapeamento de fontes de dados em MTA
sidebar_label: Mapeamento de fontes
---

# Mapeamento de fontes de dados em projetos MTA

> **Quando usar este guia:** Você precisa descobrir quais dados existem, onde estão, em que estado, e como acessá-los. Geralmente nas semanas 1-2 de um projeto novo.
>
> **O que este guia resolve:** A falta de método pra fazer esse mapeamento de forma sistemática — evita descobrir problemas críticos só depois de já ter prometido entrega.

## 1. Por que esse mapeamento é tão crítico

A maior causa de falha em projetos de MTA não é técnica — é insuficiência ou inadequação dos dados. E isso geralmente só é descoberto quando o projeto já está em andamento.

Mapear cedo permite:
- **Renegociar escopo** antes de prometer o impossível
- **Identificar gaps** que precisam ser preenchidos antes do projeto avançar
- **Estimar prazo realista** baseado no que existe, não no que se espera que exista

## 2. As 5 categorias de fontes obrigatórias em MTA

Todo projeto de MTA precisa, no mínimo, de dados destas 5 categorias. Se faltar alguma, o projeto não roda.

### 2.1 Touchpoints (cliques e impressões)

**O que é:** Cada interação do usuário com marketing — cliques em anúncios, aberturas de email, visualizações de vídeo.

**Onde costuma estar:**
- Plataformas de mídia (Google Ads, Meta Ads, TikTok Ads) — via API
- Ferramenta de analytics (GA4, Adobe Analytics, AppsFlyer)
- Ferramenta de email marketing (Salesforce Marketing Cloud, RD Station)
- Ferramentas de push/SMS

**O que verificar:**
- [ ] Tem `user_id` ou `client_id` consistente?
- [ ] Tem `timestamp` preciso?
- [ ] UTMs estão padronizadas?
- [ ] Histórico disponível cobre pelo menos a janela de lookback?

### 2.2 Conversões

**O que é:** O evento de negócio que o projeto vai atribuir — venda, lead, instalação, abertura de conta.

**Onde costuma estar:**
- Sistema transacional (ERP, core bancário, e-commerce)
- CRM
- Ferramenta de analytics (mas com perda)
- Banco de dados próprio da empresa

**O que verificar:**
- [ ] Tem `user_id` ou identificador que conecta com touchpoints?
- [ ] Tem `timestamp` preciso da conversão?
- [ ] Existe distinção entre conversão real e teste/cancelamento?
- [ ] Granularidade é por usuário ou agregada?

**Atenção especial:** Esta é geralmente a fonte mais difícil de acessar. Está em sistemas core, com áreas que não respondem ao projeto de mkt, e com governança rigorosa.

### 2.3 Identidade de usuário

**O que é:** A "ponte" que conecta o usuário anônimo (cookie) ao usuário identificado (CRM).

**Onde costuma estar:**
- CRM
- Sistema de login do site/app
- Tabela de mapeamento dentro do próprio analytics
- Customer Data Platform (CDP) se houver

**O que verificar:**
- [ ] Qual o match rate (% de usuários anônimos que viram identificados)?
- [ ] Existe ID que persiste cross-device?
- [ ] LGPD permite usar email/CPF hasheado pra unificação?
- [ ] Histórico de associações está disponível?

**Sinal vermelho:** Match rate < 20% inviabiliza modelos data-driven em muitos casos. Vale renegociar escopo.

### 2.4 Custo de mídia

**O que é:** Quanto foi investido em cada canal/campanha/dia.

**Onde costuma estar:**
- Plataformas de mídia (API)
- Conectores nativos (BigQuery Data Transfer, etc.)
- Ferramenta de business intelligence interna

**O que verificar:**
- [ ] Custo está em moeda consistente?
- [ ] Granularidade temporal é diária ou maior?
- [ ] Granularidade de canal é compatível com a atribuição que vai ser feita?
- [ ] Cobre todos os canais que serão atribuídos?

### 2.5 Metadados de campanha

**O que é:** Informações descritivas das campanhas — objetivo, criativo, público-alvo, período.

**Onde costuma estar:**
- Dentro das próprias plataformas de mídia
- Planilha de planejamento do time de mkt
- Sistema de gestão de campanhas

**O que verificar:**
- [ ] Nomenclatura de campanha é padronizada?
- [ ] Dá pra parsear objetivo (prospecção vs retargeting) a partir do nome?
- [ ] Existe histórico de mudanças de campanha?

## 3. Template de mapeamento

Use este template como entregável da fase de mapeamento. Documenta no `overview.md` do projeto.

### 3.1 Inventário de fontes

| ID | Tipo | Sistema de origem | Localização técnica | Nuvem | Dono (área) | Volume estimado | Granularidade | Histórico disponível |
|----|------|-------------------|---------------------|-------|-------------|-----------------|---------------|---------------------|
| F01 | Touchpoint | Plataforma de mídia A | API + conector | — | Mkt Performance | 5M/dia | Por evento | 90 dias |
| F02 | Touchpoint | Analytics web | Export para BigQuery | GCP | Digital | 8M/dia | Por sessão | 14 meses |
| F03 | Touchpoint | Analytics mobile | S3 bucket | AWS | Mobile | 10M/dia | Por evento | 24 meses |
| F04 | Conversão | Core transacional | Banco on-prem | — | TI Core | 100k/dia | Por transação | 36 meses |
| F05 | Identidade | CRM | Databricks | Azure | CRM | 5M users | Por usuário | 60 meses |
| F06 | Custo | Plataformas de mídia | API | — | Mkt Performance | — | Diária | 24 meses |

### 3.2 Status de acesso

| ID Fonte | Acesso técnico | Acesso burocrático | Bloqueios | Prazo estimado |
|----------|----------------|---------------------|-----------|----------------|
| F01 | ✅ Liberado | ✅ OK | — | Pronto |
| F02 | ⏳ Aguardando IAM | ✅ OK | TI demorando | 1 semana |
| F03 | ❌ Sem acesso | ⏳ Em comitê | LGPD avaliando | 3-4 semanas |
| F04 | ❌ Sem acesso | ❌ Sem aprovação | Área não engajou | Indefinido 🚨 |
| F05 | ⏳ Aguardando | ⏳ Em revisão | Workspace separado | 2 semanas |
| F06 | ✅ Liberado | ✅ OK | — | Pronto |

### 3.3 Diagnóstico de qualidade (após primeiro acesso)

Para cada fonte com acesso liberado, documente:

| ID Fonte | Volume real vs esperado | % UTMs padronizadas | % com user_id | Anomalias identificadas |
|----------|-------------------------|---------------------|---------------|-------------------------|
| F01 | ✅ Conforme | 80% | 5% (só logados) | Direct/none 25% (alto) |
| F02 | ⚠️ 60% do esperado | 90% | 15% | Faltam eventos de checkout |
| F06 | ✅ Conforme | — | — | OK |

## 4. Perguntas-chave para cada tipo de fonte

### Para touchpoints

- Como os UTMs são gerados? Manual, automatizado, ambos?
- Existe documentação de taxonomia?
- Qual a frequência de exportação da fonte para nosso ambiente?
- Existem touchpoints offline (loja física, call center) que precisam entrar?
- Como é tratado o caso de dark social (link compartilhado em WhatsApp)?

### Para conversões

- Qual o evento exato que vamos chamar de "conversão"?
- Existem múltiplos tipos de conversão? (Lead, cadastro, primeira compra, recompra)
- Como tratamos cancelamentos e estornos?
- O `user_id` da conversão é o mesmo do CRM ou do analytics?
- Qual a latência entre o evento e estar disponível em base?

### Para identidade

- Quando o usuário é "vinculado" ao identificado? No login? No cadastro?
- Como funciona o cross-device? Tem ID compartilhado?
- Existe Customer Data Platform (CDP) ou é resolvido via SQL custom?
- Qual o match rate histórico entre anônimo e identificado?
- LGPD permite que tipo de unificação?

### Para custo

- Os dados de custo vêm via API ou planilha manual?
- Existe granularidade abaixo de campanha (ad set, criativo)?
- A moeda já está convertida ou precisa de FX?
- Tem custos não-mídia que precisam entrar (afiliados, influenciadores)?

### Para metadados

- A nomenclatura de campanha segue padrão? Quem garante?
- Existe documentação do que cada sigla significa?
- Quem aprova mudanças na nomenclatura?

## 5. Padrões de problemas comuns

### Problema: dados de conversão fora do controle do projeto

**Sintoma:** Conversões estão em sistema core, controlado por área que não engajou no projeto.

**Risco:** Sem conversões, não há MTA. É a fonte mais crítica.

**Mitigações:**
- Escalar pro sponsor antes da semana 2 — quanto mais cedo, melhor
- Avaliar se conversões podem vir via export periódico (não acesso direto)
- Considerar usar conversões de analytics como proxy (com avisos sobre acurácia)

### Problema: identidade fragmentada

**Sintoma:** Cada sistema tem seu próprio ID. Não tem chave de união.

**Risco:** Cross-device fica impossível. Modelos data-driven perdem qualidade.

**Mitigações:**
- Limitar escopo a "apenas usuários logados" (com avisos sobre representatividade)
- Propor implementação de tracking de `user_id` como parte do projeto
- Aceitar identidade probabilística com margem de erro documentada

### Problema: tagueamento ruim

**Sintoma:** > 30% de "direct/none", UTMs inconsistentes.

**Risco:** Não dá pra atribuir corretamente o que não tá taggeado.

**Mitigações:**
- Aplicar dicionário retroativo via regex (fase 1 do processo MTA)
- Limitar análise apenas aos canais bem taggeados
- Negociar projeto de governança de UTMs antes de MTA

### Problema: dados em nuvens diferentes

**Sintoma:** Touchpoints em GCP, conversões em Azure, identidade em AWS.

**Risco:** Movimentação de dados cara e lenta. Federated queries são limitadas.

**Mitigações:**
- Centralizar em uma nuvem (a com maior volume)
- Usar federated queries onde possível (BigQuery Omni, Athena Federation)
- Aceitar latência maior nos pipelines

### Problema: volume insuficiente

**Sintoma:** Cliente tem menos de 600 conversões/mês.

**Risco:** Modelos algorítmicos (Markov, Shapley) não têm significância estatística.

**Mitigações:**
- Usar modelos heurísticos (linear, time-decay)
- Renegociar escopo de "data-driven" pra "comparativo entre modelos"
- Ajustar expectativa do cliente

## 6. Entregável final desta fase

Ao fim do mapeamento, você deve ter produzido:

1. **Inventário completo** (template 3.1 preenchido)
2. **Status de acessos** (template 3.2 preenchido)
3. **Diagnóstico de qualidade** (template 3.3 preenchido pras fontes acessíveis)
4. **Lista de gaps** identificados, com criticidade
5. **Plano de mitigação** dos problemas críticos
6. **Recomendação de escopo** revisada se necessário

Esse documento vira a base pra todas as decisões subsequentes — stack, modelagem, prazos.

---

## Referências internas

- [Descoberta inicial e decisão de stack](./descoberta-inicial-e-stack)
- [Primeiros 30 dias](./primeiros-30-dias)
- [Perguntas para stakeholders](./perguntas-para-stakeholders)
- [Schema padrão MTA](../padroes/schema-padrao-mta)
