---
sidebar_position: 4
title: Perguntas para stakeholders
sidebar_label: Perguntas para stakeholders
---

# Perguntas-chave para stakeholders em projetos MTA

> **Quando usar este guia:** Você tem reunião marcada com um stakeholder do cliente e quer aproveitar bem o tempo. Geralmente nas semanas 1-3 do projeto.
>
> **O que este guia resolve:** A síndrome de "saí da reunião e percebi que esqueci de perguntar X". Cada reunião com stakeholder é cara — aproveite ao máximo.

## Por que perguntas estruturadas importam

Engenheiro júnior chega na reunião com stakeholder e pergunta tecnicamente o que precisa. Engenheiro experiente entende que **a pergunta certa, feita pra pessoa certa, no momento certo, evita 3 meses de retrabalho**.

Boas perguntas:
- São abertas (não respondíveis com sim/não)
- Revelam premissas que o stakeholder nem sabia que tinha
- Identificam riscos antes que virem problemas
- Mostram que você entende o negócio, não só a técnica

## Como usar este guia

1. Antes da reunião, identifique o **papel** do stakeholder
2. Pegue as perguntas relevantes da seção dele
3. Adapte ao contexto específico do projeto
4. Não tente perguntar tudo em uma reunião — priorize as 5-7 mais críticas
5. Documente as respostas no `overview.md` do projeto

---

## Para o sponsor / patrocinador

> Geralmente é diretor ou gerente de marketing/dados. Aprova orçamento e prioridade.

### Sobre objetivo de negócio
- Se esse projeto fosse 100% sucesso, o que você apresentaria pro seu chefe daqui a 6 meses?
- Qual decisão concreta vocês querem tomar com base nesse projeto?
- Tem alguma pressão específica (board, área de auditoria) por trás dessa iniciativa?
- O que aconteceria se esse projeto não fosse feito? Qual o custo da inação?

### Sobre escopo e expectativa
- Em que momento você considera que entregamos valor pela primeira vez?
- Qual seu maior medo em relação ao projeto?
- O que vocês já tentaram nessa direção que não deu certo? Por quê?
- Quais áreas internas você considera críticas pro sucesso? Quais podem ser bloqueio?

### Sobre prazo e governança
- Existe alguma data inegociável? Por quê?
- Como vocês querem ser atualizados? Frequência, formato, quem participa?
- Em caso de impedimento, quem é o ponto de escalonamento?

### Sobre decisões pós-projeto
- Quem vai operar isso depois que entregarmos?
- Existe budget pra manutenção contínua?
- Como vocês decidem hoje sobre alocação de mídia? Como esperam decidir depois?

---

## Para o usuário final (CMO, gestor de mídia, time de dados)

> Quem vai usar o output diariamente. Pode não ser quem aprovou o projeto.

### Sobre uso atual
- Hoje, como você toma decisões sobre alocação de orçamento?
- Quais dashboards/relatórios você abre primeiro toda segunda?
- Que pergunta você faz toda semana e não consegue responder bem?
- Que decisão você gostaria de tomar mais rápido?

### Sobre granularidade
- Você precisa olhar por canal, por campanha, por criativo, ou agregado?
- Em que frequência você precisa dos dados atualizados? Diário, semanal, near-real-time?
- Você precisa do dado total ou por segmento (região, produto, persona)?

### Sobre confiabilidade
- O que faria você não confiar nos dados do dashboard?
- Já houve situação em que o dado era "tecnicamente certo" mas "estrategicamente errado"? Qual?
- Como você quer ver o que mudou de uma análise pra outra (versionamento)?

### Sobre experiência
- Qual a melhor experiência de dashboard que você já teve? O que tinha de bom?
- Qual a pior? O que tinha de ruim?
- Você prefere ver dados certos com latência maior ou dados aproximados em tempo real?

---

## Para o time de dados / engenharia do cliente

