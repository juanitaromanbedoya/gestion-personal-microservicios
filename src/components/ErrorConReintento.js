import { StyleSheet, Text, View } from 'react-native';
import Button from './Button';
import { colores } from './theme';

export default function ErrorConReintento({ mensaje, onReintentar }) {
  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>No se pudo cargar la información</Text>
      <Text style={styles.mensaje}>{mensaje}</Text>
      <View style={styles.boton}>
        <Button title="Reintentar" onPress={onReintentar} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  titulo: { fontSize: 17, fontWeight: '700', color: colores.texto, marginBottom: 8, textAlign: 'center' },
  mensaje: { fontSize: 14, color: colores.error, textAlign: 'center', lineHeight: 20 },
  boton: { marginTop: 16, width: 200 },
});
