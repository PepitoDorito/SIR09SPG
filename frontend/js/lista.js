const formFiltros = document.getElementById('filtros');
const lista = document.getElementById('lista');
const resumo = document.getElementById('resumo');
const dias = document.getElementById('dias');

let primeiroDia = inicioDeHoje(); // primeiro dos 7 dias à vista
let diaEscolhido = null; // null = todos os próximos eventos
let ultimoPedido = 0;

function inicioDeHoje() {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return hoje;
}

function somarDias(data, numero) {
  const nova = new Date(data);
  nova.setDate(nova.getDate() + numero);
  return nova;
}

// Data no formato AAAA-MM-DD, que é o que a API espera.
function paraTexto(data) {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

function mostrarSemana() {
  dias.replaceChildren();
  for (let i = 0; i < 7; i++) {
    const data = somarDias(primeiroDia, i);
    const texto = paraTexto(data);
    const botao = criar('button', 'dia');
    botao.type = 'button';
    botao.append(
      criar('span', '', data.toLocaleDateString('pt-PT', { weekday: 'short' }).slice(0, 3)),
      criar('strong', '', data.getDate()),
      criar('span', '', data.toLocaleDateString('pt-PT', { month: 'short' }))
    );
    botao.setAttribute('aria-pressed', texto === diaEscolhido);
    botao.onclick = () => {
      // Carregar outra vez no mesmo dia volta a mostrar todos.
      diaEscolhido = texto === diaEscolhido ? null : texto;
      mostrarSemana();
      carregarEventos();
    };
    dias.append(botao);
  }
  document.getElementById('semana-anterior').disabled = primeiroDia <= inicioDeHoje();
}

function criarCartao(evento) {
  const cartao = criar('a', 'cartao');
  cartao.href = `evento.html?id=${evento._id}`;
  const texto = criar('div', 'cartao-texto');
  texto.append(
    criar('span', 'data', formatarData(evento.dataInicio)),
    criar('h2', '', evento.titulo),
    criar('p', '', evento.local),
    criar('p', 'organizador', evento.organizador ? evento.organizador.nome : 'Organizador removido')
  );
  cartao.append(criarCartaz(evento), texto);
  return cartao;
}

async function carregarEventos() {
  const numero = ++ultimoPedido;
  const parametros = new URLSearchParams();
  for (const [nome, valor] of new FormData(formFiltros)) {
    if (valor.trim()) parametros.set(nome, valor.trim());
  }
  parametros.set('de', diaEscolhido || paraTexto(new Date()));
  if (diaEscolhido) parametros.set('ate', diaEscolhido);

  try {
    const eventos = await pedir(`/eventos?${parametros}`);
    if (numero !== ultimoPedido) return; // entretanto os filtros mudaram
    lista.replaceChildren(...eventos.map(criarCartao));
    if (eventos.length === 0) resumo.textContent = 'Não há eventos com estes filtros. Experimenta outro dia ou limpa os filtros.';
    else resumo.textContent = eventos.length === 1 ? '1 evento' : `${eventos.length} eventos`;
  } catch (erro) {
    if (numero !== ultimoPedido) return;
    lista.replaceChildren();
    resumo.textContent = erro.message;
  }
}

function mudarSemana(numero) {
  primeiroDia = somarDias(primeiroDia, numero);
  mostrarSemana();
}

document.getElementById('semana-anterior').onclick = () => mudarSemana(-7);
document.getElementById('semana-seguinte').onclick = () => mudarSemana(7);
formFiltros.addEventListener('input', carregarEventos);
formFiltros.addEventListener('submit', (e) => e.preventDefault());
formFiltros.addEventListener('reset', () => {
  diaEscolhido = null;
  primeiroDia = inicioDeHoje();
  mostrarSemana();
  setTimeout(carregarEventos); // espera que o formulário fique mesmo vazio
});
socket.on('novo-evento', carregarEventos);

preencherCategorias(document.getElementById('filtro-categoria'));
mostrarSemana();
carregarEventos();