> Quem mantém a infra de dados existente. Pode virar parceiro ou bloqueio.

### Sobre infra existente
- Qual a arquitetura de dados atual? Quais ferramentas vocês usam?
- O que vocês mais gostam e o que vocês mais detestam na stack atual?
- Que projetos vocês já têm em paralelo? Existe risco de conflito de prioridade?
- Existem padrões internos (nomenclatura, repos, CI/CD) que devemos seguir?

### Sobre o projeto MTA específico
- O que vocês acham desse projeto? Faz sentido na visão de vocês?
- Onde acham que a maior dificuldade técnica vai estar?
- Vocês teriam capacidade pra manter o que entregarmos? Em que prazo?
- Existe algum dado/sistema que vocês sabem que vai dar problema?

### Sobre acessos e processos
- Como funciona o processo de liberação de acesso? Quanto tempo costuma demorar?
- Existe ambiente de dev/staging que podemos usar?
- Vocês têm preferência sobre onde criar nossos datasets/tabelas?
- Tem alguma restrição de LGPD/segurança que precisamos saber?

### Sobre handoff futuro
- Como vocês querem receber a documentação?
- Vocês querem participar do desenvolvimento ou só receber pronto?
- Em que pontos vocês querem ser consultados durante o projeto?

---

## Para áreas de negócio "donas" dos dados

> CRM, transacional, marketing operacional. Donos dos dados que você precisa.

### Sobre os dados
- Que dados a sua área gera/mantém que podem ser relevantes pro MTA?
- Como esses dados estão estruturados hoje?
- Vocês já compartilham esses dados com outras áreas? Como?
- Que perguntas vocês já tentaram responder com esses dados?

### Sobre o engajamento no projeto
- Vocês foram envolvidos na decisão de fazer esse projeto?
- Que valor vocês veem nesse projeto pra sua área?
- O que vocês precisariam ganhar pra apoiar ativamente?
- Quanto tempo vocês conseguem dedicar pra alinhamentos?

### Sobre riscos
- Existe alguma sensibilidade específica desses dados que precisamos cuidar?
- Quem mais usa esses dados? Existe risco de impactar outros projetos?
- O que vocês NÃO querem que aconteça com esses dados?
- Existe histórico de problemas com compartilhamento que devemos evitar?

---

## Para o time de mídia/agência

> Quem opera as campanhas que vamos atribuir.

### Sobre operação atual
- Como vocês decidem onde colocar orçamento hoje?
- Quais canais vocês consideram "obrigatórios" mesmo com performance ruim? Por quê?
- Como vocês defendem o orçamento de canais de topo de funil hoje?
- Que insights de atribuição mudariam sua operação? Que insights NÃO mudariam?

### Sobre taxonomia e UTMs
- Existe documento de governança de UTMs? Quem mantém?
- Quem cria as UTMs no dia a dia? Quantas pessoas?
- Já houve esforço pra padronizar? O que deu certo/errado?
- Vocês têm autonomia pra mudar a taxonomia se for necessário?

### Sobre canais específicos
- Quais canais vocês têm mais confiança? Quais menos?
- Existem canais "intocáveis" pelo cliente? (Geralmente Brand Search ou Direto)
- Que canais vocês acham que estão sendo injustamente subestimados pelo last-click?
- Que canais vocês desconfiam que estão superestimados?

---

## Para TI / Segurança / LGPD

> Quem aprova acesso e governança. Geralmente caminho crítico em clientes grandes.

### Sobre processo
- Qual o processo formal pra liberar acesso a dados sensíveis?
- Quem aprova? Quanto tempo costuma demorar?
- Existe processo expresso pra projetos prioritários?
- Quais documentos vocês precisam de nossa parte?

### Sobre restrições
- Quais tipos de dado têm restrição específica de uso?
- Onde os dados podem trafegar? Existe restrição por nuvem/região?
- Quanto tempo dados podem ficar fora do ambiente principal?
- Que tipo de log/auditoria vocês precisam que mantenhamos?

