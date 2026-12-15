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
| [D-029](#d-029--prazo-em-horário-útil-por-função-sql) | 2026-12-14 | Prazo em horário útil por função SQL | aceita | — |
| [D-030](#d-030--protocolo-por-ano-e-sequência) | 2026-12-14 | Protocolo por ano e sequência | aceita | — |
| [D-031](#d-031--contrato-do-webhook-de-abertura) | 2026-12-14 | Contrato do webhook de abertura | aceita | — |
| [D-032](#d-032--validação-da-abertura) | 2026-12-14 | Validação da abertura | substituída | — |
| [D-033](#d-033--montagem-dos-fluxos-da-f1-03-pelo-agente) | 2026-12-14 | Montagem dos fluxos da F1-03 pelo agente | aceita | — |
| [D-034](#d-034--confirmação-ao-solicitante-em-dois-e-mails) | 2026-12-14 | Confirmação ao solicitante em dois e-mails | aceita | — |
| [D-035](#d-035--prazos-contados-desde-a-abertura) | 2026-12-14 | Prazos contados desde a abertura | aceita | — |
| [D-036](#d-036--feriados-quando-a-brasilapi-não-responde) | 2026-12-14 | Feriados quando a BrasilAPI não responde | aceita | — |
| [D-037](#d-037--falha-da-classificação-e-tipo-na-revisão) | 2026-12-14 | Falha da classificação e tipo na revisão | aceita | — |
| [D-038](#d-038--nao_e_chamado-sem-aviso-de-fila) | 2026-12-14 | `nao_e_chamado` sem aviso de fila | aceita | — |
| [D-039](#d-039--remetente-dos-e-mails) | 2026-12-14 | Remetente dos e-mails | aceita | — |
| [D-040](#d-040--resposta-do-formulário-pelo-nó-de-resposta) | 2026-12-14 | Resposta do formulário pelo nó de resposta | aceita | — |
| [D-041](#d-041--montagem-dos-fluxos-da-f1-04-pelo-agente) | 2026-12-14 | Montagem dos fluxos da F1-04 pelo agente | aceita | — |
| [D-042](#d-042--encerramento-e-reabertura) | 2026-12-14 | Encerramento e reabertura | aceita | — |
| [D-043](#d-043--descrição-da-solução) | 2026-12-14 | Descrição da solução | aceita | — |
| [D-044](#d-044--primeira-resposta-e-aviso-ao-assumir) | 2026-12-14 | Primeira resposta e aviso ao assumir | aceita | — |
| [D-045](#d-045--prazos-vigiados-pelo-monitor) | 2026-12-14 | Prazos vigiados pelo monitor | aceita | — |
| [D-046](#d-046--e-mail-da-coordenação) | 2026-12-14 | E-mail da coordenação | aceita | — |
| [D-047](#d-047--login-e-responsável-no-formulário-de-atualização) | 2026-12-14 | Login e responsável no formulário de atualização | aceita | — |
| [D-048](#d-048--montagem-dos-fluxos-da-f1-05-pelo-agente) | 2026-12-14 | Montagem dos fluxos da F1-05 pelo agente | aceita | — |
| [D-049](#d-049--destino-e-conteúdo-do-aviso-de-falha) | 2026-12-14 | Destino e conteúdo do aviso de falha | aceita | — |
| [D-050](#d-050--registro-das-falhas) | 2026-12-14 | Registro das falhas | aceita | — |
| [D-051](#d-051--limpeza-das-execuções-a-cada-minuto) | 2026-12-14 | Limpeza das execuções a cada minuto | aceita | — |
| [D-052](#d-052--novas-tentativas-no-modelo-e-na-brasilapi) | 2026-12-14 | Novas tentativas no modelo e na BrasilAPI | aceita | — |
| [D-053](#d-053--envio-do-relatório-semanal) | 2026-12-14 | Envio do relatório semanal | aceita | — |
| [D-054](#d-054--conteúdo-do-relatório-semanal) | 2026-12-14 | Conteúdo do relatório semanal | aceita | — |
| [D-055](#d-055--preparação-do-n8n-por-script) | 2026-12-14 | Preparação do n8n por script | aceita | — |
| [D-056](#d-056--prazo-de-guarda-dos-chamados) | 2026-12-14 | Prazo de guarda dos chamados | aceita | — |
| [D-057](#d-057--ollama-do-host-no-linux) | 2026-12-14 | Ollama do host no Linux | aceita | — |
| [D-058](#d-058--demonstração-em-gif) | 2026-12-14 | Demonstração em GIF | aceita | — |
| [D-059](#d-059--ci-e-checagem-dos-fluxos) | 2026-12-14 | CI e checagem dos fluxos | aceita | — |
| [D-060](#d-060--licença-mit) | 2026-12-15 | Licença MIT | aceita | — |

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

### D-029 — Prazo em horário útil por função SQL

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O prazo em horário útil (D-009) é calculado na abertura, depois da revisão e, na F1-04, no aviso de 80% do prazo. Os documentos não diziam onde fica esse cálculo. Num nó Code, haveria uma cópia dele em cada fluxo.
- **Opções consideradas**: 1) Uma função `prazo_util(inicio, horas)` em PL/pgSQL, num script novo de `sql/`, que lê `configuracao` e `feriados` — uma cópia só, testável no `psql`, mas fora do editor do n8n e com mudança no schema. 2) Um nó Code em JavaScript copiado em cada fluxo — tudo visível no n8n, com duas ou três cópias que podem divergir. 3) Um subfluxo `calcular-prazos` — uma cópia em JavaScript, mas com um fluxo fora da §2 e uma execução a mais por chamado.
- **Decisão**: Opção 1, em `sql/004_protocolo_e_prazo_util.sql`. A função soma as horas úteis a partir do início, no fuso e no horário de `horario_util`, e pula os dias fora de `dias_semana` e os dias de `feriados`. Um início fora do horário útil começa a contar na abertura seguinte. O papel `atendimento` só ganha `EXECUTE` na função.
- **Consequências**: + o mesmo cálculo serve ao `abrir-chamado`, ao `revisar-chamado` e ao `monitorar-prazos` da F1-04, e o encaminhamento grava os dois prazos num só UPDATE / − parte da regra fica em PL/pgSQL, fora do editor do n8n; o script novo é aplicado à mão no volume existente (D-010).
- **Y-statement**: No contexto de um prazo em horário útil calculado em três fluxos, diante do risco de manter cópias do mesmo código, decidimos escrever o cálculo numa função SQL que lê a configuração e os feriados para ter uma implementação só e testável no `psql`, aceitando parte da regra fora do editor do n8n.
- **Documentos afetados**: `sql/004_protocolo_e_prazo_util.sql` · `AGENTS.md` (Comandos)
- **ADR**: —
- **Substitui**: —

### D-030 — Protocolo por ano e sequência

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: A F1-03 grava cada chamado com protocolo (RF-02), mas nenhum documento definia o formato. A coluna `chamados.protocolo` só é texto obrigatório e único.
- **Opções consideradas**: 1) Ano e sequência, como `2026-000042`, gerados pelo banco com um valor padrão e uma sequência própria — legível e sem colisão, mas muda o schema e o número mostra o volume de chamados. 2) Data e código aleatório, como `20261214-K7Q2XM`, gerados num nó Code — sem mudar o banco, mas menos legível, e uma colisão, muito rara, vira erro de execução. 3) Só o id — mais simples, mas sem o ano e sem cara de protocolo.
- **Decisão**: Opção 1. O valor padrão de `protocolo` junta o ano da abertura, no fuso `America/Sao_Paulo`, e o próximo número da sequência `chamados_protocolo_seq`, com pelo menos seis dígitos. A sequência não reinicia a cada ano. O papel `atendimento` ganha `USAGE` na sequência, e o fluxo não informa o protocolo no INSERT.
- **Consequências**: + um protocolo curto, que nenhum fluxo precisa gerar / − muda o schema (D-010); o número mostra quantos chamados foram abertos; o fuso fica fixo no valor padrão, porque um valor padrão não pode consultar `configuracao`.
- **Y-statement**: No contexto de um protocolo sem formato definido, diante da escolha entre um número legível gerado pelo banco e um código aleatório gerado no fluxo, decidimos usar o ano e uma sequência própria como valor padrão da coluna para ter um protocolo curto e sem colisão, aceitando mudar o schema e mostrar o volume de chamados.
- **Documentos afetados**: `sql/004_protocolo_e_prazo_util.sql`
- **ADR**: —
- **Substitui**: —

### D-031 — Contrato do webhook de abertura

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O RF-01 pede um webhook JSON autenticado por cabeçalho, sem definir o caminho, os campos, o cabeçalho nem a resposta. O `AGENTS.md` manda perguntar antes de definir ou mudar o formato do webhook.
- **Opções consideradas**: 1) Campos com os nomes do `avaliar` e das colunas do banco, com token próprio — vocabulário único, com uma credencial a mais. 2) Campos curtos, como os rótulos do formulário — diferem do `avaliar` e do banco. 3) Reaproveitar o `AVALIAR_TOKEN` — uma credencial a menos, mas quem pode avaliar também pode abrir chamados.
- **Decisão**: Opção 1:
  - `POST /webhook/chamados`. O formulário fica em `/form/abrir-chamado`, porque o mesmo caminho nos dois gatilhos daria conflito no n8n.
  - Corpo JSON com `solicitante_nome`, `solicitante_email`, `solicitante_setor`, `titulo` e `descricao`, todos texto.
  - Cabeçalho `X-Abrir-Chamado-Token`, com o valor de `ABRIR_CHAMADO_TOKEN` do `.env`, na credencial Header Auth `Token do abrir-chamado`. Sem o token certo, o n8n responde 403.
  - Resposta 201 com `{"protocolo": "…", "situacao": "aberto"}` logo depois de gravar, antes da classificação, e 400 com `{"erros": […]}` quando a validação (D-032) reprova.
- **Consequências**: + o mesmo vocabulário no webhook, no `avaliar` e no banco, e quem chama recebe o protocolo sem esperar o modelo / − um segredo a mais no `.env`; um `.env` criado antes da F1-03 precisa ganhar a linha nova.
- **Y-statement**: No contexto de um webhook de abertura sem contrato definido, diante da escolha entre reaproveitar nomes e credenciais e criar os próprios, decidimos usar os nomes de campos do `avaliar` e do banco, com um token próprio e o protocolo na resposta, para manter um vocabulário único e separar as permissões, aceitando um segredo a mais no `.env`.
- **Documentos afetados**: `.env.example` · `AGENTS.md` (Comandos) · `workflows/abrir-chamado.json`
- **ADR**: —
- **Substitui**: —

### D-032 — Validação da abertura

- **Data**: 2026-12-14
- **Status**: substituída
- **Decisor**: humano (proposta: agente)
- **Contexto**: A F1-03 pede a validação do chamado, sem dizer as regras. O formulário do n8n exige os campos e o formato do e-mail, mas não limita o tamanho e responde "recebido" antes de o fluxo rodar, então não consegue mostrar um erro de validação.
- **Opções consideradas**: 1) No formulário, não gravar e mandar ao solicitante um e-mail com o motivo — o solicitante sabe o que houve, com um nó de e-mail a mais. 2) O formulário esperar o fim do fluxo e mostrar o erro — resposta direta, mas toda abertura espera o modelo, uns 15 s. 3) Limites só no webhook — mais simples, mas o banco aceita textos enormes vindos do formulário.
- **Decisão**: Opção 1. As regras valem para os dois canais: os cinco campos são obrigatórios e não podem ficar vazios depois de tirar os espaços, o e-mail precisa ter um formato válido, o título tem até 200 caracteres e a descrição, até 5000. No webhook, a reprovação responde 400 com a lista dos erros (D-031). No formulário, nada é gravado, e o solicitante recebe um e-mail com o motivo. As mensagens de erro não repetem o texto do chamado.
- **Consequências**: + o mesmo critério nos dois canais, e quem usa o formulário não fica sem resposta / − o formulário mostra "recebido" mesmo quando a validação reprova; nome e setor não têm limite de tamanho.
- **Y-statement**: No contexto de um formulário que responde antes de o fluxo validar, diante do risco de um chamado reprovado sumir sem aviso, decidimos validar os dois canais com as mesmas regras e avisar por e-mail o solicitante do formulário para que ninguém fique sem resposta, aceitando que o formulário mostre "recebido" antes da validação.
- **Documentos afetados**: `workflows/abrir-chamado.json`
- **ADR**: —
- **Substitui**: —

### D-033 — Montagem dos fluxos da F1-03 pelo agente

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O `AGENTS.md` diz que o humano monta os fluxos no editor. O D-028 abriu uma exceção só para a F1-02 e citou os fluxos da F1-03, com formulário e espera por resposta, como mais arriscados de escrever em JSON. Na F1-03, o humano pediu que o agente monte também `abrir-chamado` e `revisar-chamado`.
- **Opções consideradas**: 1) O agente monta por importação, nos termos do D-028 — os fluxos chegam testados de ponta a ponta, mas o humano revisa fluxos que não montou. 2) O humano monta pelo roteiro — segue a regra do `AGENTS.md`, com uns 30 nós e mais idas e voltas.
- **Decisão**: Opção 1, só na F1-03. O agente:
  - escreve o JSON de `abrir-chamado` e `revisar-chamado` fora de `workflows/` e o importa com `n8n import:workflow`;
  - cria a credencial `Mailpit`, que não tem segredo, com `n8n import:credentials`;
  - publica os fluxos com `n8n publish:workflow`, testa e exporta (D-027).

  As credenciais `Banco atendimento` e `Token do abrir-chamado` usam valores do `.env` e são criadas pelo humano, com comandos que o agente entrega, porque o agente não lê nem altera o `.env`. O humano confere os dois fluxos no editor antes do commit.
- **Consequências**: + menos trabalho manual, e os fluxos chegam ao humano já testados / − o humano revisa fluxos que não montou; o `AGENTS.md` não muda, e a próxima tarefa volta à regra, salvo nova decisão.
- **Y-statement**: No contexto de dois fluxos da F1-03 que a CLI do n8n consegue importar e publicar, diante do pedido do humano para não montá-los à mão, decidimos que o agente os monta por importação só nesta tarefa para entregá-los testados, aceitando que o humano revise fluxos que não montou.
- **Documentos afetados**: plano da F1 (F1-03) · `.claude/montagem-f1-03.md` (fica como referência)
- **ADR**: —
- **Substitui**: —

### D-034 — Confirmação ao solicitante em dois e-mails

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O RF-02 pede a confirmação da abertura com protocolo, categoria, prioridade e prazo de solução. Quando o chamado vai à revisão (§2.2), esses dados só saem depois da resposta da triagem. O plano da F1-03 previa a pergunta.
- **Opções consideradas**: 1) Dois e-mails, com o protocolo na abertura e a confirmação completa depois da revisão — o solicitante tem o protocolo na hora, com um e-mail a mais. 2) Um e-mail só, depois da revisão — quem usa o formulário fica sem protocolo até a triagem responder. 3) Um e-mail na abertura, com a classificação do modelo marcada como provisória — ela pode mudar e expõe a sugestão do modelo, como `seguranca`.
- **Decisão**: Opção 1. Quando o chamado vai à revisão, o solicitante recebe na abertura o protocolo e o aviso de que o chamado está em triagem e, depois da revisão, a confirmação do RF-02. Sem revisão, recebe só a confirmação do RF-02. O primeiro e-mail não traz nada da sugestão do modelo.
- **Consequências**: + o solicitante tem o protocolo logo, e a confirmação completa só traz dados definitivos / − dois e-mails nos chamados que passam pela revisão.
- **Y-statement**: No contexto de uma confirmação que deve trazer categoria, prioridade e prazo, diante de esses dados só existirem depois da revisão, decidimos mandar o protocolo na abertura e a confirmação completa depois da revisão para que o solicitante tenha o protocolo na hora sem receber dados provisórios, aceitando dois e-mails nesses chamados.
- **Documentos afetados**: requisitos.md RF-02
- **ADR**: —
- **Substitui**: —

### D-035 — Prazos contados desde a abertura

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: Os documentos não diziam se os prazos de um chamado que passa pela revisão contam desde a abertura ou desde o fim da revisão. O plano da F1-03 previa a pergunta.
- **Opções consideradas**: 1) Desde a abertura — mede a espera do solicitante, como no ITIL, e o tempo da triagem consome o prazo. 2) Desde o fim da revisão — a equipe recebe o prazo inteiro, e o tempo da triagem não aparece em nenhum prazo.
- **Decisão**: Opção 1. Os dois prazos partem de `chamados.aberto_em`, com ou sem revisão.
- **Consequências**: + um ponto de partida único, e a demora da triagem aparece nos prazos e nos avisos da F1-04 / − uma revisão demorada encurta o tempo da equipe, e um chamado pode chegar à fila perto do vencimento.
- **Y-statement**: No contexto de chamados que esperam a revisão antes de chegar à fila, diante da escolha do momento em que o prazo começa, decidimos contar os prazos desde a abertura para medir a espera do solicitante, aceitando que a demora da triagem consuma o prazo da equipe.
- **Documentos afetados**: requisitos.md §4
- **ADR**: —
- **Substitui**: —

### D-036 — Feriados quando a BrasilAPI não responde

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: Os feriados nacionais vêm da BrasilAPI e ficam em `feriados` (D-009). Os documentos não diziam o que fazer quando ela não responde. O plano da F1-03 previa a pergunta.
- **Opções consideradas**: 1) Seguir sem os feriados que faltam e tentar de novo no próximo chamado — o chamado não para, mas o prazo pode sair mais curto. 2) Falhar a execução — o aviso vai ao `avisar-erro` (F1-05), mas o chamado fica parado em `aberto`, sem encaminhamento nem confirmação.
- **Decisão**: Opção 1. A cada chamado, o `abrir-chamado` confere se `feriados` tem o ano corrente e o seguinte e busca na BrasilAPI só os anos que faltam. Se a busca falhar, o fluxo segue. O evento `encaminhado` registra em `feriados_faltando` os anos do prazo que não estavam na tabela. As novas tentativas automáticas (Retry On Fail) ficam para a F1-05.
- **Consequências**: + uma falha da BrasilAPI não segura nenhum chamado, e o chamado seguinte completa a tabela / − um prazo calculado sem os feriados pode vencer antes do devido e não é recalculado depois.
- **Y-statement**: No contexto de feriados buscados numa API externa, diante do risco de a API não responder na abertura de um chamado, decidimos seguir sem os feriados que faltam, registrar a falta no evento e tentar de novo no chamado seguinte para que nenhum chamado fique parado, aceitando um prazo eventualmente mais curto.
- **Documentos afetados**: requisitos.md §5 (`feriados`)
- **ADR**: —
- **Substitui**: —

### D-037 — Falha da classificação e tipo na revisão

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: Uma resposta cortada do modelo, ou uma falha na chamada ao Ollama, vira erro de execução no `classificar-chamado` (D-019), e a F1-03 tinha de tratar o chamado cuja classificação falhou. Além disso, o formulário de revisão da §2 só tinha categoria, impacto e urgência: sem a sugestão do modelo, o tipo ficaria vazio.
- **Opções consideradas**: 1) Mandar à revisão sem sugestão e pôr o tipo no formulário — o chamado sai sempre completo, mas muda a §2 e a §2.2. 2) Mandar à revisão sem sugestão e sem o tipo — requisitos.md não muda, e o tipo fica vazio quando o modelo falha. 3) Deixar a execução falhar — o chamado fica em `aberto` até alguém agir, e o aviso só chega na F1-05.
- **Decisão**: Opção 1. O nó que chama o `classificar-chamado` segue pela saída de erro, e o chamado vai à revisão sem sugestão, com o motivo "a classificação falhou". O formulário de revisão pede categoria, tipo, impacto e urgência, já marcados com a sugestão do modelo quando ela existe. A execução com erro do `classificar-chamado` fica guardada por até 7 dias, como as outras (D-006).
- **Consequências**: + nenhum chamado fica parado por uma falha do modelo, e todo chamado encaminhado tem os quatro campos / − a execução do `abrir-chamado` termina com sucesso mesmo quando o modelo falha, então o aviso de erro da F1-05 precisa sair da execução do próprio `classificar-chamado`.
- **Y-statement**: No contexto de uma classificação que pode falhar por erro do modelo, diante do risco de o chamado ficar parado ou sair incompleto, decidimos mandá-lo à revisão sem sugestão e pedir também o tipo no formulário para que todo chamado chegue à fila completo, aceitando que o aviso de erro dependa da execução do subfluxo.
- **Documentos afetados**: requisitos.md §2 (linha do `revisar-chamado`) e §2.2
- **ADR**: —
- **Substitui**: —

### D-038 — `nao_e_chamado` sem aviso de fila

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O D-014 mandou `nao_e_chamado` à equipe `Triagem` e deixou para a F1-03 decidir se o aviso de fila (RF-06) é mandado, já que essa categoria sempre passa pela revisão da própria triagem (RN-05).
- **Opções consideradas**: 1) Sem o aviso — o chamado fica `encaminhado` à `Triagem`, com prazo, e só o solicitante recebe a confirmação. 2) Com o aviso — a regra fica igual para todas as categorias, e a triagem recebe um e-mail sobre o chamado que acabou de revisar.
- **Decisão**: Opção 1. Depois da revisão, um `nao_e_chamado` é encaminhado à `Triagem` sem o aviso de fila, e o solicitante recebe a confirmação normal (D-034).
- **Consequências**: + a triagem não recebe um aviso sobre o que ela mesma acabou de decidir / − o RF-06 ganha uma exceção.
- **Y-statement**: No contexto de uma categoria cuja fila é a própria equipe que a revisa, diante de um aviso de fila redundante, decidimos não mandar o aviso de `nao_e_chamado` para não repetir à triagem o que ela acabou de decidir, aceitando uma exceção no RF-06.
- **Documentos afetados**: requisitos.md RF-06
- **ADR**: —
- **Substitui**: —

### D-039 — Remetente dos e-mails

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: Os fluxos mandam a revisão, o aviso à fila e a confirmação ao solicitante, mas nenhum documento definia o remetente.
- **Opções consideradas**: 1) `chamados@empresa.test` — não se confunde com as caixas das equipes. 2) `triagem@empresa.test` — reaproveita a caixa da triagem, mas a resposta do solicitante cairia lá. 3) `nao-responda@empresa.test` — deixa claro que ninguém lê as respostas, mas o solicitante não tem a quem responder.
- **Decisão**: Opção 1, com o nome "Central de chamados", no domínio reservado do D-014. O endereço fica nos nós de e-mail dos fluxos.
- **Consequências**: + o remetente não se confunde com nenhuma equipe / − mudar o endereço exige editar cada nó de e-mail.
- **Y-statement**: No contexto de e-mails sem remetente definido, diante do risco de confundir a central com a caixa de uma equipe, decidimos usar `chamados@empresa.test` para separar o remetente das filas, aceitando o endereço repetido nos nós de e-mail.
- **Documentos afetados**: `workflows/abrir-chamado.json` · `workflows/revisar-chamado.json`
- **ADR**: —
- **Substitui**: —

### D-040 — Resposta do formulário pelo nó de resposta

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: Na verificação da F1-03, o formulário de abertura deu erro 500. O n8n 3.5.7 recusa abrir um Form Trigger da versão 2.2 em diante quando há um nó Respond to Webhook depois dele, e no `abrir-chamado` os nós que respondem 201 e 400 ao webhook (D-031) ficam depois do ponto em que os dois canais se juntam. Na versão 2.1, o Form Trigger responde pelos mesmos nós, e a página do formulário mostra o texto que eles mandam. O D-032 partia de que o formulário respondia "recebido" antes de o fluxo rodar.
- **Opções consideradas**: 1) Form Trigger 2.1, respondendo pelos nós de resposta, com o protocolo ou o motivo da recusa na tela e sem o e-mail de recusa — o solicitante vê o resultado na hora, mas o nó fica numa versão mais antiga, que devolve os campos pelo rótulo. 2) O mesmo, mantendo o e-mail de recusa — o motivo aparece na tela e se repete por e-mail. 3) Manter o Form Trigger 2.5 e dar ao webhook cópias próprias de "Validar", "Remover segredos" e "Gravar chamado" até a resposta — o D-032 não muda, mas três nós ficam duplicados no mesmo fluxo.
- **Decisão**: Opção 1. O Form Trigger fica na versão 2.1, e os dois canais respondem pelos mesmos nós. As regras de validação do D-032 continuam valendo: os cinco campos são obrigatórios e não podem ficar vazios, o e-mail precisa ter um formato válido, o título tem até 200 caracteres e a descrição, até 5000. Depois de gravar, o webhook recebe 201 com `{"protocolo": "…", "situacao": "aberto"}` (D-031), e o formulário mostra o protocolo. Na recusa, o webhook recebe 400 com `{"erros": […]}`, e o formulário mostra os motivos; nada é gravado e nenhum e-mail é mandado. As mensagens de erro não repetem o texto do chamado.
- **Consequências**: + quem usa o formulário vê o protocolo ou o motivo da recusa na hora, e os dois canais passam pelos mesmos nós / − o formulário espera a gravação antes de responder, menos de um segundo; o Form Trigger fica na versão 2.1, que devolve os campos pelo rótulo ("Nome", "E-mail"), e o nó "Do formulário" os traduz para os nomes do banco.
- **Y-statement**: No contexto de um formulário e de um webhook que se juntam antes de responder, diante de o n8n recusar o nó de resposta depois de um Form Trigger recente, decidimos usar o Form Trigger 2.1, que responde pelos mesmos nós, para mostrar ao solicitante o protocolo ou o motivo da recusa na hora, aceitando uma versão mais antiga do nó.
- **Documentos afetados**: `workflows/abrir-chamado.json`
- **ADR**: —
- **Substitui**: D-032

