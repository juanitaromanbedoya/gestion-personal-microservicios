import { StyleSheet, Text, View } from 'react-native';
import { colores } from './theme';

// Muestra un mensaje de error o de éxito. Si recibe un ApiError, muestra también sus detalles.
export default function Message({ tipo = 'error', texto, detalles = [] }) {
  if (!texto) return null;
  const exito = tipo === 'exito';

  return (
    <View style={[styles.caja, exito ? styles.cajaExito : styles.cajaError]}>
      <Text style={[styles.texto, exito ? styles.textoExito : styles.textoError]}>{texto}</Text>
      {detalles.map((d, i) => (
        <Text key={i} style={[styles.detalle, styles.textoError]}>
          • {typeof d === 'string' ? d : d?.mensaje || d?.message || JSON.stringify(d)}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { borderRadius: 8, padding: 12, marginBottom: 14 },
  cajaError: { backgroundColor: colores.errorFondo },
  cajaExito: { backgroundColor: colores.exitoFondo },
  texto: { fontSize: 14, fontWeight: '500' },
  textoError: { color: colores.error },
  textoExito: { color: colores.exito },
  detalle: { fontSize: 13, marginTop: 4 },
});
