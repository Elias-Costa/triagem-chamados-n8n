# Requisitos — triagem-chamados-n8n

Requisitos da F1 (`v0.1.0`), uma demonstração local. As decisões que mudam este documento ficam em [decisions.md](decisions.md). As que estão com status `aberta` ainda esperam a confirmação do autor.

## 1. Visão geral

Os fluxos recebem chamados de TI por formulário ou webhook e tiram senhas e dados pessoais do texto antes de chamar um LLM. O LLM classifica o chamado. Os fluxos então calculam a prioridade e os prazos, encaminham o chamado à fila da equipe, controlam os prazos e pedem revisão humana por e-mail quando é preciso. A classificação automática só é ligada depois de passar num eval com gabarito (D-004).

Fora do escopo (D-001): resolver o chamado, conversar com o usuário e substituir um sistema de chamados. A fila fica numa tabela, os avisos vão por e-mail, e a equipe atualiza o chamado por um formulário.

## 2. Fluxos

| Fluxo | Gatilho | O que faz |
|---|---|---|
| `abrir-chamado` | Formulário do próprio n8n (Form Trigger) e webhook JSON com autenticação por cabeçalho | Valida o chamado, tira os segredos do texto, grava com protocolo e chama `classificar-chamado`. Depois calcula prioridade e prazos, encaminha direto ou manda à revisão, avisa a fila e confirma a abertura ao solicitante |
| `classificar-chamado` | Chamado por outro fluxo | Mascara os dados pessoais e pede ao LLM, em saída estruturada, categoria, tipo, impacto, urgência e se o chamado traz mais de um problema (D-020). Confere a saída sem modelo e aplica a matriz de prioridade. Se a chamada ao modelo falhar, tenta de novo, até 3 vezes no total (D-052) |
| `revisar-chamado` | Chamado por `abrir-chamado`, que não espera por ele | Manda à triagem um formulário para confirmar ou corrigir categoria, tipo, impacto e urgência (D-037), e conclui o encaminhamento depois da resposta |
| `avaliar` | Webhook com autenticação por cabeçalho | Roda `classificar-chamado` sem gravar nem mandar e-mail. O script do eval chama este fluxo |
| `atualizar-chamado` | Formulário interno, com autenticação básica e o nome do responsável (D-047) | A equipe assume, resolve, com a descrição da solução, ou encerra o chamado já resolvido (D-042). O fluxo registra os horários e avisa o solicitante quando o chamado é assumido e quando é resolvido (D-044) |
| `monitorar-prazos` | Agendado, a cada 30 minutos em horário útil | Avisa a fila quando um chamado consome 80% do prazo de primeira resposta ou do de solução, e a fila e a coordenação quando um deles vence, uma vez por marco (D-045) |
| `relatorio-semanal` | Agendado, toda segunda às 8h (D-053) | Manda à coordenação, por e-mail, o resumo da semana anterior: os chamados por categoria e prioridade, o tempo médio de primeira resposta e de solução em horas úteis, a parte resolvida no prazo, os pendentes, a revisão humana e as falhas dos fluxos (D-054) |
| `avisar-erro` | Error Trigger, definido como fluxo de erro dos outros | Avisa `automacao@empresa.test` de qual fluxo, nó e execução falharam, sem a mensagem do erro e sem dados do chamado (D-049), e registra a falha na tabela `falhas` (D-050) |

### 2.1 Segredos e dados pessoais

Antes de gravar e antes de chamar o modelo, um nó Code troca por `[SEGREDO]` tudo o que parecer senha ou token:

- expressões como "senha: …" e "minha senha é …";
- chaves com prefixos conhecidos, como `ghp_` e `sk-`;
- tokens JWT.

