# Regras de Negócio - Testes de API e WEB

## Quais são as regras de negócio

### 1. Usuários e acesso

- Cada usuário tem uma conta identificável (nome, e-mail único e senha).
- Cada obra fica associada ao usuário que a cadastrou.
- O sistema registra qual usuário criou cada solicitação de material.
- Todos os usuários autenticados podem ver as obras cadastradas por outras pessoas.
- As fotos das obras estão disponíveis para consulta a todos os usuários.

### 2. Cadastro de obras

- A obra precisa de nome (título) e data de início prevista.
- Cada obra tem um identificador único e registra o usuário responsável pelo cadastro.
- Uma obra pode ter várias fotos.
- Cada foto pertence a uma única obra e registra a data em que foi adicionada.
- A obra tem um status: Planejada, Em andamento, Concluída ou Cancelada (padrão: Planejada).

### 3. Fotos e acompanhamento

- É possível adicionar várias fotos à obra durante a execução (até 10 por envio, de até 10 MB cada, nos formatos JPG, PNG, WEBP ou GIF).
- Cada foto permanece vinculada à obra em que foi registrada.
- O sistema guarda o nome do arquivo, a data de envio e o usuário que enviou.
- Fotos e PDFs ficam em pastas e coleções separadas. Remover uma foto nunca apaga nem altera os documentos das solicitações.

### 4. Solicitações de materiais

- Toda solicitação pertence a uma obra cadastrada, tem identificador único (e um código legível, como `REQ-0001`) e registra quem a criou.
- A solicitação tem data, itens e quantidades. Cada item informa a descrição e a quantidade (maior que zero); unidade de medida e observação são opcionais.
- Não é possível criar solicitação sem obra, sem responsável ou sem itens.
- O status pode ser Rascunho, Solicitada, Aprovada, Rejeitada ou Atendida. Toda requisição criada pela aplicação nasce como **Solicitada**.
- Cada solicitação mantém um histórico (`historico`) com as mudanças de status, quem as fez e quando.

### 5. Documento PDF

- Ao registrar a solicitação, o sistema gera um PDF com o código da solicitação, a obra, a data, o solicitante, o status, os materiais e as quantidades.
- O PDF fica vinculado à solicitação e pode ser baixado a partir da obra.
- Os PDFs são guardados por versão (`pdfs`), o que permite gerar uma nova versão sem perder as anteriores.
- Se a geração ou o armazenamento do PDF falhar, a solicitação **não é registrada**, e a API responde com erro explicando o motivo.

### 6. Consulta e histórico

- Os usuários consultam as solicitações de cada obra, com quem as fez e quando foram criadas.
- É possível ver os itens, o status e o PDF de cada solicitação.
- O vínculo entre obra, solicitação, solicitante e documento é sempre preservado.
- Obras canceladas e suas solicitações continuam disponíveis para consulta. Em obras canceladas não é possível adicionar fotos nem criar novas requisições.