import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import AuthScreen from '../../src/components/AuthScreen';
import FormInput from '../../src/components/FormInput';
import Button from '../../src/components/Button';
import Message from '../../src/components/Message';
import { colores } from '../../src/components/theme';
import { validarCorreo } from '../../src/components/validaciones';
import { useAuth } from '../../src/context/AuthContext';
import AvisoDemora from '../../src/components/AvisoDemora';
import GoogleButton, { SeparadorO } from '../../src/components/GoogleButton';
import useIngresoGoogle from '../../src/hooks/useIngresoGoogle';

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { iniciarSesion } = useAuth();
  const google = useIngresoGoogle();
  const conGoogle = google.conGoogle;

  const [correo, setCorreo] = useState(typeof params.correo === 'string' ? params.correo : '');
  const [password, setPassword] = useState('');
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const [sinVerificar, setSinVerificar] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const manejarGoogle = async () => {
    setErrorApi(null);
    setSinVerificar(false);
    const error = await google.ingresar(); // si sale bien, Stack.Protected lleva a las pestañas
    if (error) setErrorApi(error);
  };

  const mensajeExito = params.verificado === '1' ? 'Cuenta verificada. Ya puedes iniciar sesión.' : null;

  const manejarLogin = async () => {
    const nuevosErrores = {
      correo: validarCorreo(correo),
      password: password ? null : 'Ingresa tu contraseña',
    };
    setErrores(nuevosErrores);
    setErrorApi(null);
    setSinVerificar(false);
    if (nuevosErrores.correo || nuevosErrores.password) return;

    setEnviando(true);
    try {
      await iniciarSesion(correo.trim(), password);
      // Stack.Protected lleva a la pantalla principal al cambiar el estado de sesión.
    } catch (e) {
      if (e.status === 401) {
        setErrorApi({ texto: 'Correo o contraseña incorrectos.' });
      } else if (e.status === 403) {
        setSinVerificar(true);
        setErrorApi({ texto: 'Tu cuenta aún no está verificada. Revisa el código que llegó a tu correo.' });
      } else {
        setErrorApi({ texto: e.message, detalles: e.detalles });
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <AuthScreen titulo="Iniciar sesión" subtitulo="Gestión de personal">
      <Message tipo="exito" texto={!errorApi ? mensajeExito : null} />
      <Message texto={errorApi?.texto} detalles={errorApi?.detalles} />

      <FormInput
        label="Correo"
        value={correo}
        onChangeText={setCorreo}
        error={errores.correo}
        placeholder="tucorreo@ejemplo.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
      />
      <FormInput
        label="Contraseña"
        value={password}
        onChangeText={setPassword}
        error={errores.password}
        placeholder="Tu contraseña"
        secureTextEntry
        autoCapitalize="none"
        onSubmitEditing={manejarLogin}
      />

      <Button title="Ingresar" onPress={manejarLogin} loading={enviando} disabled={conGoogle} />

      {google.disponible ? (
        <>
          <SeparadorO />
          <GoogleButton onPress={manejarGoogle} loading={conGoogle} disabled={enviando} />
        </>
      ) : null}
      <AvisoDemora activo={conGoogle || enviando} />

      {sinVerificar ? (
        <Button
          title="Verificar mi cuenta"
          variant="secundario"
          onPress={() => router.push({ pathname: '/verificar', params: { correo: correo.trim() } })}
        />
      ) : null}

      <View style={styles.pie}>
        <Text style={styles.textoPie}>¿No tienes cuenta? </Text>
        <Link href="/registro" style={styles.enlace}>
          Regístrate
        </Link>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  pie: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', marginTop: 8 },
  textoPie: { color: colores.textoSuave, fontSize: 14 },
  // Relleno vertical para un área táctil de al menos 44 px.
  enlace: { color: colores.primario, fontSize: 14, fontWeight: '600', paddingVertical: 13 },
});
