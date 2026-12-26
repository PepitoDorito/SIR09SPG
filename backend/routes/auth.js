const express = require('express');
const { registar, entrar, eu } = require('../controllers/authController');
const { autenticar } = require('../middleware/autenticacao');

const router = express.Router();

router.post('/registar', registar);
router.post('/entrar', entrar);
router.get('/eu', autenticar, eu);

module.exports = router;
