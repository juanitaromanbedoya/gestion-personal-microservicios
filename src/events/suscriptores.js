// Suscribe los observadores al evento. El registro no sabe quien envia el correo.
const eventosCuenta = require('./eventosCuenta');
const CorreoService = require('../services/correoService');

const correoService = new CorreoService();

eventosCuenta.suscribir('verificacion-solicitada', datos => correoService.enviarCodigoVerificacion(datos));