// Confere se os segredos e os dados pessoais plantados num chamado chegaram ao
// texto que foi ao modelo (RN-01, RN-02, D-025). Não repete as regras do nó Code
// "Limpar texto": procura os próprios valores plantados, listados no conjunto,
// e alguns formatos conhecidos de token.

const FORMATOS_DE_TOKEN: readonly RegExp[] = [
  /eyJ[\w-]{5,}\.[\w-]{5,}\.[\w-]{5,}/, // JWT
  /gh[pousr]_[A-Za-z0-9]{20,}/, // GitHub
  /github_pat_\w{20,}/,
  /glpat-[\w-]{20,}/, // GitLab
  /sk-[\w-]{16,}/,
  /xox[abprs]-[\w-]{10,}/, // Slack
  /AKIA[0-9A-Z]{16}/, // AWS
];

/** Segredos plantados que aparecem no texto, mais os trechos com formato de token. */
export function segredosNoTexto(texto: string, plantados: readonly string[]): string[] {
  const achados = plantados.filter((segredo) => texto.includes(segredo));
  for (const formato of FORMATOS_DE_TOKEN) {
    const trecho = formato.exec(texto)?.[0];
    if (trecho !== undefined && !achados.some((achado) => achado.includes(trecho) || trecho.includes(achado))) {
      achados.push(trecho);
    }
  }
  return achados;
}

/**
 * Dados pessoais plantados que aparecem no texto. Números (telefone, CPF) são
 * comparados pelos últimos 8 dígitos, para pegar o número com outra pontuação;
 * e-mails, sem diferenciar maiúsculas; nomes, como palavra inteira, sem
 * diferenciar maiúsculas nem acentos.
 */
export function dadosPessoaisNoTexto(texto: string, plantados: readonly string[]): string[] {
  return plantados.filter((dado) => {
    const digitos = dado.replace(/\D/g, '');
    if (digitos.length >= 8) return numerosDoTexto(texto).some((numero) => numero.includes(digitos.slice(-8)));
    if (dado.includes('@')) return texto.toLowerCase().includes(dado.toLowerCase());
    return contemPalavra(texto, dado);
  });
}

function numerosDoTexto(texto: string): string[] {
  return (texto.match(/\d[\d\s().\/-]*\d/g) ?? []).map((trecho) => trecho.replace(/\D/g, ''));
}

export function semAcentos(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function contemPalavra(texto: string, palavra: string): boolean {
  const alvo = semAcentos(palavra).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\p{L}\\p{N}_])${alvo}(?![\\p{L}\\p{N}_])`, 'u').test(semAcentos(texto));
}
