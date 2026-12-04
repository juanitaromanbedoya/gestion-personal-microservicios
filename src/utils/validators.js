// Reglas de validacion de los datos recibidos en el body de cada peticion.
// Cada funcion recibe el objeto "datos" (req.body) y devuelve un arreglo de
// mensajes de error. Si el arreglo esta vacio, los datos son validos.
const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

function esTextoNoVacio(valor) {
  return typeof valor === 'string' && valor.trim().length > 0;
}

// Direccion web valida: empieza por http:// o https:// y cabe en la columna (255)
function esUrlWeb(valor) {
  if (typeof valor !== 'string') {
    return false;
  }
  const texto = valor.trim();
  if (texto.length > 255 || !/^https?:\/\/\S+$/i.test(texto)) {
    return false;
  }
  try {
    new URL(texto);
    return true;
  } catch (error) {
    return false;
  }
}

// Identificador: entero positivo (acepta numeros o texto compuesto solo por digitos)
function esIdPositivo(valor) {
  const numero = typeof valor === 'string' && /^\d+$/.test(valor.trim()) ? Number(valor.trim()) : valor;
  return Number.isSafeInteger(numero) && numero >= 1;
}

// Valida los datos para crear/actualizar un Usuario
function validarUsuario(datos) {
  const errores = [];

  if (!esTextoNoVacio(datos.primerNombre)) {
    errores.push('El campo primerNombre es obligatorio');
  }
  if (!esTextoNoVacio(datos.primerApellido)) {
    errores.push('El campo primerApellido es obligatorio');
  }
  if (!datos.fechaNacimiento || isNaN(Date.parse(datos.fechaNacimiento))) {
    errores.push('El campo fechaNacimiento es obligatorio y debe ser una fecha valida');
  }
  if (!esTextoNoVacio(datos.ciudadDomicilio)) {
    errores.push('El campo ciudadDomicilio es obligatorio');
  }

  return errores;
}

// Valida los datos para crear/actualizar un Telefono
function validarTelefono(datos) {
  const errores = [];

  // 7 a 15 digitos, con + inicial opcional; se ignoran espacios y guiones
  const numero = typeof datos.numeroTelefono === 'string' ? datos.numeroTelefono.replace(/[\s-]/g, '') : '';
  if (!/^\+?\d{7,15}$/.test(numero)) {
    errores.push('El campo numeroTelefono debe tener entre 7 y 15 digitos (admite + inicial)');
  }
  if (!TIPOS_TELEFONO.includes(datos.tipoTelefono)) {
    errores.push(`El campo tipoTelefono debe ser uno de: ${TIPOS_TELEFONO.join(', ')}`);
  }
  if (!esIdPositivo(datos.usuarioId)) {
    errores.push('El campo usuarioId es obligatorio y debe ser un entero positivo');
  }

  return errores;
}

// Valida los datos para crear/actualizar una Red Social
function validarRedSocial(datos) {
  const errores = [];

  if (!esTextoNoVacio(datos.nombre)) {
    errores.push('El campo nombre es obligatorio');
  }
  if (!esUrlWeb(datos.url)) {
    errores.push('El campo url es obligatorio y debe empezar por http:// o https://');
  }

  return errores;
}

// Valida los datos para crear un Perfil Social
function validarPerfilSocial(datos) {
  const errores = [];

  if (!esIdPositivo(datos.redSocialId)) {
    errores.push('El campo redSocialId es obligatorio y debe ser un entero positivo');
  }
  if (!esIdPositivo(datos.usuarioId)) {
    errores.push('El campo usuarioId es obligatorio y debe ser un entero positivo');
  }
  if (!esUrlWeb(datos.urlPerfil)) {
    errores.push('El campo urlPerfil es obligatorio y debe empezar por http:// o https://');
  }

  return errores;
}

// Al actualizar un perfil, los identificadores van en la URL y en el body solo viene la direccion
function validarActualizacionPerfil(datos) {
  return esUrlWeb(datos.urlPerfil)
    ? []
    : ['El campo urlPerfil es obligatorio y debe empezar por http:// o https://'];
}

module.exports = {
  validarUsuario,
  validarTelefono,
  validarRedSocial,
  validarPerfilSocial,
  validarActualizacionPerfil
};