import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATEGORIAS } from './dominio.ts';
import { DESEMPATE, classificarPorPalavrasChave } from './referencia.ts';

test('o desempate lista cada categoria uma vez', () => {
  assert.deepEqual([...DESEMPATE].sort(), [...CATEGORIAS].sort());
});

test('classifica pela categoria com mais palavras-chave', () => {
  assert.equal(classificarPorPalavrasChave('A impressora do 2º andar está com papel atolado e não imprime').categoria, 'impressora');
  assert.equal(classificarPorPalavrasChave('A VPN não conecta e a internet está lenta').categoria, 'rede');
  assert.equal(classificarPorPalavrasChave('Recebi um e-mail suspeito, acho que é phishing').categoria, 'seguranca');
});

test('compara sem acentos e só no início das palavras', () => {
  // "parede" não é "rede", e "Licença" casa com "licenca".
  assert.equal(classificarPorPalavrasChave('Trocar o papel de parede').categoria, 'nao_e_chamado');
  assert.equal(classificarPorPalavrasChave('A licença do programa venceu').categoria, 'software');
});

test('no empate, segurança vence', () => {
  assert.equal(classificarPorPalavrasChave('senha vazou').categoria, 'seguranca');
});

test('sem nenhuma palavra-chave, o chamado vira nao_e_chamado', () => {
  assert.equal(classificarPorPalavrasChave('Bom dia, tudo certo?').categoria, 'nao_e_chamado');
});

test('tipo: pedido de algo novo é requisição; o resto, incidente', () => {
  assert.equal(classificarPorPalavrasChave('Gostaria de instalar o editor de vídeo').tipo, 'requisicao');
  assert.equal(classificarPorPalavrasChave('O monitor apagou').tipo, 'incidente');
});

test('impacto: empresa toda vence setor, e o padrão é uma pessoa', () => {
  assert.equal(classificarPorPalavrasChave('A internet caiu para a empresa toda e para o meu setor').impacto, 'empresa_toda');
  assert.equal(classificarPorPalavrasChave('Ninguém da minha equipe acessa a pasta').impacto, 'um_setor');
  assert.equal(classificarPorPalavrasChave('Meu mouse está falhando').impacto, 'uma_pessoa');
});

test('urgência: a referência leva "URGENTE" ao pé da letra, e "não é urgente" pode esperar', () => {
  assert.equal(classificarPorPalavrasChave('URGENTE: trocar o mouse').urgencia, 'impede_trabalho');
  assert.equal(classificarPorPalavrasChave('Não é urgente, mas o teclado range').urgencia, 'pode_esperar');
  assert.equal(classificarPorPalavrasChave('O sistema está lento').urgencia, 'atrapalha_trabalho');
});

test('urgência padrão: requisição pode esperar, incidente atrapalha', () => {
  assert.equal(classificarPorPalavrasChave('Solicito acesso à pasta Contratos').urgencia, 'pode_esperar');
  assert.equal(classificarPorPalavrasChave('O monitor apagou').urgencia, 'atrapalha_trabalho');
});
