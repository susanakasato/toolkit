---
sidebar_position: 2
title: Primeiros 30 dias em projeto MTA
sidebar_label: Primeiros 30 dias
---

# Primeiros 30 dias em projeto MTA

> **Quando usar este guia:** Você acabou de ser alocado em um projeto novo. Quer um roadmap concreto pras primeiras 4 semanas, evitando ficar "patinando" sem entregar valor visível.
>
> **O que este guia resolve:** A ansiedade de não saber se está priorizando certo nas semanas iniciais — e o risco de chegar na semana 4 sem ter avançado em nada concreto.

## Filosofia: descoberta antes de construção

A tentação maior nas primeiras semanas é começar a "fazer alguma coisa" — escrever SQL, criar pipeline, modelar tabela. Resista.

**A primeira metade do projeto é entendimento. A segunda é entrega.** Em projetos de 16 semanas (4 meses), as primeiras 4 são quase 100% descoberta e alinhamento.

Engenheiro que pula descoberta retrabalha tudo depois. É inevitável.

---

## Semana 1: Contexto e stakeholders

**Objetivo:** Entender quem é quem, o que cada um espera, e qual é o problema real.

### Atividades

| Dia | Atividade | Saída |
|-----|-----------|-------|
| 1 | Kickoff com sponsor/PO | Entendimento do "porquê" do projeto |
| 2 | Mapeamento de stakeholders | Lista de quem é quem, papel, expectativa |
| 2-3 | Pedido de acessos (TODOS de uma vez) | Tickets abertos, prazo estimado |
| 3-4 | Reuniões 1:1 com stakeholders-chave | Entendimento de cada perspectiva |
| 5 | Documentação inicial do projeto | `overview.md` preenchido até seção 2 |

### Perguntas para responder ao fim da semana

- Qual é o problema de negócio que justifica esse projeto?
- Quem é o sponsor real (quem aprova orçamento e prioridade)?
- Quem é o usuário final (quem vai usar o output diariamente)?
- Quais áreas do cliente eu preciso engajar?
- Existem tentativas anteriores de MTA? Por que falharam?

### Armadilhas

- ❌ Não entrar em detalhes técnicos antes de entender o problema
- ❌ Não prometer prazos sem ter visto os dados
- ❌ Não assumir que o que o PO disse é toda a verdade — outras áreas têm visão diferente

### Marcos da semana

- [ ] Acessos solicitados (mesmo que ainda não liberados)
- [ ] Mapeamento de stakeholders documentado
- [ ] Problema de negócio escrito em 2-3 frases
- [ ] Próximas reuniões agendadas

---

## Semana 2: Dados e ambiente técnico

**Objetivo:** Mapear onde tudo está, em que estado, e o que falta.

### Atividades

| Dia | Atividade | Saída |
|-----|-----------|-------|
| 1-2 | Inventário de fontes de dados | Tabela de fontes (sistema, nuvem, dono, acesso) |
| 2-3 | Análise exploratória das fontes que já temos acesso | Notas sobre qualidade, volume, granularidade |
| 3-4 | Reunião com TI/área de dados do cliente | Entendimento da infra existente |
| 4-5 | Diagnóstico de tagueamento e UTMs | % de tráfego identificado, gaps |

### Perguntas para responder ao fim da semana

- Onde estão fisicamente os dados de cada fonte?
- Qual o volume e granularidade real (não o que o PO disse, o que os dados mostram)?
- Existe `user_id` consistente entre fontes? Cross-device é viável?
- O tagueamento (UTMs) está padronizado? Quanto cai em "direct/none"?
- Quais fontes têm acesso liberado? Quais estão emperradas burocraticamente?

### Armadilhas

- ❌ Aceitar "temos esses dados" sem ver com os próprios olhos
- ❌ Não validar volume real — projetos morrem por insuficiência de dados
- ❌ Subestimar tempo de aprovação de acessos (3-5 dias é otimista, comum é 2-4 semanas)

### Marcos da semana

- [ ] Inventário completo de fontes documentado
- [ ] Acesso a pelo menos 50% das fontes confirmado
- [ ] Diagnóstico de tagueamento feito
- [ ] Identificação clara de gaps (o que não tem)

---

## Semana 3: Decisão de stack e arquitetura

**Objetivo:** Propor e validar a arquitetura técnica do projeto.

### Atividades

| Dia | Atividade | Saída |
|-----|-----------|-------|
| 1-2 | Análise comparativa de stacks viáveis | Documento com 2-3 opções |
| 2 | Revisão interna com tech lead/par | Refinamento da proposta |
| 3 | Apresentação da proposta de stack ao cliente | Decisão validada |
| 4-5 | Documentação técnica da arquitetura escolhida | Diagrama, justificativas, riscos |

