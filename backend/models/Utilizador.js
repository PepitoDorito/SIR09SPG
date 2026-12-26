const mongoose = require('mongoose');

const PAPEIS = ['estudante', 'organizador', 'admin'];

const utilizadorSchema = new mongoose.Schema(
  {
    nome: { type: String, required: [true, 'O nome é obrigatório.'], trim: true, maxlength: [80, 'O nome é demasiado longo.'] },
    email: {
      type: String,
      required: [true, 'O email é obrigatório.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'O email não é válido.'],
    },
    // Guarda-se só o hash da password. "select: false" faz com que
    // nunca venha numa consulta, a não ser que se peça de propósito.
    passwordHash: { type: String, required: true, select: false },
    papel: { type: String, enum: PAPEIS, default: 'estudante' },
    // Um organizador só pode publicar depois de a administração o validar.
    organizadorValidado: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Utilizador', utilizadorSchema, 'utilizadores');
module.exports.PAPEIS = PAPEIS;
