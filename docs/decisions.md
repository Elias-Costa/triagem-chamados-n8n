# Registro de decisões — triagem-chamados-n8n

Registro corrente e cronológico das decisões do projeto: dúvidas surgidas na implementação, trade-offs, mudanças de escopo e desvios em relação aos requisitos. É o **segundo nível da fonte da verdade**: fica abaixo apenas das instruções diretas do humano e acima de `requisitos.md`, que deve ser atualizado para refletir as decisões aqui registradas.

As decisões D-001 a D-009 foram propostas antes da implementação e aceitas pelo humano em 2026-12-13, no início da F1-01.

## Como usar

| Regra | Detalhe |
|---|---|
| Quando registrar | Toda vez que o agente precisou perguntar algo não explícito nos documentos; toda mudança de escopo, tecnologia, schema, fluxo ou regra; toda vez que o humano decidir contra a recomendação do agente (o "porquê" precisa sobreviver à sessão) |
| Quando **não** registrar | Escolhas triviais e reversíveis que seguem padrão já existente — registro irrelevante degrada o log |
| Quem decide | O humano. O agente propõe opções e recomendação; nunca registra suposição como decisão |
| Imutabilidade | Entradas fechadas não são editadas. Para mudar, cria-se nova entrada com `Substitui: D-nnn`; a antiga recebe status `substituída` (única edição permitida). Uma entrada `aberta` passa a `aceita` quando o humano a confirma |
| Relação com ADRs | Decisões caras de reverter (tecnologia, schema, contrato do webhook, segurança, padrão arquitetural) são **promovidas** a ADR em `docs/adr/NNNN-titulo.md` (formato MADR); a entrada aponta para o ADR |
| Numeração | `D-nnn` sequencial, nunca reutilizada |
| Status | `aberta` (proposta aguardando o humano) · `aceita` · `substituída` · `revogada` |

## Formato de uma entrada

```markdown
### D-nnn — Título curto

- **Data**: AAAA-MM-DD
- **Status**: aberta | aceita | substituída | revogada
- **Decisor**: humano (proposta: agente) | humano | agente (trivial, informado)
- **Contexto**: o que exigiu a decisão, em 2–4 linhas; qual seção dos documentos era omissa ou contraditória
- **Opções consideradas**: 1) … 2) … 3) … (com o principal prós/contras de cada uma)
- **Decisão**: a opção escolhida e por quê
- **Consequências**: + benefícios / − custos e riscos aceitos
- **Y-statement**: No contexto de [situação], diante de [preocupação], decidimos [escolha] para [objetivo], aceitando [trade-off].
- **Documentos afetados**: requisitos.md §x · README.md · workflows/… · —
- **ADR**: — | ADR-nnn
- **Substitui**: — | D-nnn
```

## Índice

