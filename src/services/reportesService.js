import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { ApiError, descargarBinario } from './api';

// GET /api/reportes/personas (srv-reportes, exige token) → PDF de todo el personal.
export async function descargarReportePersonas() {
  const contenido = await descargarBinario('reportes', '/api/reportes/personas', { accept: 'application/pdf' });

  const bytes = new Uint8Array(contenido);
  // Un PDF siempre empieza por "%PDF"; si no, el servidor devolvió otra cosa.
  const esPdf = bytes.length > 4 && String.fromCharCode(...bytes.slice(0, 4)) === '%PDF';
  if (!esPdf) {
    throw new ApiError('El servidor no devolvió un PDF válido. Intenta de nuevo.', 0);
  }

  const fecha = new Date().toISOString().slice(0, 10);
  const archivo = new File(Paths.cache, `reporte_personas_${fecha}.pdf`);
  archivo.create({ overwrite: true });
  await archivo.write(bytes);
  return archivo;
}

// Abre el menú del sistema para ver el PDF, guardarlo en el teléfono o enviarlo.
export async function compartirArchivo(archivo) {
  if (!(await Sharing.isAvailableAsync())) {
    throw new ApiError('Este dispositivo no permite abrir ni compartir archivos.', 0);
  }
  await Sharing.shareAsync(archivo.uri, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
    dialogTitle: 'Reporte de personas',
  });
}
