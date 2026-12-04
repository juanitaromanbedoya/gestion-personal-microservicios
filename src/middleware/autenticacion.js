// Exige un JWT valido en el encabezado Authorization: Bearer <token>.
// Responde 401 si falta, es falso o ya expiro.
const jwt = require('jsonwebtoken');
const environment = require('../config/environment');
const { crearError } = require('../utils/helpers');

function autenticacion(req, res, next) {
  const [esquema, token] = (req.headers.authorization ?? '').split(' ');

  if (esquema !== 'Bearer' || !token) {
    return next(crearError('Token requerido', 401));
  }

  try {
    req.cuenta = jwt.verify(token, environment.jwt.secret, { algorithms: ['HS256'] });
    req.token = token;
    return next();
  } catch (error) {
    return next(crearError('Token invalido o expirado', 401));
  }
}

module.exports = autenticacion;