### D-041 — Montagem dos fluxos da F1-04 pelo agente

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O `AGENTS.md` diz que o humano monta os fluxos no editor. O D-028 e o D-033 abriram exceções só para a F1-02 e a F1-03. Na F1-04, o humano pediu que o agente monte também `atualizar-chamado` e `monitorar-prazos`.
- **Opções consideradas**: 1) O agente monta por importação, nos termos do D-033 — os fluxos chegam testados, mas o humano revisa fluxos que não montou. 2) O humano monta pelo roteiro — segue a regra do `AGENTS.md`, com mais idas e voltas.
- **Decisão**: Opção 1, só na F1-04. O agente escreve o JSON dos dois fluxos fora de `workflows/`, importa com `n8n import:workflow`, publica com `n8n publish:workflow`, testa e exporta (D-027). As credenciais `Banco atendimento` e `Mailpit` já existem. A credencial Basic Auth do formulário usa a senha do `.env` (D-047) e é criada pelo humano no editor, porque o agente não lê nem altera o `.env`. O humano confere os dois fluxos no editor antes do commit.
- **Consequências**: + os fluxos chegam ao humano já testados / − o humano revisa fluxos que não montou; o `AGENTS.md` não muda. Com três exceções seguidas, uma decisão própria pode rever a regra do `AGENTS.md`.
- **Y-statement**: No contexto de dois fluxos da F1-04 que a CLI do n8n consegue importar e publicar, diante do pedido do humano para não montá-los à mão, decidimos que o agente os monta por importação só nesta tarefa para entregá-los testados, aceitando que o humano revise fluxos que não montou.
- **Documentos afetados**: plano da F1 (F1-04) · `.claude/montagem-f1-04.md` (fica como referência)
- **ADR**: —
- **Substitui**: —

