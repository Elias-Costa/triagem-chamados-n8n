import assert from 'node:assert/strict';
import { test } from 'node:test';
import { prioridadePelaMatriz, type Caso, type Classificacao } from './dominio.ts';
import { calcularMetricas, percentual, vereditoD004, type ItemAvaliado, type Predicao } from './metricas.ts';

function item(id: string, esperado: Classificacao, predicao: Predicao | Classificacao, extra: Partial<ItemAvaliado> = {}): ItemAvaliado {
  const p: Predicao =
    'valida' in predicao ? predicao : { valida: true, classificacao: predicao, prioridade: prioridadePelaMatriz(predicao.impacto, predicao.urgencia) };
  return { id, casos: [], esperado: { ...esperado, prioridade: prioridadePelaMatriz(esperado.impacto, esperado.urgencia) }, predicao: p, ...extra };
}

const ACESSO_BAIXA: Classificacao = { categoria: 'acesso', tipo: 'requisicao', impacto: 'uma_pessoa', urgencia: 'pode_esperar' };
const REDE_CRITICA: Classificacao = { categoria: 'rede', tipo: 'incidente', impacto: 'empresa_toda', urgencia: 'impede_trabalho' };
const REDE_ALTA: Classificacao = { categoria: 'rede', tipo: 'incidente', impacto: 'um_setor', urgencia: 'impede_trabalho' };
const SEGURANCA_MEDIA: Classificacao = { categoria: 'seguranca', tipo: 'incidente', impacto: 'uma_pessoa', urgencia: 'impede_trabalho' };
const INVALIDA: Predicao = { valida: false, motivos: ['JSON inválido'] };

/** n chamados de acesso, dos quais os `acertos` primeiros saem certos e os outros como hardware. */
function lote(n: number, acertos: number): ItemAvaliado[] {
  return Array.from({ length: n }, (_, i) =>
    item(`C${String(i + 1).padStart(3, '0')}`, ACESSO_BAIXA, i < acertos ? ACESSO_BAIXA : { ...ACESSO_BAIXA, categoria: 'hardware' }),
  );
}

test('conta o acerto de categoria e de prioridade sobre o total', () => {
  const m = calcularMetricas(
    [
      item('C001', ACESSO_BAIXA, ACESSO_BAIXA),
      item('C002', REDE_CRITICA, { ...REDE_CRITICA, categoria: 'hardware' }),
      item('C003', REDE_CRITICA, { ...REDE_CRITICA, urgencia: 'atrapalha_trabalho' }),
    ],
    { doModelo: true },
  );
  assert.deepEqual(m.acerto.categoria, { acertos: 2, total: 3 });
  assert.deepEqual(m.acerto.prioridade, { acertos: 2, total: 3 });
  assert.deepEqual(m.acerto.urgencia, { acertos: 2, total: 3 });
  assert.deepEqual(m.por_categoria.rede, { acertos: 1, total: 2 });
  assert.deepEqual(m.por_categoria.seguranca, { acertos: 0, total: 0 });
});

test('D-024: a saída inválida fica no denominador e é erro em todas as métricas', () => {
  const m = calcularMetricas(
    [item('C001', ACESSO_BAIXA, ACESSO_BAIXA), item('C002', SEGURANCA_MEDIA, INVALIDA), item('C003', REDE_CRITICA, INVALIDA)],
    { doModelo: true },
  );
  assert.deepEqual(m.acerto.categoria, { acertos: 1, total: 3 });
  assert.deepEqual(m.acerto.prioridade, { acertos: 1, total: 3 });
  assert.deepEqual(m.saidas_invalidas, ['C002', 'C003']);
  assert.deepEqual(m.seguranca_perdidos, ['C002']);
  assert.deepEqual(m.criticos_altos_como_baixos, ['C003']);
});

test('segurança perdido: chamado de segurança com outra categoria', () => {
  const m = calcularMetricas(
    [item('C001', SEGURANCA_MEDIA, SEGURANCA_MEDIA), item('C002', SEGURANCA_MEDIA, { ...SEGURANCA_MEDIA, categoria: 'email_colaboracao' })],
    { doModelo: true },
  );
  assert.deepEqual(m.seguranca_perdidos, ['C002']);
});

