// Emite el JWT con el que los tres servicios reconocen a la cuenta.
const jwt = require('jsonwebtoken');
const environment = require('../config/environment');

class TokenService {
  // Mismo tipo de token para correo, Google y Facebook: id de la cuenta, correo y vencimiento
  firmar(cuenta) {
    return jwt.sign({ sub: String(cuenta.id), correo: cuenta.correo }, environment.jwt.secret, {
      algorithm: 'HS256',
      expiresIn: environment.jwt.expiresIn
    });
  }
}

module.exports = TokenService;