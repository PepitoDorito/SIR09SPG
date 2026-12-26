const express = require('express');
const eventos = require('../controllers/eventosController');
const participacao = require('../controllers/participacaoController');
const { autenticar, podePublicar } = require('../middleware/autenticacao');
const { carregarEvento, soDono, aindaNaoAcabou } = require('../middleware/evento');

const router = express.Router();

router.param('id', carregarEvento);

// Públicas
router.get('/', eventos.listarEventos);
router.get('/:id', eventos.obterEvento);

// Organizadores validados
router.post('/', autenticar, podePublicar, eventos.criarEvento);
router.put('/:id', autenticar, podePublicar, soDono, eventos.editarEvento);
router.delete('/:id', autenticar, podePublicar, soDono, eventos.apagarEvento);
router.get('/:id/inscricoes', autenticar, podePublicar, soDono, participacao.listarInscricoes);

// Qualquer pessoa com conta
router.get('/:id/participacao', autenticar, participacao.verParticipacao);
router.post('/:id/interesse', autenticar, aindaNaoAcabou, participacao.marcarInteresse);
router.delete('/:id/interesse', autenticar, participacao.retirarInteresse);
router.post('/:id/inscricao', autenticar, aindaNaoAcabou, participacao.inscrever);
router.delete('/:id/inscricao', autenticar, participacao.cancelarInscricao);

module.exports = router;
