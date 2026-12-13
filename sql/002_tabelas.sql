-- Tabelas do banco `atendimento` (requisitos.md §5), com os valores do D-013.
-- Roda uma vez, na primeira subida, como superusuário, que fica dono das
-- tabelas. O papel `atendimento` só lê e grava dados: não cria, não altera
-- e não apaga tabelas nem linhas (D-005).

\connect atendimento

REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO atendimento;

-- Fila de cada categoria (requisitos.md §3, D-014). É também a lista das
-- categorias válidas: `chamados.categoria` aponta para cá.
CREATE TABLE filas (
    categoria text PRIMARY KEY
        CHECK (categoria IN ('acesso', 'hardware', 'impressora', 'rede',
                             'email_colaboracao', 'software', 'sistema_interno',
                             'seguranca', 'nao_e_chamado')),
    equipe    text NOT NULL,
    email     text NOT NULL
);

-- Um chamado. A classificação, a prioridade e os prazos ficam vazios até a
-- triagem. A descrição já chega sem senhas e tokens (RN-01), mas guarda os
-- dados pessoais, que a equipe usa (D-002).
CREATE TABLE chamados (
    id                      bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    protocolo               text NOT NULL UNIQUE,
    aberto_em               timestamptz NOT NULL DEFAULT now(),
    canal                   text NOT NULL
        CHECK (canal IN ('formulario', 'webhook')),
    solicitante_nome        text NOT NULL,
    solicitante_email       text NOT NULL,
    solicitante_setor       text NOT NULL,
    titulo                  text NOT NULL,
    descricao               text NOT NULL,
    categoria               text REFERENCES filas (categoria),
    tipo                    text
        CHECK (tipo IN ('incidente', 'requisicao')),
    impacto                 text
        CHECK (impacto IN ('uma_pessoa', 'um_setor', 'empresa_toda')),
    urgencia                text
        CHECK (urgencia IN ('pode_esperar', 'atrapalha_trabalho', 'impede_trabalho')),
    prioridade              text
        CHECK (prioridade IN ('baixa', 'media', 'alta', 'critica')),
    -- Equipe que recebeu o chamado (`filas.equipe` no encaminhamento).
    fila                    text,
    origem_classificacao    text
        CHECK (origem_classificacao IN ('modelo', 'revisao')),
    situacao                text NOT NULL DEFAULT 'aberto'
        CHECK (situacao IN ('aberto', 'em_revisao', 'encaminhado',
                            'em_atendimento', 'resolvido', 'encerrado')),
    prazo_primeira_resposta timestamptz,
    prazo_solucao           timestamptz,
    primeira_resposta_em    timestamptz,
    solucao_em              timestamptz
);

-- Cada passo do chamado (RF-10). `detalhes` guarda dados do passo, como a
-- classificação antes e depois da revisão, e nunca a descrição do chamado.
CREATE TABLE eventos_chamado (
    id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    chamado_id  bigint NOT NULL REFERENCES chamados (id),
    tipo        text NOT NULL
        CHECK (tipo IN ('aberto', 'classificado', 'revisado', 'encaminhado',
                        'assumido', 'resolvido', 'encerrado', 'avisado',
                        'vencido')),
    ocorrido_em timestamptz NOT NULL DEFAULT now(),
    detalhes    jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX eventos_chamado_chamado_id_idx ON eventos_chamado (chamado_id);

-- Configuração lida pelos fluxos. Fica no banco porque o n8n bloqueia, por
-- padrão, o acesso dos nós Code às variáveis de ambiente (requisitos.md §5).
CREATE TABLE configuracao (
    chave     text PRIMARY KEY,
    valor     jsonb NOT NULL,
    descricao text NOT NULL
);

-- Feriados nacionais, buscados uma vez por ano na BrasilAPI (D-009).
CREATE TABLE feriados (
    data date PRIMARY KEY,
    nome text NOT NULL
);

GRANT SELECT, INSERT, UPDATE
    ON filas, chamados, eventos_chamado, configuracao, feriados
    TO atendimento;
