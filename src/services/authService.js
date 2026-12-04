// Logica de negocio de la autenticacion con correo: registro, verificacion y login.
const Cuenta = require('../models/Cuenta');
const eventosCuenta = require('../events/eventosCuenta');
const { hashPassword, verificarPassword, generarCodigo, hashCodigo } = require('../utils/crypto');
const { crearError, registrarError } = require('../utils/helpers');

const MINUTOS_VIGENCIA_CODIGO = 15;
const MAX_INTENTOS = 5;
// Hash falso para que el login tarde lo mismo exista o no el correo
const HASH_FALSO = `${'00'.repeat(16)}:${'00'.repeat(64)}`;

const normalizarCorreo = correo => String(correo).trim().toLowerCase();

class AuthService {
  #cuentas;
  #verificaciones;
  #tokens;

  constructor(cuentaRepository, verificacionRepository, tokenService) {
    this.#cuentas = cuentaRepository;
    this.#verificaciones = verificacionRepository;
    this.#tokens = tokenService;
  }

  // Crea la cuenta (pendiente de verificacion) y pide el envio del codigo
  async registrar(datos) {
    try {
      const entrada = datos ?? {};
      const cuenta = new Cuenta(null, entrada.correo, entrada.nombre); // valida correo y nombre

      if (await this.#cuentas.buscarPorCorreo(cuenta.correo)) {
        throw crearError('El correo ya esta registrado', 409);
      }

      const passwordHash = await hashPassword(entrada.password);
      const fila = await this.#cuentas.crear({
        correo: cuenta.correo,
        nombre: cuenta.nombre,
        passwordHash,
        verificada: false
      });

      const creada = Cuenta.desdeFila(fila);
      const correoEnviado = await this.#emitirVerificacion(creada);
      return { cuenta: creada, correoEnviado };
    } catch (error) {
      registrarError('AuthService.registrar', error);
      throw error;
    }
  }

  // Comprueba el codigo: vigente, de un solo uso y con maximo 5 intentos
  async verificar(datos) {
    try {
      const entrada = datos ?? {};
      const invalido = () => crearError('Codigo invalido, ya usado o vencido', 400);

      const fila = await this.#cuentas.buscarPorCorreo(normalizarCorreo(entrada.correo));
      if (!fila) {
        throw invalido();
      }

      const vigente = await this.#verificaciones.buscarVigente(fila.id);
      if (!vigente || vigente.vencido) {
        throw invalido();
      }
      if (vigente.intentos >= MAX_INTENTOS) {
        throw crearError('Se superó el numero de intentos: solicita un nuevo codigo', 400);
      }

      if (hashCodigo(String(entrada.codigo).trim()) !== vigente.codigo_hash) {
        await this.#verificaciones.sumarIntento(vigente.id);
        throw crearError('Codigo incorrecto', 400);
      }

      await this.#verificaciones.marcarUsada(vigente.id);
      await this.#cuentas.marcarVerificada(fila.id);
    } catch (error) {
      registrarError('AuthService.verificar', error);
      throw error;
    }
  }

  // Reenvia el codigo; el nuevo anula al anterior. Responde igual exista o no la cuenta,
  // para no revelar que correos estan registrados.
  async reenviar(datos) {
    try {
      const entrada = datos ?? {};
      const fila = await this.#cuentas.buscarPorCorreo(normalizarCorreo(entrada.correo));
      if (fila && !fila.verificada) {
        await this.#emitirVerificacion(Cuenta.desdeFila(fila));
      }
    } catch (error) {
      registrarError('AuthService.reenviar', error);
      throw error;
    }
  }

  // 401 con el mismo mensaje para correo inexistente o clave errada; 403 si no esta verificada
  async login(datos) {
    try {
      const entrada = datos ?? {};
      const fila = await this.#cuentas.buscarPorCorreo(normalizarCorreo(entrada.correo));
      const claveCorrecta = await verificarPassword(entrada.password, fila?.password_hash ?? HASH_FALSO);

      if (!fila || !claveCorrecta) {
        throw crearError('Credenciales incorrectas', 401);
      }
      if (!fila.verificada) {
        throw crearError('La cuenta no esta verificada', 403);
      }

      const cuenta = Cuenta.desdeFila(fila);
      return { token: this.#tokens.firmar(cuenta), cuenta };
    } catch (error) {
      registrarError('AuthService.login', error);
      throw error;
    }
  }
    // Datos de la cuenta del token, sin contrasena ni informacion sensible
  async obtenerPerfil(cuentaId) {
    try {
      const fila = await this.#cuentas.buscarPorId(cuentaId);
      if (!fila) {
        throw crearError('Cuenta no encontrada', 404);
      }
      return Cuenta.desdeFila(fila);
    } catch (error) {
      registrarError('AuthService.obtenerPerfil', error);
      throw error;
    }
  }

  // Genera un codigo nuevo, guarda solo su hash y avisa a los observadores.
  // Si el correo falla, la cuenta queda creada y se puede pedir el reenvio.
  async #emitirVerificacion(cuenta) {
    await this.#verificaciones.anularPendientes(cuenta.id);

    const codigo = generarCodigo();
    await this.#verificaciones.crear(cuenta.id, hashCodigo(codigo), MINUTOS_VIGENCIA_CODIGO);

    const resultados = await eventosCuenta.notificar('verificacion-solicitada', {
      correo: cuenta.correo,
      nombre: cuenta.nombre,
      codigo
    });
    return resultados.every(resultado => resultado.exito);
  }
}

module.exports = AuthService;