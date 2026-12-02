// Capa de servicios: logica de negocio y persistencia de Telefono.
// Los datos externos pasan primero por el modelo (sus setters validan) y las consultas
// se ejecutan con parametros enlazados ($1, $2...), nunca concatenando valores.
const { sql } = require('../config/database');
const Telefono = require('../models/Telefono');
const { crearError, idDeReferencia, registrarError } = require('../utils/helpers');

const SQL = Object.freeze({
  listar: 'SELECT * FROM personal_management.telefono ORDER BY id DESC',
  listarPorUsuario: 'SELECT * FROM personal_management.telefono WHERE usuario_id = $1 ORDER BY id DESC',
  buscarPorId: 'SELECT * FROM personal_management.telefono WHERE id = $1',
  insertar:
    'INSERT INTO personal_management.telefono (numero_telefono, tipo_telefono, usuario_id, activo) ' +
    'VALUES ($1, $2, $3, $4) RETURNING id',
  // El usuario dueno del telefono no se modifica
  actualizar:
    'UPDATE personal_management.telefono SET numero_telefono = $1, tipo_telefono = $2, activo = $3 WHERE id = $4',
  eliminar: 'DELETE FROM personal_management.telefono WHERE id = $1'
});

class TelefonoService {
  async listar() {
    try {
      const filas = await sql.unsafe(SQL.listar);
      return filas.map(fila => this.#mapearFila(fila));
    } catch (error) {
      registrarError('TelefonoService.listar', error);
      throw error;
    }
  }

  async listarPorUsuario(usuarioId) {
    try {
      const filtro = new Telefono(null, null, null, usuarioId);
      filtro.validarUsuario();

      const filas = await sql.unsafe(SQL.listarPorUsuario, [idDeReferencia(filtro.usuario)]);
      return filas.map(fila => this.#mapearFila(fila));
    } catch (error) {
      registrarError('TelefonoService.listarPorUsuario', error);
      throw error;
    }
  }

  // Si el usuarioId no existe, PostgreSQL rechaza el INSERT por la llave foranea
  // y el errorHandler traduce ese error a un HTTP 400.
  async crear(datos) {
    try {
      const entrada = datos ?? {};
      const telefono = new Telefono(
        null,
        entrada.numeroTelefono,
        entrada.tipoTelefono,
        entrada.usuarioId,
        entrada.activo ?? 1
      );
      telefono.validarDatos();

      const filas = await sql.unsafe(SQL.insertar, [
        telefono.numeroTelefono,
        telefono.tipoTelefono,
        idDeReferencia(telefono.usuario),
        telefono.activo
      ]);
      telefono.id = filas[0].id;

      return await this.#buscar(telefono);
    } catch (error) {
      registrarError('TelefonoService.crear', error);
      throw error;
    }
  }

  async actualizar(id, datos) {
    try {
      const entrada = datos ?? {};
      const telefono = new Telefono(
        id,
        entrada.numeroTelefono,
        entrada.tipoTelefono,
        entrada.usuarioId,
        entrada.activo ?? 1
      );
      telefono.validarIdentificador();
      telefono.validarDatos();
      await this.#buscar(telefono); // 404 si no existe

      await sql.unsafe(SQL.actualizar, [
        telefono.numeroTelefono,
        telefono.tipoTelefono,
        telefono.activo,
        telefono.id
      ]);

      return await this.#buscar(telefono);
    } catch (error) {
      registrarError('TelefonoService.actualizar', error);
      throw error;
    }
  }

  async eliminar(id) {
    try {
      const telefono = new Telefono(id);
      telefono.validarIdentificador();
      await this.#buscar(telefono); // 404 si no existe

      await sql.unsafe(SQL.eliminar, [telefono.id]);
    } catch (error) {
      registrarError('TelefonoService.eliminar', error);
      throw error;
    }
  }

  async #buscar(telefono) {
    const filas = await sql.unsafe(SQL.buscarPorId, [telefono.id]);
    if (filas.length === 0) {
      throw crearError('Telefono no encontrado', 404);
    }
    return this.#mapearFila(filas[0]);
  }

  #mapearFila(fila) {
    return new Telefono(fila.id, fila.numero_telefono, fila.tipo_telefono, fila.usuario_id, fila.activo);
  }
}

module.exports = TelefonoService;