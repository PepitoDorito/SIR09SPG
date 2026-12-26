const express = require('express');
const { listarPendentes, validarOrganizador } = require('../controllers/adminController');
const { autenticar, soAdmin } = require('../middleware/autenticacao');

const router = express.Router();

router.use(autenticar, soAdmin);
router.get('/organizadores-pendentes', listarPendentes);
router.put('/organizadores/:id/validar', validarOrganizador);

module.exports = router;
