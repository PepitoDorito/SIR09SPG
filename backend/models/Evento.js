const mongoose = require('mongoose');

const CATEGORIAS = ['academico', 'cultural', 'desporto', 'social', 'noite'];

const eventoSchema = new mongoose.Schema(
  {
    titulo: { type: String, required: [true, 'O título é obrigatório.'], trim: true, maxlength: [120, 'O título é demasiado longo.'] },
    descricao: { type: String, required: [true, 'A descrição é obrigatória.'], trim: true, maxlength: [2000, 'A descrição é demasiado longa.'] },
    categoria: {
      type: String,
      required: [true, 'A categoria é obrigatória.'],
      enum: { values: CATEGORIAS, message: 'Categoria inválida.' },
    },
    local: { type: String, required: [true, 'O local é obrigatório.'], trim: true, maxlength: [120, 'O local é demasiado longo.'] },
    dataInicio: { type: Date, required: [true, 'A data de início é obrigatória.'] },
    dataFim: {
      type: Date,
      validate: {
        validator(valor) {
          return !valor || valor >= this.dataInicio;
        },
        message: 'A data de fim não pode ser anterior à data de início.',
      },
    },
    preco: { type: Number, default: 0, min: [0, 'O preço não pode ser negativo.'] }, // em euros, 0 = grátis
    // Endereço da imagem do cartaz (opcional)
    cartaz: { type: String, trim: true, match: [/^https?:\/\/\S+$/, 'O cartaz tem de ser um endereço http ou https.'] },
    organizador: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilizador', required: true },
    // O botão "Inscrever-me" só aparece quando isto é true.
    requerInscricao: { type: Boolean, default: false },
    // Só o número, nunca os nomes. Permite ordenar por popularidade.
    totalInteressados: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

// Acelera a consulta mais comum: eventos por data.
eventoSchema.index({ dataInicio: 1 });

module.exports = mongoose.model('Evento', eventoSchema, 'eventos');
module.exports.CATEGORIAS = CATEGORIAS;
