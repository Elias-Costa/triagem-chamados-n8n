import assert from 'node:assert/strict';
import { test } from 'node:test';
import { IMPACTOS, URGENCIAS, prioridadePelaMatriz, type Impacto, type Prioridade, type Urgencia } from './dominio.ts';

// A tabela de requisitos.md §4, linha por linha (D-003).
const TABELA: Record<Impacto, Record<Urgencia, Prioridade>> = {
  uma_pessoa: { pode_esperar: 'baixa', atrapalha_trabalho: 'baixa', impede_trabalho: 'media' },
  um_setor: { pode_esperar: 'baixa', atrapalha_trabalho: 'media', impede_trabalho: 'alta' },
  empresa_toda: { pode_esperar: 'media', atrapalha_trabalho: 'alta', impede_trabalho: 'critica' },
};

test('a matriz dá a prioridade de requisitos.md §4 nas nove combinações', () => {
  for (const impacto of IMPACTOS) {
    for (const urgencia of URGENCIAS) {
      assert.equal(prioridadePelaMatriz(impacto, urgencia), TABELA[impacto][urgencia], `${impacto} × ${urgencia}`);
    }
  }
});

test('só a empresa toda com o trabalho parado é crítica', () => {
  const criticas = IMPACTOS.flatMap((impacto) => URGENCIAS.filter((urgencia) => prioridadePelaMatriz(impacto, urgencia) === 'critica').map((urgencia) => `${impacto}/${urgencia}`));
  assert.deepEqual(criticas, ['empresa_toda/impede_trabalho']);
});
