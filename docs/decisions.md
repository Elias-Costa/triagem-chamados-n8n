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
