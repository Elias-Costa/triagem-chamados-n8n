#!/bin/sh
# Cria os papéis e os bancos do projeto (D-005). Roda uma vez, na primeira
# subida do PostgreSQL, como superusuário. As senhas vêm do .env.
#
# - `n8n`: dono do banco interno do n8n, que cria as próprias tabelas.
# - `atendimento`: papel da aplicação; só lê e grava dados (sql/002_tabelas.sql).
#
# Nenhum dos dois é superusuário nem cria bancos ou papéis. O entrypoint da
# imagem lê este arquivo com `.`, então ele não altera as opções do shell.

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres \
  -v n8n_senha="${N8N_DB_SENHA:?defina N8N_DB_SENHA no .env}" \
  -v atendimento_senha="${ATENDIMENTO_DB_SENHA:?defina ATENDIMENTO_DB_SENHA no .env}" <<'SQL'
CREATE ROLE n8n LOGIN PASSWORD :'n8n_senha'
    NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;
CREATE DATABASE n8n OWNER n8n;

CREATE ROLE atendimento LOGIN PASSWORD :'atendimento_senha'
    NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;
CREATE DATABASE atendimento;
REVOKE ALL ON DATABASE atendimento FROM PUBLIC;
GRANT CONNECT ON DATABASE atendimento TO atendimento;
SQL
