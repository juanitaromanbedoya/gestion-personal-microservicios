import { ApiError, descargarBinario } from './api';

// Versión web de reportesService.js (Metro la usa automáticamente en el navegador).
// GET /api/reportes/personas con el token → Blob → URL temporal que se abre o descarga.

let urlAnterior = null;

export async function descargarReportePersonas() {
  const contenido = await descargarBinario('reportes', '/api/reportes/personas', { accept: 'application/pdf' });

  const bytes = new Uint8Array(contenido);
  // Un PDF siempre empieza por "%PDF"; si no, el servidor devolvió otra cosa.
  const esPdf = bytes.length > 4 && String.fromCharCode(...bytes.slice(0, 4)) === '%PDF';
  if (!esPdf) {
    throw new ApiError('El servidor no devolvió un PDF válido. Intenta de nuevo.', 0);
  }

  // Libera el PDF anterior para no acumular memoria.
  if (urlAnterior) URL.revokeObjectURL(urlAnterior);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  urlAnterior = URL.createObjectURL(blob);

  const fecha = new Date().toISOString().slice(0, 10);
  return { name: `reporte_personas_${fecha}.pdf`, uri: urlAnterior };
}

// Abre el PDF en una pestaña nueva. Si el navegador bloquea la ventana emergente
// (pasa porque se abre después de esperar la descarga), se descarga el archivo.
export async function compartirArchivo(archivo) {
  const ventana = window.open(archivo.uri, '_blank', 'noopener');
  if (ventana) return;

  const enlace = document.createElement('a');
  enlace.href = archivo.uri;
  enlace.download = archivo.name;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
}
