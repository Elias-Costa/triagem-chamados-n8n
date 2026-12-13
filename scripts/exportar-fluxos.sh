#!/usr/bin/env bash
# Exporta os fluxos do n8n, um arquivo por fluxo, com o nome do fluxo
# (`abrir-chamado.json`), para workflows/ ou para a pasta dada (D-007, D-015).
#
# - Remove os dados fixados (pinData), que não vão para o repositório (RNF-03).
# - Remove o bloco `shared`, com o projeto pessoal do dono, cujo nome tem o
#   nome e o e-mail de quem criou a conta no n8n (D-017).
# - Não exporta credenciais: o JSON de um fluxo só guarda o id e o nome delas.
# - Apaga antes os fluxos exportados que estavam na pasta, para que um fluxo
#   apagado no n8n suma também do repositório. Só apaga arquivos .json de fluxo.
#
# Uso: scripts/exportar-fluxos.sh [pasta]      (padrão: workflows)
set -euo pipefail
export MSYS_NO_PATHCONV=1   # Git Bash: não reescrever os caminhos do contêiner

raiz="$(cd "$(dirname "$0")/.." && pwd)"
destino="${1:-$raiz/workflows}"
tmp=/tmp/fluxos-exportados

# Caminho do host no formato que o docker entende (C:/... no Git Bash).
caminho_host() {
  if command -v cygpath >/dev/null 2>&1; then cygpath -m "$1"; else printf '%s' "$1"; fi
}

cd "$raiz"
if ! docker compose ps --status running --services | grep -qx n8n; then
  echo "O n8n não está rodando. Suba o ambiente com: docker compose up -d --wait" >&2
  exit 1
fi

docker compose exec -T n8n rm -rf "$tmp"
docker compose exec -T n8n mkdir -p "$tmp/bruto" "$tmp/final"
docker compose exec -T n8n n8n export:workflow --all --separate --pretty --output="$tmp/bruto/"

# Renomeia pelo nome do fluxo e tira o pinData e o shared, com o node da própria imagem.
docker compose exec -T n8n node - "$tmp/bruto" "$tmp/final" <<'JS'
const fs = require('fs');
const path = require('path');
const [bruto, final] = process.argv.slice(2);
const usados = new Map();
for (const arquivo of fs.readdirSync(bruto).filter((a) => a.endsWith('.json')).sort()) {
  const fluxo = JSON.parse(fs.readFileSync(path.join(bruto, arquivo), 'utf8'));
  const nome = String(fluxo.name ?? '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (!nome) throw new Error(`O fluxo ${fluxo.id} não tem um nome que sirva de nome de arquivo.`);
  if (usados.has(nome)) {
    throw new Error(`Os fluxos ${usados.get(nome)} e ${fluxo.id} dariam o mesmo arquivo ${nome}.json. Renomeie um deles no n8n.`);
  }
  usados.set(nome, fluxo.id);
  if (fluxo.pinData && Object.keys(fluxo.pinData).length > 0) {
    console.log(`Dados fixados (pinData) removidos de "${fluxo.name}".`);
  }
  delete fluxo.pinData;
  delete fluxo.shared;
  fs.writeFileSync(path.join(final, `${nome}.json`), JSON.stringify(fluxo, null, 2) + '\n');
  console.log(`${nome}.json <- "${fluxo.name}" (${fluxo.id})`);
}
JS

mkdir -p "$destino"
for antigo in "$destino"/*.json; do
  [ -e "$antigo" ] || continue
  if grep -q '"connections"' "$antigo"; then rm -f "$antigo"; fi
done
docker compose cp "n8n:$tmp/final/." "$(caminho_host "$destino")/"
docker compose exec -T n8n rm -rf "$tmp"

echo "Fluxos exportados para $destino. Confira o diff antes do commit."