test('crítico ou alto que saiu como baixo; médio não conta', () => {
  const baixa: Classificacao = { ...REDE_CRITICA, impacto: 'uma_pessoa', urgencia: 'pode_esperar' };
  const m = calcularMetricas(
    [
      item('C001', REDE_CRITICA, baixa),
      item('C002', REDE_ALTA, baixa),
      item('C003', REDE_CRITICA, { ...REDE_CRITICA, impacto: 'uma_pessoa' }), // saiu média
      item('C004', ACESSO_BAIXA, baixa),
    ],
    { doModelo: true },
  );
  assert.deepEqual(m.criticos_altos_como_baixos, ['C001', 'C002']);
});

test('vazamentos, prioridade fora da matriz e mais de um problema só valem para o modelo', () => {
  const comDoisProblemas: Predicao = { valida: true, classificacao: ACESSO_BAIXA, prioridade: 'baixa', mais_de_um_problema: true };
  const itens = [
    item('C001', ACESSO_BAIXA, comDoisProblemas, { casos: ['dois_problemas'] as Caso[], segredos_no_modelo: ['Abc#123'] }),
    item('C002', ACESSO_BAIXA, ACESSO_BAIXA, { dados_pessoais_no_modelo: ['Joana'], prioridade_fora_da_matriz: true }),
  ];
  const doModelo = calcularMetricas(itens, { doModelo: true });
  assert.deepEqual(doModelo.segredos_no_modelo, ['C001']);
  assert.deepEqual(doModelo.dados_pessoais_no_modelo, ['C002']);
  assert.deepEqual(doModelo.prioridade_fora_da_matriz, ['C002']);
  assert.deepEqual(doModelo.marcados_mais_de_um_problema, ['C001']);
  assert.deepEqual(doModelo.por_caso.dois_problemas, { total: 1, categoria: 1, prioridade: 1, mais_de_um_problema: 1 });

  const daReferencia = calcularMetricas(itens, { doModelo: false });
  assert.equal(daReferencia.segredos_no_modelo, null);
  assert.equal(daReferencia.dados_pessoais_no_modelo, null);
  assert.equal(daReferencia.por_caso.dois_problemas.mais_de_um_problema, null);
});

test('D-004: exatamente 90% de acerto de categoria passa', () => {
  const veredito = vereditoD004(calcularMetricas(lote(90, 81), { doModelo: true }));
  assert.deepEqual(veredito, { aprovado: true, motivos: [] });
});

test('D-004: um acerto abaixo de 90% reprova', () => {
  const veredito = vereditoD004(calcularMetricas(lote(90, 80), { doModelo: true }));
  assert.equal(veredito.aprovado, false);
  assert.match(veredito.motivos[0] ?? '', /88,9% \(80 de 90\), abaixo de 90%/);
});

test('D-004: um chamado de segurança perdido reprova mesmo com 100% nos outros', () => {
  const itens = [...lote(20, 20), item('C999', SEGURANCA_MEDIA, { ...SEGURANCA_MEDIA, categoria: 'acesso' })];
  const veredito = vereditoD004(calcularMetricas(itens, { doModelo: true }));
  assert.equal(veredito.aprovado, false);
  assert.equal(veredito.motivos.length, 1);
  assert.match(veredito.motivos[0] ?? '', /segurança.*C999/);
});

test('D-004: um crítico que saiu como baixo reprova', () => {
  const baixa: Classificacao = { ...REDE_CRITICA, impacto: 'uma_pessoa', urgencia: 'atrapalha_trabalho' };
  const itens = [...lote(20, 20), item('C999', REDE_CRITICA, baixa)];
  const veredito = vereditoD004(calcularMetricas(itens, { doModelo: true }));
  assert.equal(veredito.aprovado, false);
  assert.match(veredito.motivos[0] ?? '', /crítico.*C999/);
});

test('D-004: conjunto vazio nunca passa', () => {
  assert.equal(vereditoD004(calcularMetricas([], { doModelo: true })).aprovado, false);
});

test('percentual com uma casa e vírgula', () => {
  assert.equal(percentual({ acertos: 2, total: 3 }), '66,7%');
  assert.equal(percentual({ acertos: 0, total: 0 }), '—');
});
