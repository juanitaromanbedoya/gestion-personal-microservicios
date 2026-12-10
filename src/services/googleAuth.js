import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { api, URLS } from './api';

// Enlace de retorno a la app en el celular. Se envía al servidor en ?redirect= y es el
// mismo que se espera al volver, para que coincidan:
//  - Expo Go:  exp://<IP-del-PC>:8081/--/auth
//  - APK:      gestionpersonal://auth   (scheme de app.json)
export const URL_RETORNO = Linking.createURL('auth');

// Si Render tarda en despertar, la verificación previa no debe trabar el ingreso.
const TIEMPO_VERIFICACION_MS = 70000;

// El servidor devuelve un código de un solo uso de 64 caracteres hexadecimales en ?codigo=
const FORMATO_CODIGO = /^[a-f0-9]{64}$/;

// Tiempo que se sigue esperando el enlace de retorno después de que el navegador se cierra.
const ESPERA_RETORNO_MS = 6000;
const INTERVALO_URL_INICIAL_MS = 500;

export class GoogleAuthError extends Error {
  constructor(mensaje, { cancelado = false, redireccionNoPermitida = false } = {}) {
    super(mensaje);
    this.name = 'GoogleAuthError';
    this.cancelado = cancelado;
    this.redireccionNoPermitida = redireccionNoPermitida;
  }
}

// ---------------------------------------------------------------------------
// Inicio del flujo: GET /api/auth/google?redirect=<enlace de retorno>
//
// El servidor solo acepta enlaces de su lista permitida; si no, responde 400 con JSON en
// lugar de redirigir a Google. Como ese 400 se vería como texto suelto dentro del
// navegador, primero se hace la misma petición con fetch para detectarlo y mostrar un
// mensaje claro. Cualquier otra respuesta (o un fallo de red/CORS) deja seguir el flujo.
// ---------------------------------------------------------------------------

export function urlInicioGoogle(retorno) {
  return `${URLS.auth}/api/auth/google?redirect=${encodeURIComponent(retorno)}`;
}

async function verificarRetornoPermitido(retorno) {
  const control = new AbortController();
  const limite = setTimeout(() => control.abort(), TIEMPO_VERIFICACION_MS);
  let respuesta;
  try {
    // 'manual': en web no sigue la redirección a Google (evita CORS); en el celular se ignora.
    respuesta = await fetch(urlInicioGoogle(retorno), { redirect: 'manual', signal: control.signal });
  } catch {
    return; // sin respuesta legible: el navegador mostrará lo que pase
  } finally {
    clearTimeout(limite);
  }
  if (respuesta.status === 400) {
    throw new GoogleAuthError(
      `El servidor no permite volver a esta dirección: ${retorno}. ` +
        (retorno.startsWith('exp://')
          ? 'En Expo Go, el celular y el computador deben estar en la misma red local (sin --tunnel).'
          : 'Revisa que la app se abra desde una dirección permitida por el servidor.'),
      { redireccionNoPermitida: true }
    );
  }
}

// ---------------------------------------------------------------------------
// Recepción del código.
//
// En Android, openAuthSessionAsync hace competir dos promesas: "la app volvió a primer
// plano" (→ dismiss) y "llegó el evento url" (→ success). En Expo Go el cambio de AppState
// suele llegar primero, la librería responde dismiss y quita su listener, y el código se
// pierde. Por eso la app escucha el evento url por su cuenta, desde antes de abrir el
// navegador, y también revisa Linking.getInitialURL() (por si Expo Go reabrió la app con
// el enlace de retorno).
//
// Cada código se entrega una sola vez (sirve una sola vez en el servidor).
// ---------------------------------------------------------------------------

const codigosTomados = new Set();
let entregarAlFlujo = null; // resuelve el flujo de ingreso en curso, si lo hay
let entregarSinFlujo = null; // para códigos que llegan sin un flujo esperando (lo registra AuthContext)

function codigoDeUrl(url) {
  if (typeof url !== 'string' || !url.includes('codigo=')) return null;
  try {
    const { queryParams } = Linking.parse(url);
    const codigo = queryParams?.codigo;
    return typeof codigo === 'string' && FORMATO_CODIGO.test(codigo) ? codigo : null;
  } catch {
    return null;
  }
}

// Devuelve el código de la URL solo la primera vez que se ve.
function tomarCodigo(url) {
  const codigo = codigoDeUrl(url);
  if (!codigo || codigosTomados.has(codigo)) return null;
  codigosTomados.add(codigo);
  return codigo;
}

