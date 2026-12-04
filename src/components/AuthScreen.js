import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colores } from './theme';

// Contenedor común de las pantallas de login, registro y verificación.
export default function AuthScreen({ titulo, subtitulo, children }) {
  return (
    <SafeAreaView style={styles.fondo}>
      <KeyboardAvoidingView style={styles.fondo} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.tarjeta}>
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
  fondo: { flex: 1, backgroundColor: colores.fondo },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  tarjeta: {
    backgroundColor: colores.superficie,
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  titulo: { fontSize: 24, fontWeight: '700', color: colores.texto, marginBottom: 6 },
  subtitulo: { fontSize: 14, color: colores.textoSuave, marginBottom: 18, lineHeight: 20 },
});
