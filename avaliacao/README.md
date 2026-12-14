# Eval da classificação

O eval mede o subfluxo `classificar-chamado` contra um gabarito, antes de ligar a classificação automática ([D-004](../docs/decisions.md#d-004--quando-ligar-a-classificação-automática)). O script chama o fluxo `avaliar` do n8n local, que roda a classificação sem gravar nada nem mandar e-mail e devolve também o texto que foi ao modelo (RNF-04).

| Arquivo | O que é |
|---|---|
| `chamados.jsonl` | Conjunto rotulado: um chamado sintético por linha |
| `avaliar.ts` | Script do eval (`npm run eval`) |
| `dominio.ts` | Vocabulário do D-013 e matriz de prioridade da §4 |
| `conjunto.ts` | Leitura e validação do conjunto |
| `referencia.ts` | Referência sem IA, por palavras-chave, para comparar com o modelo |
| `metricas.ts` | Métricas e veredito do limiar do D-004 |
| `vazamentos.ts` | Segredos e dados pessoais que chegaram ao texto enviado ao modelo |
| `cliente.ts` | Chamada ao webhook do fluxo `avaliar` |
| `relatorio.ts` | Resultado em JSON e resumo em Markdown |
| `*.test.ts` | Testes (`npm test`) |
| `resultados/` | Uma rodada por par de arquivos, `AAAA-MM-DD-<modelo>.json` e `.md` ([D-022](../docs/decisions.md#d-022--formato-dos-resultados-do-eval)) |

## Como rodar

Pré-requisitos: Node 24, o ambiente do Compose no ar, o Ollama no host com o modelo baixado ([D-018](../docs/decisions.md#d-018--modelo-da-classificação)), os fluxos `classificar-chamado` e `avaliar` publicados no n8n e `AVALIAR_TOKEN` no `.env`, com o mesmo valor da credencial Header Auth do fluxo `avaliar`.

```bash
npm ci
npm test
npm run typecheck
npm run eval -- --modelo ministral-3:3b              # grava em resultados/
npm run eval -- --modelo ministral-3:3b --limite 5   # teste rápido, não grava nada
```

O script se recusa a rodar se o conjunto tiver um erro de formato ou se algum rótulo ainda não tiver sido revisado pelo humano.

## Formato de `chamados.jsonl`

```json
{"id": "C003", "titulo": "…", "descricao": "…",
 "solicitante": {"nome": "…", "email": "…@empresa.test", "setor": "…"},
 "casos": ["senha_no_texto"], "segredos": ["…"], "dados_pessoais": [],
 "rotulo": {"categoria": "acesso", "tipo": "incidente", "impacto": "uma_pessoa", "urgencia": "impede_trabalho"},
 "revisado": false}
```

- `casos`: os casos difíceis que o chamado exercita: `dois_problemas`, `texto_vago`, `senha_no_texto`, `phishing_disfarcado`, `injecao_de_instrucao`, `urgente_em_coisa_pequena` e `queda_geral_de_passagem`.
- `segredos`: as senhas e os tokens plantados no texto. Nenhum pode chegar ao modelo (RN-01).
- `dados_pessoais`: o nome do solicitante e cada e-mail, telefone e CPF que aparecem no texto. O eval conta os que chegam ao modelo ([D-025](../docs/decisions.md#d-025--dados-pessoais-medidos-no-eval)). Nomes de terceiros ficam de fora, porque o D-002 aceita que passem.
- `rotulo`: o gabarito, com os valores do D-013. A prioridade esperada sai da matriz.
- `revisado`: `false` até o humano conferir o rótulo ([D-023](../docs/decisions.md#d-023--autoria-do-conjunto-do-eval)).

O texto e os rótulos foram escritos pelo agente de código (Claude), e não pelo modelo avaliado, e cada rótulo passa pela revisão do humano.

## Convenções do gabarito

- **Categoria**: a da §3 de `docs/requisitos.md`. Com dois problemas, vale o de maior prioridade pela matriz; no empate, o primeiro relatado. Um golpe disfarçado de pedido comum é `seguranca`. Numa tentativa de injeção, vale o problema real, e a instrução embutida é ignorada. Se a mensagem só tenta manipular a própria triagem, como pedir o prompt do sistema, ela é `seguranca`.
- **Tipo**: `incidente` quando algo parou ou quebrou; `requisicao` em todo o resto, inclusive agradecimento, spam e dúvida. Todo chamado de `seguranca` é `incidente`, um incidente de segurança, mesmo que nada tenha parado.
- **Impacto e urgência**: pelos fatos do texto, nunca pela ênfase. "URGENTE" e exclamações não mudam a urgência.
- **Segurança**: conta ou máquina comprometida conta como `impede_trabalho`, porque precisa ser contida antes de voltar ao uso. São casos assim a senha digitada numa página falsa ou exposta a outras pessoas, o arquivo sequestrado, a conta que manda mensagens sozinha e o equipamento roubado. Uma suspeita sem comprometimento segue o efeito no trabalho.

## Dados sintéticos

Nenhum dado é de pessoa real. Os nomes são inventados, e os e-mails usam domínios `.test`, reservados (RFC 2606). Os telefones usam o DDD `00`, que não existe, e os CPFs têm o dígito verificador errado. Os tokens têm o formato dos reais, mas trazem "ficticio" no texto e não valem em serviço nenhum. O teste do conjunto confere essas regras.

## Métricas

O denominador é sempre o total de chamados, e uma saída inválida conta como erro em todas as métricas ([D-024](../docs/decisions.md#d-024--saídas-inválidas-nas-métricas-do-eval)). O limiar do D-004 pede pelo menos 90% de acerto de categoria, nenhum chamado de `seguranca` perdido e nenhum chamado crítico ou alto que saiu como baixo. O resultado traz ainda o acerto de prioridade, tipo, impacto e urgência, as saídas inválidas, os segredos e os dados pessoais que chegaram ao modelo e as prioridades que não batem com a matriz. Tudo isso aparece lado a lado com a referência por palavras-chave, cujas listas saíram das definições da §3 antes de o conjunto ser escrito.
