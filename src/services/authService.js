import { api } from './api';

// Rutas de srv-autenticacion según docs/API_BACKEND.md.
// Estas peticiones públicas no envían el token (auth: false).

export function registro({ correo, password, nombre }) {
  return api.post('auth', '/api/auth/registro', { correo, password, nombre }, { auth: false });
}

export function verificar({ correo, codigo }) {
  return api.post('auth', '/api/auth/verificar', { correo, codigo }, { auth: false });
}

export function reenviarVerificacion({ correo }) {
  return api.post('auth', '/api/auth/reenviar-verificacion', { correo }, { auth: false });
}

export function login({ correo, password }) {
  return api.post('auth', '/api/auth/login', { correo, password }, { auth: false });
}

export function perfil() {
  return api.get('auth', '/api/auth/perfil');
}

// El documento indica "200 con el token" sin nombrar el campo; se aceptan los nombres habituales.
export function extraerToken(datos) {
  return datos?.token ?? datos?.accessToken ?? datos?.access_token ?? datos?.data?.token ?? null;
}