### Perguntas para responder ao fim da semana

- Qual stack vamos usar e por quê?
- Como os dados vão fluir entre fontes e camadas?
- Qual será a frequência de cada pipeline?
- Quais ferramentas adicionais precisamos (dbt, Airflow, etc)?
- Qual o custo operacional estimado?

### Armadilhas

- ❌ Propor stack sem ter explorado os dados
- ❌ Propor stack só baseado no que você sabe usar
- ❌ Não documentar trade-offs — vão ser questionados depois
- ❌ Pular validação com o cliente — implementar e depois descobrir que ele queria outra coisa

### Marcos da semana

- [ ] Documento de proposta de stack finalizado
- [ ] Apresentação feita e validada
- [ ] Arquitetura documentada no `overview.md` do projeto
- [ ] Custos estimados aprovados

---

## Semana 4: Setup e primeiro entregável tangível

**Objetivo:** Construir o esqueleto técnico e entregar **algo concreto** para validação.

### Atividades

| Dia | Atividade | Saída |
|-----|-----------|-------|
| 1-2 | Setup de ambiente (datasets, repos, ferramentas) | Infra básica funcionando |
| 2-3 | Primeiro pipeline: ingestão de 1 fonte simples | Dados de 1 fonte na camada raw |
| 3-4 | Diagnóstico de qualidade dos dados ingeridos | Relatório de "saúde dos dados" |
| 4-5 | Apresentação de status + próximos passos | Alinhamento de expectativas |

### Por que entregar algo na semana 4?

Três motivos:

1. **Mostra progresso concreto** — projetos longos que ficam 3 meses sem entrega visível geram ansiedade no cliente
2. **Valida pressupostos cedo** — só ao processar dados reais você descobre os problemas reais
3. **Quebra a paralisia analítica** — força você a colocar a mão na massa antes de teorizar demais

### O que entregar (escolha pequeno e útil)

Boas opções de "primeira entrega":

- Dashboard simples mostrando volume e distribuição de fontes de tráfego
- Relatório de saúde dos dados (% de UTMs padronizadas, % de identificados, etc.)
- Mapa visual de onde os dados estão e como fluem
- Diagnóstico de gaps (o que falta pra fazer MTA com qualidade)

Más opções (não tente):

- Modelo MTA completo (faltam fases ainda)
- Tabelas modeladas finais (premature)
- Dashboards finais (não tem o dado tratado ainda)

### Armadilhas

- ❌ Tentar entregar coisa demais e estourar prazo
- ❌ Entregar algo "técnico demais" que stakeholder não entende
- ❌ Não comunicar o que ainda falta — gera expectativa errada

### Marcos da semana

- [ ] Ambiente técnico setado
- [ ] Primeira fonte sendo ingerida automaticamente
- [ ] Diagnóstico de qualidade entregue
- [ ] Roadmap das próximas 8-12 semanas alinhado

---

## Sinais de que você está no caminho certo

✅ Stakeholders estão respondendo suas mensagens
✅ Acessos estão sendo liberados (mesmo que devagar)
✅ Você está descobrindo problemas — não escondendo eles
✅ Cliente está atualizando expectativas com base no que você reporta
✅ Você consegue explicar o projeto pra alguém de fora em 5 minutos

## Sinais de que você precisa fazer ajustes

🚨 Cliente sumido depois do kickoff
🚨 Acessos críticos sem prazo de liberação após 2 semanas
🚨 Você não conseguiu falar com nenhuma área "dona" dos dados
🚨 Volume real dos dados é muito menor que o prometido
🚨 Sponsor mudou de prioridade ou trocou de área

Se algum desses sinais aparecer, leve pra liderança/tech lead antes que vire problema crônico.

---

## Adaptações por porte do cliente

### Cliente pequeno/médio
- Semanas podem ser mais curtas (descoberta em 2 semanas)
- Menos áreas envolvidas
- Stack geralmente já está definida

### Cliente grande/enterprise
- Acessos podem levar 4-6 semanas
- Mais reuniões de alinhamento necessárias
- Decisões precisam passar por comitês
- Considere estender descoberta para 6-8 semanas

### Cliente regulado (banco, saúde, telecom)
- LGPD/compliance pode bloquear acessos
- Pode ser necessário trabalhar com dados sintéticos ou amostras
- Aprovações jurídicas entram no caminho crítico

---

## Referências internas

- [Descoberta inicial e decisão de stack](./descoberta-inicial-e-stack)
- [Mapeamento de fontes de dados](./mapeamento-de-fontes)
- [Perguntas para stakeholders](./perguntas-para-stakeholders)
- [Template de projeto MTA](../padroes/template-projeto-mta)
