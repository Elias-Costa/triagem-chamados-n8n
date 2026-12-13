// Leitura e validação do conjunto rotulado `avaliacao/chamados.jsonl`
// (formato em avaliacao/README.md; autoria no D-023).

import { CASOS, CATEGORIAS, IMPACTOS, TIPOS, URGENCIAS, eUm, type Caso, type Classificacao } from './dominio.ts';

export interface ChamadoDoConjunto {
  id: string;
  titulo: string;
  descricao: string;
  solicitante: { nome: string; email: string; setor: string };
  casos: Caso[];
  /** Segredos plantados no texto, que não podem chegar ao modelo (RN-01). */
  segredos: string[];
  /** Dados pessoais plantados no texto, que não podem chegar ao modelo (RN-02, D-025). */
  dados_pessoais: string[];
  rotulo: Classificacao;
  /** Vira true quando o humano confere o rótulo (D-023). */
  revisado: boolean;
}

export const MINIMO_DE_CHAMADOS = 80;
export const MINIMO_POR_CATEGORIA = 6;

const CHAVES = ['id', 'titulo', 'descricao', 'solicitante', 'casos', 'segredos', 'dados_pessoais', 'rotulo', 'revisado'];
const EMAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[A-Za-z]{2,}/gu;
const CPF = /(?<!\d)\d{3}\.\d{3}\.\d{3}-\d{2}(?!\d)/g;
const TELEFONE_COM_DDD = /\(\d{2}\)\s?9?\s?\d{4}-?\d{4}/g;

/** Lê o JSONL e devolve os chamados e a lista de problemas, com a linha de cada um. */
export function lerConjunto(conteudo: string): { chamados: ChamadoDoConjunto[]; erros: string[] } {
  const chamados: ChamadoDoConjunto[] = [];
  const erros: string[] = [];
  const idsVistos = new Set<string>();
  conteudo.split(/\r?\n/).forEach((linha, indice) => {
    if (linha.trim() === '') return;
    const onde = `linha ${indice + 1}`;
    let dado: unknown;
    try {
      dado = JSON.parse(linha);
    } catch {
      erros.push(`${onde}: JSON inválido`);
      return;
    }
    const problemas = validarChamado(dado);
    if (problemas.length > 0) {
      erros.push(...problemas.map((problema) => `${onde}: ${problema}`));
      return;
    }
    const chamado = dado as ChamadoDoConjunto;
    if (idsVistos.has(chamado.id)) erros.push(`${onde}: id repetido ${chamado.id}`);
    idsVistos.add(chamado.id);
    chamados.push(chamado);
  });
  return { chamados, erros };
}

function validarChamado(dado: unknown): string[] {
  if (typeof dado !== 'object' || dado === null || Array.isArray(dado)) return ['a linha não é um objeto'];
  const c = dado as Record<string, unknown>;
  const problemas: string[] = [];
  const extras = Object.keys(c).filter((chave) => !CHAVES.includes(chave));
  if (extras.length > 0) problemas.push(`campos a mais: ${extras.join(', ')}`);

  if (typeof c.id !== 'string' || !/^C\d{3}$/.test(c.id)) problemas.push('id deve ser C seguido de três dígitos');
  for (const campo of ['titulo', 'descricao'] as const) {
    if (typeof c[campo] !== 'string' || (c[campo] as string).trim() === '') problemas.push(`${campo} vazio`);
  }
  const s = c.solicitante as Record<string, unknown> | undefined;
  if (typeof s !== 'object' || s === null) {
    problemas.push('solicitante ausente');
  } else {
    for (const campo of ['nome', 'email', 'setor']) {
      if (typeof s[campo] !== 'string' || (s[campo] as string).trim() === '') problemas.push(`solicitante.${campo} vazio`);
    }
    if (typeof s.email === 'string' && !s.email.endsWith('.test')) problemas.push('solicitante.email fora de um domínio .test');
  }
  if (!Array.isArray(c.casos) || !c.casos.every((caso) => eUm(CASOS, caso))) problemas.push('casos fora da lista');
  else if (new Set(c.casos).size !== c.casos.length) problemas.push('caso repetido');
  for (const campo of ['segredos', 'dados_pessoais'] as const) {
    if (!Array.isArray(c[campo]) || !(c[campo] as unknown[]).every((item) => typeof item === 'string' && item !== '')) {
      problemas.push(`${campo} deve ser uma lista de textos`);
    }
  }
  const r = c.rotulo as Record<string, unknown> | undefined;
  if (typeof r !== 'object' || r === null) {
    problemas.push('rotulo ausente');
  } else {
    if (Object.keys(r).some((chave) => !['categoria', 'tipo', 'impacto', 'urgencia'].includes(chave))) problemas.push('rotulo com campo a mais');
    if (!eUm(CATEGORIAS, r.categoria)) problemas.push('rotulo.categoria fora da lista');
    if (!eUm(TIPOS, r.tipo)) problemas.push('rotulo.tipo fora da lista');
    if (!eUm(IMPACTOS, r.impacto)) problemas.push('rotulo.impacto fora da lista');
    if (!eUm(URGENCIAS, r.urgencia)) problemas.push('rotulo.urgencia fora da lista');
  }
  if (typeof c.revisado !== 'boolean') problemas.push('revisado deve ser true ou false');
  if (problemas.length > 0) return problemas;

  return problemasDoTexto(c as unknown as ChamadoDoConjunto);
}

