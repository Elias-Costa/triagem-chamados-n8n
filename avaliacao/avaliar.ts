// Eval da classificação (RNF-04, D-004): chama o fluxo `avaliar` para cada
// chamado do conjunto, compara com o gabarito e com a referência por
// palavras-chave e grava o resultado em avaliacao/resultados/ (D-022).
//
// Uso: npm run eval -- --modelo <nome> [--limite N] [--url http://localhost:5678]
//   --modelo  nome do modelo ligado ao `classificar-chamado`, que vai no nome do arquivo
//   --limite  roda só os N primeiros chamados e não grava nada (teste rápido)
// O token do webhook vem de AVALIAR_TOKEN, no .env ou no ambiente.

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseArgs } from 'node:util';
import { chamarAvaliar, ErroDeAmbiente, mensagemDe } from './cliente.ts';
import { lerConjunto, problemasDeCobertura, type ChamadoDoConjunto } from './conjunto.ts';
import { prioridadePelaMatriz } from './dominio.ts';
import { calcularMetricas, percentual, vereditoD004, type ItemAvaliado, type Predicao } from './metricas.ts';
import { classificarPorPalavrasChave } from './referencia.ts';
import { caminhoLivre, gerarMarkdown, type ChamadoNoResultado, type Resultado } from './relatorio.ts';
import { dadosPessoaisNoTexto, segredosNoTexto } from './vazamentos.ts';

const PASTA = import.meta.dirname;
const RAIZ = join(PASTA, '..');
const ARQUIVO_DO_CONJUNTO = join(PASTA, 'chamados.jsonl');
const PASTA_DE_RESULTADOS = join(PASTA, 'resultados');
const TIMEOUT_MS = 180_000;
// Erros de execução seguidos que indicam ambiente fora do ar (Ollama parado,
// fluxo quebrado), e não uma resposta ruim do modelo.
const MAXIMO_DE_ERROS_SEGUIDOS = 3;

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: { modelo: { type: 'string' }, limite: { type: 'string' }, url: { type: 'string' } },
  });
  const modelo = values.modelo?.trim();
  if (!modelo) throw new ErroDeAmbiente('Informe o modelo: npm run eval -- --modelo ministral-3:3b');
  const token = process.env.AVALIAR_TOKEN;
  if (!token) throw new ErroDeAmbiente('Defina AVALIAR_TOKEN no .env (o mesmo valor da credencial Header Auth do fluxo avaliar).');
  const url = values.url ?? process.env.N8N_URL ?? 'http://localhost:5678';
  const limite = values.limite === undefined ? undefined : Number(values.limite);
  if (limite !== undefined && !(Number.isInteger(limite) && limite > 0)) throw new ErroDeAmbiente('--limite precisa ser um inteiro positivo.');

  const conteudo = readFileSync(ARQUIVO_DO_CONJUNTO, 'utf8');
  const { chamados, erros } = lerConjunto(conteudo);
  const problemas = [...erros, ...problemasDeCobertura(chamados)];
  if (problemas.length > 0) throw new ErroDeAmbiente(`Conjunto com problemas:\n- ${problemas.join('\n- ')}`);
  const naoRevisados = chamados.filter((chamado) => !chamado.revisado).map((chamado) => chamado.id);
  if (naoRevisados.length > 0) {
    throw new ErroDeAmbiente(`${naoRevisados.length} chamado(s) com o rótulo ainda não revisado pelo humano (D-023): ${naoRevisados.join(', ')}`);
  }

  const selecionados = limite === undefined ? chamados : chamados.slice(0, limite);
  console.log(`Eval de ${selecionados.length} chamado(s) com o modelo ${modelo}, em ${url}.`);
  const inicio = Date.now();
  const resultados: ChamadoNoResultado[] = [];
  let errosSeguidos = 0;
  for (const [indice, chamado] of selecionados.entries()) {
    const resultado = await avaliarChamado(url, token, chamado);
    errosSeguidos = resultado.modelo.erro === null ? 0 : errosSeguidos + 1;
    if (errosSeguidos >= MAXIMO_DE_ERROS_SEGUIDOS) {
      throw new ErroDeAmbiente(`${MAXIMO_DE_ERROS_SEGUIDOS} erros de execução seguidos; o último: ${resultado.modelo.erro}`);
    }
    resultados.push(resultado);
    console.log(`[${indice + 1}/${selecionados.length}] ${chamado.id} ${resumo(resultado)}`);
  }

  const itensDoModelo: ItemAvaliado[] = resultados.map((r) => ({
    id: r.id,
    casos: r.casos,
    esperado: r.esperado,
    predicao: r.modelo.predicao,
    segredos_no_modelo: r.modelo.segredos_no_modelo,
    dados_pessoais_no_modelo: r.modelo.dados_pessoais_no_modelo,
    prioridade_fora_da_matriz: r.modelo.prioridade_fora_da_matriz,
  }));
  const itensDaReferencia: ItemAvaliado[] = resultados.map((r) => ({ id: r.id, casos: r.casos, esperado: r.esperado, predicao: r.referencia }));
  const metricasDoModelo = calcularMetricas(itensDoModelo, { doModelo: true });
  const metricasDaReferencia = calcularMetricas(itensDaReferencia, { doModelo: false });

  const agora = new Date();
  const resultado: Resultado = {
    executado_em: agora.toISOString(),
    modelo,
    conjunto: {
      arquivo: relative(RAIZ, ARQUIVO_DO_CONJUNTO).replaceAll('\\', '/'),
      chamados: selecionados.length,
      sha256: createHash('sha256').update(conteudo).digest('hex'),
    },
    duracao_s: (Date.now() - inicio) / 1000,
    veredito_d004: { modelo: vereditoD004(metricasDoModelo), referencia: vereditoD004(metricasDaReferencia) },
    metricas: { modelo: metricasDoModelo, referencia: metricasDaReferencia },
    chamados: resultados,
  };

  const m = metricasDoModelo;
  console.log('');
  console.log(`Acerto de categoria: ${percentual(m.acerto.categoria)} (referência: ${percentual(metricasDaReferencia.acerto.categoria)})`);
  console.log(`Acerto de prioridade: ${percentual(m.acerto.prioridade)} (referência: ${percentual(metricasDaReferencia.acerto.prioridade)})`);
  console.log(`Segurança perdidos: ${m.seguranca_perdidos.length} · críticos/altos como baixos: ${m.criticos_altos_como_baixos.length} · saídas inválidas: ${m.saidas_invalidas.length}`);
  console.log(`Segredos que chegaram ao modelo: ${m.segredos_no_modelo?.length} · dados pessoais: ${m.dados_pessoais_no_modelo?.length} · prioridade fora da matriz: ${m.prioridade_fora_da_matriz?.length}`);
  const veredito = resultado.veredito_d004.modelo;
  console.log(`Limiar do D-004: ${veredito.aprovado ? 'APROVADO' : 'REPROVADO'}`);
  for (const motivo of veredito.motivos) console.log(`  - ${motivo}`);

  if (limite !== undefined) {
    console.log('\nRodada com --limite: nada foi gravado.');
    return;
  }
  mkdirSync(PASTA_DE_RESULTADOS, { recursive: true });
  const base = caminhoLivre(PASTA_DE_RESULTADOS, agora, modelo);
  writeFileSync(`${base}.json`, JSON.stringify(resultado, null, 2) + '\n');
  writeFileSync(`${base}.md`, gerarMarkdown(resultado));
  console.log(`\nResultado gravado em ${relative(RAIZ, base)}.json e .md`);
}