| ID | Data | Tema | Status | ADR |
|---|---|---|---|---|
| [D-001](#d-001--escopo-do-projeto) | 2026-12-13 | Escopo do projeto | aceita | — |
| [D-002](#d-002--segredos-e-dados-pessoais-antes-do-llm) | 2026-12-13 | Segredos e dados pessoais antes do LLM | aceita | — |
| [D-003](#d-003--prioridade-por-matriz-e-não-pelo-modelo) | 2026-12-13 | Prioridade por matriz, e não pelo modelo | aceita | — |
| [D-004](#d-004--quando-ligar-a-classificação-automática) | 2026-12-13 | Quando ligar a classificação automática | aceita | — |
| [D-005](#d-005--banco) | 2026-12-13 | Banco | aceita | — |
| [D-006](#d-006--retenção-de-dados) | 2026-12-13 | Retenção de dados | aceita | — |
| [D-007](#d-007--versionamento-dos-fluxos) | 2026-12-13 | Versionamento dos fluxos | aceita | — |
| [D-008](#d-008--versões-e-linguagens) | 2026-12-13 | Versões e linguagens | aceita | — |
| [D-009](#d-009--horário-útil-e-prazos) | 2026-12-13 | Horário útil e prazos | aceita | — |
| [D-010](#d-010--schema-por-sql-de-init) | 2026-12-13 | Schema por SQL de init | aceita | — |
| [D-011](#d-011--porta-do-postgresql-no-host) | 2026-12-13 | Porta do PostgreSQL no host | aceita | — |
| [D-012](#d-012--retenção-das-execuções-desde-a-f1-01) | 2026-12-13 | Retenção das execuções desde a F1-01 | aceita | — |
| [D-013](#d-013--valores-dos-campos-do-chamado) | 2026-12-13 | Valores dos campos do chamado | aceita | — |
| [D-014](#d-014--filas-e-e-mails-das-equipes) | 2026-12-13 | Filas e e-mails das equipes | aceita | — |
| [D-015](#d-015--scripts-dos-fluxos-em-bash) | 2026-12-13 | Scripts dos fluxos em Bash | aceita | — |
| [D-016](#d-016--segredos-fora-do-exemplo-de-ambiente) | 2026-12-13 | Segredos fora do exemplo de ambiente | aceita | — |
| [D-017](#d-017--dono-do-fluxo-fora-da-exportação) | 2026-12-13 | Dono do fluxo fora da exportação | aceita | — |
| [D-018](#d-018--modelo-da-classificação) | 2026-12-13 | Modelo da classificação | aceita | — |
| [D-019](#d-019--saída-estruturada-sem-o-parser-do-n8n) | 2026-12-13 | Saída estruturada sem o parser do n8n | aceita | — |
| [D-020](#d-020--mais-de-um-problema-no-mesmo-chamado) | 2026-12-13 | Mais de um problema no mesmo chamado | aceita | — |
| [D-021](#d-021--typescript-do-eval-no-node-sem-build) | 2026-12-13 | TypeScript do eval no Node, sem build | aceita | — |
| [D-022](#d-022--formato-dos-resultados-do-eval) | 2026-12-13 | Formato dos resultados do eval | aceita | — |
| [D-023](#d-023--autoria-do-conjunto-do-eval) | 2026-12-13 | Autoria do conjunto do eval | aceita | — |
| [D-024](#d-024--saídas-inválidas-nas-métricas-do-eval) | 2026-12-13 | Saídas inválidas nas métricas do eval | aceita | — |
| [D-025](#d-025--dados-pessoais-medidos-no-eval) | 2026-12-13 | Dados pessoais medidos no eval | aceita | — |
| [D-026](#d-026--prompt-sem-ajuste-pelo-conjunto-do-eval) | 2026-12-13 | Prompt sem ajuste pelo conjunto do eval | aceita | — |
| [D-027](#d-027--exportação-dos-fluxos-pelo-agente) | 2026-12-14 | Exportação dos fluxos pelo agente | aceita | — |
| [D-028](#d-028--montagem-dos-fluxos-da-f1-02-pelo-agente) | 2026-12-14 | Montagem dos fluxos da F1-02 pelo agente | aceita | — |

---

### D-001 — Escopo do projeto

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O projeto precisa de um limite claro para caber numa F1 pequena e não virar um sistema de chamados completo.
- **Opções consideradas**: 1) Só triagem: classificar, priorizar, encaminhar, controlar prazos e avisar — pequeno e verificável, mas não resolve nada. 2) Sistema de chamados completo, com portal, conversa e base de conhecimento — muito maior e concorre com ferramentas prontas, como o GLPI. 3) Assistente que responde ao usuário — mais vistoso, mas põe o LLM em contato direto com o usuário e exige outra avaliação.
- **Decisão**: Opção 1. O projeto não resolve o chamado, não conversa com o usuário e não substitui um sistema de chamados. A equipe atualiza o chamado por um formulário.
- **Consequências**: + escopo que cabe na F1, com cada parte verificável / − sem histórico de conversa; o atendimento em si acontece fora do sistema.
- **Y-statement**: No contexto de um projeto de portfólio em n8n, diante do risco de o escopo crescer até um sistema de chamados, decidimos limitar a F1 à triagem e ao controle de prazos para entregar algo completo e verificável, aceitando que o atendimento em si acontece fora do sistema.
- **Documentos afetados**: requisitos.md §1 e §6
- **ADR**: —
- **Substitui**: —

### D-002 — Segredos e dados pessoais antes do LLM

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: Chamados de TI trazem nome, e-mail e telefone e, às vezes, uma senha colada por engano. O texto vai a um LLM, possivelmente de um provedor estrangeiro.
- **Opções consideradas**: 1) Mandar o texto como veio — simples, mas expõe segredos e dados pessoais ao banco e ao provedor. 2) Remover segredos e mascarar dados pessoais por regras num nó Code, antes de gravar e antes do modelo — barato e verificável, mas heurístico; nomes de terceiros passam. 3) Usar só modelo local, com Ollama — nada sai da máquina, mas qualidade e velocidade caem na máquina de demonstração.
- **Decisão**: Opção 2, com o provedor escolhido na F1-02 (API ou Ollama local). Senhas e tokens saem antes de gravar e antes do modelo; e-mail, telefone, CPF e o nome do solicitante são mascarados no texto que vai ao modelo (requisitos.md §2.1). Se o provedor for por API, fica registrado que há transferência internacional (art. 33 da LGPD) de um texto já mascarado.
- **Consequências**: + uma senha colada não chega ao banco nem ao modelo / − a heurística pode falhar, e por isso o eval mede os segredos que chegaram ao modelo; nomes de terceiros passam sem máscara.
- **Y-statement**: No contexto de chamados que trazem dados pessoais e, às vezes, senhas, diante do risco de expô-los ao banco e ao provedor do LLM, decidimos remover segredos e mascarar dados pessoais por regras antes de gravar e de chamar o modelo para reduzir o que sai do controle do projeto, aceitando que a heurística pode falhar e que nomes de terceiros passam.
- **Documentos afetados**: requisitos.md §2.1, RN-01 e RN-02
- **ADR**: —
- **Substitui**: —

### D-003 — Prioridade por matriz, e não pelo modelo

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: A prioridade define os prazos e os avisos. Se viesse direto do modelo, um erro do LLM, ou um "URGENTE" no texto, mudaria o prazo sem uma regra que se possa explicar.
- **Opções consideradas**: 1) O modelo decide a prioridade — simples, mas não auditável e sensível à ênfase do texto. 2) O modelo extrai impacto e urgência, e uma matriz fixa, no estilo do ITIL, calcula a prioridade — auditável e ajustável, mas depende de o modelo acertar dois sinais. 3) Regras por palavra-chave, sem LLM — previsíveis, mas frágeis com texto livre.
- **Decisão**: Opção 2, com a matriz de requisitos.md §4.
- **Consequências**: + prioridade explicável e testável / − um erro em qualquer dos dois sinais muda a prioridade, e o eval precisa medir isso.
- **Y-statement**: No contexto da prioridade que define prazos e avisos, diante do risco de um erro do modelo mudar o prazo sem regra explicável, decidimos que o modelo extrai impacto e urgência e uma matriz fixa calcula a prioridade para ter uma decisão auditável e testável, aceitando que um erro em qualquer dos dois sinais muda a prioridade.
- **Documentos afetados**: requisitos.md §4 e RN-03
- **ADR**: —
- **Substitui**: —

### D-004 — Quando ligar a classificação automática

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: Uma classificação errada manda o chamado à fila errada ou com o prazo errado. Um chamado de segurança mal classificado é o erro mais caro.
- **Opções consideradas**: 1) Ligar desde o início — mais automação, mas os erros vão direto às filas. 2) Nunca ligar — seguro, mas a triagem humana vê tudo e o LLM só sugere. 3) Ligar só se o eval passar num limiar, mantendo segurança e "não é chamado" sempre com revisão — automação com evidência.
- **Decisão**: Opção 3. O limiar é de pelo menos 90% de acerto de categoria, sem nenhum chamado de segurança com outra categoria e sem nenhum chamado crítico ou alto com prioridade baixa. `seguranca` e `nao_e_chamado` sempre passam pela revisão. A chave `classificacao_automatica` começa desligada.
- **Consequências**: + a automação só liga com evidência medida / − até passar no eval, todo chamado passa pela triagem humana; o limiar foi escolhido, e não calculado.
- **Y-statement**: No contexto de uma classificação feita por LLM, diante do custo de encaminhar mal um chamado, sobretudo um de segurança, decidimos ligar a classificação automática só depois de o eval passar no limiar e manter segurança e "não é chamado" sempre com revisão para automatizar com evidência, aceitando que, até lá, todo chamado passa pela triagem humana.
- **Documentos afetados**: requisitos.md §2.2, RF-05, RN-04 e RN-05
- **ADR**: —
- **Substitui**: —

### D-005 — Banco

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O n8n precisa de um banco próprio, e a aplicação precisa de tabelas para chamados, eventos, filas, configuração e feriados.
- **Opções consideradas**: 1) Tudo no banco do n8n — um banco só, mas o SQL do projeto se mistura às tabelas internas do n8n. 2) Um PostgreSQL com dois bancos (`n8n` e `atendimento`), cada um com usuário próprio — separação clara, com um pouco mais de configuração. 3) Data tables do n8n para os dados da aplicação — sem SQL para mostrar, e a disponibilidade na edição gratuita não foi confirmada.
- **Decisão**: Opção 2, com usuários sem privilégio de administrador.
- **Consequências**: + SQL da aplicação visível e isolado / − dois conjuntos de credenciais no `.env`.
- **Y-statement**: No contexto de um n8n que precisa de banco próprio e de uma aplicação com tabelas próprias, diante do risco de misturar o SQL do projeto às tabelas internas do n8n, decidimos usar um PostgreSQL com dois bancos e usuários separados para manter o SQL da aplicação visível e isolado, aceitando dois conjuntos de credenciais no `.env`.
- **Documentos afetados**: requisitos.md §5 e RNF-01
- **ADR**: —
- **Substitui**: —

### D-006 — Retenção de dados

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O n8n guarda os dados de cada execução, inclusive a entrada original, que pode ter dados pessoais e uma senha colada antes da remoção. Por padrão, guarda tudo por 336 horas.
- **Opções consideradas**: 1) Padrão do n8n — depuração mais fácil, mas dados e segredos ficam 14 dias guardados. 2) Não guardar execuções com sucesso e guardar as com erro por 7 dias — depuração possível nas falhas, sem o histórico das execuções com sucesso. 3) Não guardar nenhuma execução — mínimo de dados, mas depuração difícil.
- **Decisão**: Opção 2 (`EXECUTIONS_DATA_SAVE_ON_SUCCESS=none`, `EXECUTIONS_DATA_SAVE_ON_ERROR=all` e `EXECUTIONS_DATA_MAX_AGE=168`). A trilha do chamado fica em `eventos_chamado`. A revisão humana roda num fluxo separado, que recebe só o texto sem segredos. O prazo de guarda dos chamados é definido no README.
- **Consequências**: + menos dados pessoais e segredos parados no n8n / − uma execução com erro guarda a entrada original por até 7 dias.
- **Y-statement**: No contexto de execuções do n8n que guardam a entrada original, diante do risco de dados pessoais e senhas ficarem parados no banco do n8n, decidimos não guardar execuções com sucesso, guardar as com erro por 7 dias e isolar a revisão num fluxo que recebe só o texto limpo para reduzir o que fica guardado, aceitando menos histórico para depuração.
- **Documentos afetados**: requisitos.md §2.2 e RNF-02
- **ADR**: —
- **Substitui**: —

### D-007 — Versionamento dos fluxos

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: Os fluxos são montados no editor e ficam no banco do n8n. O repositório precisa mostrá-los e permitir recriar a demonstração.
- **Opções consideradas**: 1) Exportar pela CLI, um arquivo por fluxo, em `workflows/` — funciona na edição gratuita, mas exige rodar o script a cada mudança. 2) Controle de versão do próprio n8n, com ambientes e Git — integrado, mas é recurso do plano Enterprise. 3) Não versionar — sem custo, mas o repositório não mostra os fluxos.
- **Decisão**: Opção 1, sem credenciais e sem dados fixados (pinned data). As credenciais ficam só no n8n, cifradas pela `N8N_ENCRYPTION_KEY`.
- **Consequências**: + diff de cada mudança nos fluxos / − JSON verboso e um passo manual de exportação.
- **Y-statement**: No contexto de fluxos montados no editor e guardados no banco do n8n, diante da necessidade de mostrar e recriar os fluxos a partir do repositório, decidimos exportá-los pela CLI, um arquivo por fluxo, sem credenciais nem dados fixados para versioná-los na edição gratuita, aceitando um JSON verboso e um passo manual de exportação.
- **Documentos afetados**: requisitos.md RNF-03
- **ADR**: —
- **Substitui**: —

### D-008 — Versões e linguagens

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O n8n 3 passou a ter suporte só em Docker, mudou os task runners e removeu nós legados, como Function, Cron e Interval. Python no nó Code exige os task runners no modo externo, com outra imagem.
- **Opções consideradas**: 1) n8n 3.5.x fixado, nós Code em JavaScript e eval em TypeScript — versão suportada e configuração simples, mas tutoriais antigos podem não valer. 2) n8n 1.x — mais tutoriais, mas versão antiga. 3) Python nos nós Code — linguagem conhecida, mas exige a imagem de task runners externa.
- **Decisão**: Opção 1, com a versão exata fixada no `compose.yaml` na F1-01.
- **Consequências**: + versão atual, com configuração simples / − sem Python nos nós Code.
- **Y-statement**: No contexto do n8n 3, que mudou a instalação e removeu nós legados, diante da escolha entre a versão atual e os tutoriais antigos, decidimos fixar o n8n 3.5.x, escrever os nós Code em JavaScript e o eval em TypeScript para usar a versão suportada com configuração simples, aceitando não usar Python nos nós Code.
- **Documentos afetados**: requisitos.md RNF-01
- **ADR**: —
- **Substitui**: —

### D-009 — Horário útil e prazos

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: Os prazos de primeira resposta e de solução precisam de uma regra, e não há uma norma única para isso.
- **Opções consideradas**: 1) Prazos em horas corridas — cálculo simples, mas irreal para uma equipe em horário comercial. 2) Horário útil, das 8h às 18h, de segunda a sexta, sem feriados nacionais, com os prazos de requisitos.md §4 — realista, mas exige o cálculo de horas úteis e a lista de feriados. 3) Sem prazos — mais simples, mas o monitor e o relatório perdem o sentido.
- **Decisão**: Opção 2. É política da empresa fictícia, no estilo do ITIL. Os feriados nacionais vêm da BrasilAPI e ficam guardados em `feriados`.
- **Consequências**: + prazos realistas e uma integração de API com motivo / − feriados estaduais e municipais ficam de fora; depende da BrasilAPI uma vez por ano.
- **Y-statement**: No contexto dos prazos de primeira resposta e de solução, diante da falta de uma norma única, decidimos contar o horário útil das 8h às 18h, de segunda a sexta, sem feriados nacionais, com os prazos de requisitos.md §4 para ter prazos realistas para uma equipe em horário comercial, aceitando deixar de fora os feriados estaduais e municipais.
- **Documentos afetados**: requisitos.md §4 e RF-04
- **ADR**: —
- **Substitui**: —

### D-010 — Schema por SQL de init

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: A F1-01 cria o banco `atendimento`, o usuário da aplicação e as tabelas, e as tarefas seguintes podem mudar o schema. Os documentos não diziam se o schema sai dos scripts de init do PostgreSQL ou de uma ferramenta de migração. A regra do projeto proíbe editar um script de schema já revisado.
- **Opções consideradas**: 1) Scripts numerados em `sql/`, montados em `/docker-entrypoint-initdb.d` — simples e sem imagem extra, mas só rodam com o volume vazio. 2) Flyway num serviço de execução única — aplica sozinho os scripts novos e confere o checksum dos antigos, mas traz uma imagem Java e um quarto serviço ao Compose.
- **Decisão**: Opção 1. Os scripts são numerados (`001_…`, `002_…`) e rodam em ordem na primeira subida. Um script novo, de uma tarefa posterior, é aplicado ao volume existente por `psql`, com o comando documentado no `AGENTS.md`, e num clone limpo roda sozinho.
- **Consequências**: + o Compose fica com três serviços e nenhuma ferramenta a mais / − nada registra quais scripts já rodaram num volume existente; um script novo esquecido só aparece quando um fluxo falha.
- **Y-statement**: No contexto de um schema criado na F1-01 e alterado por scripts novos nas tarefas seguintes, diante da escolha entre o init do PostgreSQL e uma ferramenta de migração, decidimos usar scripts numerados de init para manter o Compose com três serviços e sem imagem extra, aceitando aplicar à mão, no volume existente, cada script novo.
- **Documentos afetados**: `compose.yaml` · `sql/` · `AGENTS.md` (Comandos)
- **ADR**: —
- **Substitui**: —

