const { Router } = require('express');
const autenticacion = require('../middleware/autenticacion');
const controller = require('../controllers/reporteController');

const router = Router();

router.get('/reportes/personas', autenticacion, controller.personas);

module.exports = router;