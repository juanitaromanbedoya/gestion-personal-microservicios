// Capa de servicios: logica de negocio y persistencia de RedSocial.
// Los datos externos pasan primero por el modelo (sus setters validan) y las consultas
// se ejecutan con parametros enlazados ($1, $2...), nunca concatenando valores.
const { sql } = require('../config/database');
const RedSocial = require('../models/RedSocial');
const { crearError, registrarError } = require('../utils/helpers');

const SQL = Object.freeze({
  listar: 'SELECT * FROM personal_management.red_social ORDER BY nombre ASC',
  buscarPorId: 'SELECT * FROM personal_management.red_social WHERE id = $1',
  insertar: 'INSERT INTO personal_management.red_social (nombre, url) VALUES ($1, $2) RETURNING id',
  actualizar: 'UPDATE personal_management.red_social SET nombre = $1, url = $2 WHERE id = $3',
  // Si tiene perfiles sociales asociados, PostgreSQL rechaza el DELETE por la llave foranea
  // y el errorHandler traduce ese error a un HTTP 409.
  eliminar: 'DELETE FROM personal_management.red_social WHERE id = $1'
});

class RedSocialService {
  async listar() {
    try {
      const filas = await sql.unsafe(SQL.listar);
      return filas.map(fila => this.#mapearFila(fila));
    } catch (error) {
      registrarError('RedSocialService.listar', error);
      throw error;
    }
  }

  async crear(datos) {
    try {
      const entrada = datos ?? {};
      const redSocial = new RedSocial(null, entrada.nombre, entrada.url);
      redSocial.validarDatos();

      const filas = await sql.unsafe(SQL.insertar, [redSocial.nombre, redSocial.url]);
      redSocial.id = filas[0].id;

      return await this.#buscar(redSocial);
    } catch (error) {
      registrarError('RedSocialService.crear', error);
      throw error;
    }
  }

  async actualizar(id, datos) {
    try {
      const entrada = datos ?? {};
      const redSocial = new RedSocial(id, entrada.nombre, entrada.url);
      redSocial.validarIdentificador();
      redSocial.validarDatos();
      await this.#buscar(redSocial); // 404 si no existe

      await sql.unsafe(SQL.actualizar, [redSocial.nombre, redSocial.url, redSocial.id]);

      return await this.#buscar(redSocial);
    } catch (error) {
      registrarError('RedSocialService.actualizar', error);
      throw error;
    }
  }

  async eliminar(id) {
    try {
      const redSocial = new RedSocial(id);
      redSocial.validarIdentificador();
      await this.#buscar(redSocial); // 404 si no existe

      await sql.unsafe(SQL.eliminar, [redSocial.id]);
    } catch (error) {
      registrarError('RedSocialService.eliminar', error);
      throw error;
    }
  }

  async #buscar(redSocial) {
    const filas = await sql.unsafe(SQL.buscarPorId, [redSocial.id]);
    if (filas.length === 0) {
      throw crearError('Red social no encontrada', 404);
    }
    return this.#mapearFila(filas[0]);
  }

  #mapearFila(fila) {
    return new RedSocial(fila.id, fila.nombre, fila.url);
  }
}

module.exports = RedSocialService;