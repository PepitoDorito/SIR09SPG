const id = new URLSearchParams(location.search).get('id');
const zona = document.getElementById('evento');

let evento;
let participacao = { interessado: false, inscrito: false };

function textoInteressados(total) {
  return total === 1 ? '1 pessoa interessada' : `${total} pessoas interessadas`;
}

function adicionarInfo(dl, nome, valor) {
  dl.append(criar('dt', '', nome), criar('dd', '', valor));
}

function criarBotao(texto, classe, acao) {
  const botao = criar('button', `botao ${classe}`, texto);
  botao.type = 'button';
  botao.onclick = async () => {
    botao.disabled = true;
    try {
      await acao();
    } catch (erro) {
      mostrarAviso(erro.message);
      botao.disabled = false;
    }
  };
  return botao;
}

async function trocarInteresse() {
  const resposta = await pedir(`/eventos/${id}/interesse`, participacao.interessado ? 'DELETE' : 'POST');
  participacao.interessado = resposta.interessado;
  evento.totalInteressados = resposta.totalInteressados;
  mostrar();
}

async function trocarInscricao() {
  const { utilizador } = lerSessao();
  const pergunta = participacao.inscrito
    ? 'Queres cancelar a inscrição?'
    : `O organizador vai receber estes dados:\n\nNome: ${utilizador.nome}\nEmail: ${utilizador.email}\n\nConfirmas a inscrição?`;
  if (confirm(pergunta)) {
    const resposta = await pedir(`/eventos/${id}/inscricao`, participacao.inscrito ? 'DELETE' : 'POST');
    participacao.inscrito = resposta.inscrito;
    mostrarAviso(resposta.inscrito ? 'Inscrição feita.' : 'Inscrição cancelada.');
  }
  mostrar();
}

function criarAcoes() {
  const acoes = criar('div', 'acoes');
  if (new Date(evento.dataFim || evento.dataInicio) < new Date()) {
    acoes.append(criar('p', '', 'Este evento já passou.'));
    return acoes;
  }
  if (!lerSessao()) {
    const link = criar('a', 'botao', 'Entra para marcar interesse');
    link.href = `entrar.html?voltar=${id}`;
    acoes.append(link);
    return acoes;
  }
  const { interessado, inscrito } = participacao;
  acoes.append(criarBotao(interessado ? 'Já não tenho interesse' : 'Tenho interesse', interessado ? 'secundario' : '', trocarInteresse));
  if (evento.requerInscricao) {
    acoes.append(criarBotao(inscrito ? 'Cancelar inscrição' : 'Inscrever-me', inscrito ? 'secundario' : 'laranja', trocarInscricao));
  }
  return acoes;
}

// Zona que só o dono do evento e a administração veem.
async function criarGestao() {
  const sessao = lerSessao();
  if (!sessao || !podePublicar(sessao.utilizador)) return null;
  const dono = evento.organizador && evento.organizador._id === sessao.utilizador._id;
  if (!dono && sessao.utilizador.papel !== 'admin') return null;

  const gestao = criar('section', 'caixa gestao');
  gestao.append(criar('h2', '', 'Gerir evento'));
  const editar = criar('a', 'botao secundario', 'Editar');
  editar.href = `criar.html?id=${id}`;
  const apagar = criarBotao('Apagar', 'perigo', async () => {
    if (!confirm('Apagar este evento? Não dá para voltar atrás.')) {
      apagar.disabled = false;
      return;
    }
    await pedir(`/eventos/${id}`, 'DELETE');
    location.href = 'index.html';
  });
  const botoes = criar('div', 'acoes');
  botoes.append(editar, apagar);
  gestao.append(botoes);

  if (evento.requerInscricao) {
    const inscritos = await pedir(`/eventos/${id}/inscricoes`);
    gestao.append(criar('h3', '', `Inscritos: ${inscritos.length}`));
    const ul = criar('ul');
    ul.append(...inscritos.map((p) => criar('li', '', `${p.nome} (${p.email})`)));
    gestao.append(ul);
  }
  return gestao;
}

function mostrar() {
  const detalhe = criar('article', 'detalhe');
  const texto = criar('div');
  const dl = criar('dl');
  adicionarInfo(dl, 'Início', formatarData(evento.dataInicio));
  if (evento.dataFim) adicionarInfo(dl, 'Fim', formatarData(evento.dataFim));
  adicionarInfo(dl, 'Local', evento.local);
  adicionarInfo(dl, 'Preço', formatarPreco(evento.preco));
  adicionarInfo(dl, 'Organização', evento.organizador ? evento.organizador.nome : 'Organizador removido');

  const mapa = criar('a', '', 'Ver no mapa');
  mapa.href = `https://www.openstreetmap.org/search?query=${encodeURIComponent(evento.local)}`;
  mapa.target = '_blank';
  mapa.rel = 'noopener';

  const total = criar('p', 'interessados', textoInteressados(evento.totalInteressados));
  total.id = 'total';
  texto.append(
    criar('span', `etiqueta ${evento.categoria}`, CATEGORIAS[evento.categoria]),
    criar('h1', '', evento.titulo),
    criar('p', 'descricao', evento.descricao),
    dl, mapa, total, criarAcoes()
  );
  detalhe.append(criarCartaz(evento), texto);
  zona.replaceChildren(detalhe);
  document.title = `UniHub - ${evento.titulo}`;
}

async function iniciar() {
  try {
    await sessaoPronta;
    evento = await pedir(`/eventos/${id}`);
    if (lerSessao()) participacao = await pedir(`/eventos/${id}/participacao`);
    mostrar();
    const gestao = await criarGestao();
    if (gestao) zona.after(gestao);
  } catch (erro) {
    zona.replaceChildren(criar('p', 'erro', erro.message));
  }
}

// O número muda ao vivo quando outra pessoa marca interesse.
socket.on('interessados', ({ eventoId, totalInteressados }) => {
  if (!evento || eventoId !== evento._id) return;
  evento.totalInteressados = totalInteressados;
  document.getElementById('total').textContent = textoInteressados(totalInteressados);
});

iniciar();
