const zona = document.getElementById('pendentes');

async function carregar() {
  await sessaoPronta;
  try {
    const pendentes = await pedir('/admin/organizadores-pendentes');
    if (pendentes.length === 0) {
      zona.replaceChildren(criar('p', '', 'Não há contas à espera de validação.'));
      return;
    }
    zona.replaceChildren(...pendentes.map(criarLinha));
  } catch (erro) {
    zona.replaceChildren(criar('p', 'erro', erro.message));
  }
}

function criarLinha(pessoa) {
  const linha = criar('div', 'caixa linha');
  const botao = criar('button', 'botao', 'Validar');
  botao.type = 'button';
  botao.onclick = async () => {
    botao.disabled = true;
    try {
      const resposta = await pedir(`/admin/organizadores/${pessoa._id}/validar`, 'PUT');
      mostrarAviso(resposta.mensagem);
      carregar();
    } catch (erro) {
      mostrarAviso(erro.message);
      botao.disabled = false;
    }
  };
  linha.append(criar('span', '', `${pessoa.nome} (${pessoa.email})`), botao);
  return linha;
}

carregar();
