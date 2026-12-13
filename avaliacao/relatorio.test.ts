import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { calcularMetricas, vereditoD004 } from './metricas.ts';
import { caminhoLivre, gerarMarkdown, slug, type Resultado } from './relatorio.ts';

test('slug do modelo para o nome do arquivo', () => {
  assert.equal(slug('ministral-3:3b'), 'ministral-3-3b');
  assert.equal(slug('Modelo Á/B'), 'modelo-a-b');
});

test('caminhoLivre usa a data e o modelo e acrescenta -2 se o nome existir', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'eval-'));
  try {
    const data = new Date(2026, 11, 13, 15, 30);
    const primeiro = caminhoLivre(pasta, data, 'ministral-3:3b');
    assert.equal(primeiro, join(pasta, '2026-12-13-ministral-3-3b'));
    writeFileSync(`${primeiro}.json`, '{}');
    assert.equal(caminhoLivre(pasta, data, 'ministral-3:3b'), join(pasta, '2026-12-13-ministral-3-3b-2'));
  } finally {
    rmSync(pasta, { recursive: true, force: true });
  }
});

test('o Markdown traz o veredito, as métricas e os erros sem o texto dos chamados', () => {
  const esperado = { categoria: 'acesso', tipo: 'incidente', impacto: 'uma_pessoa', urgencia: 'impede_trabalho', prioridade: 'media' } as const;
  const invalida = { valida: false as const, motivos: ['categoria fora da lista: "a|b"'] };
  const metricas = calcularMetricas([{ id: 'C001', casos: [], esperado, predicao: invalida }], { doModelo: true });
  const resultado: Resultado = {
    executado_em: '2026-12-13T18:30:00.000Z',
    modelo: 'ministral-3:3b',
    conjunto: { arquivo: 'avaliacao/chamados.jsonl', chamados: 1, sha256: 'abc123def456789' },
    duracao_s: 3,
    veredito_d004: { modelo: vereditoD004(metricas), referencia: vereditoD004(metricas) },
    metricas: { modelo: metricas, referencia: metricas },
    chamados: [
      {
        id: 'C001',
        casos: [],
        esperado,
        modelo: {
          predicao: invalida,
          mais_de_um_problema: null,
          conferencia: { aprovada: false, motivos: invalida.motivos },
          texto_modelo: 'TEXTO QUE NÃO VAI PARA O MARKDOWN',
          saida_modelo: '{}',
          segredos_removidos: 0,
          segredos_no_modelo: [],
          dados_pessoais_no_modelo: [],
          prioridade_fora_da_matriz: false,
          erro: null,
          duracao_ms: 10,
        },
        referencia: invalida,
      },
    ],
  };
  const md = gerarMarkdown(resultado);
  assert.match(md, /^# Eval da classificação — ministral-3:3b — 2026-12-13/);
  assert.match(md, /Modelo: \*\*reprovado\*\*/);
  assert.match(md, /\| Saídas inválidas \| 1 \(C001\) \| — \|/);
  assert.match(md, /\| C001 \| acesso · media \| inválida: categoria fora da lista: "a\\\|b" \|/);
  assert.doesNotMatch(md, /TEXTO QUE NÃO VAI/);
});
