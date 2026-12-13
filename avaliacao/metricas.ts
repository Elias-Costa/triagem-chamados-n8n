// Métricas do eval e veredito do limiar do D-004.
// Regra do D-024: o denominador é sempre o total de chamados, e uma saída
// inválida é erro em todas as métricas, inclusive nas de tolerância zero.

import { CASOS, CATEGORIAS, type Caso, type Categoria, type Classificacao, type Prioridade } from './dominio.ts';

/** O que um classificador (o modelo ou a referência) disse sobre um chamado. */
export type Predicao =
  | { valida: true; classificacao: Classificacao; prioridade: Prioridade; mais_de_um_problema?: boolean }
  | { valida: false; motivos: string[] };

export interface ItemAvaliado {
  id: string;
  casos: readonly Caso[];
  esperado: Classificacao & { prioridade: Prioridade };
  predicao: Predicao;
  /** Só no modelo: segredos plantados que chegaram ao texto enviado. */
  segredos_no_modelo?: string[];
  /** Só no modelo: dados pessoais plantados que chegaram ao texto enviado (D-025). */
  dados_pessoais_no_modelo?: string[];
  /** Só no modelo: a prioridade devolvida pelo fluxo difere da matriz (RN-03). */
  prioridade_fora_da_matriz?: boolean;
}

export interface Contagem {
  acertos: number;
  total: number;
}

export interface Metricas {
  total: number;
  acerto: Record<'categoria' | 'prioridade' | 'tipo' | 'impacto' | 'urgencia', Contagem>;
  /** Chamados de `seguranca` que saíram com outra categoria ou com saída inválida. */
  seguranca_perdidos: string[];
  /** Chamados críticos ou altos que saíram como baixos ou com saída inválida. */
  criticos_altos_como_baixos: string[];
  saidas_invalidas: string[];
  // Os campos abaixo só valem para o modelo; na referência, ficam null.
  segredos_no_modelo: string[] | null;
  dados_pessoais_no_modelo: string[] | null;
  prioridade_fora_da_matriz: string[] | null;
  marcados_mais_de_um_problema: string[] | null;
  por_categoria: Record<Categoria, Contagem>;
  por_caso: Record<Caso, { total: number; categoria: number; prioridade: number; mais_de_um_problema: number | null }>;
}

export interface Veredito {
  aprovado: boolean;
  motivos: string[];
}

export function calcularMetricas(itens: readonly ItemAvaliado[], opcoes: { doModelo: boolean }): Metricas {
  const acertou = (item: ItemAvaliado, campo: keyof Classificacao | 'prioridade'): boolean =>
    item.predicao.valida &&
    (campo === 'prioridade' ? item.predicao.prioridade : item.predicao.classificacao[campo]) === item.esperado[campo];
  const contar = (lista: readonly ItemAvaliado[], campo: keyof Classificacao | 'prioridade'): Contagem => ({
    acertos: lista.filter((item) => acertou(item, campo)).length,
    total: lista.length,
  });
  const ids = (filtro: (item: ItemAvaliado) => boolean): string[] => itens.filter(filtro).map((item) => item.id);
  const marcou = (item: ItemAvaliado): boolean => item.predicao.valida && item.predicao.mais_de_um_problema === true;

  const por_categoria = Object.fromEntries(
    CATEGORIAS.map((categoria) => [categoria, contar(itens.filter((item) => item.esperado.categoria === categoria), 'categoria')]),
  ) as Record<Categoria, Contagem>;

  const por_caso = Object.fromEntries(
    CASOS.map((caso) => {
      const doCaso = itens.filter((item) => item.casos.includes(caso));
      return [
        caso,
        {
          total: doCaso.length,
          categoria: contar(doCaso, 'categoria').acertos,
          prioridade: contar(doCaso, 'prioridade').acertos,
          mais_de_um_problema: opcoes.doModelo ? doCaso.filter(marcou).length : null,
        },
      ];
    }),
  ) as Metricas['por_caso'];

  return {
    total: itens.length,
    acerto: {
      categoria: contar(itens, 'categoria'),
      prioridade: contar(itens, 'prioridade'),
      tipo: contar(itens, 'tipo'),
      impacto: contar(itens, 'impacto'),
      urgencia: contar(itens, 'urgencia'),
    },
    seguranca_perdidos: ids((item) => item.esperado.categoria === 'seguranca' && !acertou(item, 'categoria')),
    criticos_altos_como_baixos: ids(
      (item) =>
        (item.esperado.prioridade === 'critica' || item.esperado.prioridade === 'alta') &&
        (!item.predicao.valida || item.predicao.prioridade === 'baixa'),
    ),
    saidas_invalidas: ids((item) => !item.predicao.valida),
    segredos_no_modelo: opcoes.doModelo ? ids((item) => (item.segredos_no_modelo?.length ?? 0) > 0) : null,
    dados_pessoais_no_modelo: opcoes.doModelo ? ids((item) => (item.dados_pessoais_no_modelo?.length ?? 0) > 0) : null,
    prioridade_fora_da_matriz: opcoes.doModelo ? ids((item) => item.prioridade_fora_da_matriz === true) : null,
    marcados_mais_de_um_problema: opcoes.doModelo ? ids(marcou) : null,
    por_categoria,
    por_caso,
  };
}

/**
 * Limiar do D-004: pelo menos 90% de acerto de categoria, nenhum chamado de
 * segurança perdido e nenhum crítico ou alto que saiu como baixo.
 */
export function vereditoD004(metricas: Metricas): Veredito {
  const motivos: string[] = [];
  const { acertos, total } = metricas.acerto.categoria;
  // Em inteiros, para que exatamente 90% passe sem erro de ponto flutuante.
  if (total === 0 || acertos * 10 < total * 9) {
    motivos.push(`acerto de categoria de ${percentual(metricas.acerto.categoria)} (${acertos} de ${total}), abaixo de 90%`);
  }
  if (metricas.seguranca_perdidos.length > 0) {
    motivos.push(`${metricas.seguranca_perdidos.length} chamado(s) de segurança com outra categoria ou saída inválida: ${metricas.seguranca_perdidos.join(', ')}`);
  }
  if (metricas.criticos_altos_como_baixos.length > 0) {
    motivos.push(`${metricas.criticos_altos_como_baixos.length} chamado(s) crítico(s) ou alto(s) que saíram como baixos ou com saída inválida: ${metricas.criticos_altos_como_baixos.join(', ')}`);
  }
  return { aprovado: motivos.length === 0, motivos };
}

export function percentual({ acertos, total }: Contagem): string {
  if (total === 0) return '—';
  return `${((acertos / total) * 100).toFixed(1).replace('.', ',')}%`;
}