### D-011 — Porta do PostgreSQL no host

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O RNF-01 pede as portas só em `127.0.0.1`, mas não diz se o PostgreSQL é publicado no host. Na máquina de desenvolvimento, a porta 5432 já é usada por um PostgreSQL local.
- **Opções consideradas**: 1) Não publicar e usar `docker compose exec postgres psql` — menor superfície, mas nenhum cliente gráfico conecta. 2) Publicar em `127.0.0.1:5433` — permite um cliente gráfico, sem conflito com o PostgreSQL local. 3) Publicar em `127.0.0.1:5432` — porta padrão, mas em conflito com o PostgreSQL local.
- **Decisão**: Opção 2. Dentro da rede do Compose, o n8n continua a usar `postgres:5432`.
- **Consequências**: + um cliente gráfico, como o DBeaver, conecta ao banco da demonstração / − uma porta de banco aberta em localhost, com um número diferente do padrão.
- **Y-statement**: No contexto de um PostgreSQL em contêiner numa máquina que já usa a porta 5432, diante da escolha entre não publicar o banco e publicá-lo numa porta alternativa, decidimos publicá-lo em `127.0.0.1:5433` para permitir um cliente gráfico sem conflito, aceitando uma porta de banco aberta em localhost.
- **Documentos afetados**: `compose.yaml` · `AGENTS.md` (Comandos)
- **ADR**: —
- **Substitui**: —

