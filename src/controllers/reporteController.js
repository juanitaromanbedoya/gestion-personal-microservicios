const GestionService = require('../services/gestionService');
const ReportePdf = require('../services/reportePdf');
const ReporteFacade = require('../facades/reporteFacade');

const facade = new ReporteFacade(new GestionService(), new ReportePdf());

// GET /api/reportes/personas -> responde el archivo PDF
async function personas(req, res, next) {
  try {
    const { contenido, nombreArchivo } = await facade.generarReporte({
      token: req.token,
      correo: req.cuenta.correo
    });

    res.status(200).set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${nombreArchivo}"`,
      'Content-Length': contenido.length
    });
    res.send(contenido);
  } catch (error) {
    next(error);
  }
}

module.exports = { personas };