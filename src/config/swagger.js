
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerPaths = require('./swaggerPaths');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Digital Store API',
      version: '1.0.0',
      description: 'Documentação da API do projeto Digital Store'
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor local'
      }
    ],
    paths: swaggerPaths.paths,
    components: swaggerPaths.components
  },
  apis: []
};

module.exports = swaggerJsdoc(options);
