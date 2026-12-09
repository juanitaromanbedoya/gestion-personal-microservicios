import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colores } from './theme';

/**
 * Campo de formulario con etiqueta y mensaje de error.
 * - secureTextEntry: agrega el botón "ojito" para mostrar u ocultar la contraseña.
 * - prefijo: texto fijo a la izquierda del campo (por ejemplo, "https://github.com/").
 */
export default function FormInput({ label, error, style, secureTextEntry = false, prefijo, ...props }) {
  const [visible, setVisible] = useState(false);
  const esPassword = Boolean(secureTextEntry);

  return (
    <View style={styles.contenedor}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.caja, error && styles.cajaError]}>
        {prefijo ? (
          <Text style={styles.prefijo} numberOfLines={1}>
            {prefijo}
          </Text>
        ) : null}
        <TextInput
          style={[styles.input, prefijo && styles.inputConPrefijo, style]}
          placeholderTextColor={colores.textoSuave}
          secureTextEntry={esPassword && !visible}
          {...props}
        />
        {esPassword ? (
          <Pressable
            onPress={() => setVisible((v) => !v)}
            hitSlop={8}
            style={({ pressed }) => [styles.ojito, pressed && styles.ojitoPresionado]}
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color={colores.textoSuave} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { marginBottom: 14 },
  label: { fontSize: 14, fontWeight: '600', color: colores.texto, marginBottom: 6 },
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 8,
    overflow: 'hidden',
  },
  cajaError: { borderColor: colores.error },
  prefijo: {
    flexShrink: 1,
    maxWidth: '62%',
    paddingLeft: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colores.textoSuave,
    backgroundColor: '#F0F3F7',
    paddingRight: 6,
    alignSelf: 'stretch',
    textAlignVertical: 'center',
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colores.texto,
  },
  inputConPrefijo: { paddingLeft: 6 },
  // Área táctil de al menos 44 x 44 px
  ojito: { minWidth: 44, minHeight: 44, paddingHorizontal: 10, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  ojitoPresionado: { opacity: 0.5 },
  error: { color: colores.error, fontSize: 13, marginTop: 4 },
});