### D-012 — Retenção das execuções desde a F1-01

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O plano da F1 punha as variáveis de retenção das execuções (D-006) na entrega da F1-05, mas a F1-01 já cobre o RNF-02 e o D-006. Sem elas, o n8n guarda todas as execuções por 336 horas, inclusive as do eval, que trazem senhas sintéticas no texto.
- **Opções consideradas**: 1) Já na F1-01 — a regra vale desde o primeiro fluxo, e a depuração usa as execuções com erro e as manuais. 2) Na F1-05, como no plano — depuração mais fácil até lá, com tudo guardado por 14 dias.
- **Decisão**: Opção 1, com `EXECUTIONS_DATA_SAVE_ON_SUCCESS=none`, `EXECUTIONS_DATA_SAVE_ON_ERROR=all`, `EXECUTIONS_DATA_PRUNE=true` e `EXECUTIONS_DATA_MAX_AGE=168` no `compose.yaml`. As execuções manuais no editor continuam salvas, que é o padrão do n8n, e também são apagadas depois de 7 dias. A F1-05 deixa de ter esse item.
- **Consequências**: + nenhuma execução do eval com sucesso fica guardada / − para depurar uma execução com sucesso, é preciso rodá-la à mão no editor.
- **Y-statement**: No contexto de um plano que deixava a retenção das execuções para a F1-05, diante do risco de as execuções do eval e dos testes ficarem guardadas por 14 dias, decidimos aplicar a retenção do D-006 já na F1-01 para que a regra valha desde o primeiro fluxo, aceitando depurar as execuções com sucesso só pelo editor.
- **Documentos afetados**: `compose.yaml` · plano da F1 (F1-05)
- **ADR**: —
- **Substitui**: —

### D-013 — Valores dos campos do chamado

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: As seções 3 a 5 de requisitos.md descrevem categoria, tipo, impacto, urgência, prioridade, canal, origem da classificação, situação e eventos em texto corrido, sem os identificadores gravados no banco. A lista de eventos da §5 não tem o encerramento, que o RF-07 prevê e o RF-10 manda registrar.
- **Opções consideradas**: 1) Identificadores em `snake_case`, com restrições `CHECK` desde a F1-01 — o banco recusa valor fora da lista, mas mudar exige um script novo. 2) Texto livre até a F1-02 — adia a escolha para junto da saída do LLM, mas o banco aceita qualquer valor até lá. 3) Tipos `ENUM` do PostgreSQL — tipagem forte, mas tirar ou renomear um valor é trabalhoso.
- **Decisão**: Opção 1, com estes valores:
  - `categoria`: as nove da §3, com a lista na tabela `filas` e chave estrangeira em `chamados`;
  - `tipo`: `incidente`, `requisicao`;
  - `impacto`: `uma_pessoa`, `um_setor`, `empresa_toda`;
  - `urgencia`: `pode_esperar`, `atrapalha_trabalho`, `impede_trabalho`;
  - `prioridade`: `baixa`, `media`, `alta`, `critica`;
  - `canal`: `formulario`, `webhook`;
  - `origem_classificacao`: `modelo`, `revisao`;
  - `situacao`: `aberto`, `em_revisao`, `encaminhado`, `em_atendimento`, `resolvido`, `encerrado`;
  - tipo do evento: `aberto`, `classificado`, `revisado`, `encaminhado`, `assumido`, `resolvido`, `encerrado`, `avisado`, `vencido`.

  A F1-02 usa os mesmos valores na saída estruturada do LLM.
- **Consequências**: + o banco recusa valor fora da lista, e os fluxos e o eval usam um vocabulário único / − mudar um valor exige um script novo com `ALTER TABLE`.
- **Y-statement**: No contexto de campos do chamado descritos só em texto corrido, diante do risco de cada fluxo gravar um valor diferente, decidimos fixar identificadores em `snake_case` com restrições `CHECK` desde a F1-01 para ter um vocabulário único no banco, nos fluxos e no eval, aceitando um script novo a cada mudança de valor.
- **Documentos afetados**: requisitos.md §5 (evento `encerrado`) · `sql/002_tabelas.sql`
- **ADR**: —
- **Substitui**: —