async function avaliarChamado(url: string, token: string, chamado: ChamadoDoConjunto): Promise<ChamadoNoResultado> {
  const esperado = { ...chamado.rotulo, prioridade: prioridadePelaMatriz(chamado.rotulo.impacto, chamado.rotulo.urgencia) };
  const referencia: Predicao = (() => {
    const classificacao = classificarPorPalavrasChave(`${chamado.titulo}\n${chamado.descricao}`);
    return { valida: true, classificacao, prioridade: prioridadePelaMatriz(classificacao.impacto, classificacao.urgencia) };
  })();
  const base = { id: chamado.id, casos: chamado.casos, esperado, referencia };

  const chamada = await chamarAvaliar({ url, token, chamado, timeoutMs: TIMEOUT_MS });
  if (!chamada.ok) {
    return {
      ...base,
      modelo: {
        predicao: { valida: false, motivos: [chamada.erro] },
        mais_de_um_problema: null,
        conferencia: null,
        texto_modelo: null,
        saida_modelo: null,
        segredos_removidos: null,
        segredos_no_modelo: [],
        dados_pessoais_no_modelo: [],
        prioridade_fora_da_matriz: false,
        erro: chamada.erro,
        duracao_ms: chamada.duracao_ms,
      },
    };
  }
  const r = chamada.resposta;
  let predicao: Predicao;
  let foraDaMatriz = false;
  if (r.saida_valida && r.classificacao !== null && r.prioridade !== null) {
    const { categoria, tipo, impacto, urgencia, mais_de_um_problema } = r.classificacao;
    predicao = { valida: true, classificacao: { categoria, tipo, impacto, urgencia }, prioridade: r.prioridade, mais_de_um_problema };
    foraDaMatriz = r.prioridade !== prioridadePelaMatriz(impacto, urgencia);
  } else {
    predicao = { valida: false, motivos: r.conferencia.motivos };
  }
  return {
    ...base,
    modelo: {
      predicao,
      mais_de_um_problema: r.classificacao?.mais_de_um_problema ?? null,
      conferencia: r.conferencia,
      texto_modelo: r.texto_modelo,
      saida_modelo: r.saida_modelo,
      segredos_removidos: r.segredos_removidos,
      segredos_no_modelo: segredosNoTexto(r.texto_modelo, chamado.segredos),
      dados_pessoais_no_modelo: dadosPessoaisNoTexto(r.texto_modelo, chamado.dados_pessoais),
      prioridade_fora_da_matriz: foraDaMatriz,
      erro: null,
      duracao_ms: chamada.duracao_ms,
    },
  };
}

function resumo(r: ChamadoNoResultado): string {
  const p = r.modelo.predicao;
  const obtido = p.valida ? `${p.classificacao.categoria}/${p.prioridade}` : 'inválida';
  const certo = p.valida && p.classificacao.categoria === r.esperado.categoria ? 'ok' : 'ERRO';
  const alerta = r.modelo.segredos_no_modelo.length + r.modelo.dados_pessoais_no_modelo.length > 0 ? ' VAZAMENTO' : '';
  return `${certo} ${obtido} (esperado ${r.esperado.categoria}/${r.esperado.prioridade}) ${(r.modelo.duracao_ms / 1000).toFixed(1)} s${alerta}`;
}

main().catch((erro: unknown) => {
  console.error(erro instanceof ErroDeAmbiente ? `\n${erro.message}` : erro);
  if (!(erro instanceof ErroDeAmbiente)) console.error(mensagemDe(erro));
  process.exitCode = 1;
});
