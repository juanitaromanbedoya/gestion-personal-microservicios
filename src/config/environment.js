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
    emailjs: {
    serviceId: process.env.EMAILJS_SERVICE_ID,
    templateId: process.env.EMAILJS_TEMPLATE_ID,
    publicKey: process.env.EMAILJS_PUBLIC_KEY,
    privateKey: process.env.EMAILJS_PRIVATE_KEY
  },
    google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET
  },
  oauth: {
    serviceUrl: process.env.SERVICE_URL,
    appRedirectUrl: process.env.APP_REDIRECT_URL,
    // Direcciones de regreso exactas que se aceptan en ?redirect= (separadas por coma)
    redirectUrlsPermitidas: (process.env.APP_REDIRECT_URLS_PERMITIDAS || '')
      .split(',')
      .map(direccion => direccion.trim())
      .filter(direccion => direccion.length > 0)
  },
  cors: {
    origin: (process.env.CORS_ORIGIN || 'http://localhost:8000,http://127.0.0.1:8000')
      .split(',')
      .map(origen => origen.trim())
  }
};

module.exports = environment;