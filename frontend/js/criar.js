// A mesma página serve para criar e, com ?id=..., para editar.
const id = new URLSearchParams(location.search).get('id');
const form = document.getElementById('form-evento');
const erro = form.querySelector('.erro');
const botao = form.querySelector('button');

// Passa uma data da API para o formato do campo datetime-local.
function paraCampo(texto) {
  if (!texto) return '';
  const data = new Date(texto);
  data.setMinutes(data.getMinutes() - data.getTimezoneOffset());
  return data.toISOString().slice(0, 16);
}

function paraISO(valor) {
  return valor ? new Date(valor).toISOString() : '';
}

async function iniciar() {
  preencherCategorias(document.getElementById('campo-categoria'));
  await sessaoPronta;
  const sessao = lerSessao();
  if (!sessao || !podePublicar(sessao.utilizador)) {
    const texto = sessao && sessao.utilizador.papel === 'organizador'
      ? 'A tua conta de organizador ainda está à espera de validação.'
      : 'Só organizadores validados podem criar eventos.';
    form.replaceChildren(criar('h1', '', 'Criar evento'), criar('p', '', texto));
    return;
  }
  if (!id) return;

  document.getElementById('titulo-pagina').textContent = 'Editar evento';
  try {
    const evento = await pedir(`/eventos/${id}`);
    for (const nome of ['titulo', 'descricao', 'categoria', 'local', 'preco', 'cartaz']) {
      form.elements[nome].value = evento[nome] ?? '';
    }
    form.elements.dataInicio.value = paraCampo(evento.dataInicio);
    form.elements.dataFim.value = paraCampo(evento.dataFim);
    form.elements.requerInscricao.checked = evento.requerInscricao;
  } catch (falha) {
    erro.textContent = falha.message;
    botao.disabled = true;
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  erro.textContent = '';
  botao.disabled = true;
  const dados = Object.fromEntries(new FormData(form));
  dados.dataInicio = paraISO(dados.dataInicio);
  dados.dataFim = paraISO(dados.dataFim);
  dados.preco = Number(dados.preco);
  dados.requerInscricao = form.elements.requerInscricao.checked;
  try {
    const evento = await pedir(id ? `/eventos/${id}` : '/eventos', id ? 'PUT' : 'POST', dados);
    location.href = `evento.html?id=${evento._id}`;
  } catch (falha) {
    erro.textContent = falha.message;
    botao.disabled = false;
  }
});

iniciar();
