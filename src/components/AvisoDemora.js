import { StyleSheet, Text } from 'react-native';
import useDemora from '../hooks/useDemora';
import { colores } from './theme';

// Texto que aparece si una operación tarda: el plan gratuito de Render suspende los servicios.
export default function AvisoDemora({ activo, style }) {
  const demorado = useDemora(activo);
  if (!demorado) return null;
  return (
    <Text style={[styles.texto, style]}>
      El servidor se está despertando (plan gratuito). Puede tardar hasta un minuto, no cierres la app.
    </Text>
  );
}

const styles = StyleSheet.create({
  texto: { color: colores.textoSuave, fontSize: 13, textAlign: 'center', marginTop: 12, lineHeight: 18 },
});