### D-042 — Encerramento e reabertura

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O plano da F1-04 previa duas perguntas: quem pode encerrar um chamado e se um chamado resolvido reabre quando o solicitante responde. Com a autenticação básica, toda a equipe usa o mesmo login (D-047). O projeto não conversa com o usuário nem lê respostas de e-mail (D-001).
- **Opções consideradas**: 1) A equipe encerra pelo formulário, só chamados `resolvido`, sem reabertura — simples, mas um chamado duplicado precisa ser resolvido antes de encerrar. 2) A equipe encerra em qualquer situação depois do encaminhamento, com motivo — cobre duplicados, mas deixa chamados encerrados sem `solucao_em`. 3) Encerramento automático alguns dias úteis depois da solução — ninguém esquece de encerrar, com mais regra no monitor. 4) A equipe encerra e também reabre — exige um tipo de evento novo no `CHECK` e uma regra para os prazos na reabertura.
- **Decisão**: Opção 1. A ação "encerrar" só vale para um chamado `resolvido`, grava o evento `encerrado` e não manda e-mail. Na F1, um chamado resolvido não reabre: se o problema voltar, o solicitante abre outro chamado citando o protocolo, como diz o e-mail da solução.
- **Consequências**: + a regra é simples, e o `CHECK` dos eventos não muda / − um chamado duplicado ou aberto por engano passa por "resolver", com uma explicação ao solicitante, antes de ser encerrado; a reabertura fica para depois da `v0.1.0`.
- **Y-statement**: No contexto de um formulário de atendimento com um login único e sem leitura de respostas do solicitante, diante da escolha de quem encerra e se o chamado reabre, decidimos que a equipe encerra só chamados resolvidos e que nada reabre na F1 para manter a regra simples, aceitando que um duplicado precise ser resolvido antes de encerrado.
- **Documentos afetados**: requisitos.md §2 (linha do `atualizar-chamado`) e RF-07
- **ADR**: —
- **Substitui**: —

