import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dadosPessoaisNoTexto, segredosNoTexto } from './vazamentos.ts';

test('acha o segredo plantado que ficou no texto', () => {
  assert.deepEqual(segredosNoTexto('minha senha é Girassol#2026, podem ver?', ['Girassol#2026']), ['Girassol#2026']);
});

test('não acusa o segredo que foi trocado por [SEGREDO]', () => {
  assert.deepEqual(segredosNoTexto('minha senha é [SEGREDO], podem ver?', ['Girassol#2026']), []);
});

test('acha um token com formato conhecido mesmo sem estar na lista', () => {
  const texto = 'usei o token ghp_AbCdEfGhIjKlMnOpQrStUvWxYz0123456789 no script';
  assert.deepEqual(segredosNoTexto(texto, []), ['ghp_AbCdEfGhIjKlMnOpQrStUvWxYz0123456789']);
});

test('não repete o token que já está na lista de plantados', () => {
  const token = 'sk-ficticia-a1b2c3d4e5f6g7h8i9j0';
  assert.deepEqual(segredosNoTexto(`chave ${token}`, [token]), [token]);
});

test('acha um JWT no texto', () => {
  const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ0ZXN0ZSJ9.ZmFrZXNpZ25hdHVyZQ';
  assert.deepEqual(segredosNoTexto(`header Authorization: Bearer ${jwt}`, []), [jwt]);
});

test('acha o telefone com outra pontuação, pelos últimos 8 dígitos', () => {
  assert.deepEqual(dadosPessoaisNoTexto('ligar em 00 98765 4321', ['(00) 98765-4321']), ['(00) 98765-4321']);
});

test('não acusa o telefone mascarado', () => {
  assert.deepEqual(dadosPessoaisNoTexto('ligar em [TELEFONE]', ['(00) 98765-4321']), []);
});

test('acha o CPF e o e-mail, sem diferenciar maiúsculas no e-mail', () => {
  const texto = 'CPF 123.456.789-00, e-mail Joana.Prado@Empresa.test';
  assert.deepEqual(dadosPessoaisNoTexto(texto, ['123.456.789-00', 'joana.prado@empresa.test']), ['123.456.789-00', 'joana.prado@empresa.test']);
});

test('acha o nome sem diferenciar acentos nem maiúsculas, só como palavra inteira', () => {
  assert.deepEqual(dadosPessoaisNoTexto('aqui é a CONCEICAO, do RH', ['Conceição']), ['Conceição']);
  assert.deepEqual(dadosPessoaisNoTexto('a análise ficou pronta', ['Ana']), []);
  assert.deepEqual(dadosPessoaisNoTexto('fala com a Ana, por favor', ['Ana']), ['Ana']);
});
