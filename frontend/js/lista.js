const formFiltros = document.getElementById('filtros');
const lista = document.getElementById('lista');
const resumo = document.getElementById('resumo');
const dias = document.getElementById('dias');

let primeiroDia = inicioDeHoje(); // primeiro dos 7 dias à vista
let diaEscolhido = null; // null = todos os próximos eventos
let ultimoPedido = 0;
let ultimaMarcacao = 0;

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
    botao.dataset.dia = texto;
    botao.append(
      criar('span', '', data.toLocaleDateString('pt-PT', { weekday: 'short' }).slice(0, 3)),
      criar('strong', '', data.getDate()),
      criar('span', '', data.toLocaleDateString('pt-PT', { month: 'short' })),
      criar('span', 'bolas')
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
  marcarDias();
}

// Lê os filtros do formulário (categoria, local e ordem).
function lerFiltros() {
  const parametros = new URLSearchParams();
  for (const [nome, valor] of new FormData(formFiltros)) {
    if (valor.trim()) parametros.set(nome, valor.trim());
  }
  return parametros;
}

// Põe uma bola em cada dia da semana que tem eventos, com a cor da categoria.
async function marcarDias() {
  const numero = ++ultimaMarcacao;
  const parametros = lerFiltros();
  parametros.set('de', paraTexto(primeiroDia));
  parametros.set('ate', paraTexto(somarDias(primeiroDia, 6)));

  let eventos;
  try {
    eventos = await pedir(`/eventos?${parametros}`);
  } catch {
    return; // sem bolas o calendário continua a funcionar
  }
  if (numero !== ultimaMarcacao) return; // entretanto a semana ou os filtros mudaram

  for (const botao of dias.children) {
    const doDia = eventos.filter((e) => paraTexto(new Date(e.dataInicio)) === botao.dataset.dia);
    const categorias = [...new Set(doDia.map((e) => e.categoria))];
    const bolas = categorias.slice(0, 3).map((categoria) => criar('i', categoria));
    const total = doDia.length === 1 ? '1 evento' : `${doDia.length} eventos`;
    // O texto escondido serve para quem usa leitor de ecrã.
    if (doDia.length > 0) bolas.push(criar('span', 'escondido', total));
    botao.querySelector('.bolas').replaceChildren(...bolas);
    botao.title = doDia.length > 0 ? total : 'Sem eventos';
  }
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
  const parametros = lerFiltros();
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

function atualizarTudo() {
  marcarDias();
  carregarEventos();
}

function mudarSemana(numero) {
  primeiroDia = somarDias(primeiroDia, numero);
  mostrarSemana();
}

document.getElementById('semana-anterior').onclick = () => mudarSemana(-7);
document.getElementById('semana-seguinte').onclick = () => mudarSemana(7);
formFiltros.addEventListener('input', atualizarTudo);
formFiltros.addEventListener('submit', (e) => e.preventDefault());
formFiltros.addEventListener('reset', () => {
  diaEscolhido = null;
  primeiroDia = inicioDeHoje();
  mostrarSemana();
  setTimeout(atualizarTudo); // espera que o formulário fique mesmo vazio
});
socket.on('novo-evento', atualizarTudo);

preencherCategorias(document.getElementById('filtro-categoria'));
mostrarSemana();
carregarEventos();
