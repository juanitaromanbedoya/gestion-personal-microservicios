// Configura y expone la conexion a PostgreSQL (Supabase).
// El paquete "postgres" administra internamente un pool de conexiones.
const postgresModulo = require('postgres');
const postgres = postgresModulo.default || postgresModulo;
const environment = require('./environment');

// prepare: false es necesario para trabajar con el pooler de Supabase
const sql = postgres(environment.db.url, {
  prepare: false,
  max: 10
});

// Verifica que la conexion funcione. Se ejecuta al iniciar el servidor
// para mostrar un mensaje claro si las credenciales son incorrectas.
async function verificarConexion() {
  try {
    await sql`SELECT 1`;
    console.log('Conexion a PostgreSQL (Supabase) exitosa');
  } catch (error) {
    console.error('No fue posible conectar a la base de datos:', error.message);
  }
}

module.exports = { sql, verificarConexion };