const mongoose = require('mongoose');
const Evento = require('../models/Evento');

// Corre sempre que uma rota tem :id e deixa o evento em req.evento.
async function carregarEvento(req, res, next, id) {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ erro: 'Id de evento inválido.' });
  }
  req.evento = await Evento.findById(id);
  if (!req.evento) return res.status(404).json({ erro: 'Evento não encontrado.' });
  next();
}

// Só quem criou o evento, ou a administração, o pode gerir.
function soDono(req, res, next) {
  const dono = req.evento.organizador.equals(req.utilizador._id);
  if (!dono && req.utilizador.papel !== 'admin') {
    return res.status(403).json({ erro: 'Este evento não é teu.' });
  }
  next();
}

function aindaNaoAcabou(req, res, next) {
  if ((req.evento.dataFim || req.evento.dataInicio) < new Date()) {
    return res.status(400).json({ erro: 'Este evento já passou.' });
  }
  next();
}

module.exports = { carregarEvento, soDono, aindaNaoAcabou };