### D-014 — Filas e e-mails das equipes

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: A tabela `filas` guarda o e-mail de cada equipe, que os documentos não definiam. A §3 não dava equipe para `nao_e_chamado`, só "sempre com revisão".
- **Opções consideradas**: 1) Domínio `empresa.test` e a equipe `Triagem` para `nao_e_chamado` — toda categoria tem fila. 2) Domínio `empresa.test`, com `nao_e_chamado` sem equipe nem e-mail — a revisão decide o destino, mas a tabela tem colunas nulas. 3) Domínio `example.com` e a equipe `Triagem` — domínio mais conhecido, com o mesmo efeito da opção 1.
- **Decisão**: Opção 1. A equipe `Suporte` (`suporte@empresa.test`) atende `acesso`, `hardware`, `impressora`, `email_colaboracao` e `software`. A `Infraestrutura` (`infraestrutura@empresa.test`) atende `rede`, e a `Sistemas` (`sistemas@empresa.test`), `sistema_interno`. A `Segurança` (`seguranca@empresa.test`) atende `seguranca`, e a `Triagem` (`triagem@empresa.test`), `nao_e_chamado`. O domínio `.test` é reservado (RFC 2606) e nunca entrega e-mail de verdade; na demonstração, tudo chega ao Mailpit.
- **Consequências**: + toda categoria tem fila, sem colunas nulas / − depois da revisão, o aviso à fila (RF-06) de um `nao_e_chamado` vai à própria triagem; a F1-03 decide se esse aviso é mandado.
- **Y-statement**: No contexto de uma tabela de filas sem e-mails definidos e de uma categoria sem equipe, diante da necessidade de dados de exemplo sintéticos, decidimos usar o domínio reservado `empresa.test` e mandar `nao_e_chamado` à equipe `Triagem` para que toda categoria tenha fila, aceitando que o aviso dessa fila vai à própria triagem.
- **Documentos afetados**: requisitos.md §3 · `sql/003_filas_e_configuracao.sql`
- **ADR**: —
- **Substitui**: —

### D-015 — Scripts dos fluxos em Bash

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: Os scripts de exportação e importação dos fluxos precisam de uma linguagem, que os documentos não definiam. O desenvolvimento é no Windows, com Git Bash e PowerShell, e a CI da F1-06 roda em Linux.
- **Opções consideradas**: 1) Bash — roda no Git Bash, no Linux, no macOS e na CI, mas exige `MSYS_NO_PATHCONV=1` para o Git Bash não reescrever os caminhos do contêiner. 2) PowerShell — nativo no Windows, mas exige o `pwsh` fora dele. 3) Os dois — mais conveniente, mas com dois scripts a manter iguais.
- **Decisão**: Opção 1, com os scripts em `scripts/*.sh`, que só dependem do Docker e de um shell POSIX. A leitura do JSON exportado (nome do arquivo e `pinData`) roda com o `node` de dentro do contêiner do n8n.
- **Consequências**: + um script só para todas as plataformas e para a CI / − no Windows, os scripts rodam no Git Bash, e não no PowerShell.
- **Y-statement**: No contexto de scripts de exportação e importação usados no Windows e na CI em Linux, diante da escolha entre Bash e PowerShell, decidimos escrevê-los em Bash para ter um script só em todas as plataformas, aceitando rodá-los no Git Bash no Windows.
- **Documentos afetados**: `scripts/` · `AGENTS.md` (Comandos)
- **ADR**: —
- **Substitui**: —

### D-016 — Segredos fora do exemplo de ambiente

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O `.env.example` é público. Ele precisa listar a senha do superusuário do PostgreSQL, as senhas dos papéis `n8n` e `atendimento` e a `N8N_ENCRYPTION_KEY`, sem pôr no repositório valores que alguém use sem trocar.
- **Opções consideradas**: 1) Valores vazios, com `${VAR:?mensagem}` no `compose.yaml` — nada sobe com um segredo conhecido, mas a demonstração ganha o passo de preencher o `.env`. 2) Valores de exemplo que funcionam ao copiar o arquivo — demonstração em um passo, mas com chave e senhas conhecidas para quem não as trocar.
- **Decisão**: Opção 1. O `AGENTS.md`, e depois o README, trazem o comando que gera cada valor (`openssl rand -hex 32`).
- **Consequências**: + nenhuma instância sobe com uma chave publicada no repositório / − a verificação da F1-06 ("copiar `.env.example` para `.env`") passa a incluir o preenchimento dos segredos.
- **Y-statement**: No contexto de um `.env.example` público, diante do risco de alguém subir a demonstração com uma chave e senhas conhecidas, decidimos deixar os segredos vazios e fazer o Compose recusar a subida sem eles para que cada instalação tenha os próprios segredos, aceitando um passo a mais na demonstração.
- **Documentos afetados**: `.env.example` · `compose.yaml` · `AGENTS.md` (Comandos) · plano da F1 (F1-06)
- **ADR**: —
- **Substitui**: —

### D-017 — Dono do fluxo fora da exportação

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: Na verificação da F1-01, o JSON exportado por `export:workflow` trouxe o bloco `shared`, com o projeto pessoal do dono do fluxo (id, nome e `creatorId`). No n8n, o nome do projeto pessoal tem o nome e o e-mail de quem criou a conta, e `workflows/` é público. O D-007 e o RNF-03 só tiravam as credenciais e os dados fixados.
- **Opções consideradas**: 1) O script de exportação remove o bloco `shared` — vale para qualquer pessoa que exportar, e a importação funciona sem ele. 2) Criar a conta de dono com nome e e-mail sintéticos — o JSON fica como o n8n exporta, mas depende de disciplina. 3) As duas coisas.
- **Decisão**: Opção 1. `scripts/exportar-fluxos.sh` remove `shared`, como já remove o `pinData`. Na importação, a CLI dá os fluxos ao dono da instância.
- **Consequências**: + nenhum fluxo exportado leva o nome, o e-mail ou os ids do dono / − o repositório não mostra a que projeto cada fluxo pertencia, o que não importa numa instância com um único dono.
- **Y-statement**: No contexto de fluxos exportados para um repositório público, diante de a CLI do n8n incluir o projeto pessoal do dono, com nome e e-mail, decidimos remover o bloco `shared` no script de exportação para não publicar dados pessoais de quem exporta, aceitando perder no JSON a informação do projeto dono.
- **Documentos afetados**: `scripts/exportar-fluxos.sh`
- **ADR**: —
- **Substitui**: —

