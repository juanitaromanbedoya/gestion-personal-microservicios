// Cliente del microservicio de gestion de personal. Reenvia el token del usuario.
// Reportes nunca consulta la base de datos: pide todo por HTTPS.
const environment = require('../config/environment');
const { crearError } = require('../utils/helpers');
const { conReintentos } = require('../utils/reintentos');

// Un servicio gratuito de Render dormido tarda cerca de un minuto en despertar
const TIEMPO_MAXIMO_MS = 45000;

class GestionService {
  constructor() {
    this.obtenerPersonas = conReintentos(this.#pedirPersonas.bind(this), { intentos: 2, esperaMs: 2000 });
  }

  async #pedirPersonas(token) {
    if (!environment.gestion.url) {
      throw crearError('El servicio no esta configurado correctamente', 500);
    }

    const control = new AbortController();
    const temporizador = setTimeout(() => control.abort(), TIEMPO_MAXIMO_MS);
    let respuesta;

    try {
      respuesta = await fetch(`${environment.gestion.url}/api/usuarios/completo`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        signal: control.signal
      });
    } catch (error) {
      throw crearError('El servicio de gestion de personal no responde', 503);
    } finally {
      clearTimeout(temporizador);
    }

    if (respuesta.status === 401) {
      throw crearError('El servicio de gestion de personal rechazo el token', 401);
    }
    if (!respuesta.ok) {
      throw crearError('El servicio de gestion de personal respondio con un error', 502);
    }

    let personas;
    try {
      personas = await respuesta.json();
    } catch (error) {
      throw crearError('Respuesta invalida del servicio de gestion de personal', 502);
    }
    if (!Array.isArray(personas)) {
      throw crearError('Respuesta invalida del servicio de gestion de personal', 502);
    }
    return personas;
  }
}

module.exports = GestionService;