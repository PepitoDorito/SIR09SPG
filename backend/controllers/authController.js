const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Utilizador = require('../models/Utilizador');

function criarResposta(utilizador) {
  const token = jwt.sign({ id: utilizador._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  return { token, utilizador: dadosPublicos(utilizador) };
}

function dadosPublicos({ _id, nome, email, papel, organizadorValidado }) {
  return { _id, nome, email, papel, organizadorValidado };
}

// POST /api/auth/registar
async function registar(req, res) {
  const { nome, email, password, querOrganizar } = req.body || {};

  if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
    return res.status(400).json({ erro: 'A password tem de ter entre 8 e 72 caracteres.' });
  }

  try {
    const utilizador = await Utilizador.create({
      nome,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      // Ninguém se pode registar como admin.
      papel: querOrganizar === true ? 'organizador' : 'estudante',
    });
    res.status(201).json(criarResposta(utilizador));
  } catch (erro) {
    // 11000 é o código do MongoDB para valores repetidos num campo único.
    if (erro.code === 11000) {
      return res.status(409).json({ erro: 'Já existe uma conta com este email.' });
    }
    throw erro;
  }
}

// POST /api/auth/entrar
async function entrar(req, res) {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ erro: 'Preenche o email e a password.' });
  }

  const utilizador = await Utilizador.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  const certa = utilizador && (await bcrypt.compare(password, utilizador.passwordHash));
  if (!certa) {
    return res.status(401).json({ erro: 'Email ou password errados.' });
  }
  res.json(criarResposta(utilizador));
}

// GET /api/auth/eu
function eu(req, res) {
  res.json(dadosPublicos(req.utilizador));
}

module.exports = { registar, entrar, eu };
