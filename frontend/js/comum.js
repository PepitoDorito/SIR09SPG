// Funções usadas em todas as páginas.

const CATEGORIAS = {
  academico: 'Académico',
  cultural: 'Cultural',
  desporto: 'Desporto',
  social: 'Social',
  noite: 'Noturno',
};

// ---------- Sessão ----------

function lerSessao() {
  return JSON.parse(localStorage.getItem('sessao')) || null;
}

function guardarSessao(sessao) {
  localStorage.setItem('sessao', JSON.stringify(sessao));
}

function sair() {
  localStorage.removeItem('sessao');
  location.href = 'index.html';
}

function podePublicar(utilizador) {
  return utilizador.papel === 'admin' || (utilizador.papel === 'organizador' && utilizador.organizadorValidado);
}

// ---------- Pedidos à API ----------

async function pedir(caminho, metodo = 'GET', dados) {
  const opcoes = { method: metodo, headers: {} };
  const sessao = lerSessao();
  if (sessao) opcoes.headers.Authorization = `Bearer ${sessao.token}`;
  if (dados) {
    opcoes.headers['Content-Type'] = 'application/json';
    opcoes.body = JSON.stringify(dados);
  }

  let resposta;
  try {
    resposta = await fetch(`/api${caminho}`, opcoes);
  } catch {
    throw new Error('Não foi possível ligar ao servidor. Tenta outra vez.');
  }

  if (resposta.status === 204) return null;
  const corpo = await resposta.json().catch(() => ({}));
  if (resposta.status === 401 && sessao) localStorage.removeItem('sessao');
  if (!resposta.ok) throw new Error(corpo.erro || 'Algo correu mal. Tenta outra vez.');
  return corpo;
}

// ---------- Ajudas para construir a página ----------

// Cria um elemento. Usa textContent, por isso o texto escrito
// pelos utilizadores nunca é interpretado como HTML.
function criar(etiqueta, classe, texto) {
  const elemento = document.createElement(etiqueta);
  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

function formatarData(data) {
  return new Date(data).toLocaleString('pt-PT', {
    weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  });
}

function formatarPreco(preco) {
  return preco ? preco.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' }) : 'Grátis';
}

// Imagem do cartaz ou, se não houver, um cartaz simples com o título.
function criarCartaz(evento) {
  const cartaz = criar('div', `cartaz ${evento.categoria}`);
  cartaz.append(criar('span', 'cartaz-titulo', evento.titulo));
  if (evento.cartaz) {
    const imagem = criar('img');
    imagem.src = evento.cartaz;
    imagem.alt = '';
    // Se a imagem falhar, fica à vista o cartaz simples.
    imagem.onerror = () => imagem.remove();
    cartaz.append(imagem);
  }
  return cartaz;
}

function preencherCategorias(select) {
  for (const [valor, nome] of Object.entries(CATEGORIAS)) {
    select.append(new Option(nome, valor));
  }
}

function mostrarAviso(texto, ligacao) {
  const aviso = criar(ligacao ? 'a' : 'div', 'aviso', texto);
  if (ligacao) aviso.href = ligacao;
  document.getElementById('avisos').append(aviso);
  setTimeout(() => aviso.remove(), 7000);
}

// ---------- Cabeçalho ----------

function mostrarCabecalho() {
  const cabecalho = document.getElementById('cabecalho');
  cabecalho.replaceChildren();

  const logo = criar('a', 'logo', 'UniHub');
  logo.href = 'index.html';
  const menu = criar('nav');
  cabecalho.append(logo, menu);

  function adicionarLink(texto, destino) {
    const link = criar('a', '', texto);
    link.href = destino;
    menu.append(link);
  }

  const sessao = lerSessao();
  if (!sessao) {
    adicionarLink('Entrar', 'entrar.html');
    return;
  }

  const { utilizador } = sessao;
  if (podePublicar(utilizador)) adicionarLink('Criar evento', 'criar.html');
  if (utilizador.papel === 'admin') adicionarLink('Validar', 'admin.html');
  menu.append(criar('span', 'nome', utilizador.nome));
  const botao = criar('button', 'botao-texto', 'Sair');
  botao.type = 'button';
  botao.onclick = sair;
  menu.append(botao);
}

// O papel pode ter mudado (ex.: organizador validado), por isso confirma-se na API.
async function atualizarSessao() {
  const sessao = lerSessao();
  if (!sessao) return;
  try {
    guardarSessao({ ...sessao, utilizador: await pedir('/auth/eu') });
  } catch {
    // Se a sessão expirou, o pedir() já a removeu.
  }
  mostrarCabecalho();
}

mostrarCabecalho();
const sessaoPronta = atualizarSessao();

// ---------- Tempo real ----------

const socket = io();
socket.on('novo-evento', (evento) => {
  mostrarAviso(`Novo evento: ${evento.titulo}`, `evento.html?id=${evento._id}`);
});
