const mongoose = require('mongoose');

// Regista todos os modelos no arranque. Sem isto, o populate() de um
// evento não sabe o que é um "Utilizador".
require('../models/Utilizador');
require('../models/Evento');
require('../models/Interesse');
require('../models/Inscricao');

// Liga à base de dados indicada no .env.
async function ligarBD() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Falta MONGODB_URI. Copia .env.example para .env e preenche.');
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log('Ligado ao MongoDB');
}

module.exports = ligarBD;
