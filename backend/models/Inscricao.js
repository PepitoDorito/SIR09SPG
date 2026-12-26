const mongoose = require('mongoose');

// Só existe em eventos com requerInscricao = true.
const inscricaoSchema = new mongoose.Schema(
  {
    evento: { type: mongoose.Schema.Types.ObjectId, ref: 'Evento', required: true },
    utilizador: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilizador', required: true },
    // Os dados que o estudante aceitou enviar ao organizador.
    dadosPartilhados: {
      nome: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
    },
  },
  { timestamps: true }
);

// Impede inscrições repetidas no mesmo evento.
inscricaoSchema.index({ evento: 1, utilizador: 1 }, { unique: true });

module.exports = mongoose.model('Inscricao', inscricaoSchema, 'inscricoes');
