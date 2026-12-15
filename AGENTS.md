# triagem-chamados-n8n — instruções para agentes de código

Triagem de chamados de TI com n8n. Os fluxos recebem o chamado por formulário ou webhook, tiram senhas e dados pessoais do texto antes de chamar um LLM e classificam o chamado. A prioridade sai de uma matriz fixa, e os prazos contam o horário útil. Depois os fluxos encaminham o chamado à fila da equipe e controlam os prazos. A classificação automática só é ligada depois de passar num eval com gabarito ([D-004](docs/decisions.md#d-004--quando-ligar-a-classificação-automática)). Pilha: n8n 3.5 em Docker, PostgreSQL, Mailpit e TypeScript no script do eval. Projeto de portfólio, com demonstração local. A F1 (`v0.1.0`) está descrita em [docs/requisitos.md](docs/requisitos.md).

## Papéis e fonte da verdade

- **Você implementa; o humano revisa e faz commit.** Você nunca executa `git commit`, `git push`, `git add` ou qualquer comando que altere índice, histórico, branches ou remoto. Um hook local bloqueia esses comandos.
- **Fonte da verdade**, em ordem: instruções do humano na conversa → `docs/decisions.md` → `docs/requisitos.md` → fluxos e código existentes. Documento vence código.
- **Se algo necessário não está explícito nos documentos, PARE e pergunte.** Não suponha nem amplie o escopo. Depois da resposta, registre em `docs/decisions.md` e só então continue. Agrupe as perguntas na fase de planejamento sempre que possível.
- Leia `docs/decisions.md` no início de toda tarefa; as decisões mais recentes prevalecem. Decisões com status `aberta` são propostas: confirme-as com o humano antes de depender delas.
- **Plano de implementação**: `.claude/plano-de-implementacao.md` (local, não versionado). Toda tarefa tem um ID (`F1-02`), status, dependências, escopo (**Entrega**) e **Verificação**. Ao iniciar, mude o status para `em andamento`; ao entregar o relatório, para `em revisão`, e preencha **Registro**; `concluída` só quando o humano informar o commit. Não implemente nada fora do campo **Entrega** sem registro em `decisions.md`.
- **Uso alternado**. O humano pode usar Claude Code ou Codex, um por vez, no mesmo checkout. Na troca durante uma tarefa, o agente que sai anota no **Registro** os arquivos em andamento, as verificações feitas e as decisões pendentes. O próximo lê o plano e confere as alterações com `git status --short` antes de editar.

## Divisão do trabalho nos fluxos

- O humano monta os fluxos no editor do n8n. Você entrega as instruções de montagem nó por nó, o código dos nós Code e o SQL.
- Quando o humano avisa que os fluxos estão montados, você roda `scripts/exportar-fluxos.sh` e revisa o JSON exportado: nenhuma credencial, nenhum `pinData`, nenhum `shared` e só os fluxos esperados. No relatório, liste os arquivos de `workflows/` criados, alterados e removidos ([D-027](docs/decisions.md#d-027--exportação-dos-fluxos-pelo-agente)).
- Não edite à mão os arquivos de `workflows/`: eles saem do n8n pelo script de exportação. Se um ajuste no JSON for inevitável, pergunte antes.

## Comandos

Rodam na raiz do repositório. No Windows, os scripts `.sh` rodam no Git Bash (D-015). O eval roda no Node 24, sem passo de build (D-021).

Na primeira vez, crie o `.env` com um segredo aleatório em cada valor (D-016). No Git Bash, este comando não sobrescreve um `.env` que já exista:

```bash
[ -e .env ] || while IFS= read -r linha; do case "$linha" in [A-Z]*=) echo "$linha$(openssl rand -hex 32)" ;; *) echo "$linha" ;; esac; done < .env.example > .env
```

Um `.env` criado antes da F1-02 não tem o `AVALIAR_TOKEN`. Acrescente-o com `echo "AVALIAR_TOKEN=$(openssl rand -hex 32)" >> .env` e ponha o mesmo valor na credencial Header Auth do fluxo `avaliar`. Um `.env` criado antes da F1-03 também não tem o `ABRIR_CHAMADO_TOKEN`: acrescente-o do mesmo jeito, e o mesmo valor vai na credencial Header Auth do fluxo `abrir-chamado` (D-031). Um `.env` criado antes da F1-04 não tem a `ATUALIZAR_CHAMADO_SENHA`: acrescente-a do mesmo jeito. Ela vai, com o usuário `equipe`, na credencial Basic Auth `Login do atualizar-chamado` (D-047).

| Para | Comando |
|---|---|
| Subir e esperar os três serviços saudáveis | `docker compose up -d --wait` |
| Ver a situação dos serviços | `docker compose ps` |
| Ver os logs do n8n | `docker compose logs -f n8n` |
| Parar, sem apagar dados | `docker compose down` |
| Abrir o `psql` no banco da aplicação | `docker compose exec postgres psql -U atendimento -d atendimento` |
| Aplicar um script novo de `sql/` a um volume existente (D-010) | `docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U postgres -f /docker-entrypoint-initdb.d/NNN_nome.sql` |
| Preparar um n8n novo: cria as 6 credenciais com os segredos do `.env`, importa e publica os fluxos (D-055). Num n8n em uso, sobrescreve os fluxos e as credenciais de mesmo id | `scripts/preparar-n8n.sh` |
| Exportar os fluxos para `workflows/` | `scripts/exportar-fluxos.sh` |
| Importar os fluxos de `workflows/` | `scripts/importar-fluxos.sh` |
| Conferir os fluxos exportados, como a CI faz: credenciais, dados fixados, segredos e as três cópias da remoção de segredos (D-059) | `npm run conferir-fluxos` |
| Instalar as dependências do eval e da checagem | `npm ci` |
| Rodar os testes do eval e da checagem | `npm test` |
| Checar os tipos do eval e da checagem | `npm run typecheck` |
| Rodar o eval contra o n8n local e gravar em `avaliacao/resultados/` | `npm run eval -- --modelo ministral-3:3b` |
| Testar o eval com poucos chamados, sem gravar | `npm run eval -- --modelo ministral-3:3b --limite 5` |
| Rodar o `monitorar-prazos` uma vez, sem esperar o horário (a porta 5679 já é do n8n em execução) | `docker compose exec -e N8N_RUNNERS_BROKER_PORT=5681 n8n n8n execute --id=MonitorPrazoF104` |
| Mandar o `relatorio-semanal` agora, com a semana anterior, sem esperar a segunda às 8h | `docker compose exec -e N8N_RUNNERS_BROKER_PORT=5681 n8n n8n execute --id=RelatorioSemF105` |

Endereços, só em `127.0.0.1`: n8n em `http://localhost:5678`, com o formulário de abertura em `/form/abrir-chamado` e o webhook em `POST /webhook/chamados` (D-031), e o formulário da equipe em `/form/atualizar-chamado`, com autenticação básica (D-047); Mailpit em `http://localhost:8025` e PostgreSQL em `localhost:5433` (D-011), com o usuário `atendimento` e a senha `ATENDIMENTO_DB_SENHA` do `.env`. Dentro da rede do Compose, as credenciais do n8n usam `postgres:5432`, no banco `atendimento`, e `mailpit:1025`, um SMTP sem autenticação. O Ollama roda no host, e o n8n o alcança em `http://host.docker.internal:11434`, com o modelo `ministral-3:3b` (D-018).

Os scripts de `sql/` só rodam com o volume do PostgreSQL vazio. `docker compose down -v` apaga o banco e as credenciais do n8n, então nunca o use sem confirmação.

## Estrutura prevista

```
compose.yaml, .env.example   # F1-01: n8n, PostgreSQL e Mailpit
sql/                         # F1-01: banco `atendimento` e tabelas
scripts/                     # F1-01: exportar e importar os fluxos pela CLI do n8n; F1-06: preparar e conferir
workflows/                   # fluxos exportados, um arquivo por fluxo
avaliacao/                   # F1-02: conjunto rotulado, script do eval e resultados
package.json, tsconfig.json  # F1-02: Node e TypeScript do eval (D-021)
.github/workflows/ci.yml     # F1-06: tipos, testes e checagem dos fluxos (D-059)
docs/{requisitos.md,decisions.md,demonstracao.gif,adr/}
```

Os arquivos de regra por área ficam em `.claude/rules/`, que é local e não versionado. As convenções que importam para quem lê o repositório estão nas seções abaixo.

## Convenções que diferem do padrão

- **Idioma**: documentação, mensagens, tabelas, colunas e fluxos em português, com os nomes de `docs/requisitos.md` (`chamados`, `abrir-chamado`, `classificacao_automatica`). Commits em Conventional Commits (`feat(fluxos): …`, `chore(infra): …`, `test(eval): …`, `docs: …`).
- **Nós Code**: só JavaScript ([D-008](docs/decisions.md#d-008--versões-e-linguagens)). A configuração vem da tabela `configuracao`, e não de variáveis de ambiente, que o n8n bloqueia nos nós Code por padrão.
- **Nós legados**: não use Function, Cron nem Interval, que saíram na 3.0. Use Code e Schedule Trigger.
- **Segredos e dados pessoais**: nenhum fluxo manda ao LLM texto sem a remoção de segredos e a máscara (RN-01 e RN-02). Avisos de erro não levam dados do chamado (RF-11).
- **Fluxos exportados**: sem credenciais e sem dados fixados (pinned data), conforme o RNF-03. Nunca exporte credenciais com `--decrypted` para dentro do repositório.
- **Banco**: um script de schema já revisado pelo humano nunca é editado; crie o próximo.
- **Dados de exemplo**: sempre sintéticos. Nenhum dado de pessoa real nos fluxos, nos documentos ou no conjunto do eval.

## Testes e eval

- O eval roda por script contra o n8n local (RNF-04). O humano escreve ou revisa os rótulos do conjunto; nunca gere rótulos com o mesmo modelo que está sendo avaliado.
- Nunca afrouxe métrica, limiar ou teste nem altere rótulo para "passar". Se um teste ou rótulo parece errado, diga por quê e pergunte.

## Fluxo git

- Você não faz commit. Ao terminar, deixe a árvore de trabalho pronta para revisão e descreva no relatório como ela deve ser commitada (escopo sugerido e mensagem em Conventional Commits).
- Não crie, troque ou apague branches. Não altere `.git/`.
- **Não versionados** (`.gitignore`): `.claude/`, `.codex/`, `.agents/skills/` e `.env`. Os dados do n8n ficam em volumes do Docker. `AGENTS.md`, `CLAUDE.md`, `docs/`, `workflows/` e `avaliacao/` **são** versionados e públicos — escreva-os como parte do portfólio.

## Limites

✅ **Sempre**
- Ler as seções relevantes de `docs/requisitos.md` antes de implementar e citá-las no plano (`RF-03`, `RN-01`, `D-004`).
- Rodar as verificações da tarefa antes de relatar e mostrar a saída real.
- Registrar em `docs/decisions.md` toda decisão tomada com o humano.
- Manter `docs/requisitos.md` coerente com os fluxos quando uma decisão o alterar (após confirmação).

⚠️ **Perguntar antes**
- Qualquer ponto não explícito ou contraditório nos documentos.
- Adicionar ou trocar dependência, imagem ou versão, inclusive a do n8n.
- Alterar o schema, o `compose.yaml`, as portas, o formato do webhook, a matriz de prioridade ou os prazos ([D-003](docs/decisions.md#d-003--prioridade-por-matriz-e-não-pelo-modelo) e [D-009](docs/decisions.md#d-009--horário-útil-e-prazos)).
- Editar `docs/requisitos.md` ou arquivos de `workflows/`.
- Apagar arquivos ou rodar comandos destrutivos (`docker compose down -v`, `rm -rf`, `DROP`).

🚫 **Nunca**
- `git add/commit/push/tag/branch/checkout/switch/stash/reset/rebase/merge/cherry-pick/revert/clean`, `gh repo create`, `gh pr create/merge`, ou contornar o hook que os bloqueia.
- Versionar segredos, credenciais do n8n ou a `N8N_ENCRYPTION_KEY`; alterar `.env` (só `.env.example`).
- Desabilitar testes ou afrouxar o eval para "passar".
- Instalar ferramentas globais na máquina ou alterar configurações fora do repositório.
- Inventar requisito, campo, categoria ou regra que não esteja nos documentos ou em `decisions.md`.

## Definição de pronto (por tarefa)

1. Entrega cumprida conforme os requisitos citados em **Cobre**.
2. Verificações da tarefa executadas, com a saída no relatório.
3. Fluxos alterados montados pelo humano, exportados para `workflows/` pelo agente e revisados (D-027).
4. Decisões registradas em `docs/decisions.md`; `docs/requisitos.md` atualizado se uma decisão o alterou.
5. Nenhum arquivo fora do escopo da tarefa alterado.

## Relatório ao terminar

Sempre nesta ordem, em português:

1. **Resumo** — o que foi feito, em 2–4 linhas, citando os RF/RN cobertos.
2. **Arquivos** — criados / alterados / removidos, com uma linha por arquivo.
3. **Verificação** — cada comando executado e o resultado (trecho da saída), e as verificações manuais feitas no n8n e no Mailpit.
4. **Decisões** — entradas `D-nnn` criadas, aceitas ou pendentes (status `aberta`).
5. **O que revisar primeiro** — os 2–3 pontos de maior risco ou julgamento.
6. **Commit sugerido** — escopo e mensagem(ns) em Conventional Commits.
7. **Pendências** — o que ficou fora, por quê, e próximo passo sugerido.
