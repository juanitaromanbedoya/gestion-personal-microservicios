// Direcciones de regreso a la app despues de OAuth y su transporte dentro del state.
// Solo se redirige a direcciones de una lista permitida: si se aceptara cualquier valor,
// alguien podria armar un enlace que entregue el codigo de un solo uso a su propio sitio
// (open redirect).
const environment = require('../config/environment');

// Expo Go en la red local: exp://IP-privada:puerto/--/auth (la IP cambia en cada red)
const PATRON_EXPO_GO =
  /^exp:\/\/(10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+):\d{2,5}\/--\/auth$/;

// La columna authentication.oauth_state.state es VARCHAR(100)
const LARGO_MAXIMO_STATE = 100;
const SEPARADOR = '.';

function direccionesExactas() {
  const { appRedirectUrl, redirectUrlsPermitidas } = environment.oauth;
  return appRedirectUrl ? [...redirectUrlsPermitidas, appRedirectUrl] : redirectUrlsPermitidas;
}

function esRedireccionPermitida(direccion) {
  return (
    typeof direccion === 'string' &&
    (direccionesExactas().includes(direccion) || PATRON_EXPO_GO.test(direccion))
  );
}

// state = token aleatorio, o token + "." + base64url(direccion).
// El state completo se guarda en la base de datos, asi que la direccion no se puede alterar.
function codificarState(token, direccion) {
  if (direccion === undefined) {
    return token;
  }
  return token + SEPARADOR + Buffer.from(direccion, 'utf8').toString('base64url');
}

// Devuelve la direccion guardada en el state, o null si no trae ninguna
function decodificarState(state) {
  const posicion = state.indexOf(SEPARADOR);
  if (posicion === -1) {
    return null;
  }
  return Buffer.from(state.slice(posicion + 1), 'base64url').toString('utf8');
}

// Agrega ?codigo=... (o &codigo=... si la direccion ya tiene parametros)
function agregarCodigo(direccion, codigo) {
  const destino = new URL(direccion);
  destino.searchParams.set('codigo', codigo);
  return destino.toString();
}

module.exports = {
  LARGO_MAXIMO_STATE,
  esRedireccionPermitida,
  codificarState,
  decodificarState,
  agregarCodigo
};
