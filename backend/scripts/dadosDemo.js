// Contas e eventos de DEMONSTRAÇÃO, para quem avalia o protótipo.
// Só corre com CRIAR_DADOS_DEMO=true e nunca apaga nem altera o que já existe.
const bcrypt = require('bcryptjs');
const Utilizador = require('../models/Utilizador');
const Evento = require('../models/Evento');

const PASSWORD_DEMO = 'unihub-demo';

const CONTAS = [
  { nome: 'Estudante Demo', email: 'estudante@unihub.test', papel: 'estudante' },
  { nome: 'Núcleo Demo', email: 'organizador@unihub.test', papel: 'organizador', organizadorValidado: true },
  { nome: 'Administração Demo', email: 'admin@unihub.test', papel: 'admin' },
];

const EVENTOS = [
  { dias: 3, hora: 18, titulo: 'Torneio de futsal entre cursos', categoria: 'desporto', local: 'Pavilhão desportivo', preco: 2, requerInscricao: true, descricao: 'Equipas de cinco, com jogos de 20 minutos. Inscreve-te e juntamos-te a uma equipa.' },
  { dias: 5, hora: 14, titulo: 'Workshop de Git e GitHub', categoria: 'academico', local: 'ESTG', requerInscricao: true, descricao: 'Branches, Pull Requests e conflitos, com exercícios práticos. Traz o teu portátil.' },
  { dias: 8, hora: 21, titulo: 'Noite de cinema', categoria: 'cultural', local: 'ESE, auditório', descricao: 'Sessão aberta a todas as escolas, com conversa no fim.' },
  { dias: 10, hora: 22, titulo: 'Festa de regresso às aulas', categoria: 'noite', local: 'Centro de Viana do Castelo', preco: 5, descricao: 'Música ao vivo e DJ.' },
  { dias: 13, hora: 12, titulo: 'Almoço comunitário', categoria: 'social', local: 'Cantina', preco: 3, descricao: 'Cada pessoa traz uma sobremesa para partilhar.' },
  { dias: 17, hora: 10, titulo: 'Caminhada a Santa Luzia', categoria: 'desporto', local: 'Santa Luzia, Viana do Castelo', descricao: 'Percurso fácil. Leva água e calçado confortável.' },
  { dias: 22, hora: 15, titulo: 'Conversa sobre estágios', categoria: 'academico', local: 'ESTG', descricao: 'Antigos alunos falam sobre como encontraram o primeiro estágio.' },
];

function daquiA(dias, hora) {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  data.setHours(hora, 0, 0, 0);
  return data;
}

async function criarDadosDemo() {
  for (const conta of CONTAS) {
    if (!(await Utilizador.exists({ email: conta.email }))) {
      await Utilizador.create({ ...conta, passwordHash: await bcrypt.hash(PASSWORD_DEMO, 10) });
    }
  }

  if (await Evento.exists({})) return;
  const organizador = await Utilizador.findOne({ email: 'organizador@unihub.test' });
  await Evento.create(
    EVENTOS.map(({ dias, hora, ...evento }) => ({ ...evento, dataInicio: daquiA(dias, hora), organizador: organizador._id }))
  );
  console.log('Dados de demonstração criados.');
}

module.exports = criarDadosDemo;
