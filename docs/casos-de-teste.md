# Cenários de Teste

| ID | Cenário de Teste | Resultado Esperado | Prioridade |
| --- | --- | --- | --- |
| CT-001 | Login com credenciais válidas pela API e pela interface Web. | A API responde `200` com token e dados do usuário sem senha; a interface leva à lista de obras. | Alta |
| CT-002 | Login com e-mail ou senha inválidos pela API e pela interface Web. | A API responde `401` sem emitir token e a interface mostra uma mensagem de erro compreensível. | Alta |
| CT-003 | Cadastrar usuário com nome, e-mail válido e senha com seis ou mais caracteres. | A API responde `201`, cria a conta e devolve token e dados do usuário. | Alta |
| CT-004 | Cadastrar usuário com dados inválidos ou e-mail já existente. | Dados inválidos respondem `400`; e-mail duplicado responde `409` e nenhuma conta adicional é criada. | Alta |
| CT-005 | Acessar rota protegida sem token ou com token inválido. | A API responde `401` e impede o acesso aos dados protegidos. | Alta |
| CT-006 | Atualizar a página enquanto a sessão permanece ativa e depois encerrar a sessão. | A sessão continua utilizável após atualização; sair encerra a sessão e retorna à tela de login. | Alta |
| CT-007 | Listar obras e consultar uma obra existente pela API. | `GET /obras` retorna as obras; `GET /obras/{obraId}` retorna responsável e totais de fotos e requisições. | Alta |
| CT-008 | Filtrar obras por status válido pela API e pela interface. | Somente obras com o status solicitado são listadas e os resultados da interface são atualizados. | Média |
| CT-009 | Consultar obra inexistente pela API. | A API responde `404` com mensagem de erro. | Média |
| CT-010 | Criar obra com título e data válidos pela API e pela interface. | A API responde `201`; a obra é associada ao usuário autenticado, usa `Planejada` como status padrão e aparece na lista Web. | Alta |
| CT-011 | Criar obra com título ausente, data inválida ou status fora da lista permitida. | A API responde `400`; os campos inválidos mostram erro compreensível na interface e nenhuma obra é criada. | Alta |
| CT-012 | Atualizar parcialmente uma obra por PATCH. | Somente os campos enviados são alterados; os demais permanecem preservados e a API responde `200`. | Alta |
| CT-013 | Substituir os dados editáveis de uma obra por PUT. | A API exige título, descrição, endereço, data prevista e status; campos opcionais vazios são aceitos e a resposta é `200`. | Média |
| CT-014 | Enviar PATCH vazio, campo não editável ou dados inválidos por PUT/PATCH. | A API responde `400`; obra inexistente responde `404` e nenhuma alteração inválida é aplicada. | Alta |
| CT-015 | Alterar o status da obra para cada status válido e reativar uma obra cancelada. | Todos os status válidos são aceitos; a obra cancelada pode voltar a outro status e refleta a mudança em consultas e filtros. | Alta |
| CT-016 | Listar fotos de uma obra pela API e pela interface. | Somente fotos da obra solicitada são exibidas; a API exige autenticação e responde `200`. | Alta |
| CT-017 | Enviar fotos válidas em um lote de até dez arquivos. | A API aceita somente JPG, PNG, WEBP ou GIF de até 10 MB cada, associa fotos à obra e usuário e responde `201`; a galeria é atualizada. | Alta |
| CT-018 | Enviar arquivo inválido, arquivo acima de 10 MB, mais de dez arquivos ou nenhum arquivo. | A API responde `400` e nenhuma foto inválida é armazenada ou exibida. | Alta |
| CT-019 | Excluir uma foto existente pela API e pela interface. | A API responde `204` e remove o arquivo da obra e da galeria, sem alterar documentos de requisições. | Média |
| CT-020 | Excluir foto inexistente, de outra obra ou em obra cancelada. | Foto inexistente ou de outra obra responde `404`; alteração em obra cancelada responde `409`. | Alta |
| CT-021 | Criar requisição válida com pelo menos um item. | A API responde `201`, gera código sequencial `REQ-0001` ou seguinte, registra o solicitante e o status inicial `Solicitada` e retorna o PDF. | Alta |
| CT-022 | Criar requisição sem itens, com descrição vazia, quantidade inválida ou data inválida. | A API responde `400`, mostra validações na interface e não registra a requisição. | Alta |
| CT-023 | Consultar requisições da obra e uma requisição completa. | A lista retorna as requisições da obra; os detalhes apresentam obra, solicitante, itens, status, histórico e versões de PDF. | Alta |
| CT-024 | Baixar PDF válido e testar PDF ou versão inexistente. | PDF válido é retornado como documento legível; versão inexistente ou arquivo ausente responde `404`. | Alta |
| CT-025 | Confirmar restrições e consulta de obra cancelada pela API e pela interface. | A obra cancelada permite consultas, mas bloqueia upload, exclusão de foto e novas requisições com `409`; a interface informa somente consulta e libera ações ao reativar. | Alta |
