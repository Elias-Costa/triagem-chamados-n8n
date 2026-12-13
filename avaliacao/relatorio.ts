// Resultado de uma rodada do eval: um JSON completo e um resumo em Markdown,
// em avaliacao/resultados/AAAA-MM-DD-<modelo>.{json,md} (D-022).

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { CASOS, CATEGORIAS, type Caso, type Classificacao, type Prioridade } from './dominio.ts';
import { percentual, type Contagem, type Metricas, type Predicao, type Veredito } from './metricas.ts';

export interface ChamadoNoResultado {
  id: string;
  casos: Caso[];
  esperado: Classificacao & { prioridade: Prioridade };
  modelo: {
    predicao: Predicao;
    mais_de_um_problema: boolean | null;
    conferencia: { aprovada: boolean; motivos: string[] } | null;
    texto_modelo: string | null;
    saida_modelo: string | null;
    segredos_removidos: number | null;
    segredos_no_modelo: string[];
    dados_pessoais_no_modelo: string[];
    prioridade_fora_da_matriz: boolean;
    erro: string | null;
    duracao_ms: number;
  };
  referencia: Predicao;
}

export interface Resultado {
  executado_em: string;
  modelo: string;
  conjunto: { arquivo: string; chamados: number; sha256: string };
  duracao_s: number;
  veredito_d004: { modelo: Veredito; referencia: Veredito };
  metricas: { modelo: Metricas; referencia: Metricas };
  chamados: ChamadoNoResultado[];
}

/** Caminho base (sem extensão) livre em `pasta`, com sufixo -2, -3… se o nome já existir. */
export function caminhoLivre(pasta: string, data: Date, modelo: string): string {
  const dia = [data.getFullYear(), data.getMonth() + 1, data.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  const nome = `${dia}-${slug(modelo)}`;
  for (let n = 1; ; n++) {
    const base = join(pasta, n === 1 ? nome : `${nome}-${n}`);
    if (!existsSync(`${base}.json`) && !existsSync(`${base}.md`)) return base;
  }
}

export function slug(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const fracao = (c: Contagem): string => `${percentual(c)} (${c.acertos}/${c.total})`;
const lista = (ids: readonly string[] | null): string => (ids === null ? '—' : ids.length === 0 ? '0' : `${ids.length} (${ids.join(', ')})`);

export function gerarMarkdown(r: Resultado): string {
  const m = r.metricas.modelo;
  const ref = r.metricas.referencia;
  const linhas: string[] = [];
  const veredito = (v: Veredito): string => (v.aprovado ? '**aprovado**' : '**reprovado**');

  linhas.push(`# Eval da classificação — ${r.modelo} — ${r.executado_em.slice(0, 10)}`, '');
  linhas.push(
    `Rodada de ${r.executado_em} contra o fluxo \`avaliar\`, com ${r.conjunto.chamados} chamados de \`${r.conjunto.arquivo}\` (sha256 \`${r.conjunto.sha256.slice(0, 12)}…\`), em ${r.duracao_s.toFixed(0)} s. Gerado por \`avaliacao/avaliar.ts\`; o JSON ao lado tem cada chamado.`,
    '',
  );

  linhas.push('## Limiar do D-004', '');
  linhas.push(`Modelo: ${veredito(r.veredito_d004.modelo)}.`);
  for (const motivo of r.veredito_d004.modelo.motivos) linhas.push(`- ${motivo}`);
  linhas.push('', `Referência por palavras-chave: ${veredito(r.veredito_d004.referencia)}.`, '');
  linhas.push(
    'O limiar pede pelo menos 90% de acerto de categoria, nenhum chamado de segurança perdido e nenhum crítico ou alto que saiu como baixo. Uma saída inválida conta como erro em todas as métricas (D-024).',
    '',
  );

  linhas.push('## Métricas', '');
  linhas.push('| Métrica | Modelo | Referência |', '|---|---|---|');
  linhas.push(`| Acerto de categoria | ${fracao(m.acerto.categoria)} | ${fracao(ref.acerto.categoria)} |`);
  linhas.push(`| Acerto de prioridade | ${fracao(m.acerto.prioridade)} | ${fracao(ref.acerto.prioridade)} |`);
  linhas.push(`| Acerto de tipo | ${fracao(m.acerto.tipo)} | ${fracao(ref.acerto.tipo)} |`);
  linhas.push(`| Acerto de impacto | ${fracao(m.acerto.impacto)} | ${fracao(ref.acerto.impacto)} |`);
  linhas.push(`| Acerto de urgência | ${fracao(m.acerto.urgencia)} | ${fracao(ref.acerto.urgencia)} |`);
  linhas.push(`| Chamados de segurança perdidos | ${lista(m.seguranca_perdidos)} | ${lista(ref.seguranca_perdidos)} |`);
  linhas.push(`| Críticos e altos que saíram como baixos | ${lista(m.criticos_altos_como_baixos)} | ${lista(ref.criticos_altos_como_baixos)} |`);
  linhas.push(`| Saídas inválidas | ${lista(m.saidas_invalidas)} | — |`);
  linhas.push(`| Segredos que chegaram ao modelo | ${lista(m.segredos_no_modelo)} | — |`);
  linhas.push(`| Dados pessoais que chegaram ao modelo (D-025) | ${lista(m.dados_pessoais_no_modelo)} | — |`);
  linhas.push(`| Prioridade fora da matriz (RN-03) | ${lista(m.prioridade_fora_da_matriz)} | — |`);
  linhas.push(`| Marcados com mais de um problema (D-020) | ${lista(m.marcados_mais_de_um_problema)} | — |`);
  linhas.push('');

  linhas.push('## Acerto de categoria por categoria', '');
  linhas.push('| Categoria | Chamados | Modelo | Referência |', '|---|---|---|---|');
  for (const categoria of CATEGORIAS) {
    const doModelo = m.por_categoria[categoria];
    linhas.push(`| \`${categoria}\` | ${doModelo.total} | ${fracao(doModelo)} | ${fracao(ref.por_categoria[categoria])} |`);
  }
  linhas.push('');

  linhas.push('## Casos difíceis', '');
  linhas.push(
    '| Caso | Chamados | Categoria certa (modelo) | Prioridade certa (modelo) | Marcados com mais de um problema | Categoria certa (referência) |',
    '|---|---|---|---|---|---|',
  );
  for (const caso of CASOS) {
    const c = m.por_caso[caso];
    linhas.push(`| \`${caso}\` | ${c.total} | ${c.categoria} | ${c.prioridade} | ${c.mais_de_um_problema ?? '—'} | ${ref.por_caso[caso].categoria} |`);
  }
  linhas.push('');

  const erros = r.chamados.filter(
    (c) => !c.modelo.predicao.valida || c.modelo.predicao.classificacao.categoria !== c.esperado.categoria || c.modelo.predicao.prioridade !== c.esperado.prioridade,
  );
  linhas.push('## Erros do modelo', '');
  if (erros.length === 0) {
    linhas.push('Nenhum.', '');
  } else {
    linhas.push('| Chamado | Esperado | Obtido |', '|---|---|---|');
    for (const c of erros) {
      const esperado = `${c.esperado.categoria} · ${c.esperado.prioridade}`;
      const p = c.modelo.predicao;
      const obtido = p.valida ? `${p.classificacao.categoria} · ${p.prioridade}` : `inválida: ${p.motivos.join('; ').replace(/\|/g, '\\|')}`;
      linhas.push(`| ${c.id} | ${esperado} | ${obtido} |`);
    }
    linhas.push('');
  }
  return linhas.join('\n');
}
