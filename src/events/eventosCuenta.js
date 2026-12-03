// Patron Observer: quien registra una cuenta anuncia un evento y los observadores
// suscritos reaccionan, sin que el emisor conozca a quien envia el correo.
// Se exporta una unica instancia (compartida por todo el servicio).
class EventosCuenta {
  #observadores = new Map();

  // Suscribe una funcion que se ejecutara cada vez que ocurra el evento
  suscribir(evento, observador) {
    const lista = this.#observadores.get(evento) ?? [];
    lista.push(observador);
    this.#observadores.set(evento, lista);
  }

  // Avisa a todos los observadores. Un fallo en uno no detiene a los demas ni al emisor:
  // se devuelve el resultado de cada uno para que el emisor sepa que paso.
  async notificar(evento, datos) {
    const resultados = [];
    for (const observador of this.#observadores.get(evento) ?? []) {
      try {
        await observador(datos);
        resultados.push({ exito: true });
      } catch (error) {
        resultados.push({ exito: false, error });
      }
    }
    return resultados;
  }
}

module.exports = new EventosCuenta();