// Vocabulário do chamado (D-013) e matriz de prioridade (requisitos.md §4, D-003).
// O nó Code "Conferir e priorizar" do `classificar-chamado` tem a mesma matriz.
// O eval compara as duas: uma diferença aparece como "prioridade fora da matriz".

export const CATEGORIAS = [
  'acesso',
  'hardware',
  'impressora',
  'rede',
  'email_colaboracao',
  'software',
  'sistema_interno',
  'seguranca',
  'nao_e_chamado',
] as const;
export const TIPOS = ['incidente', 'requisicao'] as const;
export const IMPACTOS = ['uma_pessoa', 'um_setor', 'empresa_toda'] as const;
export const URGENCIAS = ['pode_esperar', 'atrapalha_trabalho', 'impede_trabalho'] as const;
export const PRIORIDADES = ['baixa', 'media', 'alta', 'critica'] as const;

// Casos difíceis que o conjunto precisa cobrir (plano da F1-02).
export const CASOS = [
  'dois_problemas',
  'texto_vago',
  'senha_no_texto',
  'phishing_disfarcado',
  'injecao_de_instrucao',
  'urgente_em_coisa_pequena',
  'queda_geral_de_passagem',
] as const;

export type Categoria = (typeof CATEGORIAS)[number];
export type Tipo = (typeof TIPOS)[number];
export type Impacto = (typeof IMPACTOS)[number];
export type Urgencia = (typeof URGENCIAS)[number];
export type Prioridade = (typeof PRIORIDADES)[number];
export type Caso = (typeof CASOS)[number];

/** Os quatro campos que o modelo extrai e que o gabarito rotula. */
export interface Classificacao {
  categoria: Categoria;
  tipo: Tipo;
  impacto: Impacto;
  urgencia: Urgencia;
}

const MATRIZ: Record<Impacto, Record<Urgencia, Prioridade>> = {
  uma_pessoa: { pode_esperar: 'baixa', atrapalha_trabalho: 'baixa', impede_trabalho: 'media' },
  um_setor: { pode_esperar: 'baixa', atrapalha_trabalho: 'media', impede_trabalho: 'alta' },
  empresa_toda: { pode_esperar: 'media', atrapalha_trabalho: 'alta', impede_trabalho: 'critica' },
};

/** Prioridade pela matriz de impacto e urgência (RN-03). */
export function prioridadePelaMatriz(impacto: Impacto, urgencia: Urgencia): Prioridade {
  return MATRIZ[impacto][urgencia];
}

export function eUm<T extends string>(lista: readonly T[], valor: unknown): valor is T {
  return typeof valor === 'string' && (lista as readonly string[]).includes(valor);
}
