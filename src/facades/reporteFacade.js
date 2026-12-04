// Patron Facade: una sola puerta de entrada (generarReporte) que oculta los pasos internos:
// pedir los datos a gestion, organizarlos y dibujar el PDF.
const { crearError, registrarError } = require('../utils/helpers');

class ReporteFacade {
  #gestion;
  #pdf;

  constructor(gestionService, reportePdf) {
    this.#gestion = gestionService;
    this.#pdf = reportePdf;
  }

  async generarReporte({ token, correo }) {
    try {
      const personas = await this.#gestion.obtenerPersonas(token);

      const ahora = new Date();
      const generadoEn = ahora.toLocaleString('es-CO', { timeZone: 'America/Bogota' });
      const contenido = await this.#pdf.generar({ personas, correo, generadoEn });

      const fecha = ahora.toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
      return { contenido, nombreArchivo: `reporte_personas_${fecha}.pdf` };
    } catch (error) {
      registrarError('ReporteFacade.generarReporte', error);
      throw error.statusCode ? error : crearError('No fue posible generar el reporte', 500);
    }
  }
}

module.exports = ReporteFacade;