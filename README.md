# Gerenciador de Obras

## O que é esta aplicação

O Gerenciador de Obras é uma API REST com uma interface Web, desenvolvidos em JavaScript, para acompanhar obras de construção.

Os usuários podem criar contas, cadastrar obras, acompanhar o andamento por meio de fotos e registrar requisições de materiais. Cada requisição gera um PDF vinculado à obra e mantém histórico de alterações.

A aplicação oferece seis funcionalidades principais:

1. Login e cadastro de usuário
2. Cadastro de obra
3. Consulta e alteração de obras
4. Inserção e exclusão de fotos
5. Criação de requisições de material
6. Consulta de requisições e download de PDF

**Tecnologias:**

- Node.js
- Express
- MongoDB em memória com Mongoose
- JWT para autenticação
- Multer para envio de fotos
- PDFKit para geração de PDFs
- Swagger UI e OpenAPI
- Mocha, Chai e Supertest para testes da API
- Playwright para testes da interface Web

## Como instalar

Requisitos:

- Node.js 18 ou superior
- Acesso à internet na primeira execução
- Navegador Chromium para executar os testes Web

```bash
npm install
npx playwright install chromium
```

Na primeira execução, o `mongodb-memory-server` pode baixar o binário do MongoDB. Esse processo pode demorar alguns minutos.

## Como executar a aplicação

```bash
npm start
```

Para reiniciar automaticamente durante o desenvolvimento:

```bash
npm run dev
```

Para usar outra porta:

```bash
PORT=4000 npm start
```

No Windows PowerShell:

```powershell
$env:PORT=4000; npm start
```

Observações:

- O banco é armazenado em memória e é recriado a cada inicialização.
- Fotos e PDFs da execução anterior são armazenados na pasta `storage/` e são descartados ao iniciar novamente.
- Opcionalmente, a variável `JWT_SECRET` pode substituir o segredo utilizado nos tokens.

## URLs importantes

| Recurso | URL |
| --- | --- |
| Interface Web | http://localhost:3000 |
| Login | http://localhost:3000/#/login |
| Cadastro | http://localhost:3000/#/cadastro |
| Documentação Swagger | http://localhost:3000/api-docs |
| Especificação OpenAPI | http://localhost:3000/openapi.yaml |
| Base da API | http://localhost:3000/api |

## Dados de demonstração

Ao iniciar, a aplicação cria automaticamente três usuários, com senha `senha123`:

| Nome | E-mail |
| --- | --- |
| Carlos Mendes | carlos@obras.com |
| Ana Souza | ana@obras.com |
| Roberto Lima | roberto@obras.com |

Também são criadas três obras:

| Obra | Status | Cadastrada por |
| --- | --- | --- |
| Edifício Residencial Aurora | Em andamento | Carlos |
| Reforma da Escola Municipal Rio Negro | Planejada | Ana |
| Galpão Logístico Distrito | Concluída | Roberto |

O ambiente contém três fotos de exemplo e três requisições de material com PDF.

## Endpoints da API

Todas as rotas, exceto login e cadastro, exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Rota | Função |
| --- | --- | --- |
| POST | `/api/auth/cadastro` | Cadastrar usuário |
| POST | `/api/auth/login` | Login e emissão do token |
| GET | `/api/obras` | Listar obras, com filtro opcional por status |
| POST | `/api/obras` | Cadastrar obra |
| GET | `/api/obras/:obraId` | Consultar obra |
| PUT | `/api/obras/:obraId` | Substituir dados editáveis da obra |
| PATCH | `/api/obras/:obraId` | Alterar parcialmente uma obra |
| GET | `/api/obras/:obraId/fotos` | Listar fotos da obra |
| POST | `/api/obras/:obraId/fotos` | Inserir fotos |
| DELETE | `/api/obras/:obraId/fotos/:fotoId` | Excluir foto |
| GET | `/api/obras/:obraId/requisicoes` | Listar requisições da obra |
| POST | `/api/obras/:obraId/requisicoes` | Criar requisição e gerar PDF |
| GET | `/api/requisicoes/:requisicaoId` | Consultar requisição |
| GET | `/api/requisicoes/:requisicaoId/pdf` | Baixar PDF, com versão opcional |

## Exemplo rápido com curl

```bash
# Login
curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"carlos@obras.com","senha":"senha123"}'

# Listar obras
curl -s http://localhost:3000/api/obras \
  -H "Authorization: Bearer SEU_TOKEN"
```

## Estratégia e documentação de testes

Os artefatos de qualidade ficam na pasta `docs/`:

| Documento | Conteúdo |
| --- | --- |
| [Regras de negócio](./docs/regra-de-negocio.md) | Regras do usuário, obra, fotos, requisições, PDF e consulta |
| [Critérios de aceitação](./docs/criterio-de-aceitacao.md) | Critérios de aceitação da API e da interface Web |
| [Casos de teste](./docs/casos-de-teste.md) | 25 casos da API e 30 casos da interface Web |
| [Relatório de sessão](./docs/relatorio-de-sessao.md) | Sessões SBTM inspiradas em Test Charter de Jon Bach |
| [Relatório de defeitos](./docs/relatorio-de-defeitos.md) | Rastreabilidade e detalhamento dos defeitos encontrados |

### Relatório de sessão

O relatório de sessão aplica Session-Based Test Management (SBTM) e apresenta três charters:

- Sessão 1: criação de usuário
- Sessão 2: cadastro de obras
- Sessão 3: requisição de material

Cada sessão contém missão, duração, escopo, informações obtidas, riscos explorados e defeitos relacionados.

### Relatório de defeitos

Os defeitos encontrados foram registrados conforme o modelo de defeitos da ISO/IEC/IEEE 29119-3. Atualmente, o relatório identifica seis defeitos relacionados a:

- Senha composta por espaços
- Data impossível no cadastro de obra
- Valor `null` em data pela atualização parcial
- Quantidade booleana em requisição
- Quantidade textual em requisição
- Data impossível em requisição

Todos estão registrados como **abertos** até a correção e nova execução dos testes.

## Testes automatizados

A suíte automatizada está em [test/app.test.js](./test/app.test.js).

Ela contém:

- 10 testes automatizados da API com Mocha, Chai e Supertest
- 12 testes automatizados da interface Web com Playwright
- Configuração de banco em memória e dados de demonstração
- Isolamento da execução em servidor HTTP temporário
- Execução do navegador Chromium em modo headless

Execute todos os testes:

```bash
npm test
```

Resultado validado da suíte: **22 testes aprovados**.

## Estrutura do projeto

```text
docs/                  Documentação de qualidade e testes
public/                Interface Web em HTML, CSS e JavaScript
src/app.js             Configuração do Express, Swagger e site
src/routes.js          Rotas da API
src/db.js              Modelos e conexão com MongoDB em memória
src/requisicoes.js     Registro de requisições e integração com PDF
src/pdf.js             Geração de documentos PDF
src/seed.js            Dados iniciais de demonstração
test/app.test.js       Testes automatizados da API e da interface Web
openapi.yaml           Especificação OpenAPI
storage/               Fotos e PDFs da execução atual
```
