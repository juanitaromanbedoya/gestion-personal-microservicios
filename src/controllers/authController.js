// Controlador de autenticacion: interpreta la peticion, delega en el service y arma la respuesta.
const AuthService = require('../services/authService');
const CuentaRepository = require('../repositories/cuentaRepository');
const VerificacionRepository = require('../repositories/verificacionRepository');
const TokenService = require('../services/tokenService');

const authService = new AuthService(new CuentaRepository(), new VerificacionRepository(), new TokenService());

// POST /api/auth/registro
async function registrar(req, res, next) {
  try {
    const { cuenta, correoEnviado } = await authService.registrar(req.body);
    res.status(201).json({
      mensaje: correoEnviado
        ? 'Cuenta creada. Revisa tu correo para verificarla'
        : 'Cuenta creada, pero no fue posible enviar el correo. Solicita el reenvio de la verificacion',
      correoEnviado,
      cuenta: cuenta.toJSON()
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/verificar
async function verificar(req, res, next) {
  try {
    await authService.verificar(req.body);
    res.status(200).json({ mensaje: 'Cuenta verificada correctamente' });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/reenviar-verificacion
async function reenviar(req, res, next) {
  try {
    await authService.reenviar(req.body);
    res.status(200).json({ mensaje: 'Si la cuenta existe y no esta verificada, enviamos un nuevo codigo' });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { token, cuenta } = await authService.login(req.body);
    res.status(200).json({ token, tipo: 'Bearer', cuenta: cuenta.toJSON() });
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/perfil -> datos de la cuenta que inicio sesion (requiere token)
async function perfil(req, res, next) {
  try {
    const cuenta = await authService.obtenerPerfil(Number(req.cuenta.sub));
    res.status(200).json(cuenta.toJSON());
  } catch (error) {
    next(error);
  }
}

module.exports = { registrar, verificar, reenviar, login, perfil };