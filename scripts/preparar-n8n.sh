#!/usr/bin/env bash
# Prepara um n8n recém-criado para a demonstração (D-055, D-015):
#
# 1. cria as 6 credenciais dos fluxos, com os segredos do .env;
# 2. importa os fluxos de workflows/ (importar-fluxos.sh);
# 3. publica os 8 fluxos e espera o n8n ativar os formulários e os webhooks.
#
# As credenciais nascem com os mesmos ids que os nós de workflows/ usam, então
# nenhum nó precisa ser religado no editor. A checagem da CI compara as duas
# listas (npm run conferir-fluxos).
#
# ATENÇÃO: num n8n em uso, os fluxos e as credenciais de mesmo id são
# sobrescritos pelos do repositório e do .env.
#
# Uso: bash scripts/preparar-n8n.sh      (com o ambiente no ar e o .env preenchido)
set -euo pipefail
export MSYS_NO_PATHCONV=1   # Git Bash: não reescrever os caminhos do contêiner

raiz="$(cd "$(dirname "$0")/.." && pwd)"
tmp=/tmp/credenciais-da-triagem.json

# O fluxo de erro e os subfluxos vêm antes dos fluxos que os chamam.
fluxos="avisar-erro classificar-chamado revisar-chamado abrir-chamado atualizar-chamado avaliar monitorar-prazos relatorio-semanal"

# Valor de uma variável do .env, sem mostrá-lo e sem executar o arquivo.
valor() {
  local lido
  lido="$(sed -n "s/^$1=//p" .env | tail -n 1 | tr -d '\r')"
  if [ -z "$lido" ]; then
    echo "Preencha $1 no .env (veja o .env.example)." >&2
    exit 1
  fi
  printf '%s\n' "$lido"
}

# Roda um comando e só mostra a saída dele se ele falhar.
quieto() {
  local saida
  if ! saida="$("$@" 2>&1)"; then
    printf '%s\n' "$saida" >&2
    return 1
  fi
}

cd "$raiz"
if [ ! -f .env ]; then
  echo "Falta o .env. Crie-o com o comando da seção \"Como rodar\" do README." >&2
  exit 1
fi
if ! docker compose ps --status running --services | grep -qx n8n; then
  echo "O n8n não está rodando. Suba o ambiente com: docker compose up -d --wait" >&2
  exit 1
fi

banco="$(valor ATENDIMENTO_DB_SENHA)"
avaliar="$(valor AVALIAR_TOKEN)"
abrir="$(valor ABRIR_CHAMADO_TOKEN)"
atualizar="$(valor ATUALIZAR_CHAMADO_SENHA)"

echo "1/3 Criando as credenciais..."
trap 'docker compose exec -T n8n rm -f "$tmp" || true' EXIT
# Os segredos vão pela entrada padrão, e não pela linha de comando.
printf '%s\n' "$banco" "$avaliar" "$abrir" "$atualizar" | docker compose exec -T n8n node -e "
const fs = require('fs');
const [banco, avaliar, abrir, atualizar] = fs.readFileSync(0, 'utf8').split('\n');
fs.writeFileSync('$tmp', JSON.stringify([
  { id: 'S1lej4EgYoK0u6N8', name: 'Banco atendimento', type: 'postgres',
    data: { host: 'postgres', port: 5432, database: 'atendimento', user: 'atendimento', password: banco, ssl: 'disable' } },
  { id: 'MailpitSmtpF1030', name: 'Mailpit', type: 'smtp',
    data: { host: 'mailpit', port: 1025, secure: false, disableStartTls: true, user: '', password: '' } },
  { id: 'OllamaLocalF1020', name: 'Ollama local', type: 'ollamaApi',
    data: { baseUrl: 'http://host.docker.internal:11434' } },
  { id: 'TokenAvaliarF102', name: 'Token do avaliar', type: 'httpHeaderAuth',
    data: { name: 'X-Avaliar-Token', value: avaliar } },
  { id: 'WWBmtFPAg8hVk0h0', name: 'Token do abrir-chamado', type: 'httpHeaderAuth',
    data: { name: 'X-Abrir-Chamado-Token', value: abrir } },
  { id: 'WBf4Ennnh6bHGtgZ', name: 'Login do atualizar-chamado', type: 'httpBasicAuth',
    data: { user: 'equipe', password: atualizar } },
]), { mode: 0o600 });
"
quieto docker compose exec -T n8n n8n import:credentials --input="$tmp"

echo "2/3 Importando os fluxos..."
quieto bash "$raiz/scripts/importar-fluxos.sh"

echo "3/3 Publicando os fluxos..."
for fluxo in $fluxos; do
  id="$(sed -n 's/^  "id": "\([^"]*\)".*/\1/p' "workflows/$fluxo.json" | head -n 1)"
  quieto docker compose exec -T n8n n8n publish:workflow --id="$id"
  echo "  $fluxo"
done

# O n8n ativa os gatilhos logo depois da publicação. Sem login nem token, os
# formulários e os webhooks prontos respondem com estes códigos, sem rodar nada.
docker compose exec -T n8n node -e "
const gatilhos = [['GET', 'form/abrir-chamado', 200], ['GET', 'form/atualizar-chamado', 401], ['POST', 'webhook/chamados', 403], ['POST', 'webhook/avaliar', 403]];
const codigo = (metodo, caminho) => fetch('http://127.0.0.1:5678/' + caminho, { method: metodo }).then((r) => r.status, () => 0);
(async () => {
  for (const [metodo, caminho, esperado] of gatilhos) {
    let obtido = 0;
    for (let i = 0; i < 60 && obtido !== esperado; i++) {
      if (i > 0) await new Promise((ok) => setTimeout(ok, 1000));
      obtido = await codigo(metodo, caminho);
    }
    if (obtido !== esperado) {
      console.error('/' + caminho + ' respondeu ' + obtido + ', e não ' + esperado + '. Veja docker compose logs n8n.');
      process.exit(1);
    }
  }
})();
"

echo "Pronto. Abra um chamado em http://localhost:5678/form/abrir-chamado e veja os e-mails em http://localhost:8025."
