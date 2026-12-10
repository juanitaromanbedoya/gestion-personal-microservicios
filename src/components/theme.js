import { Platform } from 'react-native';

export const colores = {
  primario: '#1F6FEB',
  primarioOscuro: '#1858BC',
  primarioSuave: '#E8F0FD', // fondo de hover/presionado en botones secundarios
  halo: 'rgba(31, 111, 235, 0.18)', // halo del campo enfocado (web)
  fondo: '#F4F6FA',
  fondoPagina: '#E9EDF3', // fondo detrás del contenido centrado (web)
  superficie: '#FFFFFF',
  superficieSuave: '#F0F3F7',
  texto: '#1B1F24',
  textoSuave: '#5B6470',
  borde: '#D0D7DE',
  bordeSuave: '#E4E8EE',
  bordeHover: '#B9C3CF',
  error: '#C62828',
  errorFondo: '#FDECEC',
  exito: '#1B7F3B',
  exitoFondo: '#E7F6EC',
  scroll: '#C5CCD6',
  scrollHover: '#A9B2BE',
  velo: 'rgba(15, 23, 42, 0.45)', // fondo oscuro detrás del cuadro modal (web)
};

// Medidas del diseño adaptable (mobile-first).
export const medidas = {
  puntoEscritorio: 768, // desde este ancho (solo web) se usa el diseño de computador
  anchoMaxEscritorio: 960, // contenedor centrado en computador
  anchoMaxTarjetaAuth: 440, // login y registro en computador
  anchoMaxModal: 560, // cuadro "Nueva persona" en web
  anchoMaxContenido: 640, // pantallas de una sola tarjeta (Perfil, Reporte) en computador
  tactilMin: 44, // área táctil mínima
};

export const esWeb = Platform.OS === 'web';

// Devuelve el estilo solo en web; en el celular devuelve un objeto vacío.
export const soloWeb = (estilo) => (esWeb ? estilo : {});

// Contenido de una sola columna centrado y más espacioso (pantallas en computador).
export const contenidoEscritorio = {
  width: '100%',
  maxWidth: medidas.anchoMaxContenido,
  alignSelf: 'center',
  padding: 24,
};

// ---------------------------------------------------------------------------
// Estilos compartidos: se ven igual en el celular y en el navegador.
// ---------------------------------------------------------------------------

// Sombra suave: en el celular con las propiedades nativas, en web con box-shadow.
export const sombraSuave = esWeb
  ? { boxShadow: '0 2px 10px rgba(15, 23, 42, 0.06)' }
  : {
      shadowColor: '#0F172A',
      shadowOpacity: 0.07,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 2 },
      elevation: 2,
    };

// Tarjeta: superficie blanca, esquinas redondeadas, borde tenue y sombra suave.
export const tarjeta = {
  backgroundColor: colores.superficie,
  borderRadius: 14,
  borderWidth: 1,
  borderColor: colores.bordeSuave,
  ...sombraSuave,
};

export const radioControl = 8; // esquinas de campos y botones

// Tipografía común.
export const tipografia = {
  titulo: { fontSize: 26, fontWeight: '700', color: colores.texto },
  subtitulo: { fontSize: 15, lineHeight: 22, color: colores.textoSuave },
  label: { fontSize: 14, fontWeight: '600', color: colores.texto },
  seccion: { fontSize: 13, fontWeight: '700', color: colores.textoSuave, textTransform: 'uppercase' },
};

// Campo enfocado: borde azul con halo azul claro alrededor. El halo es un marco exterior
// de 3 px (no box-shadow), así se ve igual en Android, iOS y web. El margen negativo
// evita que el marco mueva o achique el campo.
const GROSOR_HALO = 3;
export const campo = {
  halo: { margin: -GROSOR_HALO, padding: GROSOR_HALO, borderRadius: radioControl + GROSOR_HALO },
  haloActivo: { backgroundColor: colores.halo },
  caja: {
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radioControl,
    minHeight: medidas.tactilMin,
  },
  cajaEnfocada: { borderColor: colores.primario },
  cajaError: { borderColor: colores.error },
};

// ---------------------------------------------------------------------------
// Solo web: lo que no existe en el celular (cursor, hover, contorno del navegador).
// En el celular cada uno es un objeto vacío.
// ---------------------------------------------------------------------------
export const web = {
  cursor: soloWeb({ cursor: 'pointer' }),
  sinContorno: soloWeb({ outlineStyle: 'none' }),
  transicion: soloWeb({ transitionProperty: 'border-color, box-shadow, background-color', transitionDuration: '120ms' }),
  sombraHover: soloWeb({ boxShadow: '0 4px 14px rgba(15, 23, 42, 0.08)' }),
  sombraModal: soloWeb({ boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)' }),
};