É uma heurística, e o README diz isso. Depois, no texto que vai ao modelo, o mesmo nó mascara e-mail, telefone, CPF e o nome do solicitante. A descrição gravada no banco mantém esses dados, porque a equipe precisa deles (D-002). O `atualizar-chamado` aplica a mesma remoção de segredos à descrição da solução, antes de gravá-la e de mandá-la ao solicitante (D-043).

### 2.2 Revisão humana

A revisão roda em `revisar-chamado`, que recebe só o texto já sem segredos. O nó Send Email, na operação "Send and Wait for Response", manda o formulário à triagem, e a execução fica parada até a resposta. A revisão fica num fluxo separado para que a execução que espera não guarde a entrada original, que pode ter uma senha (D-006). Vão para a revisão:

- todos os chamados, enquanto a classificação automática estiver desligada;
- sempre, os de `seguranca` e `nao_e_chamado`;
- os que a conferência sem modelo reprovar, por terem categoria, tipo, impacto ou urgência fora da lista, JSON inválido ou mais de um problema no mesmo chamado, que o modelo indica no campo `mais_de_um_problema` (D-019 e D-020);
- os que o `classificar-chamado` não conseguiu classificar, por falha na chamada ao modelo ou resposta cortada, que vão à revisão sem sugestão (D-037).

## 3. Categorias

| Categoria | Exemplos | Fila |
|---|---|---|
| `acesso` | Senha, desbloqueio de conta, permissão em pasta ou sistema | Suporte |
| `hardware` | Computador, notebook, monitor, teclado | Suporte |
| `impressora` | Impressora e scanner | Suporte |
| `rede` | Internet, Wi-Fi, VPN, lentidão da rede | Infraestrutura |
| `email_colaboracao` | E-mail, agenda, videochamada | Suporte |
| `software` | Instalação, licença, erro em programa de mercado | Suporte |
| `sistema_interno` | Erro ou dúvida nos sistemas da empresa | Sistemas |
| `seguranca` | Phishing, vírus, conta invadida, vazamento | Segurança, sempre com revisão |
| `nao_e_chamado` | Spam, agradecimento, assunto de outro setor | Triagem, sempre com revisão |

O modelo também diz o tipo do chamado: **incidente**, quando algo parou ou quebrou, ou **requisição**, quando a pessoa pede algo novo, como um acesso ou uma instalação.

## 4. Prioridade e prazos

O modelo extrai o impacto e a urgência, e a prioridade sai desta matriz, no estilo do ITIL (D-003):

| Impacto \ Urgência | Pode esperar | Atrapalha o trabalho | Impede o trabalho |
|---|---|---|---|
| Uma pessoa | Baixa | Baixa | Média |
| Um setor | Baixa | Média | Alta |
| A empresa toda | Média | Alta | Crítica |

Os prazos contam só o horário útil: das 8h às 18h, de segunda a sexta, sem os feriados nacionais (D-009). Eles partem da abertura do chamado, mesmo quando ele passa pela revisão (D-035).

| Prioridade | Primeira resposta | Solução |
|---|---|---|
| Crítica | 1 hora útil | 4 horas úteis |
| Alta | 2 horas úteis | 8 horas úteis |
| Média | 4 horas úteis | 16 horas úteis |
| Baixa | 8 horas úteis | 40 horas úteis |

A matriz e os prazos são política da empresa fictícia, e não uma norma.

## 5. Dados

O banco `atendimento` tem seis tabelas:

