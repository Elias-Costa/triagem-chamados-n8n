// Regras da checagem dos fluxos exportados em workflows/ (RNF-03, D-059):
// - nenhuma credencial além do id e do nome, e nenhum valor com cara de segredo;
// - nenhum dado fixado (pinData) nem dono do fluxo (shared, D-017);
// - nenhum e-mail fora do domínio reservado .test (D-014);
// - o bloco de remoção de segredos igual nos três nós que o copiam (D-043);
// - as credenciais dos nós iguais às que scripts/preparar-n8n.sh cria (D-055).
//
// As mensagens dizem onde está o problema, mas nunca repetem o valor: elas vão
// para o log da CI, que é público.

export interface No {
  name: string;
  type: string;
  parameters?: Record<string, unknown>;
  credentials?: Record<string, unknown>;
}

export interface Fluxo {
  name: string;
  nodes: No[];
  connections: Record<string, unknown>;
  [campo: string]: unknown;
}

/** Os três nós que levam uma cópia da remoção de segredos (D-043). */
export const COPIAS_DA_REMOCAO = [
  { fluxo: 'classificar-chamado', no: 'Limpar texto' },
  { fluxo: 'abrir-chamado', no: 'Remover segredos' },
  { fluxo: 'atualizar-chamado', no: 'Remover segredos' },
] as const;

const INICIO_DA_REMOCAO = '// Fronteira de palavra';
const FUNCAO_DA_REMOCAO = 'function removerSegredos(texto) {';

const VALORES_SECRETOS: { nome: string; padrao: RegExp }[] = [
  { nome: 'um token JWT', padrao: /eyJ[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}/ },
  { nome: 'um token do GitHub', padrao: /gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}/ },
  { nome: 'um token do GitLab', padrao: /glpat-[A-Za-z0-9_-]{20,}/ },
  { nome: 'uma chave com prefixo sk-', padrao: /(?<![A-Za-z0-9])sk-[A-Za-z0-9_-]{16,}/ },
  { nome: 'um token do Slack', padrao: /xox[abprs]-[A-Za-z0-9-]{10,}/ },
  { nome: 'uma chave da AWS', padrao: /AKIA[0-9A-Z]{16}/ },
  { nome: 'uma chave privada', padrao: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { nome: 'uma senha numa URL', padrao: /:\/\/[^\s/:@]+:[^\s/@]+@/ },
  // É o formato dos segredos do .env, gerados com `openssl rand -hex 32` (D-016).
  { nome: 'um valor hexadecimal longo', padrao: /(?<![0-9A-Za-z])[0-9a-f]{32,}(?![0-9A-Za-z])/i },
];
const EMAIL = /[\p{L}\p{N}._%+-]+@([\p{L}\p{N}.-]+\.[A-Za-z]{2,})/gu;
const CAMPO_SECRETO = /^(?:senha|password|passwd|pwd|secret|client_?secret|token|access_?token|api_?key|private_?key|authorization|x-[a-z-]*(?:token|key|secret))$/i;

/** Confere se o conteúdo de um arquivo de workflows/ é um fluxo e o devolve. */
export function lerFluxo(conteudo: string): { fluxo: Fluxo | null; problemas: string[] } {
  let dado: unknown;
  try {
    dado = JSON.parse(conteudo);
  } catch {
    return { fluxo: null, problemas: ['JSON inválido'] };
  }
  if (!eObjeto(dado) || typeof dado.name !== 'string' || !Array.isArray(dado.nodes) || !eObjeto(dado.connections)) {
    return { fluxo: null, problemas: ['não é um fluxo exportado do n8n (faltam name, nodes ou connections)'] };
  }
  if (!dado.nodes.every((no) => eObjeto(no) && typeof no.name === 'string' && typeof no.type === 'string')) {
    return { fluxo: null, problemas: ['há um nó sem name ou type'] };
  }
  return { fluxo: dado as Fluxo, problemas: [] };
}

/** Problemas de um fluxo isolado: credenciais, dados fixados, dono, segredos e e-mails. */
export function conferirFluxo(fluxo: Fluxo): string[] {
  const problemas: string[] = [];
  if (eObjeto(fluxo.pinData) && Object.keys(fluxo.pinData).length > 0) problemas.push('tem dados fixados (pinData)');
  if ('shared' in fluxo) problemas.push('tem o dono do fluxo (shared)');
  for (const no of fluxo.nodes) {
    for (const [tipo, credencial] of Object.entries(no.credentials ?? {})) {
      if (!eReferenciaDeCredencial(credencial)) {
        problemas.push(`nó "${no.name}": a credencial ${tipo} tem algo além do id e do nome`);
      }
    }
    percorrer(no.parameters ?? {}, `nó "${no.name}"`, problemas);
  }
  // Fora dos nós também pode haver texto, como a descrição e os dados estáticos.
  const { nodes: _nos, ...resto } = fluxo;
  percorrer(resto, 'fluxo', problemas);
  return problemas;
}

