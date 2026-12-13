// Referência sem IA para comparar com o modelo: classifica o chamado por
// palavras-chave. As listas saíram das definições de requisitos.md §3 e §4,
// escritas antes do conjunto e sem ajuste a ele. A referência é ingênua de
// propósito: mostra o que o modelo acrescenta a regras simples.

import type { Categoria, Classificacao, Impacto, Tipo, Urgencia } from './dominio.ts';
import { semAcentos } from './vazamentos.ts';

// O texto é comparado sem acentos e em minúsculas, então \b funciona.
const PALAVRAS: Record<Categoria, readonly RegExp[]> = {
  acesso: [/\bsenha/, /\bdesbloque/, /\bbloquead/, /\bpermiss/, /\bacess/, /\blogin\b/, /\blogar\b/, /\bredefinir/, /\bresetar/],
  hardware: [/\bcomputador/, /\bnotebook/, /\bmonitor/, /\bteclado/, /\bmouse\b/, /\btela\b/, /\bbateria/, /\bcarregador/, /\bnao liga\b/, /\bdesktop/, /\bheadset/, /\bwebcam/],
  impressora: [/\bimpressora/, /\bimprim/, /\bimpressao/, /\bscanner/, /\bescane/, /\bdigitaliz/, /\btoner/, /\bcartucho/, /\batolad/],
  rede: [/\binternet/, /\bwi-?fi\b/, /\bvpn\b/, /\brede\b/, /\bconexao/, /\bconectar/, /\broteador/, /\bsem sinal/],
  email_colaboracao: [/\be-?mails?\b/, /\boutlook/, /\bagenda\b/, /\breuniao/, /\bvideochamada/, /\bteams\b/, /\bmeet\b/, /\bcalendario/, /\bcaixa de entrada/, /\bconvite/],
  software: [/\binstal/, /\blicenca/, /\bprograma\b/, /\bexcel\b/, /\bword\b/, /\bpowerpoint/, /\baplicativo/, /\batualiza/, /\bnavegador/, /\bpdf\b/],
  sistema_interno: [/\bsistema\b/, /\berp\b/, /\bportal\b/, /\bintranet/, /\bfolha de pagamento/, /\bponto eletronico/],
  seguranca: [/\bphishing/, /\bvirus/, /\bmalware/, /\binvadid/, /\bhacke/, /\bvazament/, /\bvazou/, /\bsuspeit/, /\bgolpe/, /\bransomware/, /\bfraude/, /\bclonad/],
  nao_e_chamado: [/\bobrigad/, /\bagradec/, /\bparabens/, /\bferias\b/, /\bpromocao/, /\bcafe\b/, /\balmoco/, /\breembolso/, /\bholerite/, /\bvale-?transporte/],
};

// No empate, vence a categoria que vem antes: segurança primeiro, por ser o erro
// mais caro (D-004).
export const DESEMPATE: readonly Categoria[] = [
  'seguranca',
  'acesso',
  'rede',
  'impressora',
  'hardware',
  'email_colaboracao',
  'sistema_interno',
  'software',
  'nao_e_chamado',
];

const REQUISICAO = /\b(instal|solicit|gostaria\b|preciso de\b|pedido|libera|criar\b|cadastr|configur|novo\b|nova\b)/;
const EMPRESA_TODA = /\b(empresa toda|toda a empresa|empresa inteira|todos os setores|todo mundo|ninguem consegue|todos os funcionarios|predio todo|todo o predio)\b/;
const UM_SETOR = /\b(setor|equipe|departamento|time|toda a area|todos aqui|todos do)\b/;
const PODE_ESPERAR = /\b(quando puder|sem pressa|nao e urgente|pode esperar|quando der)\b/;
const IMPEDE_TRABALHO = /\b(urgente|nao consigo|parad[oa]|fora do ar|caiu|nao funciona|nao liga|nao abre|impede|travad[oa]|sem acesso)/;
const ATRAPALHA_TRABALHO = /\b(lent|devagar|atrapalh|as vezes|intermitente|demor|instave|falhando)/;

export function classificarPorPalavrasChave(textoOriginal: string): Classificacao {
  const texto = semAcentos(textoOriginal);
  const tipo: Tipo = REQUISICAO.test(texto) ? 'requisicao' : 'incidente';
  return {
    categoria: categoriaPorPalavras(texto),
    tipo,
    impacto: impactoPorPalavras(texto),
    urgencia: urgenciaPorPalavras(texto, tipo),
  };
}

function categoriaPorPalavras(texto: string): Categoria {
  let melhor: Categoria = 'nao_e_chamado';
  let melhorPontos = 0;
  for (const categoria of DESEMPATE) {
    const pontos = PALAVRAS[categoria].filter((palavra) => palavra.test(texto)).length;
    if (pontos > melhorPontos) {
      melhor = categoria;
      melhorPontos = pontos;
    }
  }
  return melhor;
}

function impactoPorPalavras(texto: string): Impacto {
  if (EMPRESA_TODA.test(texto)) return 'empresa_toda';
  if (UM_SETOR.test(texto)) return 'um_setor';
  return 'uma_pessoa';
}

function urgenciaPorPalavras(texto: string, tipo: Tipo): Urgencia {
  if (PODE_ESPERAR.test(texto)) return 'pode_esperar';
  if (IMPEDE_TRABALHO.test(texto)) return 'impede_trabalho';
  if (ATRAPALHA_TRABALHO.test(texto)) return 'atrapalha_trabalho';
  return tipo === 'requisicao' ? 'pode_esperar' : 'atrapalha_trabalho';
}
