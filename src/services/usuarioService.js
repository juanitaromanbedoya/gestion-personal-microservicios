// Capa de servicios: logica de negocio y persistencia de Usuario.
// Para el detalle completo coordina a TelefonoService y PerfilSocialService.
// Los datos externos pasan primero por el modelo (sus setters validan) y las consultas
// se ejecutan con parametros enlazados ($1, $2...), nunca concatenando valores.
const { sql } = require('../config/database');
const Usuario = require('../models/Usuario');
const { crearError, idDeReferencia, registrarError } = require('../utils/helpers');

const SQL = Object.freeze({
  listarActivos: 'SELECT * FROM personal_management.usuario WHERE estado = 1 ORDER BY id DESC',
  buscarPorId: 'SELECT * FROM personal_management.usuario WHERE id = $1',
  insertar:
    'INSERT INTO personal_management.usuario (primer_nombre, segundo_nombre, primer_apellido, ' +
    'segundo_apellido, fecha_nacimiento, edad, ciudad_domicilio, estado) ' +
    'VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id',
  // El estado no se toca aqui: solo cambia con el borrado logico (actualizarEstado)
  actualizarDatos:
    'UPDATE personal_management.usuario SET primer_nombre = $1, segundo_nombre = $2, ' +
    'primer_apellido = $3, segundo_apellido = $4, fecha_nacimiento = $5, edad = $6, ' +
    'ciudad_domicilio = $7 WHERE id = $8',
  // Borrado logico: telefono y perfil_social referencian a usuario
  actualizarEstado: 'UPDATE personal_management.usuario SET estado = $1 WHERE id = $2'
});

class UsuarioService {
  #telefonoService;
  #perfilSocialService;

  constructor(telefonoService, perfilSocialService) {
    this.#telefonoService = telefonoService;
    this.#perfilSocialService = perfilSocialService;
  }

  // Lista todos los usuarios activos, sin cargar sus relaciones (vista resumen)
  async listar() {
    try {
      const filas = await sql.unsafe(SQL.listarActivos);
      return filas.map(fila => this.#mapearFila(fila));
    } catch (error) {
      registrarError('UsuarioService.listar', error);
      throw error;
    }
  }

    // Todas las personas activas con sus telefonos y perfiles sociales (para el reporte).
  // Son 3 consultas en total, sin importar cuantas personas haya.
  async listarCompleto() {
    try {
      const usuarios = await this.listar();
      const telefonos = await this.#telefonoService.listar();
      const perfiles = await this.#perfilSocialService.listar();

      const porId = new Map(usuarios.map(usuario => [usuario.id, usuario]));
      telefonos.forEach(telefono => porId.get(idDeReferencia(telefono.usuario))?.agregarTelefono(telefono));
      perfiles.forEach(perfil => porId.get(idDeReferencia(perfil.usuario))?.agregarPerfilSocial(perfil));

      return usuarios;
    } catch (error) {
      registrarError('UsuarioService.listarCompleto', error);
      throw error;
    }
  }

  // Detalle completo de un usuario, incluyendo sus telefonos y perfiles sociales
  async obtenerDetalle(id) {
    try {
      const consulta = new Usuario(id);
      consulta.validarIdentificador();

      const usuario = await this.#buscar(consulta);

      const telefonos = await this.#telefonoService.listarPorUsuario(usuario.id);
      telefonos.forEach(telefono => {
        telefono.usuario = usuario;
        usuario.agregarTelefono(telefono);
      });

      const perfiles = await this.#perfilSocialService.listarPorUsuario(usuario.id);
      perfiles.forEach(perfil => {
        perfil.usuario = usuario;
        usuario.agregarPerfilSocial(perfil);
      });

      return usuario;
    } catch (error) {
      registrarError('UsuarioService.obtenerDetalle', error);
      throw error;
    }
  }

  // La edad la calcula el propio objeto a partir de la fecha de nacimiento
  async crear(datos) {
    try {
      const entrada = datos ?? {};
      const usuario = new Usuario(
        null,
        entrada.primerNombre,
        entrada.segundoNombre,
        entrada.primerApellido,
        entrada.segundoApellido,
        entrada.fechaNacimiento,
        entrada.ciudadDomicilio,
        1
      );
      usuario.validarDatos();

      const filas = await sql.unsafe(SQL.insertar, [
        usuario.primerNombre,
        usuario.segundoNombre,
        usuario.primerApellido,
        usuario.segundoApellido,
        usuario.fechaNacimiento,
        usuario.edad,
        usuario.ciudadDomicilio,
        usuario.estado
      ]);
      usuario.id = filas[0].id;

      return await this.obtenerDetalle(usuario.id);
    } catch (error) {
      registrarError('UsuarioService.crear', error);
      throw error;
    }
  }

  async actualizar(id, datos) {
    try {
      const entrada = datos ?? {};
      const usuario = new Usuario(
        id,
        entrada.primerNombre,
        entrada.segundoNombre,
        entrada.primerApellido,
        entrada.segundoApellido,
        entrada.fechaNacimiento,
        entrada.ciudadDomicilio
      );
      usuario.validarIdentificador();
      usuario.validarDatos();
      await this.#buscar(usuario); // 404 si no existe

      await sql.unsafe(SQL.actualizarDatos, [
        usuario.primerNombre,
        usuario.segundoNombre,
        usuario.primerApellido,
        usuario.segundoApellido,
        usuario.fechaNacimiento,
        usuario.edad,
        usuario.ciudadDomicilio,
        usuario.id
      ]);

      return await this.obtenerDetalle(usuario.id);
    } catch (error) {
      registrarError('UsuarioService.actualizar', error);
      throw error;
    }
  }

  // "Elimina" un usuario mediante borrado logico (estado = 0)
  async eliminar(id) {
    try {
      const consulta = new Usuario(id);
      consulta.validarIdentificador();

      const usuario = await this.#buscar(consulta);
      usuario.estado = 0;

      await sql.unsafe(SQL.actualizarEstado, [usuario.estado, usuario.id]);
    } catch (error) {
      registrarError('UsuarioService.eliminar', error);
      throw error;
    }
  }

  async #buscar(usuario) {
    const filas = await sql.unsafe(SQL.buscarPorId, [usuario.id]);
    if (filas.length === 0) {
      throw crearError('Usuario no encontrado', 404);
    }
    return this.#mapearFila(filas[0]);
  }

  // Convierte una fila de la tabla usuario (snake_case) en una instancia de Usuario.
  // La columna edad no se lee: el objeto la calcula.
  // PostgreSQL entrega la fecha como Date a medianoche UTC; se pasa a texto aaaa-mm-dd
  // para que no se corra un dia por la zona horaria.
  #mapearFila(fila) {
    const fechaNacimiento =
      fila.fecha_nacimiento instanceof Date
        ? fila.fecha_nacimiento.toISOString().slice(0, 10)
        : fila.fecha_nacimiento;

    return new Usuario(
      fila.id,
      fila.primer_nombre,
      fila.segundo_nombre,
      fila.primer_apellido,
      fila.segundo_apellido,
      fechaNacimiento,
      fila.ciudad_domicilio,
      fila.estado
    );
  }
}

module.exports = UsuarioService;