function recibirUrl(url) {
  const codigo = tomarCodigo(url);
  if (!codigo) return;
  if (entregarAlFlujo) entregarAlFlujo(codigo);
  else if (entregarSinFlujo) entregarSinFlujo(codigo);
}

/**
 * Escucha durante toda la vida de la app los enlaces de retorno de Google.
 * "alRecibirSinFlujo" se llama con el código si este llega cuando no hay un ingreso
 * en curso (por ejemplo, tarde o después de que Expo Go reabrió la app).
 * Devuelve una función para dejar de escuchar.
 */
export function escucharRetornoGoogle(alRecibirSinFlujo) {
  entregarSinFlujo = alRecibirSinFlujo;
  const suscripcion = Linking.addEventListener('url', ({ url }) => recibirUrl(url));
  return () => {
    suscripcion.remove();
    if (entregarSinFlujo === alRecibirSinFlujo) entregarSinFlujo = null;
  };
}

/** Código pendiente en la URL con la que se abrió la app (o null). Se entrega una sola vez. */
export async function tomarCodigoDeUrlInicial() {
  return tomarCodigo(await Linking.getInitialURL().catch(() => null));
}

// Espera hasta "ms" a que llegue un código (evento url o URL inicial). Devuelve null si no llega.
function esperarCodigo(codigoPromesa, ms) {
  return new Promise((resolve) => {
    let terminado = false;
    const terminar = (codigo) => {
      if (terminado) return;
      terminado = true;
      clearTimeout(limite);
      clearInterval(sondeo);
      resolve(codigo);
    };
    const limite = setTimeout(() => terminar(null), ms);
    const sondeo = setInterval(async () => {
      const codigo = await tomarCodigoDeUrlInicial();
      if (codigo) terminar(codigo);
    }, INTERVALO_URL_INICIAL_MS);
    codigoPromesa.then(terminar);
  });
}

/**
 * Paso 1 y 2: abre GET /api/auth/google en el navegador del sistema y espera
 * a que el servidor redirija a URL_RETORNO?codigo=... Devuelve el código.
 */
export async function obtenerCodigoGoogle() {
  await verificarRetornoPermitido(URL_RETORNO);

  // La URL inicial previa al ingreso no debe confundirse con un código nuevo.
  await tomarCodigoDeUrlInicial();

  // El receptor queda listo antes de abrir el navegador, para no perder el evento url.
  const codigoPromesa = new Promise((resolve) => {
    entregarAlFlujo = resolve;
  });

  try {
    const resultado = await WebBrowser.openAuthSessionAsync(urlInicioGoogle(URL_RETORNO), URL_RETORNO);

    let codigo = null;
    if (resultado.type === 'success') {
      // Puede que el listener propio ya lo haya tomado; en ese caso llega por codigoPromesa.
      codigo = tomarCodigo(resultado.url) ?? (await esperarCodigo(codigoPromesa, 1000));
      if (!codigo && !codigoDeUrl(resultado.url)) {
        throw new GoogleAuthError('Google no devolvió un código válido. Intenta de nuevo.');
      }
    } else {
      // 'cancel' o 'dismiss': en Android/Expo Go el código puede llegar justo después.
      codigo = await esperarCodigo(codigoPromesa, ESPERA_RETORNO_MS);
    }

    if (!codigo) {
      // La persona cerró el navegador. También pasa si el servidor respondió con un error
      // (por ejemplo, si se negó el permiso en Google) y luego se cerró.
      throw new GoogleAuthError('Cancelaste el ingreso con Google.', { cancelado: true });
    }
    return codigo;
  } finally {
    entregarAlFlujo = null;
  }
}

// ---------------------------------------------------------------------------
// Solo web: el navegador va a Google en la MISMA pestaña (sin ventanas emergentes) y el
// backend vuelve a <origen>/auth?codigo=... (por ejemplo http://localhost:8000/auth),
// donde la ruta app/auth.js canjea el código.
// ---------------------------------------------------------------------------

export async function abrirGoogleEnEstaPestana() {
  const retorno = `${window.location.origin}/auth`;
  await verificarRetornoPermitido(retorno);
  window.location.assign(urlInicioGoogle(retorno));
}

export function esCodigoValido(codigo) {
  return typeof codigo === 'string' && FORMATO_CODIGO.test(codigo);
}

/** Paso 3: POST /api/auth/oauth/token { codigo } → { token, tipo, cuenta } */
export function intercambiarCodigo(codigo) {
  return api.post('auth', '/api/auth/oauth/token', { codigo }, { auth: false });
}
