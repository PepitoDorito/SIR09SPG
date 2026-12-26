// Rota que não existe.
function naoEncontrado(req, res) {
  res.status(404).json({ erro: 'Rota não encontrada.' });
}

// Todos os erros acabam aqui, para a API responder sempre no mesmo formato.
// O Express reconhece esta função por ter 4 parâmetros.
function tratarErros(err, req, res, next) {
  if (err.name === 'ValidationError') {
    const mensagens = Object.values(err.errors).map((e) =>
      e.name === 'CastError' ? `O campo "${e.path}" não é válido.` : e.message
    );
    return res.status(400).json({ erro: mensagens.join(' ') });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'O pedido não tem JSON válido.' });
  }
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ erro: status >= 500 ? 'Erro interno do servidor.' : err.message });
}

module.exports = { naoEncontrado, tratarErros };
