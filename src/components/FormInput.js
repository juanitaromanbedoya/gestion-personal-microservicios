import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import CampoMarco from './CampoMarco';
import { colores, medidas, tipografia, web } from './theme';

/**
 * Campo de formulario con etiqueta y mensaje de error.
 * - secureTextEntry: agrega el botón "ojito" para mostrar u ocultar la contraseña.
 * - prefijo: texto fijo a la izquierda del campo (por ejemplo, "https://github.com/").
 * Al enfocarlo se muestra borde azul con halo (igual en el celular y en web).
 */
export default function FormInput({ label, error, style, secureTextEntry = false, prefijo, onFocus, onBlur, ...props }) {
  const [visible, setVisible] = useState(false);
  const [enfocado, setEnfocado] = useState(false);
  const esPassword = Boolean(secureTextEntry);

  return (
    <View style={styles.contenedor}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <CampoMarco enfocado={enfocado} error={Boolean(error)} style={styles.fila}>
        {prefijo ? (
          <Text style={styles.prefijo} numberOfLines={1}>
            {prefijo}
          </Text>
        ) : null}
        <TextInput
          style={[styles.input, prefijo && styles.inputConPrefijo, style]}
          placeholderTextColor={colores.textoSuave}
          secureTextEntry={esPassword && !visible}
          onFocus={(e) => {
            setEnfocado(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setEnfocado(false);
            onBlur?.(e);
          }}
          {...props}
        />
        {esPassword ? (
          <Pressable
            onPress={() => setVisible((v) => !v)}
            hitSlop={8}
            style={({ pressed, hovered }) => [styles.ojito, (pressed || hovered) && styles.ojitoPresionado]}
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color={colores.textoSuave} />
          </Pressable>
        ) : null}
      </CampoMarco>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { marginBottom: 16 },
  label: { ...tipografia.label, marginBottom: 6 },
  // overflow: el fondo del prefijo respeta las esquinas redondeadas
  fila: { flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  prefijo: {
    flexShrink: 1,
    maxWidth: '62%',
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 11,
    fontSize: 14,
    color: colores.textoSuave,
    backgroundColor: colores.superficieSuave,
    alignSelf: 'stretch',
    textAlignVertical: 'center',
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 16,
    color: colores.texto,
    ...web.sinContorno, // en web, sin el contorno negro del navegador; el foco se marca en el marco
  },
  inputConPrefijo: { paddingLeft: 6 },
  // Área táctil de al menos 44 x 44 px
  ojito: {
    minWidth: medidas.tactilMin,
    minHeight: medidas.tactilMin,
    paddingHorizontal: 10,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    ...web.cursor,
  },
  ojitoPresionado: { opacity: 0.5 },
  error: { color: colores.error, fontSize: 13, marginTop: 4 },
});
