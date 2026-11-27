# Casos de Teste

## 1. Introducao

Este documento apresenta os casos de teste do Gerenciador de Obras em conformidade, em termos estruturais, com a ISO/IEC/IEEE 29119-3, que define praticas e modelos para documentacao de testes de software. Os cenarios estao organizados por identificador, descricao, resultado esperado e prioridade.

A identificacao utiliza a sigla **CT**. Os casos cobrem API REST e interface Web, com base nos criterios de aceitacao e nas regras de negocio. Os resultados esperados consideram respostas HTTP, dados persistidos, estados da interface e restricoes de negocio.

- **Ambiente:** aplicacao iniciada em `http://localhost:3000`
- **Base da API:** `http://localhost:3000/api`
- **Usuarios:** `carlos@obras.com`, `ana@obras.com` e `roberto@obras.com`
- **Senha:** `senha123`
- **Resultados:** Passou, Falhou ou Bloqueado
- **Prioridades:** Alta, Media ou Baixa

## 2. Casos de Teste da API

| ID | Cenário de Teste | Resultado Esperado | Prioridade |
| --- | --- | --- | --- |
| CT-API-001 | Enviar login com credenciais válidas. | `POST /auth/login` responde `200`, retorna token e dados do usuário sem o hash da senha. | Alta |
| CT-API-002 | Enviar login com e-mail ou senha inválidos. | `POST /auth/login` responde `401`, informa o erro e não emite token. | Alta |
| CT-API-003 | Cadastrar usuário com nome, e-mail válido e senha de pelo menos seis caracteres. | `POST /auth/cadastro` responde `201`, cria a conta e retorna token e usuário. | Alta |
| CT-API-004 | Cadastrar usuário com dados obrigatórios inválidos. | `POST /auth/cadastro` responde `400` e não cria o usuário. | Alta |
| CT-API-005 | Cadastrar usuário usando um e-mail já existente. | `POST /auth/cadastro` responde `409` e não cria uma conta duplicada. | Alta |
| CT-API-006 | Acessar uma rota protegida sem token ou com token inválido. | A rota responde `401` e não permite consultar ou alterar dados protegidos. | Alta |
| CT-API-007 | Listar obras e consultar uma obra existente. | `GET /obras` retorna as obras; `GET /obras/{obraId}` retorna dados, responsável e totais de fotos e requisições. | Alta |
| CT-API-008 | Consultar obra com identificador inexistente. | `GET /obras/{obraId}` responde `404` com mensagem de erro. | Média |
| CT-API-009 | Filtrar obras pelo status Planejada. | `GET /obras?status=Planejada` responde `200` e retorna somente obras com esse status. | Média |
| CT-API-010 | Criar obra com título e data válidos sem informar status. | `POST /obras` responde `201`, associa a obra ao usuário autenticado e utiliza status Planejada. | Alta |
| CT-API-011 | Criar obra sem título, com data inválida ou status inválido. | `POST /obras` responde `400` e não registra a obra. | Alta |
| CT-API-012 | Atualizar parcialmente uma obra por PATCH. | Somente o campo enviado é alterado e os demais dados são preservados; a resposta é `200`. | Alta |
| CT-API-013 | Substituir uma obra por PUT com todos os campos obrigatórios. | `PUT /obras/{obraId}` exige título, descrição, endereço, data prevista e status e responde `200` com os dados atualizados. | Média |
| CT-API-014 | Substituir uma obra por PUT usando descrição e endereço vazios. | Strings vazias são aceitas nos campos opcionais e a API responde `200`. | Média |
| CT-API-015 | Enviar PATCH vazio, campo não editável ou dados inválidos em PUT/PATCH. | A API responde `400`; obra inexistente responde `404`. | Alta |
| CT-API-016 | Transicionar a obra entre todos os status válidos e reativá-la. | A obra aceita Planejada, Em andamento, Concluída e Cancelada e também pode sair de Cancelada para outro status. | Alta |
| CT-API-017 | Listar fotos da obra com usuário autenticado. | `GET /obras/{obraId}/fotos` responde `200` e retorna somente fotos vinculadas à obra. | Alta |
| CT-API-018 | Enviar até dez imagens válidas em um único lote. | JPG, PNG, WEBP ou GIF de até 10 MB cada são aceitos; as fotos ficam vinculadas à obra e ao usuário e a resposta é `201`. | Alta |
| CT-API-019 | Enviar arquivo não permitido ou imagem acima de 10 MB. | A API responde `400` e não registra o arquivo. | Alta |
| CT-API-020 | Enviar mais de dez arquivos ou não enviar nenhum arquivo. | A API responde `400` e não registra fotos no lote. | Alta |
| CT-API-021 | Excluir foto existente. | `DELETE /obras/{obraId}/fotos/{fotoId}` remove a foto da listagem e responde `204`, sem alterar PDFs. | Alta |
| CT-API-022 | Excluir foto inexistente ou vinculada a outra obra. | A API responde `404` e preserva os dados existentes. | Média |
| CT-API-023 | Alterar fotos ou criar requisição em obra cancelada. | Upload, exclusão de foto e nova requisição respondem `409`; consultas continuam disponíveis. | Alta |
| CT-API-024 | Criar requisição válida e consultar seus dados completos. | A API responde `201` com código sequencial, solicitante, status Solicitada e PDF; os detalhes mantêm obra, itens, histórico e versões. | Alta |
| CT-API-025 | Validar requisição e baixar seu PDF. | Requisição sem itens, com descrição vazia, quantidade menor ou igual a zero ou data inválida responde `400`; PDF válido é legível e PDF ou versão inexistente responde `404`. | Alta |

