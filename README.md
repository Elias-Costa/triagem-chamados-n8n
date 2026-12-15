# triagem-chamados-n8n

[![CI](https://github.com/Elias-Costa/triagem-chamados-n8n/actions/workflows/ci.yml/badge.svg)](https://github.com/Elias-Costa/triagem-chamados-n8n/actions/workflows/ci.yml)

Triagem de chamados de TI com n8n, PostgreSQL e um LLM local. Os fluxos tiram senhas e dados pessoais do texto antes de chamar o modelo, classificam o chamado, calculam a prioridade por uma matriz fixa e os prazos em horário útil, avisam a equipe e controlam os prazos.

A classificação automática só liga depois de passar num eval com gabarito. **Ela não passou**, então continua desligada: o modelo sugere, e uma pessoa confirma ([resultado](#resultado-do-eval)).

![Demonstração: um chamado com uma senha no texto é aberto, revisado pela triagem, encaminhado, assumido e resolvido](docs/demonstracao.gif)

*Da abertura até a solução, num clone limpo e com dados sintéticos. As esperas foram cortadas.*

## O problema

Um chamado de TI chega em texto livre. Alguém precisa ler, escolher a equipe, decidir o que é urgente e cobrar o prazo. Um LLM ajuda nessa leitura, mas traz três riscos:

- **O texto pode ter uma senha ou dados pessoais.** Quem está sem acesso cola a senha para "ajudar", e ela iria parar no banco, nos e-mails e no modelo.
- **O modelo pode errar a urgência.** Um "URGENTE" em letras maiúsculas não deveria mudar um prazo.
- **Um chamado de segurança mal classificado custa caro.** Um phishing na fila de hardware espera junto com os teclados.

O projeto trata cada um com uma regra que se pode conferir: a limpeza do texto vem antes do modelo, a prioridade sai de uma matriz, e a automação depende de uma medida.

## Como funciona

```mermaid
flowchart TD
    solicitante(["Solicitante"])
    solicitante -->|"formulário ou webhook"| abrir["abrir-chamado<br/>valida, tira os segredos<br/>e grava com protocolo"]
    abrir --> classificar["classificar-chamado<br/>mascara os dados pessoais,<br/>confere a saída e aplica a matriz"]
    classificar <-->|"texto já limpo"| modelo[["Ollama local<br/>ministral-3:3b"]]
    classificar --> decide{"Precisa<br/>de revisão?"}
    decide -->|"sim: hoje, todos"| revisar["revisar-chamado<br/>a triagem confirma ou corrige,<br/>num formulário por e-mail"]
    decide -->|"não"| encaminhar["Encaminhamento<br/>prazos em horário útil, aviso à fila<br/>e confirmação ao solicitante"]
    revisar --> encaminhar
    encaminhar --> atualizar["atualizar-chamado<br/>a equipe assume e resolve,<br/>e o solicitante recebe a solução"]
    encaminhar -->|"a cada 30 min"| monitorar["monitorar-prazos<br/>avisa a fila em 80% do prazo e,<br/>no vencimento, também a coordenação"]
    atualizar -->|"toda segunda, 8h"| relatorio["relatorio-semanal<br/>resumo da semana<br/>à coordenação"]
```

Os fluxos gravam no banco cada passo do chamado, em `eventos_chamado`. Outros dois fluxos ficam fora do diagrama: o `avaliar`, que o script do eval chama, e o `avisar-erro`, que avisa por e-mail a falha de qualquer fluxo, sem dados do chamado.

| Decisão | Por quê |
|---|---|
| [Prioridade por matriz](docs/decisions.md#d-003--prioridade-por-matriz-e-não-pelo-modelo), no estilo do ITIL | O modelo só extrai impacto e urgência, e a regra que define o prazo pode ser explicada e testada |
| [Modelo local](docs/decisions.md#d-018--modelo-da-classificação), no Ollama | Nenhum texto de chamado sai da máquina |
| [Saída conferida sem o modelo](docs/decisions.md#d-019--saída-estruturada-sem-o-parser-do-n8n) | Um valor fora da lista manda o chamado à revisão, e não à fila errada |
| [Horário útil em função SQL](docs/decisions.md#d-029--prazo-em-horário-útil-por-função-sql), com os feriados da BrasilAPI | Uma implementação só do prazo para todos os fluxos, testável no `psql` |

As categorias, a matriz e os prazos estão em [docs/requisitos.md](docs/requisitos.md), e as 60 decisões do projeto, com as opções descartadas, em [docs/decisions.md](docs/decisions.md).

## Arquitetura

```mermaid
flowchart TD
    subgraph maquina["Máquina local, com portas só em 127.0.0.1"]
        navegador(["Navegador<br/>solicitante, triagem e equipe"])
        cliente(["Outro sistema"])
        avaliador["Script do eval<br/>Node 24"]
        subgraph compose["Docker Compose"]
            n8n["n8n 3.5.7<br/>8 fluxos<br/>porta 5678"]
            postgres[("PostgreSQL 17<br/>porta 5433")]
            mailpit["Mailpit<br/>porta 8025"]
        end
        ollama[["Ollama<br/>ministral-3:3b"]]
    end
    subgraph internet["Internet"]
        brasilapi["BrasilAPI<br/>feriados nacionais"]
    end

    navegador -->|"formulários"| n8n
    navegador -->|"lê os e-mails"| mailpit
    cliente -->|"webhook com token"| n8n
    avaliador -->|"webhook com token"| n8n
    n8n -->|"SQL"| postgres
    n8n -->|"e-mails"| mailpit
    n8n -->|"texto mascarado"| ollama
    n8n -->|"só o ano"| brasilapi
```

- **O texto do chamado não sai da máquina.** A única chamada dos fluxos para fora é à BrasilAPI, e ela leva só o ano.
- **O Ollama roda fora do Docker**, direto no host, e o n8n o alcança por `host.docker.internal`.
- **O PostgreSQL tem dois bancos**, cada um com um usuário próprio: `n8n`, com os dados internos do n8n, e `atendimento`, com os chamados ([D-005](docs/decisions.md#d-005--banco)). Os fluxos usam um usuário que não apaga linhas nem cria tabelas.
- **O Mailpit recebe todos os e-mails** e não entrega nenhum de verdade.

## Segredos e dados pessoais

| Onde | O que acontece |
|---|---|
| Antes de gravar e antes do modelo | Senhas e tokens viram `[SEGREDO]`: "minha senha é …", "senha: …", JWT e chaves com prefixos conhecidos, como `ghp_` e `sk-` |
| No texto que vai ao modelo | E-mail, telefone, CPF e o nome do solicitante são mascarados |
| Na solução escrita pela equipe | A mesma remoção de segredos, antes do banco e do e-mail ao solicitante |
| No n8n | Uma execução com sucesso sai do banco em cerca de um minuto, e uma com erro, em 7 dias |
| No aviso de falha | Só o fluxo, o nó e a execução. A mensagem do erro fica de fora, porque pode copiar dados do chamado |

**A remoção de segredos é uma heurística.** Ela procura expressões e formatos conhecidos, e uma senha escrita de outro jeito passa. Nomes de terceiros também passam. Nos 90 chamados do eval, nenhum dos segredos e dados pessoais plantados chegou ao modelo, mas isso mede só os formatos que o conjunto tem. A execução com erro guarda a entrada original, que pode ter uma senha, por até 7 dias.

### Prazo de guarda

Um chamado e os eventos dele ficam guardados por **12 meses depois da solução** ([D-056](docs/decisions.md#d-056--prazo-de-guarda-dos-chamados)). Nada é apagado sozinho: os fluxos não têm permissão de apagar, e a limpeza é um comando rodado como superusuário do banco:

```bash
docker compose exec -T postgres psql -U postgres -d atendimento -1 \
  -c "DELETE FROM eventos_chamado WHERE chamado_id IN (SELECT id FROM chamados WHERE solucao_em < now() - interval '12 months')" \
  -c "DELETE FROM chamados WHERE solucao_em < now() - interval '12 months'"
```

## Resultado do eval

O eval roda a classificação sobre 90 chamados sintéticos rotulados e compara o modelo com uma referência sem IA, feita de palavras-chave. O limiar para ligar a classificação automática foi [definido antes da medição](docs/decisions.md#d-004--quando-ligar-a-classificação-automática). Na rodada oficial, de 2026-12-14, **o `ministral-3:3b` foi reprovado**:

| Critério | Limiar | Modelo | Referência |
|---|---|---|---|
| Acerto de categoria | pelo menos 90% | **75,6%** (68/90) | 71,1% (64/90) |
| Chamados de segurança perdidos | 0 | **2** | 11 |
| Críticos e altos que saíram como baixos | 0 | 0 | 7 |

Fora do limiar, outros números ajudam a entender o resultado:

- **O modelo é pior que as palavras-chave na prioridade**: 50,0% de acerto, contra 61,1%. Ele exagera o impacto em 45 dos 90 chamados e acerta 40,0%, contra 70,0%. É o que a triagem corrige na demonstração acima.
- **Nenhum dos 9 chamados `nao_e_chamado` saiu certo**, e 5 deles vieram em formato inválido.
- **Zero segredos e zero dados pessoais** chegaram ao modelo.

Por isso, a chave `classificacao_automatica` continua em `false`, e todo chamado passa pela triagem. O prompt [não foi ajustado](docs/decisions.md#d-026--prompt-sem-ajuste-pelo-conjunto-do-eval) para melhorar a nota no próprio conjunto.

A [rodada completa](avaliacao/resultados/2026-12-14-ministral-3-3b.md) traz cada erro, e [avaliacao/README.md](avaliacao/README.md), o método. Duas ressalvas:

- Os textos foram escritos, e os rótulos, propostos, por um agente de código (Claude), com revisão do autor. Chamados reais tendem a ser mais confusos.
- Mesmo com temperatura 0, o modelo não repete sempre a mesma resposta. Ao repetir os cinco primeiros chamados depois da rodada oficial, um deles (C003) mudou de categoria.

## Como rodar

**Pré-requisitos:** Docker com Compose, [Ollama](https://ollama.com) no host e um shell Bash (no Windows, o Git Bash). As portas 5678, 8025 e 5433 precisam estar livres. O eval e os testes pedem também o Node 24.

```bash
git clone https://github.com/Elias-Costa/triagem-chamados-n8n.git
cd triagem-chamados-n8n
ollama pull ministral-3:3b      # cerca de 3 GB

# Cria o .env com um segredo aleatório em cada valor. Não sobrescreve um .env que já exista.
[ -e .env ] || while IFS= read -r linha; do case "$linha" in [A-Z]*=) echo "$linha$(openssl rand -hex 32)" ;; *) echo "$linha" ;; esac; done < .env.example > .env

docker compose up -d --wait     # n8n, PostgreSQL e Mailpit
bash scripts/preparar-n8n.sh    # cria as credenciais, importa e publica os 8 fluxos
```

O `preparar-n8n.sh` é para um n8n novo. Num n8n em uso, ele sobrescreve os fluxos e as credenciais com os mesmos ids.

| O quê | Onde |
|---|---|
| Abrir um chamado | http://localhost:5678/form/abrir-chamado |
| Ver os e-mails de todos: solicitante, triagem, equipes e coordenação | http://localhost:8025 |
| Assumir, resolver e encerrar, com o usuário `equipe` e a senha `ATUALIZAR_CHAMADO_SENHA` do `.env` | http://localhost:5678/form/atualizar-chamado |
| Ver os fluxos no editor. No primeiro acesso, o n8n pede para criar uma conta, que é só local | http://localhost:5678 |

Para repetir a demonstração:

1. Abra um chamado com uma senha inventada no texto e anote o protocolo.
2. No Mailpit, abra "Revisão do chamado …". A senha aparece como `[SEGREDO]`. Clique em "Revisar a classificação", confirme ou corrija e envie.
3. Veja o aviso à equipe, com a prioridade e os prazos, e a confirmação ao solicitante.
4. No formulário da equipe, informe o protocolo e escolha "Assumir". Depois, escolha "Resolver" e descreva a solução, que chega ao solicitante por e-mail.

Também dá para abrir chamados por HTTP, com o `ABRIR_CHAMADO_TOKEN` do `.env` ([contrato](docs/decisions.md#d-031--contrato-do-webhook-de-abertura)):

```http
POST http://localhost:5678/webhook/chamados
X-Abrir-Chamado-Token: <token>
Content-Type: application/json

{
  "solicitante_nome": "Bruno Alves",
  "solicitante_email": "bruno.alves@empresa.test",
  "solicitante_setor": "Vendas",
  "titulo": "Impressora sem toner",
  "descricao": "A impressora do segundo andar está sem toner desde ontem."
}
```

Testes, checagem dos fluxos e eval:

```bash
npm ci
npm test
npm run conferir-fluxos                              # workflows/ sem credenciais, dados fixados nem segredos
npm run eval -- --modelo ministral-3:3b --limite 5   # sem --limite, roda os 90 e grava o resultado
```

`docker compose down` para tudo sem apagar dados. Os demais comandos estão em [AGENTS.md](AGENTS.md#comandos).

### Se algo não funcionar

- **A revisão chega sem sugestão, com "a classificação falhou".** O n8n não alcançou o Ollama. O chamado segue mesmo assim, e o aviso da falha chega ao Mailpit. Confira se o Ollama está no ar e se `ollama list` mostra o modelo.
- **Linux sem Docker Desktop.** Por padrão, o Ollama só escuta em `127.0.0.1`, que o contêiner não alcança. Faça-o escutar na ponte do Docker, com `OLLAMA_HOST=172.17.0.1` no serviço (confira o endereço com `ip addr show docker0`). Evite `0.0.0.0`: o Ollama não tem autenticação. O `compose.yaml` já traz o `extra_hosts` necessário, mas **esse caminho não foi testado**.
- **O formulário da equipe responde "Problem submitting response".** Um antivírus que inspeciona o tráfego HTTP do navegador pode barrar o envio, porque responde no lugar do n8n ao pedido de permissão do navegador (preflight). Exclua `localhost` dessa inspeção.

## Limites

- É uma demonstração local: portas só em `127.0.0.1`, sem HTTPS, e e-mails que só chegam ao Mailpit.
- O projeto faz a triagem e controla prazos. Ele não resolve o chamado, não conversa com o usuário e não substitui um sistema de chamados.
- A equipe divide um login, e o nome do responsável é declarado, e não verificado.
- Um chamado resolvido não reabre. Se o problema voltar, o solicitante abre outro e cita o protocolo.
- Os prazos descontam só os feriados nacionais.
- A página de abertura e a da equipe mostram alguns textos do n8n em inglês, como "Submit".

## Estrutura

```
compose.yaml, .env.example   n8n 3.5.7, PostgreSQL 17 e Mailpit, com versões fixas
sql/                         tabelas, filas e funções de horário útil
workflows/                   os 8 fluxos exportados, sem credenciais
scripts/                     preparar, importar, exportar e conferir os fluxos
avaliacao/                   conjunto rotulado, script do eval, testes e resultados
docs/                        requisitos, decisões e a demonstração
.github/workflows/           CI: tipos, testes e checagem dos fluxos
```

## Licença

[MIT](LICENSE). Ela vale para o conteúdo deste repositório. O n8n, o modelo e as imagens do Compose têm licenças próprias.
