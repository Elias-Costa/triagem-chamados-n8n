import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COPIAS_DA_REMOCAO, conferirCopias, conferirCredenciais, conferirFluxo, lerFluxo, type Fluxo, type No } from './fluxos.ts';

const no = (mudancas: Partial<No> = {}): No => ({ name: 'Nó', type: 'n8n-nodes-base.code', ...mudancas });
const fluxo = (nos: No[], mudancas: Record<string, unknown> = {}): Fluxo => ({ name: 'exemplo', nodes: nos, connections: {}, ...mudancas });

const BLOCO = `// Fronteira de palavra que funciona com acentos.
const ANTES = 'x';

function removerSegredos(texto) {
  for (const token of []) {
    texto = token;
  }
  return texto;
}`;
const copias = (blocos: readonly string[]): Fluxo[] =>
  COPIAS_DA_REMOCAO.map(({ fluxo: name, no: nomeDoNo }, i) => ({
    ...fluxo([no({ name: nomeDoNo, parameters: { jsCode: `// cabeçalho ${i}\n${blocos[i]}\n\nreturn { json: ${i} };` } })]),
    name,
  }));

test('lê um fluxo e recusa o que não é um', () => {
  assert.equal(lerFluxo(JSON.stringify(fluxo([no()]))).fluxo?.name, 'exemplo');
  assert.deepEqual(lerFluxo('{').problemas, ['JSON inválido']);
  assert.deepEqual(lerFluxo('{"name": "x"}').problemas, ['não é um fluxo exportado do n8n (faltam name, nodes ou connections)']);
  assert.deepEqual(lerFluxo('{"name": "x", "nodes": [{}], "connections": {}}').problemas, ['há um nó sem name ou type']);
});

test('aceita a referência de credencial só com id e nome, expressões e e-mails .test', () => {
  const limpo = fluxo(
    [
      no({
        credentials: { postgres: { id: 'a1', name: 'Banco' } },
        parameters: { toEmail: 'suporte@empresa.test', token: '={{ $json.token }}', value: 'texto comum' },
      }),
    ],
    { pinData: {}, versionId: '6a1793a1-26e2-4d12-8252-b14ced5879b2' },
  );
  assert.deepEqual(conferirFluxo(limpo), []);
});

test('reprova dados fixados e o dono do fluxo', () => {
  const problemas = conferirFluxo(fluxo([no()], { pinData: { Webhook: [{ json: {} }] }, shared: [] }));
  assert.deepEqual(problemas, ['tem dados fixados (pinData)', 'tem o dono do fluxo (shared)']);
});

test('reprova credencial com os dados dentro', () => {
  const problemas = conferirFluxo(fluxo([no({ credentials: { postgres: { id: 'a1', name: 'Banco', data: {} } } })]));
  assert.deepEqual(problemas, ['nó "Nó": a credencial postgres tem algo além do id e do nome']);
});

// Os valores são montados aqui, e não escritos, para que nenhum texto com o
// formato de um segredo fique no repositório.
const SEGREDOS: [string, string][] = [
  ['um token JWT', ['eyJhbGciOi', 'eyJzdWIiOi', 'assinatura'].join('.')],
  ['um token do GitHub', `ghp_${'z9'.repeat(18)}`],
  ['um token do GitLab', `glpat-${'z9'.repeat(10)}`],
  ['uma chave com prefixo sk-', `sk-${'z9'.repeat(10)}`],
  ['um token do Slack', `xoxb-${'12'.repeat(8)}`],
  ['uma chave da AWS', `AKIA${'A1'.repeat(8)}`],
  ['uma chave privada', `-----BEGIN ${'RSA '}PRIVATE KEY-----`],
  ['uma senha numa URL', `postgres://usuario:${'abc123'}@postgres/atendimento`],
  ['um valor hexadecimal longo', '0f'.repeat(32)],
];
for (const [nome, valor] of SEGREDOS) {
  test(`reprova ${nome} no meio de um parâmetro, sem repetir o valor na mensagem`, () => {
    const problemas = conferirFluxo(fluxo([no({ parameters: { options: { texto: [`antes ${valor} depois`] } } })]));
    assert.deepEqual(problemas, [`nó "Nó".options.texto[0]: parece ter ${nome}`]);
    assert.ok(!problemas.join().includes(valor));
  });
}

test('reprova valor escrito num campo ou num cabeçalho de segredo', () => {
  const problemas = conferirFluxo(
    fluxo([no({ parameters: { password: 'abc', headers: [{ name: 'X-Avaliar-Token', value: 'abc' }, { name: 'Accept', value: 'abc' }] } })]),
  );
  assert.deepEqual(problemas, [
    'nó "Nó": "password" tem um valor escrito no fluxo, e não numa credencial',
    'nó "Nó".headers[0]: "X-Avaliar-Token" tem um valor escrito no fluxo, e não numa credencial',
  ]);
});

test('reprova e-mail fora de .test, também fora dos nós', () => {
  const problemas = conferirFluxo(fluxo([no({ parameters: { para: 'a@empresa.test, b@dominio.invalid' } })], { description: 'de c@dominio.invalid' }));
  assert.deepEqual(problemas, ['nó "Nó".para: tem um e-mail fora do domínio .test', 'fluxo.description: tem um e-mail fora do domínio .test']);
});

test('aceita as três cópias iguais da remoção de segredos, com o resto do código diferente', () => {
  assert.deepEqual(conferirCopias(copias([BLOCO, BLOCO, BLOCO])), []);
});

test('reprova uma cópia diferente e uma cópia que sumiu', () => {
  assert.deepEqual(conferirCopias(copias([BLOCO, BLOCO.replace("'x'", "'y'"), BLOCO])), [
    'remoção de segredos: o bloco do nó "Remover segredos" do abrir-chamado é diferente do bloco do nó "Limpar texto" do classificar-chamado',
  ]);
  assert.deepEqual(conferirCopias(copias([BLOCO, BLOCO, 'return 1;'])), [
    'remoção de segredos: o bloco não foi achado no nó "Remover segredos" do atualizar-chamado',
  ]);
  assert.equal(conferirCopias([]).length, 3);
});

test('compara as credenciais dos nós com as do script de preparação', () => {
  const script = "{ id: 'a1', name: 'Banco', type: 'postgres', data: {} },";
  const comCredencial = (tipo: string, id: string, name: string): Fluxo[] => [fluxo([no({ credentials: { [tipo]: { id, name } } })])];
  assert.deepEqual(conferirCredenciais(comCredencial('postgres', 'a1', 'Banco'), script), []);
  for (const [tipo, id, nome] of [['postgres', 'b2', 'Banco'], ['postgres', 'a1', 'Outro'], ['smtp', 'a1', 'Banco']] as const) {
    assert.deepEqual(conferirCredenciais(comCredencial(tipo, id, nome), script), [
      `a credencial "${nome}" (${tipo}), usada no exemplo, não é criada por scripts/preparar-n8n.sh com o mesmo id, nome e tipo`,
    ]);
  }
});
