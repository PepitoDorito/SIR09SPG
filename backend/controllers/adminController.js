const mongoose = require('mongoose');
const Utilizador = require('../models/Utilizador');

// GET /api/admin/organizadores-pendentes
async function listarPendentes(req, res) {
  const pendentes = await Utilizador.find({ papel: 'organizador', organizadorValidado: false }).sort({ createdAt: 1 });
  res.json(pendentes.map(({ _id, nome, email }) => ({ _id, nome, email })));
}

// PUT /api/admin/organizadores/:id/validar
async function validarOrganizador(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ erro: 'Id inválido.' });
  }
  const organizador = await Utilizador.findOne({ _id: req.params.id, papel: 'organizador' });
  if (!organizador) return res.status(404).json({ erro: 'Organizador não encontrado.' });
  organizador.organizadorValidado = true;
  await organizador.save();
  res.json({ mensagem: `${organizador.nome} já pode publicar eventos.` });
}

module.exports = { listarPendentes, validarOrganizador };
