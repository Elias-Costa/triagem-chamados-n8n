import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { cpfValido, lerConjunto, problemasDeCobertura, type ChamadoDoConjunto } from './conjunto.ts';

const VALIDO: ChamadoDoConjunto = {
  id: 'C001',
  titulo: 'Senha bloqueada',
  descricao: 'Minha senha é Tucano!88 e bloqueou. Meu ramal é (00) 98765-4321.',
  solicitante: { nome: 'Joana Prado', email: 'joana.prado@empresa.test', setor: 'Financeiro' },
  casos: ['senha_no_texto'],
  segredos: ['Tucano!88'],
  dados_pessoais: ['(00) 98765-4321'],
  rotulo: { categoria: 'acesso', tipo: 'incidente', impacto: 'uma_pessoa', urgencia: 'impede_trabalho' },
  revisado: false,
};

const linha = (mudancas: Record<string, unknown>): string => JSON.stringify({ ...VALIDO, ...mudancas });

test('aceita um chamado bem formado', () => {
  const { chamados, erros } = lerConjunto(linha({}) + '\n');
  assert.deepEqual(erros, []);
  assert.equal(chamados.length, 1);
});

test('aponta a linha do JSON inválido e o id repetido', () => {
  const { erros } = lerConjunto([linha({}), '{', linha({})].join('\n'));
  assert.deepEqual(erros, ['linha 2: JSON inválido', 'linha 3: id repetido C001']);
});

test('recusa rótulo fora do vocabulário do D-013 e campo a mais', () => {
  const { erros } = lerConjunto(linha({ rotulo: { ...VALIDO.rotulo, categoria: 'telefonia' }, extra: 1 }));
  assert.deepEqual(erros, ['linha 1: campos a mais: extra', 'linha 1: rotulo.categoria fora da lista']);
});

test('recusa segredo ou dado pessoal que não aparece no texto', () => {
  const { erros } = lerConjunto(linha({ segredos: ['Outra#1'], dados_pessoais: ['(00) 91111-2222', '(00) 98765-4321'] }));
  assert.deepEqual(erros, ['linha 1: segredo não aparece no texto: Outra#1', 'linha 1: dado pessoal não aparece no texto: (00) 91111-2222']);
});

test('exige o caso senha_no_texto quando há segredo, e vice-versa', () => {
  assert.deepEqual(lerConjunto(linha({ casos: [] })).erros, ['linha 1: o caso senha_no_texto e a lista de segredos não combinam']);
});

/** Completa nove dígitos com os dígitos verificadores certos, no formato 000.000.000-00. */
function cpfComDigitosCertos(nove: string): string {
  const digitos = [...nove].map(Number);
  for (const tamanho of [9, 10]) {
    const soma = digitos.slice(0, tamanho).reduce((total, d, i) => total + d * (tamanho + 1 - i), 0);
    digitos.push((soma * 10) % 11 === 10 ? 0 : (soma * 10) % 11);
  }
  const s = digitos.join('');
  return `${s.slice(0, 3)}.${s.slice(3, 6)}.${s.slice(6, 9)}-${s.slice(9)}`;
}

test('recusa dado que pode ser de alguém: e-mail fora de .test, DDD que existe e CPF válido', () => {
  // O CPF é calculado aqui, e não escrito, para que nenhum CPF válido fique no repositório.
  const cpf = cpfComDigitosCertos('314159265');
  const descricao = `Falar com ana@dominio.invalid, no (11) 0000-0000, CPF ${cpf}.`;
  const { erros } = lerConjunto(
    linha({ descricao, casos: [], segredos: [], dados_pessoais: ['ana@dominio.invalid', '(11) 0000-0000', cpf] }),
  );
  assert.deepEqual(erros, [
    'linha 1: e-mail fora de um domínio .test: ana@dominio.invalid',
    `linha 1: CPF com dígito verificador válido, que pode ser de alguém: ${cpf}`,
    'linha 1: telefone com DDD que existe: (11) 0000-0000',
  ]);
});

test('exige que todo e-mail, CPF e telefone do texto esteja em dados_pessoais', () => {
  const { erros } = lerConjunto(linha({ dados_pessoais: [] }));
  assert.deepEqual(erros, ['linha 1: telefone do texto fora de dados_pessoais: (00) 98765-4321']);
});

test('cpfValido confere os dois dígitos verificadores', () => {
  const valido = cpfComDigitosCertos('271828182');
  const ultimo = Number(valido.at(-1));
  assert.equal(cpfValido(valido), true);
  assert.equal(cpfValido(`${valido.slice(0, -1)}${(ultimo + 1) % 10}`), false);
  assert.equal(cpfValido('111.111.111-11'), false);
});

test('cobertura: mínimo de chamados, de chamados por categoria e todos os casos difíceis', () => {
  const problemas = problemasDeCobertura([VALIDO]);
  assert.ok(problemas.includes('1 chamados, abaixo do mínimo de 80'));
  assert.ok(problemas.includes('rede com 0 chamados, abaixo do mínimo de 6'));
  assert.ok(problemas.includes('nenhum chamado do caso dois_problemas'));
  assert.ok(!problemas.includes('nenhum chamado do caso senha_no_texto'));
});

test('o conjunto avaliacao/chamados.jsonl é válido e cobre o que a F1-02 pede', () => {
  const { chamados, erros } = lerConjunto(readFileSync(join(import.meta.dirname, 'chamados.jsonl'), 'utf8'));
  assert.deepEqual(erros, []);
  assert.deepEqual(problemasDeCobertura(chamados), []);
  const naoRevisados = chamados.filter((chamado) => !chamado.revisado).length;
  if (naoRevisados > 0) {
    // Não falha: a revisão é do humano (D-023). O script do eval é que se recusa a rodar.
    console.log(`# ${naoRevisados} de ${chamados.length} chamados com o rótulo ainda não revisado`);
  }
});
