// Middleware centralizado de manejo de errores. Express lo reconoce porque
// recibe 4 parametros (err, req, res, next) y se registra al final de app.js.
// Aqui se traducen los errores conocidos (de negocio o de PostgreSQL) a codigos HTTP.
function errorHandler(err, req, res, next) {
  console.error('Error capturado:', err);

  // Errores de negocio lanzados por los services (ya traen su propio statusCode)
  if (err.statusCode) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  // Errores tipicos de PostgreSQL (codigos SQLSTATE)
  switch (err.code) {
    case '23503':
      // Violacion de llave foranea: puede ocurrir al crear o al eliminar
      if (err.detail && err.detail.includes('is still referenced')) {
        return res
          .status(409)
          .json({ error: 'No se puede eliminar: el registro esta relacionado con otros datos' });
      }
      return res
        .status(400)
        .json({ error: 'La referencia indicada no existe (llave foranea invalida)' });

    case '23505':
      // Violacion de llave unica o llave primaria duplicada
      return res.status(409).json({ error: 'El registro ya existe (llave duplicada)' });

    case '23502':
      // Se intento guardar NULL en una columna obligatoria
      return res.status(400).json({ error: 'Falta un dato obligatorio' });

    case '22P02':
      // Valor con formato invalido (por ejemplo, texto donde se esperaba un numero)
      return res.status(400).json({ error: 'Formato de dato invalido' });

    default:
      // Cualquier otro error no controlado se responde como error interno
      return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

module.exports = errorHandler;