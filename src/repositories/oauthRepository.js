// Patron Repository: acceso a los state y a los codigos de un solo uso de OAuth.
// Se guardan en la base de datos (no en memoria) porque el servicio puede reiniciarse.
const { sql } = require('../config/database');

const SQL = Object.freeze({
  guardarState:
    'INSERT INTO authentication.oauth_state (state, proveedor, expira_en) ' +
    "VALUES ($1, $2, NOW() + ($3::int * INTERVAL '1 minute'))",
  // Se borra al consumirlo: un state solo sirve una vez
  consumirState:
    'DELETE FROM authentication.oauth_state ' +
    'WHERE state = $1 AND proveedor = $2 AND expira_en > NOW() RETURNING state',
  limpiarVencidos: 'DELETE FROM authentication.oauth_state WHERE expira_en < NOW()',
  guardarCodigo:
    'INSERT INTO authentication.oauth_codigo (codigo_hash, cuenta_id, expira_en) ' +
    "VALUES ($1, $2, NOW() + ($3::int * INTERVAL '1 minute'))",
  // Marca como usado y devuelve la cuenta, todo en una sola operacion
  consumirCodigo:
    'UPDATE authentication.oauth_codigo SET usado = TRUE ' +
    'WHERE codigo_hash = $1 AND usado = FALSE AND expira_en > NOW() RETURNING cuenta_id'
});

class OAuthRepository {
  async guardarState(state, proveedor, minutos) {
    await sql.unsafe(SQL.guardarState, [state, proveedor, minutos]);
  }

  async consumirState(state, proveedor) {
    const filas = await sql.unsafe(SQL.consumirState, [state, proveedor]);
    return filas.length > 0;
  }

  async limpiarVencidos() {
    await sql.unsafe(SQL.limpiarVencidos);
  }

  async guardarCodigo(codigoHash, cuentaId, minutos) {
    await sql.unsafe(SQL.guardarCodigo, [codigoHash, cuentaId, minutos]);
  }

  async consumirCodigo(codigoHash) {
    const filas = await sql.unsafe(SQL.consumirCodigo, [codigoHash]);
    return filas[0]?.cuenta_id ?? null;
  }
}

module.exports = OAuthRepository;