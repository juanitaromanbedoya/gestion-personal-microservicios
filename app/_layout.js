import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { colores, esWeb, medidas } from '../src/components/theme';
import useDisenio from '../src/hooks/useDisenio';
import { aplicarEstilosGlobales } from '../src/utils/estilosGlobales';

// Solo web: barra de desplazamiento delgada (en el celular no hace nada).
aplicarEstilosGlobales();

function NavegacionRaiz() {
  const { autenticado, cargando } = useAuth();

  if (cargando) {
    return (
      <View style={styles.cargando}>
        <ActivityIndicator size="large" color={colores.primario} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Solo con sesión iniciada */}
      <Stack.Protected guard={autenticado}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      {/* Solo sin sesión: login, registro y verificación */}
      <Stack.Protected guard={!autenticado}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const { esEscritorio } = useDisenio();

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        {/* En computador (web), el contenido se centra con un ancho máximo para que no se estire. */}
        <View style={styles.fondo}>
          <View style={[styles.columna, esEscritorio && styles.columnaEscritorio]}>
            <NavegacionRaiz />
          </View>
        </View>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: esWeb ? colores.fondoPagina : colores.fondo },
  columna: { flex: 1, width: '100%', backgroundColor: colores.fondo },
  columnaEscritorio: {
    maxWidth: medidas.anchoMaxEscritorio,
    alignSelf: 'center',
    overflow: 'hidden',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colores.bordeSuave,
  },
  cargando: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colores.fondo },
});
