// Configuracion principal de la aplicacion Express.
const express = require('express');
const cors = require('cors');
const environment = require('./environment');
const rutas = require('../routes');
const errorHandler = require('../middleware/errorHandler');
const autenticar = require('../middleware/autenticacion');

const app = express();

app.use(
  cors({
    origin: environment.cors.origin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

app.use(express.json());

// Ruta publica para verificar el funcionamiento del servicio
app.get('/', (req, res) => {
  res.json({
    mensaje: 'Servicio de gestion de personal funcionando correctamente'
  });
});

// Protege todas las rutas de gestion mediante JWT
app.use('/api', autenticar, rutas);

// Manejo de rutas inexistentes
app.use((req, res) => {
  res.status(404).json({ error: 'Recurso no encontrado' });
});

// Manejo centralizado de errores
app.use(errorHandler);

module.exports = app;