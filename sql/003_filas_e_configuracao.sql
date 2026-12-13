-- Dados iniciais do banco `atendimento`: as filas (requisitos.md §3, D-014)
-- e a configuração (requisitos.md §4 e §5, D-004 e D-009).

\connect atendimento

INSERT INTO filas (categoria, equipe, email) VALUES
    ('acesso',            'Suporte',        'suporte@empresa.test'),
    ('hardware',          'Suporte',        'suporte@empresa.test'),
    ('impressora',        'Suporte',        'suporte@empresa.test'),
    ('rede',              'Infraestrutura', 'infraestrutura@empresa.test'),
    ('email_colaboracao', 'Suporte',        'suporte@empresa.test'),
    ('software',          'Suporte',        'suporte@empresa.test'),
    ('sistema_interno',   'Sistemas',       'sistemas@empresa.test'),
    ('seguranca',         'Segurança',      'seguranca@empresa.test'),
    ('nao_e_chamado',     'Triagem',        'triagem@empresa.test');

INSERT INTO configuracao (chave, valor, descricao) VALUES
    ('classificacao_automatica',
     'false',
     'Encaminha sem revisão os chamados que a conferência aprova. Começa desligada e só é ligada se o eval passar no limiar do D-004 (RN-04).'),
    ('horario_util',
     '{"fuso": "America/Sao_Paulo", "inicio": "08:00", "fim": "18:00", "dias_semana": [1, 2, 3, 4, 5]}',
     'Horário útil dos prazos: das 8h às 18h, de segunda a sexta (dias da semana ISO 8601, 1 = segunda), sem os feriados da tabela feriados (D-009).'),
    ('prazos',
     '{"critica": {"primeira_resposta_horas": 1, "solucao_horas": 4},
       "alta":    {"primeira_resposta_horas": 2, "solucao_horas": 8},
       "media":   {"primeira_resposta_horas": 4, "solucao_horas": 16},
       "baixa":   {"primeira_resposta_horas": 8, "solucao_horas": 40}}',
     'Prazos de primeira resposta e de solução por prioridade, em horas úteis (requisitos.md §4).');
