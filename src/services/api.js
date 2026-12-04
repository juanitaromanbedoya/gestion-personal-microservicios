import { obtenerToken } from './tokenStorage';

// Direcciones base leídas del .env (Expo solo expone variables con prefijo EXPO_PUBLIC_).
const quitarBarraFinal = (url) => (url || '').replace(/\/+$/, '');

export const URLS = {
  auth: quitarBarraFinal(process.env.EXPO_PUBLIC_AUTH_URL),
  gestion: quitarBarraFinal(process.env.EXPO_PUBLIC_GESTION_URL),
  reportes: quitarBarraFinal(process.env.EXPO_PUBLIC_REPORTES_URL),
};

// Render (plan gratuito) puede tardar cerca de un minuto en despertar un servicio.
const TIEMPO_LIMITE_MS = 70000;

// Función que se llama cuando una petición con token recibe 401 (token vencido o inválido).
// La registra AuthContext para cerrar la sesión y volver al login.
let manejadorNoAutorizado = null;

export function setManejadorNoAutorizado(fn) {
  manejadorNoAutorizado = fn;
}

export class ApiError extends Error {
  constructor(mensaje, status, detalles = []) {
    super(mensaje);
    this.name = 'ApiError';
    this.status = status;
    this.detalles = detalles;
  }
}

async function leerCuerpo(respuesta) {
  const tipo = respuesta.headers.get('content-type') || '';
  if (tipo.includes('application/json')) {
    return respuesta.json();
  }
  const texto = await respuesta.text();
  return texto ? { mensaje: texto } : null;
}

/**
 * Núcleo común de todas las peticiones: URL del .env, token, tiempo límite, 401 y errores.
 * "leerExito" lee el cuerpo de una respuesta correcta (JSON o binario). Se ejecuta dentro
 * del tiempo límite, porque en un PDF la descarga del cuerpo también puede tardar.
 */
async function peticion(servicio, ruta, { method = 'GET', body, auth = true, accept = 'application/json' }, leerExito) {
  const base = URLS[servicio];
  if (!base) {
    throw new ApiError(`Falta la URL del servicio "${servicio}" en el archivo .env`, 0);
  }

  const headers = { Accept: accept };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let token = null;
  if (auth) {
    token = await obtenerToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TIEMPO_LIMITE_MS);

  try {
    const respuesta = await fetch(`${base}${ruta}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controlador.signal,
    });

    if (respuesta.status === 401 && token && manejadorNoAutorizado) {
      manejadorNoAutorizado();
    }

    if (!respuesta.ok) {
      // Formato común de errores del backend: { error, detalles }
      const datos = await leerCuerpo(respuesta).catch(() => null);
      throw new ApiError(
        datos?.error || `Error ${respuesta.status}`,
        respuesta.status,
        Array.isArray(datos?.detalles) ? datos.detalles : []
      );
    }

    return await leerExito(respuesta);
  } catch (e) {
    if (e instanceof ApiError) throw e;
    const mensaje =
      e.name === 'AbortError'
        ? 'El servidor no respondió a tiempo. Puede estar despertando (plan gratuito de Render): espera un momento y vuelve a intentarlo.'
        : 'No se pudo conectar con el servidor. Revisa tu conexión.';
    throw new ApiError(mensaje, 0);
  } finally {
    clearTimeout(temporizador);
  }
}

/**
 * Hace una petición JSON a uno de los servicios.
 * @param {'auth'|'gestion'|'reportes'} servicio
 * @param {string} ruta  por ejemplo '/api/auth/login'
 * @param {{ method?: string, body?: object, auth?: boolean }} opciones
 *   auth: si es true (por defecto) envía Authorization: Bearer <token>.
 */
export function request(servicio, ruta, opciones = {}) {
  return peticion(servicio, ruta, opciones, leerCuerpo);
}

/**
 * Descarga un archivo binario (por ejemplo, un PDF) con el token. Devuelve un ArrayBuffer.
 */
export function descargarBinario(servicio, ruta, { accept = 'application/octet-stream', ...opciones } = {}) {
  return peticion(servicio, ruta, { ...opciones, method: 'GET', accept }, (respuesta) => respuesta.arrayBuffer());
}

export const api = {
  get: (servicio, ruta, opciones) => request(servicio, ruta, { ...opciones, method: 'GET' }),
  post: (servicio, ruta, body, opciones) => request(servicio, ruta, { ...opciones, method: 'POST', body }),
  put: (servicio, ruta, body, opciones) => request(servicio, ruta, { ...opciones, method: 'PUT', body }),
  delete: (servicio, ruta, opciones) => request(servicio, ruta, { ...opciones, method: 'DELETE' }),
};
