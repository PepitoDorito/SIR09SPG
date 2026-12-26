const Evento = require('../models/Evento');
const Interesse = require('../models/Interesse');
const Inscricao = require('../models/Inscricao');
const { construirFiltro, construirOrdem } = require('./filtrosEventos');

const CAMPOS = ['titulo', 'descricao', 'categoria', 'local', 'dataInicio', 'dataFim', 'preco', 'cartaz', 'requerInscricao'];

// Aproveita só os campos permitidos. Assim ninguém consegue mudar
// o organizador ou o total de interessados através do pedido.
function lerCampos(body = {}) {
  const dados = {};
  for (const campo of CAMPOS) {
    // Um campo opcional enviado vazio fica sem valor.
    if (campo in body) dados[campo] = body[campo] === '' ? undefined : body[campo];
  }
  return dados;
}

// GET /api/eventos
async function listarEventos(req, res) {
  const filtro = construirFiltro(req.query);
  const ordem = construirOrdem(req.query.ordenar);
  const eventos = await Evento.find(filtro).sort(ordem).populate('organizador', 'nome');
  res.json(eventos);
}

// GET /api/eventos/:id
async function obterEvento(req, res) {
  await req.evento.populate('organizador', 'nome');
  res.json(req.evento);
}

// POST /api/eventos
async function criarEvento(req, res) {
  const evento = new Evento({ ...lerCampos(req.body), organizador: req.utilizador._id });
  await evento.validate();
  if (evento.dataInicio < new Date()) {
    return res.status(400).json({ erro: 'A data de início já passou.' });
  }
  await evento.save();

  // Avisa todas as pessoas que têm a aplicação aberta.
  req.app.get('io').emit('novo-evento', { _id: evento._id, titulo: evento.titulo });
  res.status(201).json(evento);
}

// PUT /api/eventos/:id
async function editarEvento(req, res) {
  req.evento.set(lerCampos(req.body));
  await req.evento.save();
  res.json(req.evento);
}

// DELETE /api/eventos/:id
async function apagarEvento(req, res) {
  const evento = req.evento._id;
  await Promise.all([Interesse.deleteMany({ evento }), Inscricao.deleteMany({ evento })]);
  await req.evento.deleteOne();
  res.status(204).end();
}

module.exports = { listarEventos, obterEvento, criarEvento, editarEvento, apagarEvento };
