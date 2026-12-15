// Checagem dos fluxos exportados (RNF-03, D-059). Roda na CI e antes do commit.
// As regras estão em scripts/fluxos.ts.
//
// Uso: npm run conferir-fluxos [-- pasta]      (padrão: workflows)
// Sai com 1 se algum fluxo reprovar.

import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { conferirCopias, conferirCredenciais, conferirFluxo, lerFluxo, type Fluxo } from './fluxos.ts';

const RAIZ = join(import.meta.dirname, '..');
const pasta = resolve(process.argv[2] ?? join(RAIZ, 'workflows'));
const arquivos = readdirSync(pasta).filter((arquivo) => arquivo.endsWith('.json')).sort();

const fluxos: Fluxo[] = [];
const problemas: string[] = [];
if (arquivos.length === 0) problemas.push(`nenhum fluxo (*.json) em ${pasta}`);
for (const arquivo of arquivos) {
  const { fluxo, problemas: deLeitura } = lerFluxo(readFileSync(join(pasta, arquivo), 'utf8'));
  const doArquivo = fluxo ? conferirFluxo(fluxo) : deLeitura;
  if (fluxo) fluxos.push(fluxo);
  problemas.push(...doArquivo.map((problema) => `${arquivo}: ${problema}`));
  console.log(`conferido: ${arquivo}`);
}
problemas.push(...conferirCopias(fluxos));
problemas.push(...conferirCredenciais(fluxos, readFileSync(join(RAIZ, 'scripts', 'preparar-n8n.sh'), 'utf8')));

if (problemas.length > 0) {
  console.error(`\n${problemas.length} problema(s) nos fluxos:\n- ${problemas.join('\n- ')}`);
  process.exitCode = 1;
} else {
  console.log(`\n${fluxos.length} fluxos sem credenciais, dados fixados nem segredos. As três cópias da remoção de segredos são iguais.`);
}
