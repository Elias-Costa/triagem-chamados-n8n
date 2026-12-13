import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ErroDeAmbiente, interpretarResposta } from './cliente.ts';

const VALIDA = {
  texto_modelo: 'Título: Senha bloqueada\nDescrição: Minha senha é [SEGREDO]',
  segredos_removidos: 1,
  saida_modelo: '{"categoria":"acesso","tipo":"incidente","impacto":"uma_pessoa","urgencia":"impede_trabalho","mais_de_um_problema":false}',
  saida_valida: true,
  classificacao: { categoria: 'acesso', tipo: 'incidente', impacto: 'uma_pessoa', urgencia: 'impede_trabalho', mais_de_um_problema: false },
  prioridade: 'media',
  conferencia: { aprovada: true, motivos: [] },
};

const INVALIDA = {
  ...VALIDA,
  saida_modelo: '{"categoria":"telefonia"}',
  saida_valida: false,
  classificacao: null,
  prioridade: null,
  conferencia: { aprovada: false, motivos: ['categoria fora da lista: "telefonia"'] },
};

test('aceita uma saída válida e uma inválida', () => {
  assert.deepEqual(interpretarResposta(VALIDA), VALIDA);
  assert.deepEqual(interpretarResposta(INVALIDA), INVALIDA);
});

test('aceita o item dentro de uma lista de um elemento', () => {
  assert.deepEqual(interpretarResposta([VALIDA]), VALIDA);
});

test('recusa a saída válida sem classificação completa', () => {
  assert.throws(() => interpretarResposta({ ...VALIDA, classificacao: { ...VALIDA.classificacao, urgencia: 'ja' } }), ErroDeAmbiente);
  assert.throws(() => interpretarResposta({ ...VALIDA, prioridade: 'urgentissima' }), ErroDeAmbiente);
});

test('recusa a saída inválida que traz classificação', () => {
  assert.throws(() => interpretarResposta({ ...INVALIDA, prioridade: 'baixa' }), ErroDeAmbiente);
});

test('recusa a resposta sem o texto que foi ao modelo', () => {
  const { texto_modelo: _, ...semTexto } = VALIDA;
  assert.throws(() => interpretarResposta(semTexto), /texto_modelo/);
});