## 3. Casos de Teste da Interface Web

| ID | Cenário de Teste | Resultado Esperado | Prioridade |
| --- | --- | --- | --- |
| CT-WEB-001 | Acessar a tela de login com credenciais válidas. | A conta autenticada é aceita e o usuário é direcionado à lista de obras. | Alta |
| CT-WEB-002 | Informar e-mail ou senha inválidos na tela de login. | A interface apresenta mensagem de erro e mantém o usuário na tela de login. | Alta |
| CT-WEB-003 | Atualizar a página após autenticar no mesmo navegador. | A sessão permanece ativa e a navegação continua disponível. | Alta |
| CT-WEB-004 | Utilizar o botão Sair após autenticar. | A sessão é encerrada e a interface retorna à tela de login. | Alta |
| CT-WEB-005 | Verificar os dados apresentados na lista de obras. | A lista exibe título, status, responsável e contagens de fotos e requisições. | Alta |
| CT-WEB-006 | Filtrar a lista pelo status Planejada. | O filtro atualiza os resultados e exibe somente obras planejadas. | Média |
| CT-WEB-007 | Abrir os detalhes de uma obra pela lista. | A navegação abre a página correta da obra sem erros ou tela quebrada. | Alta |
| CT-WEB-008 | Abrir o formulário de cadastro de obra. | O formulário apresenta os campos necessários e seu estado inicial é válido para preenchimento. | Média |
| CT-WEB-009 | Criar obra informando título e data válidos. | A obra é criada, exibida na lista e recebe o status Planejada por padrão. | Alta |
| CT-WEB-010 | Tentar criar obra sem título. | O campo título apresenta erro compreensível e a obra não é criada. | Alta |
| CT-WEB-011 | Tentar criar obra sem data ou com data inválida. | O campo data apresenta erro compreensível e a obra não é criada. | Alta |
| CT-WEB-012 | Alterar o status da obra para Planejada. | O seletor aceita a opção, confirma a alteração e exibe o novo status. | Média |
| CT-WEB-013 | Alterar o status da obra para Em andamento. | O seletor aceita a opção, confirma a alteração e exibe o novo status. | Média |
| CT-WEB-014 | Alterar o status da obra para Concluída. | O seletor aceita a opção, confirma a alteração e exibe o novo status. | Média |
| CT-WEB-015 | Alterar o status da obra para Cancelada. | A obra passa a ser somente para consulta e deixa de oferecer ações de upload e requisição. | Alta |
| CT-WEB-016 | Reativar obra cancelada escolhendo outro status válido. | A obra volta ao status selecionado e as ações de fotos e requisições são liberadas. | Alta |
| CT-WEB-017 | Consultar a galeria de fotos de uma obra. | A tela lista as fotos associadas à obra e permite selecioná-las para ampliação. | Alta |
| CT-WEB-018 | Ampliar ou visualizar uma foto da galeria. | A foto selecionada é aberta em visualização legível e pode ser fechada para retornar à galeria. | Média |
| CT-WEB-019 | Enviar imagens JPG, PNG, WEBP ou GIF válidas. | Após o envio, a galeria é atualizada e as novas fotos ficam visíveis. | Alta |
| CT-WEB-020 | Tentar enviar arquivo que não seja uma imagem aceita. | A interface informa que o formato não é permitido e não adiciona o arquivo à galeria. | Alta |
| CT-WEB-021 | Excluir uma foto pela interface. | Após confirmação, a foto é removida da tela e da listagem da obra. | Média |
| CT-WEB-022 | Abrir o formulário de nova requisição em obra não cancelada. | O formulário permite informar data, observações e um ou mais materiais. | Alta |
| CT-WEB-023 | Criar requisição válida com data e materiais válidos. | Após salvar, a interface abre os detalhes da requisição e exibe código e status Solicitada. | Alta |
| CT-WEB-024 | Tentar criar requisição sem itens. | O formulário apresenta validação e não cria nem abre uma requisição. | Alta |
| CT-WEB-025 | Informar descrição vazia em um item da requisição. | A interface apresenta erro de preenchimento e impede o salvamento. | Alta |
| CT-WEB-026 | Informar quantidade zero ou negativa em um item. | A interface apresenta erro porque a quantidade deve ser maior que zero e impede o salvamento. | Alta |
| CT-WEB-027 | Informar data ausente ou inválida na requisição. | O campo data apresenta erro compreensível e o formulário não é enviado. | Alta |
| CT-WEB-028 | Consultar os detalhes de uma requisição existente. | A tela exibe obra, solicitante, itens, quantidades, status e histórico. | Alta |
| CT-WEB-029 | Baixar o PDF a partir dos detalhes da requisição. | O link abre ou baixa um PDF legível da requisição selecionada. | Alta |
| CT-WEB-030 | Navegar entre lista, obra, requisição e tela de login e validar estados da aplicação. | Voltar, links de navegação e sair levam aos destinos esperados; erros da API são apresentados e o carregamento termina em conteúdo, mensagem de erro ou estado vazio. | Alta |
