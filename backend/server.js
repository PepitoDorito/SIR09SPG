const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const ligarBD = require('./config/db');
const criarDadosDemo = require('./scripts/dadosDemo');

const PORT = process.env.PORT || 3000;

// O Socket.IO usa o mesmo servidor HTTP que o Express.
const servidor = http.createServer(app);
const io = new Server(servidor);
// Os controllers vão buscar o io com req.app.get('io').
app.set('io', io);

async function arrancar() {
  if (!process.env.JWT_SECRET) {
    throw new Error('Falta JWT_SECRET. Vê o ficheiro .env.example.');
  }
  await ligarBD();
  if (process.env.CRIAR_DADOS_DEMO === 'true') await criarDadosDemo();
  servidor.listen(PORT, () => console.log(`UniHub em http://localhost:${PORT}`));
}

arrancar().catch((erro) => {
  console.error('Não foi possível arrancar:', erro.message);
  process.exit(1);
});