### D-043 — Descrição da solução

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: A F1-04 pede que a equipe resolva o chamado com a descrição da solução, e o RF-07 manda avisar o solicitante da solução. A tabela `chamados` só tem o horário (`solucao_em`), e não o texto. A equipe pode escrever na solução uma senha provisória, que o RN-01 tiraria do texto de um chamado.
- **Opções consideradas**: 1) Uma coluna nova, `chamados.solucao`, com a remoção de segredos antes de gravar e de mandar — nenhuma senha no banco nem no e-mail, mas muda o schema e cria uma terceira cópia do código de remoção. 2) A coluna nova sem a remoção, com um aviso no formulário — sem cópia do código, mas uma senha escrita pela equipe vai ao banco e ao e-mail. 3) O texto só nos detalhes do evento `resolvido` — sem mudar o schema, mas a solução fica fora do chamado.
- **Decisão**: Opção 1. Um script novo, `sql/005_atendimento_e_prazos.sql`, cria a coluna `chamados.solucao`. A descrição é obrigatória para resolver, tem até 5000 caracteres e passa pela mesma remoção de segredos do RN-01 antes de ser gravada e mandada ao solicitante. O evento `resolvido` registra quantos segredos saíram, sem copiar o texto.
- **Consequências**: + uma senha provisória escrita na solução não chega ao banco nem ao e-mail / − muda o schema, e o script novo é aplicado à mão no volume existente (D-010); o código de remoção passa a ter três cópias, que precisam mudar juntas (a checagem na CI da F1-06 compara as três).
- **Y-statement**: No contexto de uma solução escrita pela equipe e mandada ao solicitante, diante da falta de onde guardá-la e do risco de uma senha provisória no texto, decidimos guardá-la numa coluna nova, depois da mesma remoção de segredos do chamado, para que nenhuma senha chegue ao banco ou ao e-mail, aceitando mudar o schema e manter uma terceira cópia do código de remoção.
- **Documentos afetados**: requisitos.md §2.1, §5 (`chamados`) e RN-01 · `sql/005_atendimento_e_prazos.sql`
- **ADR**: —
- **Substitui**: —

