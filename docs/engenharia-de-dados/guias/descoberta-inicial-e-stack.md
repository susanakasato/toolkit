---
sidebar_position: 1
title: Descoberta inicial e decisão de stack
sidebar_label: Descoberta e decisão de stack
---

# Descoberta inicial e decisão de stack em projetos MTA

> **Quando usar este guia:** Você acabou de ser alocado em um projeto novo de MTA. O cliente é grande, o ambiente é multicloud, e ninguém te entregou uma arquitetura pronta. Cabe a você descobrir, decidir e justificar.
>
> **O que este guia resolve:** A sensação de "por onde começo?" das primeiras semanas, quando tudo é obscuro e cada decisão parece definir o resto do projeto.

## 1. A realidade dos projetos MTA em consultoria

Antes de qualquer coisa, é importante entender o cenário com o qual você vai lidar:

**O cliente raramente tem clareza técnica do que pede.** O briefing geralmente é "queremos entender atribuição multitoque" — o que e como fica por sua conta.

**A stack muitas vezes é decidida pelo engenheiro, não pelo cliente.** Mesmo grandes empresas que têm áreas de TI consolidadas, frequentemente delegam a decisão técnica do projeto pra consultoria. A área de marketing/CRM raramente discute infra.

**Ambiente multicloud é a regra, não exceção.** É comum que diferentes áreas do mesmo cliente usem nuvens diferentes:
- Marketing em GCP (por causa do GA4/BigQuery)
- CRM em Databricks (Azure ou AWS)
- Transacional/Risco em on-premise ou nuvem privada

**A área que te contratou pode não ter governança sobre os dados que você precisa.** Você vai depender de outras áreas — e isso geralmente é o maior bloqueio.

Aceitar essas verdades cedo evita frustração depois.

## 2. As 3 primeiras perguntas (semana 1)

Antes de pensar em qualquer linha de código, responda:

### 2.1 Qual é o problema de negócio real?

"Fazer MTA" não é problema de negócio. O problema real é algo tipo:
- "Não sabemos se o YouTube está dando retorno"
- "Achamos que estamos gastando muito em remarketing"
- "Queremos justificar o orçamento de awareness pro board"

**Como descobrir:** Reunião com o PO/sponsor, perguntando "se o projeto fosse 100% sucesso, o que você apresentaria pro seu chefe?"

**Por que importa:** Define o escopo. Se o problema é só "validar YouTube", você não precisa modelar todos os canais. Reduz escopo, reduz risco.

### 2.2 Quem é o usuário final do output?

Não é a mesma coisa entregar pra:
- **CMO** → precisa de dashboard executivo, modelo defensável, storytelling
- **Gestor de tráfego** → precisa de granularidade por campanha, atualização frequente
- **Time de dados do cliente** → precisa de tabelas modeladas, documentação técnica

**Como descobrir:** Pergunta direta na primeira reunião: "quem vai usar isso no dia a dia?"

### 2.3 O que já existe?

Você quase nunca está começando do zero. Geralmente existe:
- Algum dashboard de mídia (Looker Studio, Power BI)
- GA4 implementado (bem ou mal)
- Pipelines pra extrair dados de mídia (Fivetran, Airbyte, scripts caseiros)
- Tentativa anterior de MTA que não funcionou

**Como descobrir:** Pedir acesso aos dashboards atuais e perguntar "como vocês tomam decisões de mídia hoje?"

**Por que importa:** Evita refazer trabalho. Aproveita pipelines existentes. Identifica o que o cliente espera (e o que detesta).

## 3. Mapeamento de fontes de dados

Após entender o problema, mapear onde os dados estão. Use uma tabela como esta:

| Tipo de dado | Sistema de origem | Nuvem | Quem é dono | Acesso confirmado? | Volume estimado |
|--------------|-------------------|-------|-------------|-------------------|-----------------|
| Cliques de mídia paga | Plataformas (Google, Meta) | — | Mkt | ⏳ | 5M eventos/dia |
| Eventos de app | AppsFlyer/Adjust | AWS S3 | Mkt | ⏳ | 10M eventos/dia |
| Eventos web | GA4 | GCP BigQuery | Digital | ✅ | 8M eventos/dia |
| CRM / usuários | Salesforce / CRM próprio | Azure/Databricks | CRM | ❌ | 5M usuários |
| Conversões transacionais | Core bancário / ERP | On-prem | TI Core | ❌ | 100k/dia |
| Custo de mídia | Plataformas via API | — | Mkt | ⏳ | — |

**Pontos críticos pra investigar:**

- **Acesso técnico:** Você tem credenciais? Em quanto tempo consegue?
- **Acesso burocrático:** Precisa de comitê, LGPD, jurídico? Quanto tempo demora?
- **Granularidade real:** O dado tem `user_id`? Tem `timestamp`? Está parametrizado?
- **Latência:** Atualização real é D+1? D+3? Mensal?
- **Histórico disponível:** Quantos meses pra trás você consegue ler?

### Armadilha comum

Áreas diferentes do mesmo cliente raramente conversam entre si. A área de marketing pode te dizer "temos todos os dados" — mas os dados transacionais que comprovam a conversão estão com outra área, que nem sabe que esse projeto existe.

**Recomendação:** Já na semana 1, peça uma reunião com **todas as áreas envolvidas** (mkt, CRM, TI, dados) simultaneamente. Evita conversas paralelas que se contradizem depois.

## 4. Critérios para decidir a stack

Quando o cliente delega a decisão técnica pra você, use estes critérios em ordem de prioridade:

### Critério 1: Onde os dados já estão

Se 80% dos dados estão em GCP, faça o projeto em GCP. Mover dados entre nuvens é caro (egress fees) e lento.