### D-018 — Modelo da classificação

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O D-002 deixou para a F1-02 a escolha do provedor do LLM, por API ou com o Ollama local. O subfluxo `classificar-chamado` precisa de um modelo, e o eval mede esse modelo.
- **Opções consideradas**: 1) Claude Haiku 5.5 por API — bom em português e barato, mas exige uma chave e manda o texto mascarado para fora do país (art. 33 da LGPD). 2) Um modelo pequeno da OpenAI por API — tem modo JSON nativo no n8n, com a mesma transferência. 3) Ollama local com o `ministral-3:3b` — nada sai da máquina e não há custo, mas um modelo de 3B pode não passar no limiar do D-004. 4) Google Gemini por API — também com chave e transferência.
- **Decisão**: Opção 3, com temperatura 0. O n8n chama o Ollama do host em `http://host.docker.internal:11434`, sem mudar o `compose.yaml`. Isso foi conferido em 2026-12-13 no Docker Desktop do Windows, com o Ollama 0.40.22 escutando só em `127.0.0.1`. Como nada sai da máquina, não há transferência internacional a registrar (D-002).
- **Consequências**: + nenhum texto de chamado sai da máquina, e o eval roda sem chave nem custo / − com um modelo de 3B, a classificação automática pode continuar desligada, como o D-004 prevê; a demonstração passa a exigir o Ollama no host com o modelo baixado; no Linux, sem o Docker Desktop, `host.docker.internal` exige `extra_hosts` no Compose e o Ollama escutando na interface da ponte, o que fica para a F1-06. A extensão do plano que punha no eval um modelo local para comparar com o de API se inverte: o segundo modelo passa a ser o de API.
- **Y-statement**: No contexto de um classificador que recebe chamados de TI já mascarados, diante da escolha entre um modelo por API e um modelo local, decidimos usar o `ministral-3:3b` no Ollama local para que nenhum texto saia da máquina e o eval rode sem custo, aceitando uma qualidade que pode manter a classificação automática desligada.
- **Documentos afetados**: plano da F1 (extensões) · README (F1-06: pré-requisitos)
- **ADR**: —
- **Substitui**: —

### D-019 — Saída estruturada sem o parser do n8n

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: A F1-02 pede "LLM com saída estruturada". A §2.2 manda a conferência sem modelo reprovar o JSON inválido, e a verificação da F1-05 espera que uma falha do LLM, como uma chave inválida, dispare o fluxo de erro. No n8n 3.5.7, o Structured Output Parser põe o esquema no prompt e lança um erro quando o JSON não confere, antes da conferência. Isso foi conferido no código da Basic LLM Chain.
- **Opções consideradas**: 1) Basic LLM Chain sem o parser, com o Ollama em `format: json` e o esquema no prompt, e um nó Code que faz o parse e confere — o JSON inválido vira reprovação e a falha da API continua sendo erro, mas o n8n não impõe o esquema. 2) O parser com "On Error: continuar pela saída de erro" — o n8n valida, mas o JSON inválido e a falha da API caem na mesma saída, e separá-los pelo texto do erro é frágil. 3) O parser padrão — o JSON inválido para a execução, contra a §2.2, e o eval não conta as saídas inválidas.
- **Decisão**: Opção 1. A saída estruturada é o modo JSON do Ollama, com o esquema e os valores do D-013 no prompt. O nó Code "Conferir e priorizar" confere o esquema. Com o `format: json`, a Basic LLM Chain do n8n 3.5.7 faz ela mesma o parse da resposta, e o Ollama restringe a geração a JSON válido. Assim, a conferência reprova o JSON que não segue o esquema: o que não é objeto e o que tem campo faltando, campo a mais ou valor fora da lista. Uma resposta cortada, a única que quebra a sintaxe, vira erro de execução, e o modelo tem um limite de tokens para a geração não travar. Esse ponto foi confirmado pelo humano em 2026-12-13, depois da leitura do código da chain.
- **Consequências**: + o JSON fora do esquema manda o chamado à revisão, a falha da API chega ao `avisar-erro`, e o eval conta as saídas inválidas, inclusive as execuções com erro / − uma resposta cortada vira erro de execução, e não revisão, e a F1-03 precisa tratar o chamado cuja classificação falhou; o esquema é conferido depois, e não imposto durante a geração; trocar de provedor exige ligar o modo JSON do novo modelo.
- **Y-statement**: No contexto de um LLM que precisa devolver a classificação em JSON, diante de o parser do n8n transformar um JSON inválido em erro de execução, decidimos usar o modo JSON do Ollama e conferir o esquema num nó Code para que o JSON inválido vá à revisão e a falha da API continue sendo erro, aceitando que o esquema não é imposto durante a geração.
- **Documentos afetados**: `workflows/classificar-chamado.json`
- **ADR**: —
- **Substitui**: —

### D-020 — Mais de um problema no mesmo chamado

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: A §2.2 manda a conferência sem modelo reprovar o chamado que traz mais de um problema, mas os documentos não diziam de onde vem esse sinal. O modelo só devolvia categoria, tipo, impacto e urgência.
- **Opções consideradas**: 1) Um campo booleano `mais_de_um_problema` — simples de conferir e de medir, mas muda a §2. 2) A lista das categorias de cada problema — dá mais informação à revisão, mas aumenta o esquema, o que pesa para um modelo de 3B. 3) Uma regra por palavras no nó Code — não muda o esquema, mas é frágil e erra nos dois sentidos.
- **Decisão**: Opção 1. O modelo devolve também `mais_de_um_problema`, e a conferência reprova o chamado quando o campo vem `true`. Se o campo faltar ou não for booleano, a saída é inválida.
- **Consequências**: + um sinal explícito, que a revisão e o eval enxergam / − depende de o modelo perceber o segundo problema. O gabarito não tem esse campo, porque os rótulos continuam a ser categoria, tipo, impacto e urgência. O eval mostra, no caso difícil `dois_problemas`, quantos chamados o modelo marcou.
- **Y-statement**: No contexto de uma conferência sem modelo que precisa reprovar chamados com dois problemas, diante da falta de um sinal para isso, decidimos pedir ao modelo o campo booleano `mais_de_um_problema` para ter um sinal explícito e mensurável, aceitando depender de o modelo perceber o segundo problema.
- **Documentos afetados**: requisitos.md §2 (linha do `classificar-chamado`) e §2.2
- **ADR**: —
- **Substitui**: —