### D-044 — Primeira resposta e aviso ao assumir

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O RF-07 só manda avisar o solicitante da solução, mas é a ação "assumir" que grava o horário da primeira resposta (`primeira_resposta_em`). Sem um e-mail, a primeira resposta seria um marco interno, que o solicitante não vê.
- **Opções consideradas**: 1) Um e-mail curto ao solicitante quando a equipe assume — o horário gravado corresponde a um contato real, com um e-mail a mais por chamado. 2) Só o e-mail da solução, como diz o RF-07 — menos e-mails, mas a primeira resposta não chega ao solicitante.
- **Decisão**: Opção 1. Quando a equipe assume o chamado, o solicitante recebe um e-mail curto, com o protocolo, o título e a equipe. A primeira resposta é gravada quando a equipe assume ou, se ela resolver sem ter assumido, junto com a solução, porque o e-mail da solução também é um contato com o solicitante.
- **Consequências**: + o horário da primeira resposta, que o monitor e o relatório usam, corresponde a um contato com o solicitante / − um e-mail a mais por chamado; o RF-07 ganha esse aviso.
- **Y-statement**: No contexto de uma primeira resposta gravada quando a equipe assume o chamado, diante de o RF-07 só avisar o solicitante da solução, decidimos mandar um e-mail curto ao assumir para que a primeira resposta seja um contato real, aceitando um e-mail a mais por chamado.
- **Documentos afetados**: requisitos.md §2 (linha do `atualizar-chamado`) e RF-07
- **ADR**: —
- **Substitui**: —

### D-045 — Prazos vigiados pelo monitor

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O RF-08 manda avisar quando o chamado consome 80% "do prazo" e quando "ele" vence, mas cada chamado tem dois prazos, o de primeira resposta e o de solução. O D-029 já previa a função `prazo_util` no aviso de 80%.
- **Opções consideradas**: 1) Os dois prazos — o prazo curto, de 1 a 8 horas úteis, também é cobrado, com até quatro avisos por chamado. 2) Só o prazo de solução — dois avisos por chamado, mas um chamado que ninguém assumiu só aparece quando o prazo de solução chega a 80%.
- **Decisão**: Opção 1. O `monitorar-prazos` vigia o prazo de primeira resposta enquanto ninguém assumiu o chamado e o de solução enquanto ele não foi resolvido. O marco de 80% é `prazo_util(aberto_em, 0,8 × horas da prioridade)`, com as horas de `configuracao` (D-029), e o vencimento é o prazo gravado no chamado. Cada marco gera um só aviso por prazo, controlado pelos eventos `avisado` (80%, à fila) e `vencido` (à fila e à coordenação, D-046). Um chamado que já venceu recebe só o aviso de vencimento, e nunca o de 80% depois dele.
- **Consequências**: + a demora para assumir também gera aviso, e nenhum aviso se repete / − até quatro avisos por chamado; o marco de 80% é recalculado com a configuração atual e, se faltavam feriados quando o prazo foi gravado (D-036), pode cair depois do vencimento, e então só sai o aviso de vencimento.
- **Y-statement**: No contexto de chamados com dois prazos e de um requisito que fala de "o prazo", diante da escolha de quais vigiar, decidimos vigiar os dois, com um aviso por marco controlado pelos eventos, para cobrar também a primeira resposta, aceitando até quatro avisos por chamado.
- **Documentos afetados**: requisitos.md §2 (linha do `monitorar-prazos`) e RF-08
- **ADR**: —
- **Substitui**: —

### D-046 — E-mail da coordenação

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: No vencimento, o RF-08 manda avisar "a fila e a coordenação", mas nenhum documento define o e-mail da coordenação.
- **Opções consideradas**: 1) `coordenacao@empresa.test` numa chave nova de `configuracao` — segue a regra de que a configuração vem do banco e muda sem editar o fluxo. 2) O mesmo endereço fixo no nó de e-mail, como o remetente (D-039) — sem SQL, mas mudar o endereço exige editar o fluxo. 3) Reusar `triagem@empresa.test` — nenhum endereço novo, mas mistura dois papéis.
- **Decisão**: Opção 1. A chave `email_coordenacao` de `configuracao`, inserida pelo `sql/005_atendimento_e_prazos.sql`, guarda `coordenacao@empresa.test`, no domínio reservado do D-014.
- **Consequências**: + o endereço muda por um UPDATE, sem editar o fluxo / − mais uma linha de dados no script novo.
- **Y-statement**: No contexto de um aviso de vencimento que vai também à coordenação, diante da falta de um endereço para ela, decidimos guardar `coordenacao@empresa.test` numa chave de `configuracao` para que a configuração continue no banco, aceitando mais uma linha no script novo.
- **Documentos afetados**: requisitos.md §5 (`configuracao`) · `sql/005_atendimento_e_prazos.sql`
- **ADR**: —
- **Substitui**: —

### D-047 — Login e responsável no formulário de atualização

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: A §2 pede o `atualizar-chamado` com autenticação básica. O Form Trigger aceita uma credencial só, então a equipe divide um login, e o fluxo não sabe quem agiu. O n8n 3.5.7 também oferece no Form Trigger, da versão 2.6 em diante, a autenticação pela conta do n8n, que identifica a pessoa.
- **Opções consideradas**: 1) Autenticação básica com um login único e um campo obrigatório "Responsável", gravado nos eventos — o evento diz quem agiu, mas o nome é declarado. 2) Autenticação básica sem identificar — o mais simples, mas não se sabe quem assumiu. 3) Autenticação pela conta do n8n — identidade verificada e nenhum segredo novo, mas troca a autenticação básica da §2, e cada atendente precisa de uma conta no n8n.
- **Decisão**: Opção 1. O login é o usuário `equipe` com a senha `ATUALIZAR_CHAMADO_SENHA` do `.env`, na credencial Basic Auth `Login do atualizar-chamado`. O formulário tem o campo obrigatório "Responsável", com o nome de quem age, gravado só nos detalhes dos eventos `assumido`, `resolvido` e `encerrado`, sem coluna nova.
- **Consequências**: + os eventos dizem quem assumiu, resolveu ou encerrou, sem mudar o schema / − o nome é declarado, e não verificado, e quem tem o login age em nome de qualquer pessoa; um segredo a mais no `.env`, e um `.env` criado antes da F1-04 precisa ganhar a linha nova.
- **Y-statement**: No contexto de um formulário interno com autenticação básica e login único, diante de o fluxo não saber quem agiu, decidimos pedir o nome do responsável no formulário e gravá-lo nos eventos para registrar quem atendeu, aceitando que o nome seja declarado, e não verificado.
- **Documentos afetados**: requisitos.md §2 (linha do `atualizar-chamado`) · `.env.example` · `AGENTS.md` (Comandos)
- **ADR**: —
- **Substitui**: —

### D-048 — Montagem dos fluxos da F1-05 pelo agente

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O `AGENTS.md` diz que o humano monta os fluxos no editor. O D-028, o D-033 e o D-041 abriram exceções para a F1-02, a F1-03 e a F1-04. A F1-05 cria `avisar-erro` e `relatorio-semanal` e muda seis fluxos que já existem: o fluxo de erro de cada um e as novas tentativas em dois nós (D-052).
- **Opções consideradas**: 1) O agente monta por importação, nos termos do D-041 — os fluxos chegam testados, mas o humano revisa fluxos que não montou. 2) O humano monta pelo roteiro — segue a regra do `AGENTS.md`, com dois fluxos novos e seis ajustes para fazer e publicar à mão.
- **Decisão**: Opção 1, só na F1-05. O agente:
  - gera fora de `workflows/` o JSON dos dois fluxos novos e o dos seis alterados, estes a partir do que está no n8n;
  - importa os oito com `n8n import:workflow` e os publica com `n8n publish:workflow`, testa e exporta (D-027).

  Nenhuma credencial nova é necessária, porque `Banco atendimento` e `Mailpit` já existem. Os seis fluxos alterados precisam ser publicados de novo, porque o n8n 3.5.7 lê o fluxo de erro da versão publicada de cada fluxo. O humano confere os fluxos no editor antes do commit.
