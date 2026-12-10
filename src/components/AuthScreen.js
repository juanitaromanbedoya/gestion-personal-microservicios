import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colores, medidas, soloWeb, tarjeta, tipografia } from './theme';
import useDisenio from '../hooks/useDisenio';

// Contenedor común de login, registro y verificación: la misma tarjeta sobre fondo suave
// en el celular y en el navegador. En el celular ocupa el ancho disponible con márgenes
// cómodos; en computador se centra con un ancho máximo y más relleno.
export default function AuthScreen({ titulo, subtitulo, children }) {
  const { esEscritorio } = useDisenio();

  return (
    <SafeAreaView style={styles.fondo}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={[styles.tarjeta, esEscritorio && styles.tarjetaEscritorio]}>
            <Text style={styles.titulo}>{titulo}</Text>
            {subtitulo ? <Text style={styles.subtitulo}>{subtitulo}</Text> : null}
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colores.fondoPagina },
  flex: { flex: 1 },
  // En web, menos relleno vertical: si la tarjeta cabe en la ventana, no aparece scroll.
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 24, ...soloWeb({ paddingVertical: 12 }) },
  tarjeta: {
    ...tarjeta,
    width: '100%',
    maxWidth: medidas.anchoMaxTarjetaAuth,
    alignSelf: 'center',
    padding: 24,
  },
  tarjetaEscritorio: { padding: 32 },
  titulo: { ...tipografia.titulo, marginBottom: 8 },
  subtitulo: { ...tipografia.subtitulo, marginBottom: 22 },
});
