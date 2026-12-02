// Capa de servicios: logica de negocio y persistencia de PerfilSocial (relacion N:M Usuario <-> RedSocial).
// PERFIL_SOCIAL es una tabla intermedia con llave primaria compuesta (red_social_id, usuario_id).
// Los datos externos pasan primero por el modelo (sus setters validan) y las consultas
// se ejecutan con parametros enlazados ($1, $2...), nunca concatenando valores.
const { sql } = require('../config/database');
const PerfilSocial = require('../models/PerfilSocial');
const RedSocial = require('../models/RedSocial');
const Usuario = require('../models/Usuario');
const { crearError, idDeReferencia, registrarError } = require('../utils/helpers');

// Consulta base con JOIN para traer, junto al perfil, el nombre de la red social
// y el nombre del usuario. Los alias van entre comillas para conservar las mayusculas.
const SELECT_CON_JOIN =
  'SELECT ps.red_social_id AS "redSocialId", ps.usuario_id AS "usuarioId", ps.url_perfil AS "urlPerfil", ' +
  'rs.nombre AS "redSocialNombre", rs.url AS "redSocialUrl", ' +
  'u.primer_nombre AS "usuarioPrimerNombre", u.primer_apellido AS "usuarioPrimerApellido" ' +
  'FROM personal_management.perfil_social ps ' +
  'INNER JOIN personal_management.red_social rs ON rs.id = ps.red_social_id ' +
  'INNER JOIN personal_management.usuario u ON u.id = ps.usuario_id';

const SQL = Object.freeze({
  listar: SELECT_CON_JOIN + ' ORDER BY ps.usuario_id DESC',
  listarPorUsuario: SELECT_CON_JOIN + ' WHERE ps.usuario_id = $1',
  buscarPorIds: SELECT_CON_JOIN + ' WHERE ps.red_social_id = $1 AND ps.usuario_id = $2',
  insertar:
    'INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil) VALUES ($1, $2, $3)',
  // La llave compuesta no cambia: solo se actualiza la url
  actualizar:
    'UPDATE personal_management.perfil_social SET url_perfil = $1 WHERE red_social_id = $2 AND usuario_id = $3',
  eliminar: 'DELETE FROM personal_management.perfil_social WHERE red_social_id = $1 AND usuario_id = $2'
});

class PerfilSocialService {
  async listar() {
    try {
      const filas = await sql.unsafe(SQL.listar);
      return filas.map(fila => this.#mapearFila(fila));
    } catch (error) {
      registrarError('PerfilSocialService.listar', error);
      throw error;
    }
  }

  async listarPorUsuario(usuarioId) {
    try {
      const filtro = new PerfilSocial(null, usuarioId);
      filtro.validarUsuario();

      const filas = await sql.unsafe(SQL.listarPorUsuario, [idDeReferencia(filtro.usuario)]);
      return filas.map(fila => this.#mapearFila(fila));
    } catch (error) {
      registrarError('PerfilSocialService.listarPorUsuario', error);
      throw error;
    }
  }

  // Si redSocialId o usuarioId no existen, o si ya existe ese mismo par, el errorHandler
  // traduce el error de PostgreSQL al codigo HTTP correspondiente (400 o 409).
  async crear(datos) {
    try {
      const entrada = datos ?? {};
      const perfil = new PerfilSocial(entrada.redSocialId, entrada.usuarioId, entrada.urlPerfil);
      perfil.validarIdentificador();

      await sql.unsafe(SQL.insertar, [
        idDeReferencia(perfil.redSocial),
        idDeReferencia(perfil.usuario),
        perfil.urlPerfil
      ]);

      return await this.#buscar(perfil);
    } catch (error) {
      registrarError('PerfilSocialService.crear', error);
      throw error;
    }
  }

  async actualizar(redSocialId, usuarioId, urlPerfil) {
    try {
      const perfil = new PerfilSocial(redSocialId, usuarioId, urlPerfil);
      perfil.validarIdentificador();
      await this.#buscar(perfil); // 404 si no existe

      await sql.unsafe(SQL.actualizar, [
        perfil.urlPerfil,
        idDeReferencia(perfil.redSocial),
        idDeReferencia(perfil.usuario)
      ]);

      return await this.#buscar(perfil);
    } catch (error) {
      registrarError('PerfilSocialService.actualizar', error);
      throw error;
    }
  }

  async eliminar(redSocialId, usuarioId) {
    try {
      const perfil = new PerfilSocial(redSocialId, usuarioId);
      perfil.validarIdentificador();
      await this.#buscar(perfil); // 404 si no existe

      await sql.unsafe(SQL.eliminar, [idDeReferencia(perfil.redSocial), idDeReferencia(perfil.usuario)]);
    } catch (error) {
      registrarError('PerfilSocialService.eliminar', error);
      throw error;
    }
  }

  async #buscar(perfil) {
    const filas = await sql.unsafe(SQL.buscarPorIds, [
      idDeReferencia(perfil.redSocial),
      idDeReferencia(perfil.usuario)
    ]);
    if (filas.length === 0) {
      throw crearError('Perfil social no encontrado', 404);
    }
    return this.#mapearFila(filas[0]);
  }

  #mapearFila(fila) {
    const redSocial = new RedSocial(fila.redSocialId, fila.redSocialNombre, fila.redSocialUrl);
    const usuario = new Usuario(fila.usuarioId, fila.usuarioPrimerNombre, null, fila.usuarioPrimerApellido);

    return new PerfilSocial(redSocial, usuario, fila.urlPerfil);
  }
}

module.exports = PerfilSocialService;