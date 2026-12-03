// Carga las variables de entorno definidas en el archivo .env
// y las expone de forma centralizada para el resto de la aplicacion.
require('dotenv').config();

const environment = {
  db: {
    url: process.env.DATABASE_URL
  },
  server: {
    port: Number(process.env.PORT) || 3001
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '2h'
  },
  cors: {
    origin: (process.env.CORS_ORIGIN || 'http://localhost:8000,http://127.0.0.1:8000')
      .split(',')
      .map(origen => origen.trim())
  }
};

module.exports = environment;