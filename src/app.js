const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const sequelize = require('./config/database');

const userRoutes = require('./routes/userRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');

const app = express();

app.use(express.json());

app.get('/health', async (req, res) => {
  try {
    await sequelize.authenticate();

    return res.status(200).json({
      status: 'OK',
      message: 'API funcionando e banco de dados conectado'
    });
  } catch (error) {
    return res.status(503).json({
      status: 'ERROR',
      message: 'API funcionando, mas sem conexão com o banco de dados'
    });
  }
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/v1/user', userRoutes);
app.use('/v1/category', categoryRoutes);
app.use('/v1/product', productRoutes);

app.use((req, res) => {
  return res.status(404).json({
    message: 'Rota não encontrada'
  });
});

app.use((error, req, res, next) => {
  console.error(error);

  return res.status(500).json({
    message: 'Erro interno do servidor'
  });
});

module.exports = app;
