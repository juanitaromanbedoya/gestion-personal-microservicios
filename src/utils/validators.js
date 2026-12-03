// Reglas de validacion de los datos recibidos. Cada funcion devuelve un arreglo
// de mensajes de error; si esta vacio, los datos son validos.
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function erroresCorreo(correo) {
  if (typeof correo !== 'string' || correo.trim().length > 255 || !REGEX_CORREO.test(correo.trim())) {
    return ['El campo correo es obligatorio y debe tener un formato valido'];
  }
  return [];
}

function erroresPassword(password) {
  const valida =
    typeof password === 'string' &&
    password.length >= 8 &&
    password.length <= 128 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password);

  return valida ? [] : ['El campo password debe tener entre 8 y 128 caracteres, con mayuscula, minuscula y numero'];
}

function erroresNombre(nombre) {
  if (typeof nombre !== 'string' || nombre.trim().length === 0 || nombre.trim().length > 100) {
    return ['El campo nombre es obligatorio y no puede superar 100 caracteres'];
  }
  return [];
}

function validarRegistro(datos) {
  return [...erroresCorreo(datos.correo), ...erroresPassword(datos.password), ...erroresNombre(datos.nombre)];
}

// En el login solo se exige que la contrasena venga como texto; no se revela la regla de formato
function validarLogin(datos) {
  const errores = [...erroresCorreo(datos.correo)];
  if (typeof datos.password !== 'string' || datos.password.length === 0) {
    errores.push('El campo password es obligatorio');
  }
  return errores;
}

function validarVerificacion(datos) {
  const errores = [...erroresCorreo(datos.correo)];
  if (typeof datos.codigo !== 'string' || !/^\d{6}$/.test(datos.codigo.trim())) {
    errores.push('El campo codigo debe tener 6 digitos');
  }
  return errores;
}

function validarReenvio(datos) {
  return erroresCorreo(datos.correo);
}

module.exports = { validarRegistro, validarLogin, validarVerificacion, validarReenvio };