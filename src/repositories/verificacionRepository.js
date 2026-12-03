// Patron Repository: aisla el acceso a los codigos de verificacion del correo.
// El vencimiento se calcula y se compara en la base de datos, para no depender
// del reloj del servidor.
const { sql } = require('../config/database');

const SQL = Object.freeze({
  // Al reenviar, los codigos anteriores quedan anulados
  anularPendientes:
    'UPDATE authentication.verificacion SET usado = TRUE WHERE cuenta_id = $1 AND usado = FALSE',
  crear:
    'INSERT INTO authentication.verificacion (cuenta_id, codigo_hash, expira_en) ' +
    "VALUES ($1, $2, NOW() + ($3::int * INTERVAL '1 minute'))",
  buscarVigente:
    'SELECT id, codigo_hash, intentos, (expira_en < NOW()) AS vencido ' +
    'FROM authentication.verificacion WHERE cuenta_id = $1 AND usado = FALSE ORDER BY id DESC LIMIT 1',
  sumarIntento: 'UPDATE authentication.verificacion SET intentos = intentos + 1 WHERE id = $1 RETURNING intentos',
  marcarUsada: 'UPDATE authentication.verificacion SET usado = TRUE WHERE id = $1'
});

class VerificacionRepository {
  async anularPendientes(cuentaId) {
    await sql.unsafe(SQL.anularPendientes, [cuentaId]);
  }

  async crear(cuentaId, codigoHash, minutosVigencia) {
    await sql.unsafe(SQL.crear, [cuentaId, codigoHash, minutosVigencia]);
  }

  async buscarVigente(cuentaId) {
    const filas = await sql.unsafe(SQL.buscarVigente, [cuentaId]);
    return filas[0] ?? null;
  }

  async sumarIntento(id) {
    const filas = await sql.unsafe(SQL.sumarIntento, [id]);
    return filas[0].intentos;
  }

  async marcarUsada(id) {
    await sql.unsafe(SQL.marcarUsada, [id]);
  }
}

module.exports = VerificacionRepository;