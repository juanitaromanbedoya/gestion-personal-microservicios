// Validaciones del lado del cliente, iguales a las reglas del backend (docs/API_BACKEND.md).
// El servidor sigue validando; esto solo evita peticiones que sabemos que fallarán.

export function validarCorreo(correo) {
  if (!correo.trim()) return 'Ingresa tu correo';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) return 'Correo no válido';
  return null;
}

export function validarPassword(password) {
  if (!password) return 'Ingresa una contraseña';
  if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    return 'Mínimo 8 caracteres, con mayúscula, minúscula y número';
  }
  return null;
}

// ---- Gestión de personal (mismas reglas que srv-gestion) ----

export const MAX_TEXTO = 45; // columnas VARCHAR(45)
export const MAX_TELEFONO = 20;
export const MAX_URL = 255;
export const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

export function validarTextoRequerido(valor, nombreCampo, max = MAX_TEXTO) {
  const texto = valor.trim();
  if (!texto) return `${nombreCampo} es obligatorio`;
  if (texto.length > max) return `Máximo ${max} caracteres`;
  return null;
}

export function validarTextoOpcional(valor, max = MAX_TEXTO) {
  return valor.trim().length > max ? `Máximo ${max} caracteres` : null;
}

// Fecha AAAA-MM-DD que exista en el calendario y no sea futura (hoy sí se permite).
export function validarFechaNacimiento(valor) {
  const texto = valor.trim();
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
  if (!partes) return 'Usa el formato AAAA-MM-DD';
  const [, anio, mes, dia] = partes.map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  if (fecha.getFullYear() !== anio || fecha.getMonth() !== mes - 1 || fecha.getDate() !== dia) {
    return 'La fecha no existe';
  }
  const finDeHoy = new Date();
  finDeHoy.setHours(23, 59, 59, 999);
  if (fecha > finDeHoy) return 'La fecha no puede ser futura';
  return null;
}

// 7 a 15 dígitos, + inicial opcional; se ignoran espacios y guiones.
export function limpiarTelefono(valor) {
  return valor.replace(/[\s-]/g, '');
}

export function validarTelefono(valor) {
  if (!valor.trim()) return 'Ingresa el número';
  if (valor.trim().length > MAX_TELEFONO) return `Máximo ${MAX_TELEFONO} caracteres`;
  if (!/^\+?\d{7,15}$/.test(limpiarTelefono(valor))) return 'Debe tener entre 7 y 15 dígitos (admite + inicial)';
  return null;
}

export function validarTipoTelefono(valor) {
  return TIPOS_TELEFONO.includes(valor) ? null : `Elige: ${TIPOS_TELEFONO.join(', ')}`;
}

// Dirección web: empieza por http:// o https://, sin espacios y máximo 255 caracteres.
export function validarUrl(valor) {
  const texto = valor.trim();
  if (!texto) return 'Ingresa la dirección del perfil';
  if (texto.length > MAX_URL) return `Máximo ${MAX_URL} caracteres`;
  if (!/^https?:\/\/\S+$/i.test(texto)) return 'Debe empezar por http:// o https://';
  return null;
}

// ---- Perfiles sociales: la persona escribe solo el usuario y la app arma el enlace ----

const PERFILES_POR_RED = {
  github: {
    prefijo: 'https://github.com/',
    enlace: /^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/?#]+)/i,
  },
  instagram: {
    prefijo: 'https://www.instagram.com/',
    enlace: /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([^/?#]+)/i,
  },
  linkedin: {
    prefijo: 'https://www.linkedin.com/in/',
    enlace: /^(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/in\/([^/?#]+)/i,
  },
};

// Configuración de la red según su nombre en el catálogo ("GitHub", "LinkedIn"...).
// Devuelve null si la red no está en la lista: en ese caso se pide el enlace completo.
export function configuracionRed(nombreRed) {
  const clave = String(nombreRed || '').toLowerCase().replace(/[^a-z]/g, '');
  return PERFILES_POR_RED[clave] ?? null;
}

// Limpia lo que escribe la persona: quita espacios y el @ inicial, y si pega un enlace
// completo de esa red, se queda solo con el usuario.
export function normalizarUsuarioRed(texto, config) {
  let usuario = String(texto || '').replace(/\s+/g, '');
  const coincidencia = config ? config.enlace.exec(usuario) : null;
  if (coincidencia) usuario = coincidencia[1];
  return usuario.replace(/^@+/, '');
}

export function enlaceDePerfil(usuario, config) {
  return `${config.prefijo}${usuario}`;
}

// El enlace final debe cumplir las reglas del backend: http(s)://, sin espacios, máximo 255.
export function validarUsuarioRed(usuario, config) {
  if (!usuario) return 'Escribe el usuario';
  if (!/^[A-Za-z0-9._%-]+$/.test(usuario)) return 'Usa solo letras, números, punto, guion o guion bajo';
  const enlace = enlaceDePerfil(usuario, config);
  if (enlace.length > MAX_URL) return `El enlace completo no puede superar ${MAX_URL} caracteres`;
  return validarUrl(enlace);
}
