const path = require('path');
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const openapi = require('./docs/openapi.json');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const eventosRoutes = require('./routes/eventos');
const { naoEncontrado, tratarErros } = require('./middleware/erros');

const app = express();

app.use(express.json());

app.get('/api/estado', (req, res) => res.json({ estado: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/eventos', eventosRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));

// O mesmo servidor entrega as páginas, por isso basta um deploy.
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Estes dois ficam sempre no fim.
app.use(naoEncontrado);
app.use(tratarErros);

module.exports = app;
