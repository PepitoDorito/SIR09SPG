const jwt = require('jsonwebtoken');
const Utilizador = require('../models/Utilizador');

// Confirma o token enviado em "Authorization: Bearer <token>".
// Vai sempre buscar o utilizador à base de dados, para o papel estar atualizado.
async function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ erro: 'Tens de iniciar sessão.' });
  }

  let dados;
  try {
    dados = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ erro: 'A sessão expirou. Entra outra vez.' });
  }

  const utilizador = await Utilizador.findById(dados.id);
  if (!utilizador) {
    return res.status(401).json({ erro: 'Esta conta já não existe.' });
  }
  req.utilizador = utilizador;
  next();
}

function soAdmin(req, res, next) {
  if (req.utilizador.papel !== 'admin') {
    return res.status(403).json({ erro: 'Só a administração pode fazer isto.' });
  }
  next();
}

// Organizadores só publicam depois de validados pela administração.
function podePublicar(req, res, next) {
  const { papel, organizadorValidado } = req.utilizador;
  if (papel === 'admin' || (papel === 'organizador' && organizadorValidado)) return next();
  const erro = papel === 'organizador'
    ? 'A tua conta de organizador ainda não foi validada.'
    : 'Só organizadores validados podem fazer isto.';
  res.status(403).json({ erro });
}

module.exports = { autenticar, soAdmin, podePublicar };
