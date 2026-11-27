# Relatorio de Sessao - Teste Exploratorio da API

Este relatorio aplica Session-Based Test Management (SBTM), inspirado no modelo de Test Charter de Jon Bach. Cada sessao possui uma missao, um tempo limitado e registra informacoes (I), riscos (R) e defeitos encontrados.

**Ambiente executado:** API em `http://localhost:3000/api`  
**Conta utilizada:** `carlos@obras.com` / `senha123`  
**Tecnica:** exploração manual por requisições HTTP, com variações positivas, negativas e de limites  
**Resultado geral:** foram encontrados defeitos de validação que permitem dados invalidos em cadastro, obras e requisicoes.

## Sessão 1 - Criação de Usuário

### Test Charter

Explorar a funcionalidade de cadastro e autenticação de usuários, com foco em nome, e-mail, senha, duplicidade e emissão de token, para descobrir falhas de validação, inconsistências de segurança e impedimentos de acesso.

**Objetivo principal:** verificar se a API cria somente contas válidas e impede credenciais incorretas ou duplicadas.

**Cenários explorados:**

- Login com credenciais válidas e inválidas.
- Cadastro com dados válidos.
- Cadastro com nome vazio.
- Cadastro com e-mail duplicado.
- Cadastro com senha formada por espaços.
- Autenticação de uma conta criada.

### Tamanho da Sessão

- **Duração planejada:** 30 minutos.
- **Duração efetiva:** aproximadamente 20 minutos.
- **Escopo:**
  - `POST /auth/cadastro`
  - `POST /auth/login`
- **Informações (I):**
  - Credenciais válidas permitem obter token.
  - Cadastro com nome vazio retorna `400`.
  - E-mail já cadastrado retorna `409`.
  - Senha formada por seis espaços retorna `201`, indicando que a validação considera somente o tamanho da string.
- **Riscos (R):**
  - Criação de contas com senha sem conteúdo útil.
  - Acesso não autorizado por credenciais incorretas.
  - Duplicação ou normalização inconsistente de e-mails.

### Defeitos

| ID | Descrição | Severidade |
| --- | --- | --- |
| DEF-001 | `POST /auth/cadastro` aceita uma senha composta exclusivamente por seis espaços e cria o usuário com sucesso (`201`). A senha não possui conteúdo efetivo, contrariando a regra de senha válida e enfraquecendo o cadastro. | Alta |

## Sessão 2 - Cadastro de Obras

### Test Charter

Explorar o cadastro e a atualização de obras, com foco em título, data prevista, status, campos obrigatórios, limites de texto e restrições da obra cancelada, para descobrir dados inválidos aceitos pela API e alterações indevidas.

**Objetivo principal:** confirmar que obras são criadas e atualizadas somente com dados válidos e que o status cancelado impede alterações de fotos e requisições.

**Cenários explorados:**

- Cadastro de obra com título e data válidos.
- Cadastro com data impossível.
- Cadastro com data nula.
- Cadastro com título acima do limite.
- Atualização parcial com data nula.
- Transição de status.
- Tentativa de manter ou alterar uma obra cancelada.

### Tamanho da Sessão

- **Duração planejada:** 45 minutos.
- **Duração efetiva:** aproximadamente 25 minutos.
- **Escopo:**
  - `POST /obras`
  - `GET /obras`
  - `PATCH /obras/{obraId}`
  - `PUT /obras/{obraId}`
  - `POST /obras/{obraId}/fotos`
  - `POST /obras/{obraId}/requisicoes`
- **Informações (I):**
  - Obras válidas são criadas com status `Planejada` por padrão.
  - Título com 151 caracteres retorna `400` e respeita o limite informado pela API.
  - Data nula no cadastro retorna `400`.
  - Data impossível `2026-02-30` no cadastro é aceita e normalizada para `2026-03-02`.
  - `PATCH` com `dataInicioPrevista: null` responde `200` e grava `1970-01-01`.
- **Riscos (R):**
  - Persistência de datas incorretas ou impossíveis.
  - Alteração silenciosa da data prevista por normalização.
  - Violação do status permitido.
  - Adição ou exclusão indevida de fotos em obra cancelada.

### Defeitos

| ID | Descrição | Severidade |
| --- | --- | --- |
| DEF-002 | `POST /obras` aceita `2026-02-30` como data válida e retorna a obra com `2026-03-02T00:00:00.000Z`. Uma data inexistente no calendário não deve ser normalizada nem registrada como válida. | Alta |
| DEF-003 | `PATCH /obras/{obraId}` aceita `dataInicioPrevista: null`, responde `200` e salva `1970-01-01T00:00:00.000Z`. O campo deve ser tratado como valor inválido e não como data Unix de referência. | Alta |

## Sessão 3 - Requisição de Material

### Test Charter

Explorar a criação e consulta de requisições de material, com foco em itens, descrição, quantidade, data, solicitante, status, código sequencial e geração de PDF, para descobrir falhas de validação e inconsistências no vínculo da solicitação.

**Objetivo principal:** verificar que somente requisições válidas são registradas e que os dados, o histórico e o PDF permanecem associados à obra e ao solicitante.

**Cenários explorados:**

- Criação sem informar data.
- Criação com data impossível.
- Criação com quantidade booleana.
- Criação com quantidade enviada como texto.
- Criação com itens válidos.
- Consulta da requisição criada.
- Tentativa de criação em obra cancelada.

### Tamanho da Sessão

- **Duração planejada:** 45 minutos.
- **Duração efetiva:** aproximadamente 25 minutos.
- **Escopo:**
  - `POST /obras/{obraId}/requisicoes`
  - `GET /obras/{obraId}/requisicoes`
  - `GET /requisicoes/{requisicaoId}`
  - `GET /requisicoes/{requisicaoId}/pdf`
- **Informações (I):**
  - Requisição com itens válidos pode ser criada e gera código sequencial e PDF.
  - Ao omitir a data, a API utiliza automaticamente o dia atual.
  - Quantidade booleana `true` é convertida para `1` e aceita.
  - Quantidade textual `"5"` é convertida para `5` e aceita.
  - Data impossível `2026-02-30` é normalizada para `2026-03-02` e aceita.
- **Riscos (R):**
  - Persistência de quantidades com tipo incorreto.
  - Geração de solicitações com data inexistente.
  - Contabilização de material incorreta por conversão implícita.
  - Vínculo incorreto entre obra, solicitante, PDF e histórico.

### Defeitos

| ID | Descrição | Severidade |
| --- | --- | --- |
| DEF-004 | `POST /obras/{obraId}/requisicoes` aceita quantidade booleana (`true`) e converte o valor para `1`. A API deve exigir um número maior que zero, rejeitando tipos booleanos. | Alta |
| DEF-005 | `POST /obras/{obraId}/requisicoes` aceita quantidade enviada como string (`"5"`) e a converte para número `5`. O esquema da API define quantidade como número, portanto o tipo texto deve retornar `400`. | Média |
| DEF-006 | `POST /obras/{obraId}/requisicoes` aceita `2026-02-30` e normaliza a data para `2026-03-02`, registrando uma requisição com PDF associado. Datas inexistentes devem ser rejeitadas. | Alta |