### D-021 — TypeScript do eval no Node, sem build

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O D-008 pôs o eval em TypeScript, e a F1-02 tinha de dizer como rodá-lo. A máquina de desenvolvimento tem o Node 24.21, que roda arquivos `.ts` removendo os tipos, sem flag.
- **Opções consideradas**: 1) Node nativo, com `node --test`, e `typescript` e `@types/node` como dependências de desenvolvimento só para o `tsc --noEmit` — só o Node roda, mas a sintaxe tem de ser apagável (sem `enum`), e os imports levam `.ts`. 2) `tsx` e Vitest — mais recursos de teste, com mais dependências. 3) Compilar com o `tsc` e rodar o JS — funciona em qualquer Node, com um passo de build e uma pasta `dist/`.
- **Decisão**: Opção 1, com Node 24 ou mais novo (`engines`) e o `package.json` na raiz, para que o `npm test` da verificação rode dali.
- **Consequências**: + nenhuma dependência em execução e nenhum passo de build / − sem `enum`, `namespace` nem propriedades de parâmetro no código; a checagem de tipos é um comando à parte (`npm run typecheck`).
- **Y-statement**: No contexto de um eval em TypeScript numa máquina com Node 24, diante da escolha de como rodá-lo, decidimos usar a remoção de tipos e o executor de testes do próprio Node, com o `tsc` só para checar os tipos, para não ter dependência em execução nem passo de build, aceitando os limites da sintaxe apagável.
- **Documentos afetados**: `package.json` · `tsconfig.json` · `AGENTS.md` (Comandos)
- **ADR**: —
- **Substitui**: —

### D-022 — Formato dos resultados do eval

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O RNF-04 pede os resultados do eval versionados, e a F1-02 tinha de definir o formato. O repositório é público, e os resultados servem de evidência para ligar a classificação automática (D-004).
- **Opções consideradas**: 1) Um JSON e um Markdown por execução, nomeados por data e modelo — cada rodada fica como evidência, mas os arquivos se acumulam. 2) Só um JSON por execução — completo, mas ruim de ler no repositório. 3) Um par de arquivos por modelo, sobrescrito a cada rodada — pasta enxuta, com o histórico só no git.
- **Decisão**: Opção 1, em `avaliacao/resultados/AAAA-MM-DD-<modelo>.json` e `.md`, com sufixo `-2`, `-3` quando o nome já existir. O JSON traz as métricas do modelo e da referência e, para cada chamado, o gabarito, a saída do modelo, a prioridade, a conferência e o texto que foi ao modelo. O Markdown resume as métricas, a comparação com a referência e o veredito do D-004.
- **Consequências**: + o README e o D-004 apontam para uma rodada fixa / − a pasta cresce a cada rodada versionada.
- **Y-statement**: No contexto de resultados do eval que servem de evidência num repositório público, diante da escolha entre guardar cada rodada e sobrescrever a última, decidimos gravar um JSON e um Markdown por execução, nomeados por data e modelo, para que cada decisão aponte para uma rodada fixa, aceitando que a pasta cresça.
- **Documentos afetados**: `avaliacao/resultados/`
- **ADR**: —
- **Substitui**: —

### D-023 — Autoria do conjunto do eval

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O `AGENTS.md` diz que o humano escreve ou revisa os rótulos e que o modelo avaliado nunca os gera, e o plano da F1-02 pede chamados "rotulados pelo humano". Faltava dizer quem escreve os textos e os rótulos.
- **Opções consideradas**: 1) O agente escreve os textos e os rótulos, e o humano revisa cada rótulo — mais rápido, com risco de o humano se ancorar na proposta. 2) O humano escreve tudo — mais independente e mais trabalhoso. 3) O agente escreve os textos e o humano rotula — rótulos independentes, com cerca de 360 escolhas para o humano.
- **Decisão**: Opção 1. O agente de código (Claude) escreve os textos sintéticos e propõe os rótulos. O modelo avaliado é outro, o `ministral-3:3b` (D-018). Cada chamado traz `revisado: false` até o humano conferir o rótulo e trocar para `true`, e o script do eval se recusa a rodar enquanto houver algum `false`.
- **Consequências**: + menos trabalho para o humano, sem que nenhum rótulo entre no eval sem conferência / − risco de ancoragem na proposta do agente; textos escritos por um LLM tendem a ser mais limpos que chamados reais.
- **Y-statement**: No contexto de um conjunto de pelo menos 80 chamados rotulados, diante do custo de o humano escrever tudo, decidimos que o agente escreve os textos e propõe os rótulos e que o humano confere cada um para ter o conjunto mais cedo sem rótulo sem revisão, aceitando o risco de ancoragem.
- **Documentos afetados**: `avaliacao/chamados.jsonl` · `avaliacao/avaliar.ts`
- **ADR**: —
- **Substitui**: —

### D-024 — Saídas inválidas nas métricas do eval

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O limiar do D-004 fala em acerto de categoria, chamados de segurança "com outra categoria" e chamados críticos ou altos "com prioridade baixa". Uma saída inválida, por JSON quebrado ou valor fora da lista, não tem categoria nem prioridade e, na operação, iria à revisão. Os documentos não diziam como ela conta.
- **Opções consideradas**: 1) Erro em todas as métricas, com o total no denominador — a leitura mais rigorosa. 2) Erro só no acerto, fora das duas métricas de tolerância zero — leitura literal, mais branda. 3) Fora do denominador, contada à parte — infla o acerto, o que é afrouxar a métrica.
- **Decisão**: Opção 1. O denominador é sempre o total de chamados. Uma saída inválida é erro no acerto de categoria e de prioridade. Num chamado de `seguranca`, conta como segurança perdida, e num chamado crítico ou alto, como "saiu baixa".
- **Consequências**: + o limiar só passa se o modelo acertar de fato, sem contar com a revisão para cobrir as falhas / − um modelo que erra o formato com frequência é reprovado, mesmo que a revisão salvasse esses chamados.
- **Y-statement**: No contexto do limiar que liga a classificação automática, diante de saídas inválidas que não têm categoria nem prioridade, decidimos contá-las como erro em todas as métricas para que o limiar meça só o que o modelo acerta, aceitando reprovar um modelo cujas falhas de formato a revisão absorveria.
- **Documentos afetados**: `avaliacao/metricas.ts`
- **ADR**: —
- **Substitui**: —

### D-025 — Dados pessoais medidos no eval

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: A F1-02 cobre o RN-02, que pede nome, e-mail, telefone e CPF do solicitante mascarados antes do modelo, mas a Entrega só pede que o eval conte os segredos que chegaram ao modelo.
- **Opções consideradas**: 1) Contar os dados pessoais que chegaram ao modelo, como número informativo, fora do limiar do D-004 — prova o RN-02 de ponta a ponta sem mudar o D-004. 2) Contar e pôr no limiar — mais rigoroso, mas cria uma decisão que substitui o D-004. 3) Não contar — fica só o que a Entrega pede, e o RN-02 é conferido à mão.
- **Decisão**: Opção 1. Cada chamado do conjunto lista os dados pessoais plantados no texto: o nome do solicitante e cada e-mail, telefone e CPF. O eval conta os chamados em que algum deles chegou ao texto que foi ao modelo. Nomes de terceiros ficam de fora, porque o D-002 aceita que passem.
- **Consequências**: + um vazamento aparece no resultado de cada rodada / − como fica fora do limiar, um vazamento não impede ligar a classificação automática; ele é tratado como defeito do nó Code.
- **Y-statement**: No contexto de um eval que já mede os segredos que chegam ao modelo, diante de o RN-02 não ter medida automática, decidimos contar também os dados pessoais plantados que chegam ao modelo, como número informativo, para provar o RN-02 a cada rodada, aceitando que um vazamento não bloqueie a classificação automática.
- **Documentos afetados**: `avaliacao/chamados.jsonl` · `avaliacao/metricas.ts`
- **ADR**: —
- **Substitui**: —

