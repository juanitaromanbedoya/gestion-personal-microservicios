// Patron Decorator: agrega reintentos a cualquier funcion asincrona sin modificarla.
function conReintentos(funcion, { intentos = 2, esperaMs = 2000 } = {}) {
  return async (...argumentos) => {
    let ultimoError;
    for (let intento = 1; intento <= intentos; intento++) {
      try {
        return await funcion(...argumentos);
      } catch (error) {
        ultimoError = error;
        // Solo se reintenta cuando el servicio no responde, no cuando rechaza la peticion
        if (error.statusCode !== 503 || intento === intentos) {
          break;
        }
        await new Promise(resolver => setTimeout(resolver, esperaMs));
      }
    }
    throw ultimoError;
  };
}

module.exports = { conReintentos };