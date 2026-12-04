// Patron Strategy: cada proveedor OAuth implementa la misma interfaz
// (nombre, construirUrlAutorizacion y obtenerPerfil). El servicio las usa sin saber cual es.
// Ademas actua como Adapter: el perfil de Google se convierte a un formato comun.
const environment = require('../config/environment');
const { crearError } = require('../utils/helpers');

const URL_AUTORIZACION = 'https://accounts.google.com/o/oauth2/v2/auth';
const URL_TOKEN = 'https://oauth2.googleapis.com/token';
const URL_PERFIL = 'https://openidconnect.googleapis.com/v1/userinfo';

class GoogleStrategy {
  get nombre() {
    return 'google';
  }

  get urlRetorno() {
    return `${environment.oauth.serviceUrl}/api/auth/google/callback`;
  }

  // Direccion de Google a la que se redirige a la persona
  construirUrlAutorizacion(state) {
    const parametros = new URLSearchParams({
      client_id: environment.google.clientId,
      redirect_uri: this.urlRetorno,
      response_type: 'code',
      scope: 'openid email profile',
      state
    });
    return `${URL_AUTORIZACION}?${parametros}`;
  }

  // Cambia el codigo de autorizacion por el perfil de la persona
  async obtenerPerfil(codigo) {
    const respuestaToken = await fetch(URL_TOKEN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: codigo,
        client_id: environment.google.clientId,
        client_secret: environment.google.clientSecret,
        redirect_uri: this.urlRetorno,
        grant_type: 'authorization_code'
      })
    });
    if (!respuestaToken.ok) {
      throw crearError('Google rechazo el codigo de autorizacion', 401);
    }
    const { access_token: accessToken } = await respuestaToken.json();

    const respuestaPerfil = await fetch(URL_PERFIL, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    if (!respuestaPerfil.ok) {
      throw crearError('No fue posible obtener el perfil de Google', 502);
    }
    const perfil = await respuestaPerfil.json();

    // Formato comun para todos los proveedores
    return {
      proveedorId: perfil.sub,
      correo: perfil.email,
      correoVerificado: perfil.email_verified === true,
      nombre: perfil.name || perfil.email
    };
  }
}

module.exports = GoogleStrategy;