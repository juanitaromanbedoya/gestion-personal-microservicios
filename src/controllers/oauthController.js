// Controlador del ingreso con proveedores OAuth.
const OAuthService = require('../services/oauthService');
const CuentaRepository = require('../repositories/cuentaRepository');
const OAuthRepository = require('../repositories/oauthRepository');
const TokenService = require('../services/tokenService');
const GoogleStrategy = require('../strategies/googleStrategy');
const { crearError } = require('../utils/helpers');

const oauthService = new OAuthService(
  new CuentaRepository(),
  new OAuthRepository(),
  new TokenService(),
  [new GoogleStrategy()]
);

// GET /api/auth/{proveedor}?redirect=... -> redirige al proveedor.
// redirect es opcional y debe estar en la lista permitida (si no, 400 sin redirigir)
function iniciar(proveedor) {
  return async (req, res, next) => {
    try {
      const { redirect } = req.query;
      if (redirect !== undefined && typeof redirect !== 'string') {
        throw crearError('La direccion de regreso (redirect) no esta permitida', 400);
      }
      res.redirect(await oauthService.iniciar(proveedor, redirect));
    } catch (error) {
      next(error);
    }
  };
}

// GET /api/auth/{proveedor}/callback -> regresa a la app con un codigo de un solo uso
function callback(proveedor) {
  return async (req, res, next) => {
    try {
      res.redirect(await oauthService.completar(proveedor, req.query));
    } catch (error) {
      next(error);
    }
  };
}

// POST /api/auth/oauth/token -> cambia el codigo por el JWT
async function intercambiar(req, res, next) {
  try {
    const { token, cuenta } = await oauthService.intercambiarCodigo((req.body ?? {}).codigo);
    res.status(200).json({ token, tipo: 'Bearer', cuenta: cuenta.toJSON() });
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/oauth/resultado -> muestra el codigo recibido, para probar sin la app
function resultado(req, res, next) {
  const codigo = req.query.codigo;
  if (typeof codigo !== 'string' || !/^[a-f0-9]{64}$/.test(codigo)) {
    return next(crearError('No se recibio un codigo valido', 400));
  }
  res
    .status(200)
    .type('html')
    .send(
      '<!doctype html><html lang="es"><meta charset="utf-8"><title>Ingreso completado</title>' +
        '<body style="font-family:sans-serif;max-width:640px;margin:40px auto;padding:0 16px">' +
        '<h1>Ingreso completado</h1>' +
        '<p>Copia este codigo y cambialo por el token con <b>POST /api/auth/oauth/token</b>. ' +
        'Vence en 5 minutos y solo sirve una vez.</p>' +
        `<pre style="word-break:break-all;white-space:pre-wrap;background:#eee;padding:12px">${codigo}</pre>` +
        '</body></html>'
    );
}

module.exports = { iniciar, callback, intercambiar, resultado };