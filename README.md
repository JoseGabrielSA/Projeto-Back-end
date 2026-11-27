# Digital Store API

API REST desenvolvida para o projeto Digital Store, utilizando Node.js, Express, Sequelize e MySQL.

## Tecnologias utilizadas

- Node.js
- Express
- MySQL
- Sequelize
- JWT
- Bcrypt
- Swagger

## Requisitos

- Node.js
- MySQL
- npm

## Instalação

Clone o repositório:

```bash
git clone URL_DO_REPOSITORIO
```

Entre na pasta:

```bash
cd Projeto-Back-end
```

Instale as dependências:

```bash
npm install
```

## Configuração do ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
PORT=3000
DB_HOST=localhost
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
DB_NAME=digital_store
DB_DIALECT=mysql
JWT_SECRET=sua_chave_secreta
```

Preencha os valores de acordo com sua configuração local.

## Banco de dados

Crie o banco de dados MySQL:

```sql
CREATE DATABASE digital_store;
```

Execute as migrations:

```bash
npx sequelize-cli db:migrate
```

## Executar o projeto

```bash
npm start
```

A API ficará disponível em:

http://localhost:3000

## Documentação Swagger

Acesse:

http://localhost:3000/api-docs

## Endpoints

### Usuários

| Método | Rota | Descrição |
|---|---|---|
| POST | /v1/user | Cadastrar usuário |
| POST | /v1/user/token | Gerar token |
| GET | /v1/user/:id | Buscar usuário |
| PUT | /v1/user/:id | Atualizar usuário |
| DELETE | /v1/user/:id | Excluir usuário |

### Categorias

| Método | Rota | Descrição |
|---|---|---|
| GET | /v1/category | Listar categorias |
| GET | /v1/category/search | Pesquisar categorias |
| GET | /v1/category/:id | Buscar categoria |
| POST | /v1/category | Criar categoria |
| PUT | /v1/category/:id | Atualizar categoria |
| DELETE | /v1/category/:id | Excluir categoria |

### Produtos

| Método | Rota | Descrição |
|---|---|---|
| GET | /v1/product | Listar produtos |
| GET | /v1/product/search | Pesquisar produtos |
| GET | /v1/product/:id | Buscar produto |
| POST | /v1/product | Criar produto |
| PUT | /v1/product/:id | Atualizar produto |
| DELETE | /v1/product/:id | Excluir produto |

## Autenticação

A API utiliza JWT para proteger as operações de atualização e exclusão de usuários.

Envie o token no cabeçalho:

```http
Authorization: Bearer SEU_TOKEN
```

## Autor

Projeto desenvolvido como atividade final do curso de desenvolvimento web.
