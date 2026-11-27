# Relatorio de Defeitos

## 1. Relatorio de Defeitos (ISO/IEC/IEEE 29119-3)

Este documento registra os defeitos encontrados durante as sessoes exploratorias da API do Gerenciador de Obras, conforme o modelo de registro e rastreabilidade de defeitos previsto pela ISO/IEC/IEEE 29119-3.

O relatorio apresenta o identificador, titulo, prioridade, severidade, rastreabilidade, status e os detalhes de reproducao de cada defeito. Os dados foram obtidos por meio de requisicoes HTTP executadas contra a API em `http://localhost:3000/api` e confrontados com os criterios de aceitacao e as regras de negocio do projeto.

**Fonte dos defeitos:** [Relatorio de Sessao](./relatorio-de-sessao.md)  
**Metodo:** Testes exploratorios baseados em Session-Based Test Management (SBTM)  
**Base documental:** [Criterios de Aceitacao](./criterio-de-aceitacao.md) e [Regras de Negocio](./regra-de-negocio.md)  
**Ambiente:** API local, aplicacao na porta 3000 e banco MongoDB em memoria  
**Data da execucao:** 27/11/2026

## 2. Rastreabilidade de Defeitos

| ID | Titulo do Defeito | Prioridade | Severidade | Rastreabilidade | Status |
| --- | --- | --- | --- | --- | --- |
| DEF-001 | Senha composta somente por espacos aceita no cadastro | Alta | Alta | Sessao 1; API-03; API-04; RN 1 - Usuarios e acesso | Aberto |
| DEF-002 | Data impossivel da obra normalizada para uma data valida | Alta | Alta | Sessao 2; API-09; API-12; RN 2 - Cadastro de obras | Aberto |
| DEF-003 | Valor null na data da obra aceita no PATCH e convertido para 1970 | Alta | Alta | Sessao 2; API-10; API-12; RN 2 - Cadastro de obras | Aberto |
| DEF-004 | Quantidade booleana aceita na requisicao de material | Alta | Alta | Sessao 3; API-20; RN 4 - Solicitacoes de materiais | Aberto |
| DEF-005 | Quantidade textual aceita e convertida para numero | Media | Media | Sessao 3; API-20; RN 4 - Solicitacoes de materiais | Aberto |
| DEF-006 | Data impossivel da requisicao normalizada e aceita | Alta | Alta | Sessao 3; API-20; RN 4 - Solicitacoes de materiais | Aberto |

## 3. Detalhamento dos Defeitos

### DEF-001 - Senha composta somente por espacos aceita no cadastro

| Campo | Conteudo |
| --- | --- |
| ID | DEF-001 |
| Titulo | Senha composta somente por espacos aceita no cadastro |
| Testador | Equipe de QA / Teste exploratorio |
| Data e Hora | 27/11/2026, aproximadamente 21:40 (UTC-4) |
| Resultado Esperado | A API deve rejeitar senha vazia ou composta somente por espacos, respondendo `400` e nao criando a conta. |
| Resultado Atual | A API criou o usuario com senha formada por seis espacos e respondeu `201` com token e dados do usuario. |
| Evidencias | Requisicao `POST /api/auth/cadastro` com `{"nome":"Teste Espacos","email":"espacos-2911@obras.com","senha":"      "}`; resposta HTTP `201`; usuario criado. |
| Prioridade | Alta |
| Severidade | Alta |
| Informacoes sobre o Software | Gerenciador de Obras, versao do pacote `1.0.0`; Node.js `24.16.0`; API REST em `http://localhost:3000/api`; MongoDB em memoria. |
| Rastreabilidade | Sessao 1 - Criacao de Usuario; API-03; API-04; RN 1 - Usuarios e acesso. |
| Status | Aberto |

### DEF-002 - Data impossivel da obra normalizada para uma data valida

| Campo | Conteudo |
| --- | --- |
| ID | DEF-002 |
| Titulo | Data impossivel da obra normalizada para uma data valida |
| Testador | Equipe de QA / Teste exploratorio |
| Data e Hora | 27/11/2026, aproximadamente 21:39 (UTC-4) |
| Resultado Esperado | Ao receber uma data inexistente no calendario, como `2026-02-30`, a API deve responder `400` e nao registrar a obra. |
| Resultado Atual | A API respondeu `201` e registrou a obra, normalizando `2026-02-30` para `2026-03-02T00:00:00.000Z`. |
| Evidencias | Requisicao `POST /api/obras` com `{"titulo":"Data impossivel","dataInicioPrevista":"2026-02-30"}`; resposta HTTP `201`; campo registrado como `2026-03-02T00:00:00.000Z`. |
| Prioridade | Alta |
| Severidade | Alta |
| Informacoes sobre o Software | Gerenciador de Obras, versao do pacote `1.0.0`; Node.js `24.16.0`; API REST em `http://localhost:3000/api`; MongoDB em memoria. |
| Rastreabilidade | Sessao 2 - Cadastro de Obras; API-09; API-12; RN 2 - Cadastro de obras. |
| Status | Aberto |

### DEF-003 - Valor null na data da obra aceita no PATCH e convertido para 1970

