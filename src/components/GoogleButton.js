import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colores, radioControl, web } from './theme';

// Separador "o" entre dos formas de ingresar: línea, texto y línea.
export function SeparadorO() {
  return (
    <View style={styles.separador} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.linea} />
      <Text style={styles.textoSeparador}>o</Text>
      <View style={styles.linea} />
    </View>
  );
}

// Botón blanco "Continuar con Google": mismo ancho, alto y esquinas que el botón principal.
export default function GoogleButton({ onPress, loading = false, disabled = false }) {
  const inactivo = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactivo}
      accessibilityRole="button"
      accessibilityLabel="Continuar con Google"
      accessibilityState={{ disabled: inactivo, busy: loading }}
      style={({ pressed, hovered }) => [
        styles.boton,
        !inactivo && web.cursor,
        (pressed || hovered) && !inactivo && styles.presionado,
        inactivo && styles.inactivo,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colores.texto} />
      ) : (
        <>
          {/* El logo va a la izquierda sin desplazar el texto, que queda centrado. */}
          <Ionicons name="logo-google" size={20} color={colores.texto} style={styles.logo} />
          <Text style={styles.texto}>Continuar con Google</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  separador: { flexDirection: 'row', alignItems: 'center', marginVertical: 16 },
  linea: { flex: 1, height: 1, backgroundColor: colores.borde },
  textoSeparador: { marginHorizontal: 12, color: colores.textoSuave, fontSize: 14 },
  boton: {
    minHeight: 48,
    borderRadius: radioControl,
    borderWidth: 1,
    borderColor: colores.borde,
    backgroundColor: colores.superficie,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 48, // deja espacio al logo para que el texto no lo pise
    ...web.transicion,
  },
  presionado: { backgroundColor: colores.superficieSuave, borderColor: colores.bordeHover },
  inactivo: { opacity: 0.6 },
  logo: { position: 'absolute', left: 16 },
  texto: { fontSize: 16, fontWeight: '600', color: colores.texto, textAlign: 'center' },
});
