-- Descrição da solução (D-043) e e-mail da coordenação (D-046), da F1-04.
-- Roda na primeira subida, depois do 004, como superusuário. Num volume que
-- já existe, aplique com o comando da seção "Comandos" do AGENTS.md (D-010).

\connect atendimento

-- Descrição da solução, escrita pela equipe ao resolver o chamado e já sem
-- segredos (RN-01, D-043). O fluxo `atualizar-chamado` limita o texto a 5000
-- caracteres. O papel `atendimento` lê e grava a coluna pelo GRANT da tabela
-- (sql/002_tabelas.sql), que vale também para as colunas novas.
ALTER TABLE chamados ADD COLUMN solucao text;

-- Quem recebe, com a fila, o aviso de prazo vencido (RF-08, D-046). O domínio
-- `.test` é reservado e nunca entrega e-mail de verdade (D-014).
INSERT INTO configuracao (chave, valor, descricao) VALUES
    ('email_coordenacao',
     '"coordenacao@empresa.test"',
     'E-mail da coordenação, que recebe com a fila o aviso de prazo vencido (RF-08, D-046).');
