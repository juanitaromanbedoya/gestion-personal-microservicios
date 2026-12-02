// Configuracion principal de la aplicacion Express: middlewares globales,
// montaje de rutas y manejo de errores. No inicia el servidor (ver src/index.js).
const express = require('express');
const cors = require('cors');
const environment = require('./environment');
const rutas = require('../routes');
const errorHandler = require('../middleware/errorHandler');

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

// Ruta de verificacion rapida
app.get('/', (req, res) => {
  res.json({ mensaje: 'Servicio de gestion de personal funcionando correctamente' });
});

app.use('/api', rutas);

app.use((req, res) => {
  res.status(404).json({ error: 'Recurso no encontrado' });
});

app.use(errorHandler);

module.exports = app;