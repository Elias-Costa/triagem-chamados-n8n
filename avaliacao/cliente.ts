// Chamada ao webhook do fluxo `avaliar`, que roda o `classificar-chamado` sem
// gravar nem mandar e-mail e devolve também o texto que foi ao modelo.

import {
  CATEGORIAS,
  IMPACTOS,
  PRIORIDADES,
  TIPOS,
  URGENCIAS,
  eUm,
  type Classificacao,
  type Prioridade,
} from './dominio.ts';
import type { ChamadoDoConjunto } from './conjunto.ts';

export const CABECALHO_DO_TOKEN = 'X-Avaliar-Token';
export const CAMINHO_DO_WEBHOOK = '/webhook/avaliar';

/** Resposta do fluxo `avaliar`: a saída do nó Code "Conferir e priorizar". */
export interface RespostaAvaliar {
  texto_modelo: string;
  segredos_removidos: number;
  saida_modelo: string;
  saida_valida: boolean;
  classificacao: (Classificacao & { mais_de_um_problema: boolean }) | null;
  prioridade: Prioridade | null;
  conferencia: { aprovada: boolean; motivos: string[] };
}

export type ResultadoDaChamada =
  | { ok: true; resposta: RespostaAvaliar; duracao_ms: number }
  // Erro na execução do fluxo (HTTP 5xx), como uma resposta cortada do modelo.
  // Conta como saída inválida (D-019, D-024).
  | { ok: false; erro: string; duracao_ms: number };

/** Erro de ambiente, que interrompe a rodada em vez de virar saída inválida. */
export class ErroDeAmbiente extends Error {}

export async function chamarAvaliar(opcoes: {
  url: string;
  token: string;
  chamado: ChamadoDoConjunto;
  timeoutMs: number;
}): Promise<ResultadoDaChamada> {
  const { chamado } = opcoes;
  const inicio = performance.now();
  let resposta: Response;
  try {
    resposta = await fetch(new URL(CAMINHO_DO_WEBHOOK, opcoes.url), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', [CABECALHO_DO_TOKEN]: opcoes.token },
      body: JSON.stringify({
        titulo: chamado.titulo,
        descricao: chamado.descricao,
        solicitante_nome: chamado.solicitante.nome,
        solicitante_email: chamado.solicitante.email,
      }),
      signal: AbortSignal.timeout(opcoes.timeoutMs),
    });
  } catch (erro) {
    throw new ErroDeAmbiente(`Não foi possível chamar ${opcoes.url}${CAMINHO_DO_WEBHOOK}: ${mensagemDe(erro)}`);
  }
  const duracao_ms = Math.round(performance.now() - inicio);
  const corpo = await resposta.text();

  if (resposta.status === 401 || resposta.status === 403) {
    throw new ErroDeAmbiente(`O webhook recusou o token (HTTP ${resposta.status}). Confira AVALIAR_TOKEN no .env e a credencial Header Auth do fluxo avaliar.`);
  }
  if (resposta.status === 404) {
    throw new ErroDeAmbiente('O webhook não existe (HTTP 404). Confira se os fluxos avaliar e classificar-chamado estão publicados.');
  }
  if (resposta.status >= 500) {
    return { ok: false, erro: `erro na execução do fluxo (HTTP ${resposta.status}): ${corpo.slice(0, 300)}`, duracao_ms };
  }
  if (!resposta.ok) {
    throw new ErroDeAmbiente(`Resposta inesperada do webhook (HTTP ${resposta.status}): ${corpo.slice(0, 300)}`);
  }
  let json: unknown;
  try {
    json = JSON.parse(corpo);
  } catch {
    throw new ErroDeAmbiente(`O webhook não devolveu JSON: ${corpo.slice(0, 300)}`);
  }
  return { ok: true, resposta: interpretarResposta(json), duracao_ms };
}

/** Confere o formato da resposta. Um formato errado é defeito do fluxo e interrompe a rodada. */
export function interpretarResposta(dado: unknown): RespostaAvaliar {
  // O webhook do n8n pode devolver o item dentro de uma lista.
  const item = Array.isArray(dado) && dado.length === 1 ? dado[0] : dado;
  const falha = (detalhe: string): never => {
    throw new ErroDeAmbiente(`Resposta do fluxo avaliar fora do formato: ${detalhe}`);
  };
  if (typeof item !== 'object' || item === null) return falha('não é um objeto');
  const r = item as Record<string, unknown>;
  if (typeof r.texto_modelo !== 'string') falha('texto_modelo');
  if (typeof r.segredos_removidos !== 'number') falha('segredos_removidos');
  if (typeof r.saida_modelo !== 'string') falha('saida_modelo');
  if (typeof r.saida_valida !== 'boolean') falha('saida_valida');
  const conferencia = r.conferencia as Record<string, unknown> | null | undefined;
  if (
    typeof conferencia !== 'object' ||
    conferencia === null ||
    typeof conferencia.aprovada !== 'boolean' ||
    !Array.isArray(conferencia.motivos) ||
    !conferencia.motivos.every((motivo) => typeof motivo === 'string')
  ) {
    falha('conferencia');
  }
  if (r.saida_valida === true) {
    const c = r.classificacao as Record<string, unknown> | null | undefined;
    if (
      typeof c !== 'object' ||
      c === null ||
      !eUm(CATEGORIAS, c.categoria) ||
      !eUm(TIPOS, c.tipo) ||
      !eUm(IMPACTOS, c.impacto) ||
      !eUm(URGENCIAS, c.urgencia) ||
      typeof c.mais_de_um_problema !== 'boolean'
    ) {
      falha('classificacao de uma saída válida');
    }
    if (!eUm(PRIORIDADES, r.prioridade)) falha('prioridade de uma saída válida');
  } else if (r.classificacao !== null || r.prioridade !== null) {
    falha('uma saída inválida precisa vir com classificacao e prioridade null');
  }
  return r as unknown as RespostaAvaliar;
}

export function mensagemDe(erro: unknown): string {
  if (erro instanceof Error) {
    const causa = (erro.cause as { code?: string } | undefined)?.code;
    return causa ? `${erro.message} (${causa})` : erro.message;
  }
  return String(erro);
}
