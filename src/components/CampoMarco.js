import { StyleSheet, View } from 'react-native';
import { campo, web } from './theme';

/**
 * Marco común de los campos (texto y fecha): borde, esquinas y, si está enfocado,
 * borde azul con halo azul claro. Igual en el celular y en web.
 * El error (borde rojo) tiene prioridad sobre el borde azul; el halo se mantiene.
 */
export default function CampoMarco({ enfocado = false, error = false, style, children }) {
  return (
    <View style={[styles.halo, enfocado && styles.haloActivo]}>
      <View style={[styles.caja, enfocado && styles.cajaEnfocada, error && styles.cajaError, style]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  halo: { ...campo.halo, ...web.transicion },
  haloActivo: campo.haloActivo,
  caja: { ...campo.caja, ...web.transicion },
  cajaEnfocada: campo.cajaEnfocada,
  cajaError: campo.cajaError,
});
