import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import AuthScreen from '../src/components/AuthScreen';
import AvisoDemora from '../src/components/AvisoDemora';
import Button from '../src/components/Button';
import Message from '../src/components/Message';
import { colores, tipografia } from '../src/components/theme';
import { useAuth } from '../src/context/AuthContext';
import { esCodigoValido } from '../src/services/googleAuth';

// Ruta /auth: regreso del ingreso con Google en la versión WEB.
// El backend redirige a APP_REDIRECT_URL?codigo=<código de un solo uso> (por ejemplo
// http://localhost:8000/auth?codigo=...). Esta pantalla canjea el código por el token,
// guarda la sesión y entra a las pestañas.
//
// En el celular esta ruta no se usa: app/+native-intent.js intercepta el enlace .../--/auth
// y el código lo recibe openAuthSessionAsync (src/services/googleAuth.js).

// El código sirve una sola vez. Se recuerda a nivel de módulo (no con useRef) para que
// ni el doble useEffect de React en desarrollo ni un remontaje lo canjeen dos veces.
const codigosCanjeados = new Set();

function quitarCodigoDeLaUrl() {
  try {
    window.history.replaceState(null, '', window.location.pathname);
  } catch {
    // Si el navegador no lo permite, la URL queda como está.
  }
}

function mensajeDeError(e) {
  if (e?.status === 401) return 'El código de Google venció o ya se usó. Vuelve a intentarlo desde el login.';
  return e?.message || 'No se pudo completar el ingreso con Google.';
}

function RetornoGoogleWeb() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { iniciarSesionConCodigoGoogle } = useAuth();
  const [error, setError] = useState(null);

  useEffect(() => {
    const codigo = typeof params.codigo === 'string' ? params.codigo : null;
    quitarCodigoDeLaUrl();

    if (!esCodigoValido(codigo)) {
      setError('No llegó un código válido de Google. Vuelve al login e inténtalo de nuevo.');
      return;
    }
    if (codigosCanjeados.has(codigo)) return; // ya se está canjeando o ya se canjeó
    codigosCanjeados.add(codigo);

    (async () => {
      try {
        await iniciarSesionConCodigoGoogle(codigo);
        router.replace('/');
      } catch (e) {
        setError(mensajeDeError(e));
      }
    })();
    // Solo al montar: el código se lee una vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) {
    return (
      <AuthScreen titulo="Ingreso con Google">
        <Message texto={error} />
        <Button title="Volver al login" onPress={() => router.replace('/login')} />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen titulo="Ingreso con Google">
      <View style={styles.cargando}>
        <ActivityIndicator size="large" color={colores.primario} />
        <Text style={styles.texto}>Completando el ingreso…</Text>
        <AvisoDemora activo />
      </View>
    </AuthScreen>
  );
}

export default function AuthRetorno() {
  // En el celular nunca se debería llegar aquí; si pasa, se va al inicio.
  if (Platform.OS !== 'web') return <Redirect href="/" />;
  return <RetornoGoogleWeb />;
}

const styles = StyleSheet.create({
  cargando: { alignItems: 'center', paddingVertical: 12 },
  texto: { ...tipografia.subtitulo, color: colores.texto, marginTop: 12 },
});
