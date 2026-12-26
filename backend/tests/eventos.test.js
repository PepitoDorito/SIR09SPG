// Testes que não precisam de base de dados: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Evento = require('../models/Evento');
const { construirFiltro, construirOrdem } = require('../controllers/filtrosEventos');

const eventoBase = {
  titulo: 'Teste', descricao: 'Teste', categoria: 'social', local: 'ESTG',
  dataInicio: new Date('2027-01-10T18:00:00Z'), organizador: new mongoose.Types.ObjectId(),
};

test('"ate" inclui o dia todo', () => {
  const { dataInicio } = construirFiltro({ de: '2027-01-10', ate: '2027-01-10' });
  assert.equal(dataInicio.$gte.toISOString(), '2027-01-10T00:00:00.000Z');
  assert.equal(dataInicio.$lt.toISOString(), '2027-01-11T00:00:00.000Z');
});

test('recusa filtros inválidos com erro 400', () => {
  for (const query of [{ categoria: 'xpto' }, { de: '2027-02-31' }, { ate: 'amanha' }, { local: ['a', 'b'] }]) {
    assert.throws(() => construirFiltro(query), { status: 400 });
  }
  assert.throws(() => construirOrdem('preco'), { status: 400 });
});

test('a ordem por defeito é por data', () => {
  assert.deepEqual(construirOrdem(), { dataInicio: 1 });
});

test('o modelo aceita um evento válido e recusa dados errados', () => {
  assert.equal(new Evento(eventoBase).validateSync(), undefined);
  const mau = new Evento({ ...eventoBase, preco: -1, dataFim: new Date('2027-01-01') }).validateSync();
  assert.ok(mau.errors.preco);
  assert.ok(mau.errors.dataFim);
});
