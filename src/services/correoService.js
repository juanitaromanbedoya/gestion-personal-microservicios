// Envio de correos con EmailJS, usado desde el backend con la clave privada.
// El codigo de verificacion nunca pasa por la app.
const emailjs = require('@emailjs/nodejs');
const environment = require('../config/environment');
const { crearError } = require('../utils/helpers');

class CorreoService {
  async enviarCodigoVerificacion({ correo, nombre, codigo }) {
    try {
      await emailjs.send(
        environment.emailjs.serviceId,
        environment.emailjs.templateId,
        { to_email: correo, nombre, codigo },
        {
          publicKey: environment.emailjs.publicKey,
          privateKey: environment.emailjs.privateKey
        }
      );
    } catch (error) {
      // EmailJS responde con un objeto {status, text}, no con un Error normal
      console.error('[CorreoService.enviarCodigoVerificacion]', error?.status, error?.text ?? error?.message);
      throw crearError('No fue posible enviar el correo de verificacion', 502);
    }
  }
}

module.exports = CorreoService;