// El enlace de retorno de Google (…/auth?codigo=…) lo procesa openAuthSessionAsync,
// no el router: así el código no navega a una ruta inexistente ni queda en el historial.
const RETORNO_GOOGLE = /(^|[/:])auth([/?#]|$)/;

export function redirectSystemPath({ path, initial }) {
  if (path && RETORNO_GOOGLE.test(path)) {
    // null = no navegar. Si la app se abrió en frío con ese enlace, se va al inicio.
    return initial ? '/' : null;
  }
  return path;
}