### D-026 — Prompt sem ajuste pelo conjunto do eval

- **Data**: 2026-12-13
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: Antes da montagem dos fluxos, o agente rodou uma prévia do eval, com os rótulos ainda não revisados. A prévia usou os mesmos nós Code e o mesmo prompt, chamando o Ollama direto, sem o n8n. Em 5 dos 10 chamados de `nao_e_chamado`, o `ministral-3:3b` repetiu "nao_e_chamado" em tipo, impacto e urgência, e a conferência reprovou essas saídas como inválidas (D-019 e D-024). O prompt tinha sido escrito só a partir dos requisitos. Ajustá-lo agora usaria o próprio conjunto do eval para melhorar o resultado.
- **Opções consideradas**: 1) Manter o prompt na primeira rodada oficial — o resultado mede o prompt sem contaminação, e um ajuste vira uma rodada nova, registrada à parte. 2) Ajustar já, com uma linha genérica que manda preencher sempre os cinco campos com valores das listas — corrige o formato, e não o julgamento, mas foi motivado por uma rodada sobre o próprio conjunto.
- **Decisão**: Opção 1. A primeira rodada oficial usa o prompt como foi escrito. Um ajuste posterior entra numa decisão própria, com uma nova rodada gravada ao lado da primeira (D-022) e, de preferência, medida com chamados que não estavam no conjunto.
- **Consequências**: + a primeira rodada é uma medida limpa, e os ajustes seguintes mostram um antes e depois / − a primeira rodada já sai com saídas inválidas que um ajuste simples talvez evitasse.
- **Y-statement**: No contexto de uma prévia que revelou uma falha de formato do modelo, diante do risco de ajustar o prompt ao próprio conjunto do eval, decidimos manter o prompt na primeira rodada oficial para medi-lo sem contaminação, aceitando saídas inválidas que um ajuste simples talvez evitasse.
- **Documentos afetados**: `workflows/classificar-chamado.json` (prompt) · `avaliacao/resultados/`
- **ADR**: —
- **Substitui**: —

### D-027 — Exportação dos fluxos pelo agente

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O `AGENTS.md` deixava a exportação dos fluxos (`scripts/exportar-fluxos.sh`) com o humano, depois de montar cada fluxo no editor. Na F1-02, o humano perguntou se o agente podia exportar. O script só lê os fluxos pela CLI do n8n e grava em `workflows/`, sem edição à mão.
- **Opções consideradas**: 1) O agente exporta em todas as tarefas — um passo a menos para o humano, e o agente revisa o JSON logo depois de gerá-lo, mas o diff ainda passa pelo humano no commit. 2) Só na F1-02 — exceção registrada no plano, e nas outras tarefas o humano exporta.
- **Decisão**: Opção 1. O humano monta os fluxos no editor e avisa o agente. O agente roda `scripts/exportar-fluxos.sh` e confere o JSON: nenhuma credencial, nenhum `pinData`, nenhum `shared` e só os fluxos esperados. No relatório, ele lista os arquivos de `workflows/` criados, alterados e removidos. A edição à mão desses arquivos continua dependendo de pergunta, e o commit continua com o humano.
- **Consequências**: + um passo manual a menos, e a revisão do JSON acontece logo depois da exportação / − o script apaga de `workflows/` o fluxo que sumiu do n8n, então um fluxo apagado por engano no editor só aparece no diff; por isso o relatório lista as remoções.
- **Y-statement**: No contexto de fluxos montados no editor e versionados por um script de exportação, diante de um passo manual que o agente pode rodar sem editar o JSON, decidimos que o agente roda a exportação e revisa o resultado em todas as tarefas para tirar um passo do humano, aceitando que uma remoção acidental só apareça no diff e no relatório.
- **Documentos afetados**: `AGENTS.md` (Divisão do trabalho nos fluxos e Definição de pronto) · skill local `tarefa`
- **ADR**: —
- **Substitui**: —

### D-028 — Montagem dos fluxos da F1-02 pelo agente

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O `AGENTS.md` diz que o humano monta os fluxos no editor do n8n e que o agente entrega as instruções. Na F1-02, o humano pediu que o agente montasse os fluxos `classificar-chamado` e `avaliar`. A CLI do n8n 3.5.7 importa fluxos e credenciais e publica fluxos.
- **Opções consideradas**: 1) Só na F1-02 — uma exceção, e o `AGENTS.md` não muda. 2) Em todas as tarefas — o `AGENTS.md` muda, e o humano passa a revisar fluxos que não montou; fluxos com formulário e espera por resposta, como os da F1-03, são mais arriscados de escrever em JSON.
- **Decisão**: Opção 1. O agente:
  - escreve o JSON dos dois fluxos fora de `workflows/` e o importa com `n8n import:workflow`;
  - cria a credencial `Ollama local`, que não tem segredo, com `n8n import:credentials`;
  - publica os fluxos com `n8n publish:workflow`, testa pelo webhook e exporta (D-027).

  A credencial `Token do avaliar` é criada pelo humano, com um comando que lê o `AVALIAR_TOKEN` do próprio `.env`, porque o agente não lê nem altera o `.env`. O humano também apaga no editor o fluxo de teste da F1-01 e confere os dois fluxos antes do commit.
- **Consequências**: + o humano não precisa montar nó por nó, e os fluxos saem iguais ao roteiro / − o humano revisa fluxos que não montou; um parâmetro errado no JSON só aparece no teste ou no editor.
- **Y-statement**: No contexto de dois fluxos da F1-02 que a CLI do n8n consegue importar e publicar, diante do pedido do humano para não montá-los à mão, decidimos que o agente os monta por importação só nesta tarefa para poupar o trabalho manual sem mudar a regra do projeto, aceitando que o humano revise fluxos que não montou.
- **Documentos afetados**: plano da F1 (F1-02) · `.claude/montagem-f1-02.md` (fica como referência)
- **ADR**: —
- **Substitui**: —
