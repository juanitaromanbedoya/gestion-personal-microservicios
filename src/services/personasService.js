import { api } from './api';

// Rutas de srv-gestion (todas exigen token).

// Personas activas con sus teléfonos y perfiles sociales, en una sola petición.
export function listarPersonasCompleto() {
  return api.get('gestion', '/api/usuarios/completo');
}

// { primerNombre, segundoNombre, primerApellido, segundoApellido, fechaNacimiento, ciudadDomicilio }
export function crearPersona(datos) {
  return api.post('gestion', '/api/usuarios', datos);
}

// Borrado lógico (estado = 0)
export function eliminarPersona(id) {
  return api.delete('gestion', `/api/usuarios/${id}`);
}

// { numeroTelefono, tipoTelefono, usuarioId }
export function crearTelefono(datos) {
  return api.post('gestion', '/api/telefonos', datos);
}

// Catálogo de redes sociales: [{ id, nombre, url }]
export function listarRedesSociales() {
  return api.get('gestion', '/api/redes-sociales');
}

// { redSocialId, usuarioId, urlPerfil }
export function crearPerfilSocial(datos) {
  return api.post('gestion', '/api/perfiles-sociales', datos);
}