| Campo | Conteudo |
| --- | --- |
| ID | DEF-003 |
| Titulo | Valor null na data da obra aceita no PATCH e convertido para 1970 |
| Testador | Equipe de QA / Teste exploratorio |
| Data e Hora | 27/11/2026, aproximadamente 21:39 (UTC-4) |
| Resultado Esperado | `PATCH /obras/{obraId}` deve rejeitar `dataInicioPrevista: null` com `400`, mantendo o valor anterior da obra. |
| Resultado Atual | A API respondeu `200` e alterou a data para `1970-01-01T00:00:00.000Z`. |
| Evidencias | Requisicao `PATCH /api/obras/{obraId}` com `{"dataInicioPrevista":null}`; resposta HTTP `200`; resposta contendo `1970-01-01T00:00:00.000Z` no campo atualizado. |
| Prioridade | Alta |
| Severidade | Alta |
| Informacoes sobre o Software | Gerenciador de Obras, versao do pacote `1.0.0`; Node.js `24.16.0`; API REST em `http://localhost:3000/api`; MongoDB em memoria. |
| Rastreabilidade | Sessao 2 - Cadastro de Obras; API-10; API-12; RN 2 - Cadastro de obras. |
| Status | Aberto |

### DEF-004 - Quantidade booleana aceita na requisicao de material

| Campo | Conteudo |
| --- | --- |
| ID | DEF-004 |
| Titulo | Quantidade booleana aceita na requisicao de material |
| Testador | Equipe de QA / Teste exploratorio |
| Data e Hora | 27/11/2026, aproximadamente 21:39 (UTC-4) |
| Resultado Esperado | A quantidade deve ser numérica e maior que zero. Valor booleano deve ser rejeitado com `400` e nao deve gerar requisicao ou PDF. |
| Resultado Atual | A API recebeu `true`, converteu para `1`, respondeu `201` e criou a requisicao com PDF. |
| Evidencias | Requisicao `POST /api/obras/{obraId}/requisicoes` com `{"data":"2026-12-31","itens":[{"descricao":"Teste boolean","quantidade":true}]}`; resposta HTTP `201`; item registrado com quantidade `1`. |
| Prioridade | Alta |
| Severidade | Alta |
| Informacoes sobre o Software | Gerenciador de Obras, versao do pacote `1.0.0`; Node.js `24.16.0`; API REST em `http://localhost:3000/api`; MongoDB em memoria. |
| Rastreabilidade | Sessao 3 - Requisicao de Material; API-20; RN 4 - Solicitacoes de materiais. |
| Status | Aberto |

### DEF-005 - Quantidade textual aceita e convertida para numero

| Campo | Conteudo |
| --- | --- |
| ID | DEF-005 |
| Titulo | Quantidade textual aceita e convertida para numero |
| Testador | Equipe de QA / Teste exploratorio |
| Data e Hora | 27/11/2026, aproximadamente 21:39 (UTC-4) |
| Resultado Esperado | A API deve validar o tipo da quantidade e responder `400` para uma string numerica, conforme o esquema da requisicao. |
| Resultado Atual | A API recebeu `"5"`, converteu para o numero `5`, respondeu `201` e criou a requisicao. |
| Evidencias | Requisicao `POST /api/obras/{obraId}/requisicoes` com `{"data":"2026-12-31","itens":[{"descricao":"Teste texto","quantidade":"5"}]}`; resposta HTTP `201`; item registrado com quantidade numerica `5`. |
| Prioridade | Media |
| Severidade | Media |
| Informacoes sobre o Software | Gerenciador de Obras, versao do pacote `1.0.0`; Node.js `24.16.0`; API REST em `http://localhost:3000/api`; MongoDB em memoria. |
| Rastreabilidade | Sessao 3 - Requisicao de Material; API-20; RN 4 - Solicitacoes de materiais. |
| Status | Aberto |

### DEF-006 - Data impossivel da requisicao normalizada e aceita

| Campo | Conteudo |
| --- | --- |
| ID | DEF-006 |
| Titulo | Data impossivel da requisicao normalizada e aceita |
| Testador | Equipe de QA / Teste exploratorio |
| Data e Hora | 27/11/2026, aproximadamente 21:39 (UTC-4) |
| Resultado Esperado | A API deve rejeitar `2026-02-30` com `400`, sem registrar requisicao e sem gerar PDF. |
| Resultado Atual | A API normalizou `2026-02-30` para `2026-03-02`, respondeu `201`, registrou a requisicao e gerou o PDF. |
| Evidencias | Requisicao `POST /api/obras/{obraId}/requisicoes` com `{"data":"2026-02-30","itens":[{"descricao":"Teste data","quantidade":1}]}`; resposta HTTP `201`; campo de data registrado como `2026-03-02T00:00:00.000Z` e PDF criado. |
| Prioridade | Alta |
| Severidade | Alta |
| Informacoes sobre o Software | Gerenciador de Obras, versao do pacote `1.0.0`; Node.js `24.16.0`; API REST em `http://localhost:3000/api`; MongoDB em memoria. |
| Rastreabilidade | Sessao 3 - Requisicao de Material; API-20; RN 4 - Solicitacoes de materiais. |
| Status | Aberto |