/** Compara as três cópias do bloco de remoção de segredos (D-043). */
export function conferirCopias(fluxos: readonly Fluxo[]): string[] {
  const problemas: string[] = [];
  const blocos: { onde: string; bloco: string }[] = [];
  for (const { fluxo: nomeDoFluxo, no: nomeDoNo } of COPIAS_DA_REMOCAO) {
    const onde = `nó "${nomeDoNo}" do ${nomeDoFluxo}`;
    const no = fluxos.find((fluxo) => fluxo.name === nomeDoFluxo)?.nodes.find((n) => n.name === nomeDoNo);
    const bloco = blocoDeRemocao(no?.parameters?.jsCode);
    if (bloco === null) problemas.push(`remoção de segredos: o bloco não foi achado no ${onde}`);
    else blocos.push({ onde, bloco });
  }
  const [primeiro, ...outros] = blocos;
  for (const outro of outros) {
    if (primeiro && outro.bloco !== primeiro.bloco) {
      problemas.push(`remoção de segredos: o bloco do ${outro.onde} é diferente do bloco do ${primeiro.onde}`);
    }
  }
  return problemas;
}

/** Compara as credenciais dos nós com as que o script de preparação cria (D-055). */
export function conferirCredenciais(fluxos: readonly Fluxo[], scriptDePreparacao: string): string[] {
  const criadas = new Map<string, { nome: string; tipo: string }>();
  for (const [, id = '', nome = '', tipo = ''] of scriptDePreparacao.matchAll(/id: '([^']+)', name: '([^']+)', type: '([^']+)'/g)) {
    criadas.set(id, { nome, tipo });
  }
  const problemas = new Set<string>();
  for (const fluxo of fluxos) {
    for (const no of fluxo.nodes) {
      for (const [tipo, credencial] of Object.entries(no.credentials ?? {})) {
        if (!eReferenciaDeCredencial(credencial)) continue;
        const criada = criadas.get(credencial.id);
        if (criada?.nome !== credencial.name || criada.tipo !== tipo) {
          problemas.add(`a credencial "${credencial.name}" (${tipo}), usada no ${fluxo.name}, não é criada por scripts/preparar-n8n.sh com o mesmo id, nome e tipo`);
        }
      }
    }
  }
  return [...problemas];
}

function blocoDeRemocao(codigo: unknown): string | null {
  if (typeof codigo !== 'string') return null;
  const inicio = codigo.indexOf(INICIO_DA_REMOCAO);
  const funcao = codigo.indexOf(FUNCAO_DA_REMOCAO, inicio);
  const fim = codigo.indexOf('\n}', funcao);
  if (inicio === -1 || funcao === -1 || fim === -1) return null;
  return codigo.slice(inicio, fim + 2);
}

function percorrer(valor: unknown, onde: string, problemas: string[]): void {
  if (typeof valor === 'string') {
    for (const { nome, padrao } of VALORES_SECRETOS) {
      if (padrao.test(valor)) problemas.push(`${onde}: parece ter ${nome}`);
    }
    for (const [, dominio = ''] of valor.matchAll(EMAIL)) {
      if (!/\.test$/i.test(dominio)) problemas.push(`${onde}: tem um e-mail fora do domínio .test`);
    }
    return;
  }
  if (Array.isArray(valor)) {
    valor.forEach((item, indice) => percorrer(item, `${onde}[${indice}]`, problemas));
    return;
  }
  if (!eObjeto(valor)) return;
  // Cabeçalhos e parâmetros vêm em pares { name, value }, como num HTTP Request.
  if (typeof valor.name === 'string' && CAMPO_SECRETO.test(valor.name) && eTextoLiteral(valor.value)) {
    problemas.push(`${onde}: "${valor.name}" tem um valor escrito no fluxo, e não numa credencial`);
  }
  for (const [chave, item] of Object.entries(valor)) {
    if (CAMPO_SECRETO.test(chave) && eTextoLiteral(item)) {
      problemas.push(`${onde}: "${chave}" tem um valor escrito no fluxo, e não numa credencial`);
    }
    percorrer(item, `${onde}.${chave}`, problemas);
  }
}

/** Um texto que começa com "=" é uma expressão do n8n, e não um valor. */
function eTextoLiteral(valor: unknown): boolean {
  return typeof valor === 'string' && valor !== '' && !valor.startsWith('=');
}

function eReferenciaDeCredencial(valor: unknown): valor is { id: string; name: string } {
  return eObjeto(valor) && Object.keys(valor).sort().join() === 'id,name' && typeof valor.id === 'string' && typeof valor.name === 'string';
}

function eObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}
