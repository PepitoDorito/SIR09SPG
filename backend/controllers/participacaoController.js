const Evento = require('../models/Evento');
const Interesse = require('../models/Interesse');
const Inscricao = require('../models/Inscricao');

const REPETIDO = 11000; // código do MongoDB para valores repetidos

function chave(req) {
  return { evento: req.evento._id, utilizador: req.utilizador._id };
}

// Conta outra vez os interessados, guarda o total e avisa toda a gente.
async function atualizarTotal(req) {
  const evento = req.evento._id;
  const totalInteressados = await Interesse.countDocuments({ evento });
  await Evento.updateOne({ _id: evento }, { totalInteressados });
  req.app.get('io').emit('interessados', { eventoId: evento, totalInteressados });
  return totalInteressados;
}

// GET /api/eventos/:id/participacao
async function verParticipacao(req, res) {
  const [interesse, inscricao] = await Promise.all([Interesse.exists(chave(req)), Inscricao.exists(chave(req))]);
  res.json({ interessado: Boolean(interesse), inscrito: Boolean(inscricao) });
}

// POST /api/eventos/:id/interesse
async function marcarInteresse(req, res) {
  try {
    await Interesse.create(chave(req));
  } catch (erro) {
    if (erro.code !== REPETIDO) throw erro; // se já estava marcado, não faz mal
  }
  res.json({ interessado: true, totalInteressados: await atualizarTotal(req) });
}

// DELETE /api/eventos/:id/interesse
async function retirarInteresse(req, res) {
  await Interesse.deleteOne(chave(req));
  res.json({ interessado: false, totalInteressados: await atualizarTotal(req) });
}

// POST /api/eventos/:id/inscricao
async function inscrever(req, res) {
  if (!req.evento.requerInscricao) {
    return res.status(400).json({ erro: 'Este evento não precisa de inscrição.' });
  }
  const { nome, email } = req.utilizador;
  try {
    await Inscricao.create({ ...chave(req), dadosPartilhados: { nome, email } });
  } catch (erro) {
    if (erro.code === REPETIDO) return res.status(409).json({ erro: 'Já estás inscrito neste evento.' });
    throw erro;
  }
  res.status(201).json({ inscrito: true });
}

// DELETE /api/eventos/:id/inscricao
async function cancelarInscricao(req, res) {
  await Inscricao.deleteOne(chave(req));
  res.json({ inscrito: false });
}

// GET /api/eventos/:id/inscricoes (só o organizador do evento)
async function listarInscricoes(req, res) {
  const inscricoes = await Inscricao.find({ evento: req.evento._id }).sort({ createdAt: 1 });
  res.json(inscricoes.map((i) => ({ nome: i.dadosPartilhados.nome, email: i.dadosPartilhados.email })));
}

module.exports = { verParticipacao, marcarInteresse, retirarInteresse, inscrever, cancelarInscricao, listarInscricoes };