- **Consequências**: + os fluxos chegam ao humano já testados, e os seis ajustes saem iguais em todos / − o humano revisa fluxos que não montou; o `AGENTS.md` não muda, e a F1-06 não cria fluxos.
- **Y-statement**: No contexto de dois fluxos novos e seis ajustes que a CLI do n8n consegue importar e publicar, diante do pedido do humano para não montá-los à mão, decidimos que o agente os monta por importação só nesta tarefa para entregá-los testados, aceitando que o humano revise fluxos que não montou.
- **Documentos afetados**: plano da F1 (F1-05) · `.claude/montagem-f1-05.md` (fica como referência)
- **ADR**: —
- **Substitui**: —

### D-049 — Destino e conteúdo do aviso de falha

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O RF-11 pede o aviso de falha por e-mail, sem dados do chamado, mas nenhum documento define o destinatário. A mensagem de erro que o n8n entrega ao Error Trigger pode copiar dados do chamado: um erro do PostgreSQL traz a linha recusada inteira ("Failing row contains …"), com a descrição. Um endereço lido do banco falharia justamente quando a falha é do banco.
- **Opções consideradas**: 1) `automacao@empresa.test` fixo no nó, sem a mensagem do erro — o aviso sai com o banco fora do ar e nada do chamado vaza, mas a causa só aparece no n8n. 2) O mesmo, com a mensagem cortada e sem segredos — mais útil, mas a remoção de segredos não tira descrição, nome nem e-mail. 3) Uma chave `email_erros` em `configuracao` — segue a regra da configuração no banco, mas o aviso não sai quando o banco cai. 4) `coordenacao@empresa.test` fixo — nenhum endereço novo, mas mistura avisos técnicos com os de prazo.
- **Decisão**: Opção 1. O `avisar-erro` manda o aviso a `automacao@empresa.test`, a equipe que mantém os fluxos, no domínio reservado do D-014, com o remetente do D-039. O aviso traz o nome e o id do fluxo, o nó em que a execução parou, o id e o link da execução, o modo, o horário e o tipo do erro (como `NodeApiError`). Nunca traz a mensagem, a pilha nem os dados da execução. A causa fica na execução com erro, guardada por 7 dias (D-006). O e-mail sai antes do registro da falha (D-050), para que uma falha do banco não impeça o aviso.
- **Consequências**: + nenhum dado do chamado no aviso, mesmo quando o erro o copia, e o aviso não depende do banco / − quem recebe precisa abrir a execução no n8n para ver a causa; mudar o endereço exige editar o nó.
- **Y-statement**: No contexto de um aviso de falha que não pode levar dados do chamado, diante de mensagens de erro que copiam a linha do banco e de uma falha que pode ser do próprio banco, decidimos mandar o aviso a um endereço fixo no nó, só com os dados do fluxo e da execução, para que ele sempre saia sem dados do chamado, aceitando que a causa só apareça no n8n.
- **Documentos afetados**: requisitos.md §2 (linha do `avisar-erro`) e RF-11 · `workflows/avisar-erro.json`
- **ADR**: —
- **Substitui**: —

### D-050 — Registro das falhas

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: A §2 manda o `avisar-erro` registrar a falha, sem dizer onde. A tabela `eventos_chamado` exige um chamado, e o Error Trigger não sabe de qual chamado se trata. A execução com erro, guardada no n8n, some em 7 dias (D-006).
- **Opções consideradas**: 1) Uma tabela nova, `falhas` — registro permanente, que o relatório semanal conta, mas muda o schema e a §5. 2) Só o e-mail e a execução no n8n — o schema não muda, mas o registro some em 7 dias.
- **Decisão**: Opção 1. O script `sql/006_falhas_e_horas_uteis.sql` cria a tabela `falhas`, com o horário, o nome e o id do fluxo, o id da execução, o nó, o modo e o tipo do erro. São os mesmos campos do aviso (D-049), sem a mensagem. O papel `atendimento` só lê e insere.
- **Consequências**: + um histórico das falhas, que o relatório semanal conta (D-054) / − muda o schema (D-010), e o banco passa a ter seis tabelas; com o banco fora do ar, o aviso sai, mas a falha não é registrada, e a execução do `avisar-erro` fica com erro no n8n.
- **Y-statement**: No contexto de um fluxo de erro que precisa registrar a falha sem saber de qual chamado ela é, diante de um registro no n8n que some em 7 dias, decidimos criar a tabela `falhas`, só com os dados do fluxo e da execução, para ter um histórico que o relatório conta, aceitando mudar o schema.
- **Documentos afetados**: requisitos.md §2 (linha do `avisar-erro`) e §5 · `sql/006_falhas_e_horas_uteis.sql`
- **ADR**: —
- **Substitui**: —

### D-051 — Limpeza das execuções a cada minuto

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: Na F1-02, o agente registrou que as execuções com sucesso ficavam até 1 hora no banco do n8n. Na F1-05, o código do n8n 3.5.7 mostrou outra coisa. A execução com sucesso sai da lista na hora, com uma marca de apagada que já nasce vencida. Já os dados dela, com a entrada original, só saem do banco na limpeza seguinte, que roda a cada 15 minutos (`EXECUTIONS_DATA_PRUNE_HARD_DELETE_INTERVAL`). O RNF-02 pede que o n8n não guarde as execuções com sucesso.
- **Opções consideradas**: 1) Limpeza a cada minuto — os dados ficam cerca de um minuto, ao custo de uma consulta leve por minuto. 2) Manter os 15 minutos e documentar — nada muda no Compose.
- **Decisão**: Opção 1, com `EXECUTIONS_DATA_PRUNE_HARD_DELETE_INTERVAL: 1` no `compose.yaml`. As execuções com erro continuam guardadas por 7 dias (D-006, D-012).
- **Consequências**: + a entrada de uma execução com sucesso, que pode ter uma senha antes da remoção, fica no máximo cerca de um minuto no banco do n8n / − uma consulta por minuto no banco do n8n; o contêiner do n8n precisa ser recriado para ler a variável.
- **Y-statement**: No contexto de execuções com sucesso que saem da lista na hora, mas ficam até 15 minutos no banco do n8n, diante de entradas que podem ter uma senha antes da remoção, decidimos rodar a limpeza a cada minuto para que o RNF-02 valha também no banco, aceitando uma consulta leve por minuto.
- **Documentos afetados**: `compose.yaml` · requisitos.md RNF-02
- **ADR**: —
- **Substitui**: —

### D-052 — Novas tentativas no modelo e na BrasilAPI

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: A F1-05 pede novas tentativas automáticas (Retry On Fail) na chamada ao LLM e na chamada à BrasilAPI, sem dizer quantas. No n8n 3.5.7, elas valem no nó raiz "Classificar", e não no "Ollama Chat Model", e aceitam de 2 a 5 tentativas, com até 5 s entre elas. Com temperatura 0, uma resposta cortada se repete em toda tentativa.
- **Opções consideradas**: 1) 3 tentativas, com 5 s entre elas — cobre um reinício do Ollama ou um erro passageiro da BrasilAPI. 2) 2 tentativas, com 1 s — falha mais rápido e tolera menos. 3) 5 tentativas, com 5 s — tolera mais, com um atraso maior no pior caso.
- **Decisão**: Opção 1, nos nós "Classificar" (`classificar-chamado`) e "Buscar feriados" (`abrir-chamado`). Depois da última tentativa, o "Classificar" falha: o chamado vai à revisão sem sugestão (D-037), e o `avisar-erro` manda o aviso. O "Buscar feriados" segue sem os feriados que faltam (D-036).
- **Consequências**: + uma falha passageira do Ollama ou da BrasilAPI não chega à revisão nem ao aviso / − no pior caso, cerca de um minuto a mais antes de o chamado ir à revisão sem sugestão; uma resposta cortada é repetida à toa; no eval, uma falha passageira que passa numa nova tentativa deixa de contar como saída inválida, como acontece na operação.
- **Y-statement**: No contexto de chamadas ao modelo local e à BrasilAPI que podem falhar de passagem, diante de um limite de 2 a 5 tentativas no n8n, decidimos usar 3 tentativas, com 5 s entre elas, para absorver as falhas passageiras, aceitando um atraso maior quando a falha é permanente.
- **Documentos afetados**: requisitos.md §2 (linha do `classificar-chamado`) e §5 (`feriados`) · `workflows/classificar-chamado.json` · `workflows/abrir-chamado.json`
- **ADR**: —
- **Substitui**: —

