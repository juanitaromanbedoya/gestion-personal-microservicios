// Punto de entrada: arranca el servidor HTTP y verifica la conexion a la base de datos.
const app = require('./config/app');
const environment = require('./config/environment');
const { verificarConexion } = require('./config/database');

const PUERTO = environment.server.port;

app.listen(PUERTO, async () => {
  console.log(`Servidor escuchando en http://localhost:${PUERTO}`);
  await verificarConexion();
});