### Sobre LGPD
- Como é tratado consentimento pra uso de dados pessoais em analytics?
- Qual a base legal pra usar dados de comportamento de navegação?
- Existe processo de anonimização padrão que devemos seguir?
- Como tratar pedidos de exclusão durante o projeto?

---

## Perguntas que NÃO devem ser feitas

Algumas perguntas geram desconfiança ou frustram o stakeholder. Evite:

❌ **"O que é MTA pra você?"** — passa imagem de que você não sabe explicar
❌ **"Vocês têm pipeline de dados?"** — vago demais, formule específico
❌ **"Qual stack vocês usam?"** — todo mundo usa um monte, pergunte sobre uma área
❌ **"Vocês sabem fazer X?"** — soa condescendente
❌ **"Quanto orçamento vocês têm?"** — informação sensível, não cabe em primeira reunião
❌ **"Por que vocês fizeram errado antes?"** — coloca na defensiva

### Reformulando

| Em vez de | Pergunte |
|-----------|----------|
| "O que é MTA pra você?" | "Que tipo de pergunta vocês querem responder com esse projeto?" |
| "Vocês têm pipeline?" | "Como os dados de mídia chegam hoje aos relatórios?" |
| "Qual stack vocês usam?" | "Onde estão fisicamente os dados de [fonte específica]?" |
| "Sabem fazer X?" | "Quem na empresa hoje domina X?" |
| "Por que deu errado antes?" | "O que mudou desde a última tentativa que pode favorecer agora?" |

---

## Estrutura de reunião eficiente (template)

Para reuniões de descoberta de 1 hora:

```
00:00 - 00:05  Apresentação rápida (quem é, o que faz)
00:05 - 00:10  Contexto do projeto (em 3-5 frases)
00:10 - 00:40  Perguntas estruturadas (5-7 perguntas principais)
00:40 - 00:50  Espaço aberto pra o stakeholder trazer o que quiser
00:50 - 00:55  Próximos passos e quem fica responsável pelo quê
00:55 - 01:00  Agendamento de próximo ponto
```

### Anti-padrões

- ❌ Chegar sem agenda definida
- ❌ Ficar 50min explicando o projeto, 10min ouvindo
- ❌ Não anotar (ou anotar pouco)
- ❌ Sair sem definir próximo passo concreto
- ❌ Não enviar resumo escrito depois da reunião

### Boas práticas

- ✅ Mandar agenda 1 dia antes
- ✅ Falar 30%, escutar 70%
- ✅ Resumir periodicamente "então o que entendi foi X, está correto?"
- ✅ Sair com 1-3 ações claras com responsáveis
- ✅ Mandar follow-up escrito até 24h depois

---

## Checklist de saída da fase de entrevistas

Você só conseguiu o que precisava se, ao final das entrevistas, consegue:

- [ ] Descrever o projeto em 30 segundos pra alguém fora do contexto
- [ ] Listar todas as áreas envolvidas e o nome de pelo menos uma pessoa em cada
- [ ] Identificar o sponsor real (não confundir com sponsor formal)
- [ ] Listar 3-5 riscos críticos com origem e mitigação proposta
- [ ] Ter uma noção do "humor" do projeto (cliente animado? desconfiado? sob pressão?)
- [ ] Saber quem vai ajudar e quem vai resistir
- [ ] Identificar oportunidades de quick wins pra mostrar valor cedo

Se algum desses itens está em aberto, agende mais reuniões. Tempo investido aqui se paga em dobro depois.

---

## Referências internas

- [Descoberta inicial e decisão de stack](./descoberta-inicial-e-stack)
- [Primeiros 30 dias](./primeiros-30-dias)
- [Mapeamento de fontes](./mapeamento-de-fontes)
- [Template de projeto MTA](../padroes/template-projeto-mta)