### D-053 — Envio do relatório semanal

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O RF-09 e a §2 pedem o relatório "toda segunda de manhã", sem dizer a hora, o destinatário nem o período. O plano da F1-05 previa a pergunta sobre o horário.
- **Opções consideradas**: 1) Segunda às 8h, à coordenação — chega no início do horário útil. 2) Segunda às 7h, à coordenação — chega antes do expediente. 3) Segunda às 8h, à coordenação e às equipes — todos veem o quadro geral, com mais e-mails.
- **Decisão**: Opção 1:
  - O `relatorio-semanal` roda toda segunda às 8h (cron `0 0 8 * * 1`, no fuso do n8n, `America/Sao_Paulo`) e manda o e-mail ao endereço de `email_coordenacao` (D-046).
  - O período é a semana anterior, da segunda à 0h até a segunda seguinte à 0h, no fuso de `horario_util`.
  - O fluxo tem também um gatilho manual, "Rodar agora", para o editor e para o `n8n execute`, como o `monitorar-prazos`.
  - Uma semana sem chamados também gera o e-mail.
- **Consequências**: + o relatório chega no início do horário útil, com a semana fechada / − numa segunda de feriado, o relatório sai do mesmo jeito; as equipes não o recebem.
- **Y-statement**: No contexto de um relatório pedido "toda segunda de manhã", diante da falta de hora, destinatário e período, decidimos mandá-lo à coordenação às 8h de segunda, com a semana anterior fechada, para que ele chegue no início do horário útil, aceitando que as equipes não o recebam.
- **Documentos afetados**: requisitos.md §2 (linha do `relatorio-semanal`) e RF-09 · `workflows/relatorio-semanal.json`
- **ADR**: —
- **Substitui**: —

### D-054 — Conteúdo do relatório semanal

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O RF-09 pede os chamados por categoria e prioridade, "o tempo médio" e a parte resolvida no prazo, sem dizer o tempo de quê nem em que unidade. Os prazos são em horas úteis (D-009), e não havia uma função que contasse as horas úteis entre dois horários. O plano da F1-05 previa a pergunta sobre o que mais entra no relatório.
- **Opções consideradas**: 1) Tempos de primeira resposta e de solução em horas úteis, com uma função nova — comparáveis aos prazos, com mais SQL. 2) Os mesmos tempos em horas corridas — sem função nova, mas um fim de semana entra na média. 3) Só o tempo e o prazo de solução, em horas úteis. Itens a mais, à escolha: os pendentes e vencidos, a revisão humana e as falhas dos fluxos.
- **Decisão**: Opção 1, com os três itens a mais:
  - chamados abertos na semana, por categoria e por prioridade; os que ainda estão na revisão aparecem sem categoria e sem prioridade;
  - entre os chamados resolvidos na semana, o tempo médio de primeira resposta e o de solução, em horas úteis, e a parte que cumpriu cada um dos dois prazos;
  - pendentes no envio: os chamados ainda não resolvidos, quantos estão na revisão e quantos têm algum prazo vencido;
  - revisão humana: quantos chamados foram revisados na semana, em quantos a triagem mudou a sugestão do modelo e quantos chegaram sem sugestão (evento `revisado`, D-037);
  - falhas dos fluxos na semana, por fluxo (D-050).

  Uma função nova, `horas_uteis(inicio, fim)`, no mesmo script da tabela `falhas`, conta as horas úteis entre dois horários com as regras de `prazo_util` (D-029). O relatório não copia o título nem a descrição de nenhum chamado.
- **Consequências**: + tempos comparáveis aos prazos, e o relatório mostra o modelo em produção (D-004) e a saúde dos fluxos / − mais uma função em PL/pgSQL, que precisa seguir as mesmas regras de `prazo_util`; o recorte pelos chamados resolvidos na semana mistura chamados abertos em semanas diferentes.
- **Y-statement**: No contexto de um relatório que pede "o tempo médio" e a parte no prazo, diante de prazos contados em horas úteis, decidimos medir a primeira resposta e a solução em horas úteis, com uma função SQL nova, e acrescentar os pendentes, a revisão humana e as falhas, para que os números sejam comparáveis aos prazos e mostrem a operação, aceitando mais uma função em PL/pgSQL.
- **Documentos afetados**: requisitos.md §2 (linha do `relatorio-semanal`) e RF-09 · `sql/006_falhas_e_horas_uteis.sql` · `workflows/relatorio-semanal.json`
- **ADR**: —
- **Substitui**: —

### D-055 — Preparação do n8n por script

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: Num clone limpo, o n8n não tem nenhuma das 6 credenciais que os fluxos usam, e os fluxos importados entram sem publicação. O JSON de `workflows/` guarda o id e o nome de cada credencial (RNF-03). Criada no editor, uma credencial ganha outro id, e cada nó precisa ser religado a ela. Além disso, o `avisar-erro` só roda se estiver publicado.
- **Opções consideradas**: 1) Um script só, que cria as credenciais com os ids que os fluxos já usam, importa e publica — um comando e nenhum nó a religar, mas um script a mais, que sobrescreve os fluxos e as credenciais de mesmo id. 2) Tudo à mão, pelo README — nenhum código novo, mas cerca de 25 nós a religar em 8 fluxos. 3) Só as credenciais por script — script menor, mas com 8 fluxos a publicar à mão.
- **Decisão**: Opção 1, em `scripts/preparar-n8n.sh`. O script lê do `.env` só os quatro valores de que precisa (`ATENDIMENTO_DB_SENHA`, `AVALIAR_TOKEN`, `ABRIR_CHAMADO_TOKEN` e `ATUALIZAR_CHAMADO_SENHA`), sem mostrá-los, e cria as credenciais pela CLI do n8n. Depois chama o `importar-fluxos.sh`, publica os fluxos e espera os formulários e os webhooks responderem. Segue o D-015: Bash, com o `node` de dentro do contêiner.
- **Consequências**: + quem clona roda um comando, e os nós já apontam para as credenciais certas / − os ids das credenciais ficam escritos no script e precisam acompanhar os de `workflows/`, o que a checagem da CI confere (D-059); rodado num n8n em uso, o script troca os fluxos e as credenciais de mesmo id pelos do repositório e do `.env`.
- **Y-statement**: No contexto de um clone limpo sem credenciais e com os fluxos por publicar, diante de cerca de 25 nós a religar à mão, decidimos criar as credenciais com os ids que os fluxos já usam e publicar tudo com um script só para que a demonstração suba com um comando, aceitando que ele sobrescreva os fluxos e as credenciais de mesmo id.
- **Documentos afetados**: `scripts/preparar-n8n.sh` · `README.md` · `AGENTS.md` (Comandos)
- **ADR**: —
- **Substitui**: —

