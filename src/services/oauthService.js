// Logica del ingreso con proveedores OAuth 2.0 (Authorization Code).
// Usa el patron Strategy: no sabe si habla con Google o con Facebook.
const Cuenta = require('../models/Cuenta');
const environment = require('../config/environment');
const { generarAleatorio, hashCodigo } = require('../utils/crypto');
const { crearError, registrarError } = require('../utils/helpers');
const {
  LARGO_MAXIMO_STATE,
  esRedireccionPermitida,
  codificarState,
  decodificarState,
  agregarCodigo
} = require('../utils/redireccion');

const MINUTOS_STATE = 10;
const MINUTOS_CODIGO = 5;

class OAuthService {
  #estrategias = new Map();
  #cuentas;
  #oauth;
  #tokens;

  constructor(cuentaRepository, oauthRepository, tokenService, estrategias) {
    this.#cuentas = cuentaRepository;
    this.#oauth = oauthRepository;
    this.#tokens = tokenService;
    estrategias.forEach(estrategia => this.#estrategias.set(estrategia.nombre, estrategia));
  }

  #estrategia(nombre) {
    const estrategia = this.#estrategias.get(nombre);
    if (!estrategia) {
      throw crearError('Proveedor no soportado', 404);
    }
    return estrategia;
  }

  // Paso 1: genera el state y devuelve la direccion del proveedor.
  // redireccion (opcional) es la direccion de la app a la que se regresa; sin ella se usa APP_REDIRECT_URL.
  async iniciar(nombreProveedor, redireccion) {
    try {
      const estrategia = this.#estrategia(nombreProveedor);

      let state;
      if (redireccion === undefined) {
        state = generarAleatorio(24);
      } else {
        if (!esRedireccionPermitida(redireccion)) {
          throw crearError('La direccion de regreso (redirect) no esta permitida', 400);
        }
        // Token mas corto para que la direccion quepa en la columna del state
        state = codificarState(generarAleatorio(16), redireccion);
        if (state.length > LARGO_MAXIMO_STATE) {
          throw crearError('La direccion de regreso (redirect) es demasiado larga', 400);
        }
      }

      await this.#oauth.limpiarVencidos();
      await this.#oauth.guardarState(state, estrategia.nombre, MINUTOS_STATE);
      return estrategia.construirUrlAutorizacion(state);
    } catch (error) {
      registrarError('OAuthService.iniciar', error);
      throw error;
    }
  }

  // Paso 2: el proveedor regresa a la persona. Se valida el state, se obtiene el perfil,
  // se crea o vincula la cuenta y se devuelve la direccion de la app con un codigo de un solo uso.
  async completar(nombreProveedor, consulta) {
    try {
      const estrategia = this.#estrategia(nombreProveedor);
      const datos = consulta ?? {};

      if (datos.error) {
        throw crearError('El inicio de sesion fue cancelado o rechazado', 400);
      }
      if (typeof datos.state !== 'string' || typeof datos.code !== 'string') {
        throw crearError('Respuesta del proveedor incompleta', 400);
      }
      if (!(await this.#oauth.consumirState(datos.state, estrategia.nombre))) {
        throw crearError('El parametro state es invalido o vencio', 400);
      }

      // La direccion viaja dentro del state ya consumido; se vuelve a validar por si cambio la lista
      const redireccionState = decodificarState(datos.state);
      if (redireccionState !== null && !esRedireccionPermitida(redireccionState)) {
        throw crearError('La direccion de regreso (redirect) no esta permitida', 400);
      }
      const redireccion = redireccionState ?? environment.oauth.appRedirectUrl;

      let perfil;
      try {
        perfil = await estrategia.obtenerPerfil(datos.code);
      } catch (error) {
        if (error.statusCode) {
          throw error;
        }
        throw crearError('No fue posible comunicarse con el proveedor', 502);
      }

      if (!perfil.correo || !perfil.correoVerificado) {
        throw crearError('El proveedor no entrego un correo verificado', 400);
      }

      const cuenta = await this.#resolverCuenta(estrategia.nombre, perfil);

      const codigo = generarAleatorio(32);
      await this.#oauth.guardarCodigo(hashCodigo(codigo), cuenta.id, MINUTOS_CODIGO);

      // El JWT nunca viaja en la URL: solo el codigo de un solo uso
      return agregarCodigo(redireccion, codigo);
    } catch (error) {
      registrarError('OAuthService.completar', error);
      throw error;
    }
  }

  // Paso 3: la app cambia el codigo de un solo uso por el JWT
  async intercambiarCodigo(codigo) {
    try {
      const invalido = () => crearError('Codigo invalido, ya usado o vencido', 401);
      if (typeof codigo !== 'string' || !/^[a-f0-9]{64}$/.test(codigo)) {
        throw invalido();
      }

      const cuentaId = await this.#oauth.consumirCodigo(hashCodigo(codigo));
      if (!cuentaId) {
        throw invalido();
      }

      const cuenta = Cuenta.desdeFila(await this.#cuentas.buscarPorId(cuentaId));
      return { token: this.#tokens.firmar(cuenta), cuenta };
    } catch (error) {
      registrarError('OAuthService.intercambiarCodigo', error);
      throw error;
    }
  }

  // Una sola cuenta por correo: reutiliza la identidad, vincula a la cuenta existente o crea una nueva
  async #resolverCuenta(proveedor, perfil) {
    const correo = perfil.correo.trim().toLowerCase();

    const identidad = await this.#cuentas.buscarIdentidad(proveedor, perfil.proveedorId);
    if (identidad) {
      return await this.#cuentas.buscarPorId(identidad.cuenta_id);
    }

    const existente = await this.#cuentas.buscarPorCorreo(correo);
    if (existente) {
      // Si no estaba verificada, se anula su contrasena para que nadie se apropie de un correo ajeno
      if (!existente.verificada) {
        await this.#cuentas.anularPassword(existente.id);
        await this.#cuentas.marcarVerificada(existente.id);
      }
      await this.#cuentas.vincularIdentidad(existente.id, proveedor, perfil.proveedorId);
      return existente;
    }

    const nueva = await this.#cuentas.crear({
      correo,
      nombre: String(perfil.nombre).slice(0, 100),
      passwordHash: null,
      verificada: true
    });
    await this.#cuentas.vincularIdentidad(nueva.id, proveedor, perfil.proveedorId);
    return nueva;
  }
}

module.exports = OAuthService;