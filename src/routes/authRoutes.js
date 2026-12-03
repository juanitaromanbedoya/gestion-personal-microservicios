const { Router } = require('express');
const controller = require('../controllers/authController');
const { validarCon } = require('../middleware/validateInput');
const { validarRegistro, validarLogin, validarVerificacion, validarReenvio } = require('../utils/validators');

const router = Router();

router.post('/registro', validarCon(validarRegistro), controller.registrar);
router.post('/verificar', validarCon(validarVerificacion), controller.verificar);
router.post('/reenviar-verificacion', validarCon(validarReenvio), controller.reenviar);
router.post('/login', validarCon(validarLogin), controller.login);

module.exports = router;