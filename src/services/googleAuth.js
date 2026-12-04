import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { api, URLS } from './api';

// Enlace de retorno a la app. El servidor debe tener este mismo valor en APP_REDIRECT_URL.
//  - Expo Go:              exp://<IP-del-PC>:8081/--/auth
//  - Build de desarrollo:  gestionpersonal://auth   (scheme de app.json)
export const URL_RETORNO = Linking.createURL('auth');

// El servidor devuelve un código de un solo uso de 64 caracteres hexadecimales en ?codigo=
const FORMATO_CODIGO = /^[a-f0-9]{64}$/;

export class GoogleAuthError extends Error {
  constructor(mensaje, { cancelado = false } = {}) {
    super(mensaje);
    this.name = 'GoogleAuthError';
    this.cancelado = cancelado;
  }
}

/**
 * Paso 1 y 2: abre GET /api/auth/google en el navegador del sistema y espera
 * a que el servidor redirija a URL_RETORNO?codigo=... Devuelve el código.
 */
export async function obtenerCodigoGoogle() {
  const resultado = await WebBrowser.openAuthSessionAsync(`${URLS.auth}/api/auth/google`, URL_RETORNO);

  if (resultado.type !== 'success') {
    // 'cancel' o 'dismiss': la persona cerró el navegador. También pasa si el servidor
    // respondió con un error (por ejemplo, si se negó el permiso en Google) y luego se cerró.
    throw new GoogleAuthError('Cancelaste el ingreso con Google.', { cancelado: true });
  }

  const { queryParams } = Linking.parse(resultado.url);
  const codigo = typeof queryParams?.codigo === 'string' ? queryParams.codigo : null;
  if (!codigo || !FORMATO_CODIGO.test(codigo)) {
    throw new GoogleAuthError('Google no devolvió un código válido. Intenta de nuevo.');
  }
  return codigo;
}

/** Paso 3: POST /api/auth/oauth/token { codigo } → { token, tipo, cuenta } */
export function intercambiarCodigo(codigo) {
  return api.post('auth', '/api/auth/oauth/token', { codigo }, { auth: false });
}