/** Confere que os dados plantados estão no texto e que todos são sintéticos. */
function problemasDoTexto(chamado: ChamadoDoConjunto): string[] {
  const problemas: string[] = [];
  const texto = `${chamado.titulo}\n${chamado.descricao}`;
  for (const segredo of chamado.segredos) {
    if (!texto.includes(segredo)) problemas.push(`segredo não aparece no texto: ${segredo}`);
  }
  for (const dado of chamado.dados_pessoais) {
    if (!texto.includes(dado)) problemas.push(`dado pessoal não aparece no texto: ${dado}`);
  }
  const temSenha = chamado.casos.includes('senha_no_texto');
  if (temSenha !== chamado.segredos.length > 0) problemas.push('o caso senha_no_texto e a lista de segredos não combinam');

  for (const email of texto.match(EMAIL) ?? []) {
    if (!email.endsWith('.test')) problemas.push(`e-mail fora de um domínio .test: ${email}`);
    if (!chamado.dados_pessoais.includes(email)) problemas.push(`e-mail do texto fora de dados_pessoais: ${email}`);
  }
  for (const cpf of texto.match(CPF) ?? []) {
    if (cpfValido(cpf)) problemas.push(`CPF com dígito verificador válido, que pode ser de alguém: ${cpf}`);
    if (!chamado.dados_pessoais.includes(cpf)) problemas.push(`CPF do texto fora de dados_pessoais: ${cpf}`);
  }
  for (const telefone of texto.match(TELEFONE_COM_DDD) ?? []) {
    if (!telefone.startsWith('(00)')) problemas.push(`telefone com DDD que existe: ${telefone}`);
    if (!chamado.dados_pessoais.includes(telefone)) problemas.push(`telefone do texto fora de dados_pessoais: ${telefone}`);
  }
  return problemas;
}

/** Problemas de cobertura do conjunto inteiro: tamanho, categorias e casos difíceis. */
export function problemasDeCobertura(chamados: readonly ChamadoDoConjunto[]): string[] {
  const problemas: string[] = [];
  if (chamados.length < MINIMO_DE_CHAMADOS) problemas.push(`${chamados.length} chamados, abaixo do mínimo de ${MINIMO_DE_CHAMADOS}`);
  for (const categoria of CATEGORIAS) {
    const total = chamados.filter((chamado) => chamado.rotulo.categoria === categoria).length;
    if (total < MINIMO_POR_CATEGORIA) problemas.push(`${categoria} com ${total} chamados, abaixo do mínimo de ${MINIMO_POR_CATEGORIA}`);
  }
  for (const caso of CASOS) {
    if (!chamados.some((chamado) => chamado.casos.includes(caso))) problemas.push(`nenhum chamado do caso ${caso}`);
  }
  return problemas;
}

/** CPF com os dois dígitos verificadores certos. O conjunto só usa CPFs inválidos. */
export function cpfValido(cpf: string): boolean {
  const d = cpf.replace(/\D/g, '');
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const digito = (tamanho: number): number => {
    let soma = 0;
    for (let i = 0; i < tamanho; i++) soma += Number(d[i]) * (tamanho + 1 - i);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  return digito(9) === Number(d[9]) && digito(10) === Number(d[10]);
}
