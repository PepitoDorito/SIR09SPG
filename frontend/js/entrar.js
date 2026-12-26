function ligarFormulario(idFormulario, caminho, lerDados) {
  const form = document.getElementById(idFormulario);
  const erro = form.querySelector('.erro');
  const botao = form.querySelector('button');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    erro.textContent = '';
    botao.disabled = true;
    try {
      const sessao = await pedir(caminho, 'POST', lerDados(new FormData(form)));
      guardarSessao(sessao);
      const voltar = new URLSearchParams(location.search).get('voltar');
      location.href = voltar ? `evento.html?id=${encodeURIComponent(voltar)}` : 'index.html';
    } catch (falha) {
      erro.textContent = falha.message;
      botao.disabled = false;
    }
  });
}

ligarFormulario('form-entrar', '/auth/entrar', (dados) => ({
  email: dados.get('email'),
  password: dados.get('password'),
}));

ligarFormulario('form-registar', '/auth/registar', (dados) => ({
  nome: dados.get('nome'),
  email: dados.get('email'),
  password: dados.get('password'),
  querOrganizar: dados.get('querOrganizar') === 'on',
}));
