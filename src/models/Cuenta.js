// Clase de dominio de una cuenta de usuario (la que inicia sesion).
// Nunca expone la contrasena ni su hash: ni siquiera la guarda.
const { crearError } = require('../utils/helpers');

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class Cuenta {
  #id = null;
  #correo = null;
  #nombre = null;
  #verificada = false;

  constructor(id, correo, nombre, verificada = false) {
    if (id != null) this.id = id;
    if (correo != null) this.correo = correo;
    if (nombre != null) this.nombre = nombre;
    this.verificada = verificada;
  }

  get id() {
    return this.#id;
  }

  set id(value) {
    const numero = Number(value);
    if (!Number.isSafeInteger(numero) || numero < 1) {
      throw crearError('El campo id debe ser un entero positivo', 400);
    }
    this.#id = numero;
  }

  get correo() {
    return this.#correo;
  }

  // El correo se guarda sin espacios y en minusculas
  set correo(value) {
    if (typeof value !== 'string' || value.trim().length > 255 || !REGEX_CORREO.test(value.trim())) {
      throw crearError('El campo correo es obligatorio y debe tener un formato valido', 400);
    }
    this.#correo = value.trim().toLowerCase();
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(value) {
    if (typeof value !== 'string' || value.trim().length === 0 || value.trim().length > 100) {
      throw crearError('El campo nombre es obligatorio y no puede superar 100 caracteres', 400);
    }
    this.#nombre = value.trim();
  }

  get verificada() {
    return this.#verificada;
  }

  set verificada(value) {
    this.#verificada = value === true;
  }

  static desdeFila(fila) {
    return new Cuenta(fila.id, fila.correo, fila.nombre, fila.verificada);
  }

  toJSON() {
    return { id: this.#id, correo: this.#correo, nombre: this.#nombre, verificada: this.#verificada };
  }
}

module.exports = Cuenta;