### D-056 — Prazo de guarda dos chamados

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O D-006 deixou para o README o prazo de guarda dos chamados, que trazem nome, e-mail e setor do solicitante. O papel `atendimento`, que os fluxos usam, não apaga linhas.
- **Opções consideradas**: 1) 12 meses depois da solução — cobre um ciclo anual de relatórios, com regra clara. 2) 6 meses depois da solução — menos tempo com dados pessoais guardados, mas sem a comparação entre anos. 3) Sem prazo na demonstração, porque os dados são sintéticos — nada a manter, mas deixa em aberto o que o D-006 prometeu.
- **Decisão**: Opção 1. O chamado e os eventos dele são apagados 12 meses depois de `solucao_em`. Na F1, a limpeza é manual: o README traz o comando SQL, que roda como superusuário. Um chamado sem solução não vence. É política da empresa fictícia, como os prazos do D-009.
- **Consequências**: + os dados pessoais do solicitante têm um prazo definido, e os fluxos continuam sem permissão de apagar / − nada apaga sozinho: sem alguém rodar o comando, os dados ficam; o e-mail já enviado está fora dessa regra.
- **Y-statement**: No contexto de chamados que guardam nome e e-mail do solicitante, diante do prazo que o D-006 deixou para o README, decidimos guardá-los por 12 meses depois da solução, com uma limpeza manual documentada, para cobrir um ciclo anual de relatórios sem dar aos fluxos a permissão de apagar, aceitando que a limpeza dependa de alguém rodar o comando.
- **Documentos afetados**: `README.md`
- **ADR**: —
- **Substitui**: —

### D-057 — Ollama do host no Linux

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: O n8n chama o Ollama em `host.docker.internal` (D-018). O Docker Desktop resolve esse nome sozinho, mas o Docker no Linux não, e o D-018 deixou a solução para a F1-06.
- **Opções consideradas**: 1) `extra_hosts` no `compose.yaml`, com `host.docker.internal:host-gateway` — o mesmo arquivo serve a todos, mas muda o Compose e recria o contêiner do n8n. 2) Só o README, com um `compose.override.yaml` para quem usa Linux — o `compose.yaml` não muda, mas é um passo a mais, fácil de esquecer.
- **Decisão**: Opção 1, no serviço `n8n`. O README explica que, no Linux, o Ollama também precisa escutar na interface da ponte do Docker, com `OLLAMA_HOST`, porque por padrão ele só escuta em `127.0.0.1`.
- **Consequências**: + o Compose é o mesmo em todas as plataformas / − o caminho no Linux não foi testado, e o README diz isso; sem o ajuste do Ollama, no Linux, a classificação falha e os chamados vão à revisão sem sugestão (D-037).
- **Y-statement**: No contexto de um n8n em contêiner que chama o Ollama do host, diante de um nome que só o Docker Desktop resolve sozinho, decidimos declarar `host.docker.internal` em `extra_hosts` para usar o mesmo `compose.yaml` em todas as plataformas, aceitando entregar o caminho no Linux sem teste.
- **Documentos afetados**: `compose.yaml` · `README.md`
- **ADR**: —
- **Substitui**: —

### D-058 — Demonstração em GIF

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: A F1-06 pede um GIF ou vídeo curto da abertura até a solução, sem dizer o formato nem quem grava.
- **Opções consideradas**: 1) Um GIF gravado pelo agente no clone limpo, com um navegador sem janela e o ffmpeg — aparece direto no README e prova a demonstração no clone, mas não tem som e pesa alguns MB no repositório. 2) Uma gravação de tela feita pelo humano — ritmo e aparência próprios, mas com trabalho manual, e um MP4 do repositório não toca no README.
- **Decisão**: Opção 1, em `docs/demonstracao.gif`, só com dados sintéticos. As telas são as do n8n e do Mailpit, capturadas enquanto os fluxos rodam. A espera pelo modelo é cortada, e uma legenda identifica cada passo.
- **Consequências**: + quem abre o repositório vê o fluxo inteiro sem instalar nada / − uma mudança nas telas ou nos e-mails exige gravar de novo; o GIF não mostra o tempo real de cada passo.
- **Y-statement**: No contexto de um README que precisa mostrar o fluxo da abertura até a solução, diante da escolha entre um GIF e um vídeo, decidimos gravar um GIF no clone limpo, com dados sintéticos, para que ele apareça direto no README, aceitando alguns MB no repositório e uma gravação nova quando as telas mudarem.
- **Documentos afetados**: `docs/demonstracao.gif` · `README.md`
- **ADR**: —
- **Substitui**: —

### D-059 — CI e checagem dos fluxos

- **Data**: 2026-12-14
- **Status**: aceita
- **Decisor**: humano (proposta: agente)
- **Contexto**: A F1-06 pede uma CI no GitHub Actions com os testes do eval e uma checagem de que `workflows/` não tem credencial nem dado fixado. O D-043 acrescentou a comparação das três cópias da remoção de segredos. Faltava dizer em que linguagem a checagem é escrita, o que ela reprova e de que ações a CI depende.
- **Opções consideradas**: 1) Um script em TypeScript, com testes próprios, nos termos do D-021 — regras testadas, sem dependência nova, e roda também na máquina, antes do commit. 2) `grep` e `jq` direto no arquivo da CI — menos código, mas sem testes e difícil de rodar no Windows. 3) Uma ferramenta pronta de busca de segredos — cobre mais formatos, mas é uma dependência nova e não conhece `pinData`, `shared` nem as cópias.
- **Decisão**: Opção 1. `npm run conferir-fluxos` reprova:
  - credencial com algo além do id e do nome, `pinData` com dados e `shared` (RNF-03, D-017);
  - valor com formato de segredo, inclusive o hexadecimal longo do `.env` (D-016), e valor escrito num campo ou cabeçalho de senha ou token;
  - e-mail fora do domínio `.test` (D-014);
  - diferença entre as três cópias da remoção de segredos (D-043);
  - credencial de um nó que o `scripts/preparar-n8n.sh` não cria com o mesmo id, nome e tipo (D-055).

  A CI roda no Node 24, em cada push na `main` e em cada pull request: `npm ci`, `npm run typecheck`, `npm test` e `npm run conferir-fluxos`. Usa só ações oficiais, `actions/checkout@v7` e `actions/setup-node@v7`, fixadas pela versão principal. O eval não roda na CI, porque precisa do n8n e do Ollama (D-018).
- **Consequências**: + uma credencial, um dado fixado ou uma cópia divergente reprova o push, e a mensagem não repete o valor / − a busca de segredos é por formato, e um segredo sem formato conhecido, fora de um campo com nome de senha, passa; a versão principal de uma ação pode mudar sem um commit no repositório.
- **Y-statement**: No contexto de fluxos exportados para um repositório público, diante do risco de uma credencial, um dado fixado ou uma cópia divergente passar na revisão, decidimos conferir `workflows/` na CI com um script em TypeScript testado para barrar esses casos a cada push, aceitando que a busca de segredos seja uma heurística por formato.
- **Documentos afetados**: `.github/workflows/ci.yml` · `scripts/fluxos.ts` · `scripts/conferir-fluxos.ts` · `package.json` · `tsconfig.json` · `AGENTS.md` (Comandos)
- **ADR**: —
- **Substitui**: —

### D-060 — Licença MIT

- **Data**: 2026-12-15
- **Status**: aceita
- **Decisor**: humano
- **Contexto**: O repositório é público, mas não tinha arquivo de licença. Sem ela, quem o lê no GitHub não tem permissão para usar, copiar ou modificar o código. A falta foi anotada na entrega da F1-06.
- **Opções consideradas**: 1) MIT — curta e conhecida, e só pede que o aviso de autoria e o texto da licença sejam mantidos. 2) Sem licença — todos os direitos reservados, o que impede o reaproveitamento de um projeto de portfólio.
- **Decisão**: Opção 1, no arquivo `LICENSE`, em nome de Elias Costa, com o campo `license` no `package.json`. Ela vale para o conteúdo do repositório: fluxos, SQL, scripts, conjunto do eval e documentação. O n8n, o modelo e as imagens do Compose têm licenças próprias.
- **Consequências**: + qualquer pessoa pode usar e adaptar o projeto, inclusive em produto fechado / − sem garantia e sem obrigação de devolver melhorias; uma cópia já feita sob a MIT continua valendo se a licença mudar depois.
- **Y-statement**: No contexto de um repositório público sem licença, diante de um código que ninguém tinha permissão para reaproveitar, decidimos adotar a licença MIT para permitir o uso com uma condição simples, aceitando que ele seja usado também em produtos fechados.
- **Documentos afetados**: `LICENSE` · `README.md` · `package.json`
- **ADR**: —
- **Substitui**: —
