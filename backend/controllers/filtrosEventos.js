const { CATEGORIAS } = require('../models/Evento');

const UM_DIA = 24 * 60 * 60 * 1000;

function erro400(mensagem) {
  const erro = new Error(mensagem);
  erro.status = 400;
  return erro;
}

// Aceita só AAAA-MM-DD e recusa datas que não existem (ex.: 2027-02-31).
function lerData(texto, nome) {
  const valida = typeof texto === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(texto);
  const data = valida ? new Date(`${texto}T00:00:00Z`) : null;
  if (!data || Number.isNaN(data.getTime()) || data.toISOString().slice(0, 10) !== texto) {
    throw erro400(`"${nome}" tem de ser uma data no formato AAAA-MM-DD.`);
  }
  return data;
}

// Transforma o que vem no URL (?categoria=...&de=...) num filtro do MongoDB.
function construirFiltro({ categoria, local, de, ate }) {
  const filtro = {};

  if (categoria) {
    if (!CATEGORIAS.includes(categoria)) {
      throw erro400(`Categoria inválida. Usa: ${CATEGORIAS.join(', ')}.`);
    }
    filtro.categoria = categoria;
  }

  if (local) {
    if (typeof local !== 'string') throw erro400('"local" só pode aparecer uma vez.');
    // Neutraliza caracteres especiais, para a pesquisa ser por texto simples.
    const seguro = local.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filtro.local = { $regex: seguro, $options: 'i' };
  }

  if (de || ate) {
    filtro.dataInicio = {};
    if (de) filtro.dataInicio.$gte = lerData(de, 'de');
    // "ate" inclui o próprio dia, por isso o limite é o início do dia seguinte.
    if (ate) filtro.dataInicio.$lt = new Date(lerData(ate, 'ate').getTime() + UM_DIA);
  }

  return filtro;
}

// Por defeito é por data, para as páginas pequenas terem a mesma visibilidade.
function construirOrdem(ordenar) {
  if (!ordenar || ordenar === 'data') return { dataInicio: 1 };
  if (ordenar === 'popularidade') return { totalInteressados: -1, dataInicio: 1 };
  throw erro400('"ordenar" tem de ser "data" ou "popularidade".');
}

module.exports = { construirFiltro, construirOrdem };
