import { Alert, Platform } from 'react-native';

// Alert.alert no muestra nada en el navegador. Estos helpers usan window.confirm y
// window.alert en web, y Alert.alert en el celular.

const esWeb = Platform.OS === 'web';

function textoWeb(titulo, mensaje) {
  return mensaje ? `${titulo}\n\n${mensaje}` : titulo;
}

/** Aviso con un botón "Aceptar". */
export function avisar(titulo, mensaje) {
  if (esWeb) {
    window.alert(textoWeb(titulo, mensaje));
    return;
  }
  Alert.alert(titulo, mensaje);
}

/**
 * Pregunta de confirmación. Devuelve una promesa con true si la persona confirma.
 * opciones: { textoConfirmar, textoCancelar, destructivo }
 */
export function confirmar(titulo, mensaje, { textoConfirmar = 'Aceptar', textoCancelar = 'Cancelar', destructivo = false } = {}) {
  if (esWeb) {
    return Promise.resolve(window.confirm(textoWeb(titulo, mensaje)));
  }
  return new Promise((resolve) => {
    Alert.alert(
      titulo,
      mensaje,
      [
        { text: textoCancelar, style: 'cancel', onPress: () => resolve(false) },
        { text: textoConfirmar, style: destructivo ? 'destructive' : 'default', onPress: () => resolve(true) },
      ],
      // En Android, tocar fuera del diálogo lo cierra: cuenta como cancelar.
      { cancelable: true, onDismiss: () => resolve(false) }
    );
  });
}