| Cenário | Recomendação |
|---------|--------------|
| Dados maioritariamente em GCP (GA4, BigQuery) | GCP-native |
| Dados maioritariamente em AWS (S3, AppsFlyer) | AWS-native |
| Dados em Azure/Databricks | Manter Databricks como warehouse |
| Mix real (40/40/20) | Centralizar na nuvem com maior volume |

### Critério 2: O que o cliente já paga

Cliente com licença de Databricks/Snowflake/Fivetran já paga por isso. Usar essas ferramentas reduz fricção de aprovação.

**Pergunta crítica:** "Quais ferramentas vocês já têm contrato? Quais o financeiro aprova facilmente?"

### Critério 3: Expertise do time (interno e cliente)

Se ninguém do cliente sabe Databricks, deixar o projeto em Databricks vira armadilha — quando você sair, ninguém mantém.

**Avaliar:**
- O time interno (consultoria) domina essa stack?
- O time do cliente vai conseguir manter depois?
- Existe alternativa "boa o suficiente" com stack mais comum?

### Critério 4: Custo operacional

Algumas combinações ficam caras de operar:
- BigQuery com queries mal otimizadas em tabelas grandes
- Databricks com cluster sempre ligado
- Cross-cloud com transferência constante de dados

**Avaliar:** Custo mensal estimado vs. orçamento aprovado pro projeto.

### Critério 5: Governança e segurança

Cliente regulado (banco, saúde, telecom) tem restrições de:
- Onde dados podem trafegar
- Quem pode ter acesso
- Quanto tempo dados podem ficar fora do ambiente principal

**Pergunta:** "Existe alguma restrição de dados que eu preciso saber antes de propor arquitetura?"

## 5. Framework de decisão em 5 passos

Sintetizando, antes de propor stack:

```
1. Listar fontes de dados com nuvem de origem
2. Identificar volume e onde está o "centro de gravidade"
3. Listar ferramentas que o cliente já tem licença
4. Validar expertise do time consultor + cliente
5. Estimar custo operacional dos top 2 cenários viáveis
```

**Entregável desta análise:** Um documento de 1-2 páginas chamado **"Proposta de stack"** com:
- 2-3 opções viáveis
- Prós e contras de cada
- Recomendação clara
- Custos estimados
- Riscos identificados

Esse documento deve ser **validado com o cliente antes de qualquer implementação**. Funciona como contrato técnico — se depois mudar, está documentado o motivo.

## 6. Como justificar a decisão

A decisão técnica precisa ser defensável tanto pro cliente quanto internamente. Bons argumentos:

✅ **"Escolhemos X porque 70% dos dados já estão lá, evitando custos de transferência"**
✅ **"Escolhemos Y porque o cliente já tem licença e expertise interna"**
✅ **"Escolhemos Z porque é a stack onde o time da consultoria entrega mais rápido"**

Argumentos a evitar:

❌ "É o que eu sei usar"
❌ "É o que tá na moda"
❌ "O outro projeto fez assim"

A documentação da decisão (e dos motivos) deve ficar no `overview.md` do projeto, seção **"Decisões técnicas"** do template.

## 7. Quando a decisão NÃO é sua

Tem casos em que o cliente já decidiu — geralmente porque tem time de plataforma forte ou política corporativa. Nesses casos:

- **Aceite a stack imposta**, mas documente as limitações conhecidas
- **Questione decisões absurdas** com dados (custo, prazo, viabilidade)
- **Negocie escopo** se a stack imposta inviabilizar parte do trabalho

Saber a hora de aceitar e a hora de questionar vem com experiência. Em caso de dúvida, alinhe com tech lead ou liderança antes de bater de frente.

## 8. Checklist de saída da fase de descoberta

Você só passou pra próxima fase quando consegue responder, com confiança:

- [ ] Qual é o problema de negócio real?
- [ ] Quem é o usuário final do output?
- [ ] O que já existe no cliente?
- [ ] Onde estão TODAS as fontes de dados necessárias?
- [ ] Quais áreas do cliente eu vou precisar envolver?
- [ ] Tenho (ou tenho como obter) acesso a tudo que preciso?
- [ ] Stack está definida e documentada?
- [ ] Stakeholders aprovaram a stack?
- [ ] Custos estimados estão dentro do orçamento aprovado?
- [ ] Riscos principais estão mapeados?

Se algum dos itens acima está em aberto, você ainda está em descoberta — não comece a construir.

## 9. Sinal de alerta: quando recuar

Se na fase de descoberta você identificar **qualquer um** desses sinais, leve pra liderança antes de prometer entrega:

- 🚨 Acessos críticos dependem de áreas que não engajaram no projeto
- 🚨 Cliente quer MTA mas não tem volume mínimo de dados (< 600 conversões/mês)
- 🚨 Não existe `user_id` ou identificador persistente entre fontes
- 🚨 Conversões reais estão em sistema sem API/acesso
- 🚨 Tagueamento é tão ruim que > 40% do tráfego é "direct/none"
- 🚨 Orçamento aprovado é menor que o custo operacional estimado

Reconhecer esses sinais cedo e renegociar escopo é parte do trabalho. Tentar entregar o impossível só atrasa o reconhecimento do problema.

---

## Referências internas

- [Roadmap dos primeiros 30 dias](./primeiros-30-dias)
- [Mapeamento de fontes de dados](./mapeamento-de-fontes)
- [Perguntas para stakeholders](./perguntas-para-stakeholders)
- [Arquitetura de referência](../padroes/arquitetura-referencia-mta)
- [Template de projeto MTA](../padroes/template-projeto-mta)
