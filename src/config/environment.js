require('dotenv').config();

const environment = {
  server: {
    port: Number(process.env.PORT) || 3002
  },
  jwt: {
    secret: process.env.JWT_SECRET
  },
  gestion: {
    // Direccion publica del servicio de gestion de personal
    url: process.env.GESTION_URL
  },
  cors: {
    origin: (process.env.CORS_ORIGIN || 'http://localhost:8000,http://127.0.0.1:8000')
      .split(',')
      .map(origen => origen.trim())
  }
};

module.exports = environment;