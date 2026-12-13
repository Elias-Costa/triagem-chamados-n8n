# triagem-chamados-n8n

Triagem de chamados de TI com n8n e um LLM. Os fluxos recebem o chamado e tiram senhas e dados pessoais do texto antes de chamar o modelo. Depois classificam o chamado, calculam a prioridade por uma matriz fixa e os prazos em horário útil, avisam a equipe e controlam os prazos. A classificação automática só é ligada depois de passar num eval com gabarito.

**Situação:** em construção. Os requisitos estão em [docs/requisitos.md](docs/requisitos.md), e as decisões, em [docs/decisions.md](docs/decisions.md).
