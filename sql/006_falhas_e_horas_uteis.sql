-- Registro das falhas (D-050) e horas úteis entre dois horários (D-054), da F1-05.
-- Roda na primeira subida, depois do 005, como superusuário. Num volume que
-- já existe, aplique com o comando da seção "Comandos" do AGENTS.md (D-010).

\connect atendimento

-- Cada falha de fluxo avisada pelo `avisar-erro` (RF-11, D-049, D-050). Guarda
-- os mesmos campos do aviso e nunca a mensagem do erro, que pode copiar dados
-- do chamado. O papel `atendimento` só lê e insere: o registro não muda.
CREATE TABLE falhas (
    id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ocorrida_em timestamptz NOT NULL DEFAULT now(),
    -- Nome e id do fluxo que falhou, como estão no n8n.
    fluxo       text NOT NULL,
    fluxo_id    text,
    -- Execução com erro, guardada no n8n por 7 dias (D-006). Vazia quando a
    -- falha é do gatilho, antes de a execução existir.
    execucao_id text,
    -- Nó em que a execução parou.
    no          text,
    -- Modo da execução no n8n, como `webhook`, `trigger` ou `integrated`.
    modo        text,
    -- Classe do erro no n8n, como `NodeApiError`, sem a mensagem.
    tipo_erro   text
);

CREATE INDEX falhas_ocorrida_em_idx ON falhas (ocorrida_em);

GRANT SELECT, INSERT ON falhas TO atendimento;

-- Horas úteis entre dois horários (requisitos.md §4, D-009, D-054): a inversa
-- de prazo_util (sql/004_protocolo_e_prazo_util.sql, D-029), com as mesmas
-- regras. Conta só o horário de `configuracao.horario_util`, no fuso dele, e
-- pula os dias fora de `dias_semana` e os dias da tabela `feriados`. Devolve 0
-- quando `fim` não vem depois de `inicio`. Para um início qualquer,
-- horas_uteis(inicio, prazo_util(inicio, h)) = h.
CREATE FUNCTION horas_uteis(inicio timestamptz, fim timestamptz)
RETURNS numeric
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
    cfg       jsonb;
    fuso      text;
    abre      time;
    fecha     time;
    dias      int[];
    de_local  timestamp;
    ate_local timestamp;
    dia       date;
    de        timestamp;
    ate       timestamp;
    total     interval := interval '0';
BEGIN
    IF inicio IS NULL OR fim IS NULL THEN
        RAISE EXCEPTION 'horas_uteis: informe o início e o fim';
    END IF;
    IF fim <= inicio THEN
        RETURN 0;
    END IF;

    SELECT valor INTO cfg FROM configuracao WHERE chave = 'horario_util';
    IF cfg IS NULL THEN
        RAISE EXCEPTION 'horas_uteis: falta a chave horario_util na tabela configuracao';
    END IF;
    fuso  := cfg ->> 'fuso';
    abre  := (cfg ->> 'inicio')::time;
    fecha := (cfg ->> 'fim')::time;
    dias  := ARRAY(SELECT jsonb_array_elements_text(cfg -> 'dias_semana')::int);

    de_local  := inicio AT TIME ZONE fuso;
    ate_local := fim AT TIME ZONE fuso;
    dia       := de_local::date;

    WHILE dia <= ate_local::date LOOP
        IF extract(isodow FROM dia)::int = ANY (dias)
           AND NOT EXISTS (SELECT 1 FROM feriados f WHERE f.data = dia) THEN
            de  := greatest(de_local, dia + abre);
            ate := least(ate_local, dia + fecha);
            IF de < ate THEN
                total := total + (ate - de);
            END IF;
        END IF;
        dia := dia + 1;
    END LOOP;

    RETURN extract(epoch FROM total) / 3600;
END;
$$;

REVOKE ALL ON FUNCTION horas_uteis(timestamptz, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION horas_uteis(timestamptz, timestamptz) TO atendimento;