- **`chamados`:** protocolo, data, canal, solicitante (nome, e-mail e setor), título, descrição já sem segredos, categoria, tipo, impacto, urgência, prioridade, fila, origem da classificação (modelo ou revisão), situação, prazos, horários de primeira resposta e de solução e a descrição da solução, já sem segredos (D-043).
- **`eventos_chamado`:** cada passo do chamado (aberto, classificado, revisado, encaminhado, assumido, resolvido, encerrado, avisado e vencido), sem copiar a descrição.
- **`filas`:** a categoria, a equipe e o e-mail da equipe.
- **`configuracao`:** chaves como `classificacao_automatica`, que começa desligada, o horário útil, os prazos por prioridade e o e-mail da coordenação (D-046). Ela fica no banco porque o n8n bloqueia, por padrão, o acesso dos nós Code às variáveis de ambiente.
- **`feriados`:** os feriados nacionais de cada ano, buscados uma vez na BrasilAPI. Assim o prazo não depende dela a cada chamado. Se ela não responder depois de 3 tentativas (D-052), o prazo sai sem os feriados daquele ano, e o fluxo tenta de novo no chamado seguinte (D-036).
- **`falhas`:** cada falha de fluxo avisada pelo `avisar-erro`, com o fluxo, o nó, a execução, o modo e o tipo do erro, sem a mensagem e sem dados do chamado (D-050).

## 6. Requisitos funcionais

- **RF-01** — Abrir chamados pelo formulário do n8n (nome, e-mail, setor, título e descrição) e por webhook JSON autenticado por cabeçalho.
- **RF-02** — Gravar cada chamado com protocolo e confirmar a abertura ao solicitante por e-mail, com protocolo, categoria, prioridade e prazo de solução. Quando o chamado vai à revisão, o solicitante recebe o protocolo na abertura e a confirmação completa depois da revisão (D-034).
- **RF-03** — Classificar o chamado por categoria e tipo e extrair o impacto e a urgência.
- **RF-04** — Calcular a prioridade pela matriz e os prazos de primeira resposta e de solução em horário útil.
- **RF-05** — Mandar o chamado à revisão da triagem, por e-mail com formulário, nos casos da §2.2.
- **RF-06** — Avisar a fila da categoria a cada chamado encaminhado, exceto `nao_e_chamado`, que a própria triagem acabou de revisar (D-038).
- **RF-07** — Permitir que a equipe assuma, resolva e encerre o chamado por um formulário interno, e avisar o solicitante quando o chamado for assumido e quando for resolvido, com a descrição da solução (D-044). Só um chamado resolvido pode ser encerrado, e ele não reabre (D-042).
- **RF-08** — Avisar a fila quando um chamado consumir 80% do prazo de primeira resposta ou do de solução, e a fila e a coordenação quando um deles vencer (D-045).
- **RF-09** — Mandar toda segunda, à coordenação, um relatório da semana anterior: chamados por categoria e prioridade, tempo médio de primeira resposta e de solução em horas úteis e parte resolvida no prazo (D-053, D-054).
- **RF-10** — Registrar cada passo em `eventos_chamado`, sem copiar a descrição.
- **RF-11** — Avisar por e-mail a falha de qualquer fluxo, sem dados do chamado nem a mensagem do erro no aviso, e registrar a falha (D-049, D-050).

## 7. Regras

- **RN-01** — Senhas e tokens saem do texto antes de gravar e antes do modelo. A descrição da solução também passa pela remoção (D-043).
- **RN-02** — O texto só vai ao modelo com e-mail, telefone, CPF e o nome do solicitante mascarados.
- **RN-03** — A prioridade vem da matriz, nunca direto do modelo.
- **RN-04** — A classificação automática começa desligada e só é ligada se o eval passar no limiar do D-004.
- **RN-05** — `seguranca` e `nao_e_chamado` sempre passam pela revisão.

## 8. Requisitos não funcionais

- **RNF-01** — O projeto sobe com `docker compose up` (n8n com versão fixa, PostgreSQL e Mailpit), com portas só em `127.0.0.1`.
- **RNF-02** — O n8n não guarda execuções com sucesso, cujos dados saem do banco em cerca de um minuto (D-051), e apaga as com erro depois de 7 dias.
- **RNF-03** — Os fluxos ficam versionados em `workflows/`, um arquivo por fluxo, sem credenciais e sem dados fixados.
- **RNF-04** — O eval é reprodutível por script, com o conjunto rotulado e os resultados versionados.
