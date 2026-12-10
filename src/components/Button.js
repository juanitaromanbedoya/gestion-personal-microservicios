import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colores, medidas, web } from './theme';

export default function Button({ title, onPress, loading = false, disabled = false, variant = 'primario' }) {
  const secundario = variant === 'secundario';
  const inactivo = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactivo}
      // "hovered" solo existe en web (React Native Web); en el celular siempre es undefined.
      style={({ pressed, hovered }) => [
        styles.boton,
        secundario ? styles.botonSecundario : styles.botonPrimario,
        !inactivo && web.cursor,
        (pressed || hovered) && !inactivo && (secundario ? styles.presionadoSecundario : styles.presionadoPrimario),
        inactivo && styles.inactivo,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={secundario ? colores.primario : '#fff'} />
      ) : (
        <Text style={[styles.texto, secundario && styles.textoSecundario]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    borderRadius: 8,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    minHeight: Math.max(48, medidas.tactilMin),
  },
  botonPrimario: { backgroundColor: colores.primario },
  botonSecundario: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colores.primario },
  presionadoPrimario: { backgroundColor: colores.primarioOscuro },
  presionadoSecundario: { backgroundColor: colores.primarioSuave },
  inactivo: { opacity: 0.6 },
  texto: { color: '#fff', fontSize: 16, fontWeight: '600' },
  textoSecundario: { color: colores.primario },
});
