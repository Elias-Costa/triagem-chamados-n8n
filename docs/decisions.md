# Registro de decisões — triagem-chamados-n8n

Registro corrente e cronológico das decisões do projeto: dúvidas surgidas na implementação, trade-offs, mudanças de escopo e desvios em relação aos requisitos. É o **segundo nível da fonte da verdade**: fica abaixo apenas das instruções diretas do humano e acima de `requisitos.md`, que deve ser atualizado para refletir as decisões aqui registradas.

As decisões D-001 a D-009 foram propostas antes da implementação e estão com status `aberta`. O humano as confirma, ou as muda, antes da F1-01.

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
| [D-001](#d-001--escopo-do-projeto) | 2026-12-13 | Escopo do projeto | aberta | — |
| [D-002](#d-002--segredos-e-dados-pessoais-antes-do-llm) | 2026-12-13 | Segredos e dados pessoais antes do LLM | aberta | — |
| [D-003](#d-003--prioridade-por-matriz-e-não-pelo-modelo) | 2026-12-13 | Prioridade por matriz, e não pelo modelo | aberta | — |
| [D-004](#d-004--quando-ligar-a-classificação-automática) | 2026-12-13 | Quando ligar a classificação automática | aberta | — |
| [D-005](#d-005--banco) | 2026-12-13 | Banco | aberta | — |
| [D-006](#d-006--retenção-de-dados) | 2026-12-13 | Retenção de dados | aberta | — |
| [D-007](#d-007--versionamento-dos-fluxos) | 2026-12-13 | Versionamento dos fluxos | aberta | — |
| [D-008](#d-008--versões-e-linguagens) | 2026-12-13 | Versões e linguagens | aberta | — |
| [D-009](#d-009--horário-útil-e-prazos) | 2026-12-13 | Horário útil e prazos | aberta | — |

---

### D-001 — Escopo do projeto

- **Data**: 2026-12-13
- **Status**: aberta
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
- **Status**: aberta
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
- **Status**: aberta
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
- **Status**: aberta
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
- **Status**: aberta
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
- **Status**: aberta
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
- **Status**: aberta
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
- **Status**: aberta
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
- **Status**: aberta
- **Decisor**: humano (proposta: agente)
- **Contexto**: Os prazos de primeira resposta e de solução precisam de uma regra, e não há uma norma única para isso.
- **Opções consideradas**: 1) Prazos em horas corridas — cálculo simples, mas irreal para uma equipe em horário comercial. 2) Horário útil, das 8h às 18h, de segunda a sexta, sem feriados nacionais, com os prazos de requisitos.md §4 — realista, mas exige o cálculo de horas úteis e a lista de feriados. 3) Sem prazos — mais simples, mas o monitor e o relatório perdem o sentido.
- **Decisão**: Opção 2. É política da empresa fictícia, no estilo do ITIL. Os feriados nacionais vêm da BrasilAPI e ficam guardados em `feriados`.
- **Consequências**: + prazos realistas e uma integração de API com motivo / − feriados estaduais e municipais ficam de fora; depende da BrasilAPI uma vez por ano.
- **Y-statement**: No contexto dos prazos de primeira resposta e de solução, diante da falta de uma norma única, decidimos contar o horário útil das 8h às 18h, de segunda a sexta, sem feriados nacionais, com os prazos de requisitos.md §4 para ter prazos realistas para uma equipe em horário comercial, aceitando deixar de fora os feriados estaduais e municipais.
- **Documentos afetados**: requisitos.md §4 e RF-04
- **ADR**: —
- **Substitui**: —
