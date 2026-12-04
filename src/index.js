const app = require('./config/app');
const environment = require('./config/environment');

const PUERTO = environment.server.port;

app.listen(PUERTO, () => {
  console.log(`Servidor escuchando en http://localhost:${PUERTO}`);
});