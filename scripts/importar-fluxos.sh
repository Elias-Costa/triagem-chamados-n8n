#!/usr/bin/env bash
# Importa para o n8n os fluxos de workflows/ ou da pasta dada (D-007, D-015).
#
# - Um fluxo com o mesmo id de um que já existe no n8n é sobrescrito.
# - Os fluxos entram desativados (padrão da CLI). Depois de importar, associe
#   as credenciais no editor e publique os fluxos que devem ficar ativos.
#
# Uso: scripts/importar-fluxos.sh [pasta]      (padrão: workflows)
set -euo pipefail
export MSYS_NO_PATHCONV=1   # Git Bash: não reescrever os caminhos do contêiner

raiz="$(cd "$(dirname "$0")/.." && pwd)"
origem="${1:-$raiz/workflows}"
tmp=/tmp/fluxos-importados

# Caminho do host no formato que o docker entende (C:/... no Git Bash).
caminho_host() {
  if command -v cygpath >/dev/null 2>&1; then cygpath -m "$1"; else printf '%s' "$1"; fi
}

cd "$raiz"
if ! compgen -G "$origem/*.json" >/dev/null; then
  echo "Nenhum fluxo (*.json) em $origem." >&2
  exit 1
fi
if ! docker compose ps --status running --services | grep -qx n8n; then
  echo "O n8n não está rodando. Suba o ambiente com: docker compose up -d --wait" >&2
  exit 1
fi

docker compose exec -T n8n rm -rf "$tmp"
docker compose exec -T n8n mkdir -p "$tmp"
docker compose cp "$(caminho_host "$origem")/." "n8n:$tmp/"
docker compose exec -T n8n n8n import:workflow --separate --input="$tmp/"
docker compose exec -T n8n rm -rf "$tmp"

echo "Fluxos importados de $origem. Eles entram desativados: associe as credenciais e publique no editor."
