
const idParam = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'integer' }
};

const paginationParams = [
  {
    name: 'page',
    in: 'query',
    schema: { type: 'integer', default: 1 }
  },
  {
    name: 'limit',
    in: 'query',
    schema: { type: 'integer', default: 12 }
  },
  {
    name: 'fields',
    in: 'query',
    schema: { type: 'string' }
  },
  {
    name: 'orderBy',
    in: 'query',
    schema: { type: 'string' }
  },
  {
    name: 'order',
    in: 'query',
    schema: { type: 'string', enum: ['ASC', 'DESC'] }
  }
];

const jsonBody = (schema) => ({
  required: true,
  content: {
    'application/json': {
      schema
    }
  }
});

const response = (description) => ({
  description,
  content: {
    'application/json': {
      schema: {
        type: 'object'
      }
    }
  }
});

module.exports = {
  paths: {
    '/health': {
      get: {
        tags: ['Sistema'],
        summary: 'Verificar o estado da API e do banco de dados',
        responses: {
          200: response('API funcionando e banco de dados conectado'),
          503: response('Banco de dados indisponível')
        }
      }
    },
    '/v1/user': {
      post: {
        tags: ['Usuários'],
        summary: 'Cadastrar usuário',
        requestBody: jsonBody({
          type: 'object',
          required: ['firstname', 'surname', 'email', 'password'],
          properties: {
            firstname: { type: 'string' },
            surname: { type: 'string' },
            email: { type: 'string', format: 'email' },
            password: { type: 'string' }
          }
        }),
        responses: {
          201: response('Usuário cadastrado'),
          400: response('Dados inválidos')
        }
      }
    },
    '/v1/user/token': {
      post: {
        tags: ['Usuários'],
        summary: 'Autenticar usuário e gerar token',
        requestBody: jsonBody({
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' }
          }
        }),
        responses: {
          200: response('Token gerado'),
          401: response('Credenciais inválidas')
        }
      }
    },
    '/v1/user/{id}': {
      get: {
        tags: ['Usuários'],
        summary: 'Consultar usuário',
        parameters: [idParam],
        responses: {
          200: response('Usuário encontrado'),
          404: response('Usuário não encontrado')
        }
      },
      put: {
        tags: ['Usuários'],
        summary: 'Atualizar usuário',
        security: [{ bearerAuth: [] }],
        parameters: [idParam],
        requestBody: jsonBody({
          type: 'object',
          properties: {
            firstname: { type: 'string' },
            surname: { type: 'string' },
            email: { type: 'string', format: 'email' },
            password: { type: 'string' }
          }
        }),
        responses: {
          200: response('Usuário atualizado'),
          403: response('Acesso não autorizado')
        }
      },
      delete: {
        tags: ['Usuários'],
        summary: 'Excluir usuário',
        security: [{ bearerAuth: [] }],
        parameters: [idParam],
        responses: {
          200: response('Usuário excluído'),
          403: response('Acesso não autorizado')
        }
      }
    },
    '/v1/category': {
      get: {
        tags: ['Categorias'],
        summary: 'Listar categorias',
        parameters: [
          ...paginationParams,
          {
            name: 'name',
            in: 'query',
            schema: { type: 'string' }
          },
          {
            name: 'use_in_menu',
            in: 'query',
            schema: { type: 'boolean' }
          }
        ],
        responses: {
          200: response('Lista de categorias')
        }
      },
      post: {
        tags: ['Categorias'],
        summary: 'Cadastrar categoria',
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody({
          type: 'object',
          required: ['name', 'slug'],
          properties: {
            name: { type: 'string' },
            slug: { type: 'string' },
            use_in_menu: { type: 'boolean' }
          }
        }),
        responses: {
          201: response('Categoria cadastrada'),
          400: response('Dados inválidos')
        }
      }
    },
    '/v1/category/search': {
      get: {
        tags: ['Categorias'],
        summary: 'Pesquisar categorias pelo nome',
        parameters: [
          {
            name: 'name',
            in: 'query',
            required: true,
            schema: { type: 'string' }
          }
        ],
        responses: {
          200: response('Resultados da pesquisa')
        }
      }
    },
    '/v1/category/{id}': {
      get: {
        tags: ['Categorias'],
        summary: 'Consultar categoria',
        parameters: [idParam],
        responses: {
          200: response('Categoria encontrada'),
          404: response('Categoria não encontrada')
        }
      },
      put: {
        tags: ['Categorias'],
        summary: 'Atualizar categoria',
        security: [{ bearerAuth: [] }],
        parameters: [idParam],
        requestBody: jsonBody({
          type: 'object',
          properties: {
            name: { type: 'string' },
            slug: { type: 'string' },
            use_in_menu: { type: 'boolean' }
          }
        }),
        responses: {
          200: response('Categoria atualizada'),
          404: response('Categoria não encontrada')
        }
      },
      delete: {
        tags: ['Categorias'],
        summary: 'Excluir categoria',
        security: [{ bearerAuth: [] }],
        parameters: [idParam],
        responses: {
          200: response('Categoria excluída'),
          404: response('Categoria não encontrada')
        }
      }
    },
    '/v1/product': {
      get: {
        tags: ['Produtos'],
        summary: 'Listar produtos',
        parameters: [
          ...paginationParams,
          {
            name: 'min_price',
            in: 'query',
            schema: { type: 'number' }
          },
          {
            name: 'max_price',
            in: 'query',
            schema: { type: 'number' }
          },
          {
            name: 'enabled',
            in: 'query',
            schema: { type: 'boolean' }
          }
        ],
        responses: {
          200: response('Lista de produtos')
        }
      },
      post: {
        tags: ['Produtos'],
        summary: 'Cadastrar produto',
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody({
          type: 'object',
          required: ['name', 'slug', 'price', 'price_with_discount'],
          properties: {
            name: { type: 'string' },
            slug: { type: 'string' },
            enabled: { type: 'boolean' },
            use_in_menu: { type: 'boolean' },
            stock: { type: 'integer' },
            description: { type: 'string' },
            price: { type: 'number' },
            price_with_discount: { type: 'number' },
            categoryIds: {
              type: 'array',
              items: { type: 'integer' }
            },
            images: {
              type: 'array',
              items: { type: 'object' }
            },
            options: {
              type: 'array',
              items: { type: 'object' }
            }
          }
        }),
        responses: {
          201: response('Produto cadastrado'),
          400: response('Dados inválidos')
        }
      }
    },
    '/v1/product/search': {
      get: {
        tags: ['Produtos'],
        summary: 'Pesquisar produtos',
        parameters: [
          {
            name: 'name',
            in: 'query',
            schema: { type: 'string' }
          },
          {
            name: 'category',
            in: 'query',
            schema: { type: 'string' }
          }
        ],
        responses: {
          200: response('Resultados da pesquisa')
        }
      }
    },
    '/v1/product/{id}': {
      get: {
        tags: ['Produtos'],
        summary: 'Consultar produto',
        parameters: [idParam],
        responses: {
          200: response('Produto encontrado'),
          404: response('Produto não encontrado')
        }
      },
      put: {
        tags: ['Produtos'],
        summary: 'Atualizar produto',
        security: [{ bearerAuth: [] }],
        parameters: [idParam],
        requestBody: jsonBody({
          type: 'object',
          properties: {
            name: { type: 'string' },
            slug: { type: 'string' },
            enabled: { type: 'boolean' },
            use_in_menu: { type: 'boolean' },
            stock: { type: 'integer' },
            description: { type: 'string' },
            price: { type: 'number' },
            price_with_discount: { type: 'number' }
          }
        }),
        responses: {
          200: response('Produto atualizado'),
          404: response('Produto não encontrado')
        }
      },
      delete: {
        tags: ['Produtos'],
        summary: 'Excluir produto',
        security: [{ bearerAuth: [] }],
        parameters: [idParam],
        responses: {
          200: response('Produto excluído'),
          404: response('Produto não encontrado')
        }
      }
    }
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  }
};
