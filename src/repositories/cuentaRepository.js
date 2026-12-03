// Patron Repository: aisla el acceso a las tablas de cuentas e identidades.
// Los servicios piden datos a este repositorio y nunca escriben SQL.
const { sql } = require('../config/database');

const SQL = Object.freeze({
  buscarPorCorreo: 'SELECT * FROM authentication.cuenta WHERE correo = $1',
  buscarPorId: 'SELECT * FROM authentication.cuenta WHERE id = $1',
  insertar:
    'INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificada) ' +
    'VALUES ($1, $2, $3, $4) RETURNING *',
  marcarVerificada: 'UPDATE authentication.cuenta SET verificada = TRUE WHERE id = $1',
  anularPassword: 'UPDATE authentication.cuenta SET password_hash = NULL WHERE id = $1',
  buscarIdentidad:
    'SELECT cuenta_id FROM authentication.identidad_proveedor WHERE proveedor = $1 AND proveedor_id = $2',
  insertarIdentidad:
    'INSERT INTO authentication.identidad_proveedor (cuenta_id, proveedor, proveedor_id) VALUES ($1, $2, $3)'
});

class CuentaRepository {
  async buscarPorCorreo(correo) {
    const filas = await sql.unsafe(SQL.buscarPorCorreo, [correo]);
    return filas[0] ?? null;
  }

  async buscarPorId(id) {
    const filas = await sql.unsafe(SQL.buscarPorId, [id]);
    return filas[0] ?? null;
  }

  async crear({ correo, nombre, passwordHash, verificada = false }) {
    const filas = await sql.unsafe(SQL.insertar, [correo, nombre, passwordHash, verificada]);
    return filas[0];
  }

  async marcarVerificada(id) {
    await sql.unsafe(SQL.marcarVerificada, [id]);
  }

  async anularPassword(id) {
    await sql.unsafe(SQL.anularPassword, [id]);
  }

  async buscarIdentidad(proveedor, proveedorId) {
    const filas = await sql.unsafe(SQL.buscarIdentidad, [proveedor, proveedorId]);
    return filas[0] ?? null;
  }

  async vincularIdentidad(cuentaId, proveedor, proveedorId) {
    await sql.unsafe(SQL.insertarIdentidad, [cuentaId, proveedor, proveedorId]);
  }
}

module.exports = CuentaRepository;