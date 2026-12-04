const { Router } = require('express');
const controller = require('../controllers/authController');
const { validarCon } = require('../middleware/validateInput');
const oauth = require('../controllers/oauthController');
const autenticacion = require('../middleware/autenticacion');
const { validarRegistro, validarLogin, validarVerificacion, validarReenvio } = require('../utils/validators');

const router = Router();

router.post('/registro', validarCon(validarRegistro), controller.registrar);
router.post('/verificar', validarCon(validarVerificacion), controller.verificar);
router.post('/reenviar-verificacion', validarCon(validarReenvio), controller.reenviar);
router.post('/login', validarCon(validarLogin), controller.login);
router.get('/google', oauth.iniciar('google'));
router.get('/google/callback', oauth.callback('google'));
router.post('/oauth/token', oauth.intercambiar);
router.get('/oauth/resultado', oauth.resultado);
router.get('/perfil', autenticacion, controller.perfil);

module.exports = router;