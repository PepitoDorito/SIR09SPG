const mongoose = require('mongoose');

// "Tenho interesse": separado da inscrição e pode ser desfeito.
const interesseSchema = new mongoose.Schema(
  {
    evento: { type: mongoose.Schema.Types.ObjectId, ref: 'Evento', required: true },
    utilizador: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilizador', required: true },
  },
  { timestamps: true }
);

// Cada pessoa só conta uma vez por evento.
interesseSchema.index({ evento: 1, utilizador: 1 }, { unique: true });

module.exports = mongoose.model('Interesse', interesseSchema, 'interesses');
