// Funciones de seguridad: hash de contrasenas con sal y codigos de verificacion.
const crypto = require('crypto');
const { promisify } = require('util');

const scrypt = promisify(crypto.scrypt);

// Devuelve "sal:hash". La sal es aleatoria y distinta para cada contrasena.
async function hashPassword(password) {
  const sal = crypto.randomBytes(16).toString('hex');
  const derivada = await scrypt(password, sal, 64);
  return `${sal}:${derivada.toString('hex')}`;
}

// Compara en tiempo constante para no filtrar informacion por el tiempo de respuesta.
async function verificarPassword(password, almacenado) {
  if (!almacenado) {
    return false;
  }
  const [sal, hashGuardado] = almacenado.split(':');
  if (!sal || !hashGuardado) {
    return false;
  }
  const derivada = await scrypt(password, sal, 64);
  const guardado = Buffer.from(hashGuardado, 'hex');
  return guardado.length === derivada.length && crypto.timingSafeEqual(guardado, derivada);
}

// Codigo numerico de 6 digitos, generado con un aleatorio criptografico
function generarCodigo() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, '0');
}

// Los codigos nunca se guardan en claro: solo su hash SHA-256
function hashCodigo(codigo) {
  return crypto.createHash('sha256').update(String(codigo)).digest('hex');
}

// Texto aleatorio (para el state de OAuth y los codigos de un solo uso)
function generarAleatorio(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

module.exports = { hashPassword, verificarPassword, generarCodigo, hashCodigo, generarAleatorio };