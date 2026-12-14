-- Protocolo do chamado (D-030) e prazo em horário útil (D-029), da F1-03.
-- Roda na primeira subida, depois do 003, como superusuário. Num volume que
-- já existe, aplique com o comando da seção "Comandos" do AGENTS.md (D-010).

\connect atendimento

-- Protocolo: o ano da abertura e uma sequência própria, como 2026-000042
-- (D-030). O número tem pelo menos seis dígitos e não reinicia a cada ano.
-- O fuso fica fixo aqui, porque um valor padrão não pode consultar a tabela
-- `configuracao`. O fluxo não informa o protocolo no INSERT.
CREATE SEQUENCE chamados_protocolo_seq;

ALTER TABLE chamados
    ALTER COLUMN protocolo SET DEFAULT
        to_char(now() AT TIME ZONE 'America/Sao_Paulo', 'YYYY') || '-'
        || to_char(nextval('chamados_protocolo_seq'), 'FM999999999000000');

GRANT USAGE ON SEQUENCE chamados_protocolo_seq TO atendimento;

-- Prazo em horário útil (requisitos.md §4, D-009, D-029): soma `horas` úteis
-- a partir de `inicio`, no fuso e no horário de `configuracao.horario_util`,
-- e pula os dias fora de `dias_semana` e os dias da tabela `feriados`. Um
-- início fora do horário útil começa a contar na abertura seguinte. Um ano
-- que falte em `feriados` conta sem feriados (D-036).
CREATE FUNCTION prazo_util(inicio timestamptz, horas numeric)
RETURNS timestamptz
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
    cfg        jsonb;
    fuso       text;
    abre       time;
    fecha      time;
    dias       int[];
    restante   interval;
    hora_local timestamp;
    dia        date;
    de         timestamp;
    ate        timestamp;
    -- Dias percorridos no máximo, para uma configuração sem dia útil não travar.
    limite     constant int := 3660;
BEGIN
    IF inicio IS NULL OR horas IS NULL OR horas < 0 THEN
        RAISE EXCEPTION 'prazo_util: informe o início e um número de horas maior ou igual a zero';
    END IF;

    SELECT valor INTO cfg FROM configuracao WHERE chave = 'horario_util';
    IF cfg IS NULL THEN
        RAISE EXCEPTION 'prazo_util: falta a chave horario_util na tabela configuracao';
    END IF;
    fuso  := cfg ->> 'fuso';
    abre  := (cfg ->> 'inicio')::time;
    fecha := (cfg ->> 'fim')::time;
    dias  := ARRAY(SELECT jsonb_array_elements_text(cfg -> 'dias_semana')::int);

    restante   := horas * interval '1 hour';
    hora_local := inicio AT TIME ZONE fuso;
    dia        := hora_local::date;

    FOR i IN 1..limite LOOP
        IF extract(isodow FROM dia)::int = ANY (dias)
           AND NOT EXISTS (SELECT 1 FROM feriados f WHERE f.data = dia) THEN
            de  := greatest(hora_local, dia + abre);
            ate := dia + fecha;
            IF de <= ate THEN
                IF restante <= ate - de THEN
                    RETURN (de + restante) AT TIME ZONE fuso;
                END IF;
                restante := restante - (ate - de);
            END IF;
        END IF;
        dia := dia + 1;
    END LOOP;

    RAISE EXCEPTION 'prazo_util: nenhum dia útil em % dias; confira horario_util', limite;
END;
$$;

REVOKE ALL ON FUNCTION prazo_util(timestamptz, numeric) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION prazo_util(timestamptz, numeric) TO atendimento;
