import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import AvisoDemora from './AvisoDemora';
import { colores } from './theme';

export default function Cargando({ texto = 'Cargando…' }) {
  return (
    <View style={styles.contenedor}>
      <ActivityIndicator size="large" color={colores.primario} />
      <Text style={styles.texto}>{texto}</Text>
      <AvisoDemora activo />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  texto: { marginTop: 12, color: colores.texto, fontSize: 15 },
});
