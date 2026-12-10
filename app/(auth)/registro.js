import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import AuthScreen from '../../src/components/AuthScreen';
import FormInput from '../../src/components/FormInput';
import Button from '../../src/components/Button';
import Message from '../../src/components/Message';
import { colores } from '../../src/components/theme';
import { validarCorreo, validarPassword } from '../../src/components/validaciones';
import { registro } from '../../src/services/authService';
import AvisoDemora from '../../src/components/AvisoDemora';
import GoogleButton, { SeparadorO } from '../../src/components/GoogleButton';
import useIngresoGoogle from '../../src/hooks/useIngresoGoogle';

export default function RegistroScreen() {
  const router = useRouter();

  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const google = useIngresoGoogle();

  // Mismo ingreso con Google que en Login (crea la cuenta si no existe).
  const manejarGoogle = async () => {
    setErrorApi(null);
    const error = await google.ingresar(); // si sale bien, Stack.Protected lleva a las pestañas
    if (error) setErrorApi(error);
  };

  const manejarRegistro = async () => {
    const nuevosErrores = {
      nombre: nombre.trim() ? null : 'Ingresa tu nombre',
      correo: validarCorreo(correo),
      password: validarPassword(password),
      confirmacion: confirmacion === password ? null : 'Las contraseñas no coinciden',
    };
    setErrores(nuevosErrores);
    setErrorApi(null);
    if (Object.values(nuevosErrores).some(Boolean)) return;

    setEnviando(true);
    try {
      // POST /api/auth/registro { correo, password, nombre } → 201 y envío del código
      await registro({ correo: correo.trim(), password, nombre: nombre.trim() });
      router.replace({ pathname: '/verificar', params: { correo: correo.trim() } });
    } catch (e) {
      if (e.status === 409) {
        setErrorApi({ texto: 'Ya existe una cuenta con ese correo.' });
      } else {
        setErrorApi({ texto: e.message, detalles: e.detalles });
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <AuthScreen titulo="Crear cuenta" subtitulo="Te enviaremos un código a tu correo para verificar la cuenta.">
      <Message texto={errorApi?.texto} detalles={errorApi?.detalles} />

      <FormInput
        label="Nombre"
        value={nombre}
        onChangeText={setNombre}
        error={errores.nombre}
        placeholder="Tu nombre"
        autoComplete="name"
      />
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
        placeholder="Mínimo 8 caracteres"
        secureTextEntry
        autoCapitalize="none"
      />
      <FormInput
        label="Confirmar contraseña"
        value={confirmacion}
        onChangeText={setConfirmacion}
        error={errores.confirmacion}
        placeholder="Repite la contraseña"
        secureTextEntry
        autoCapitalize="none"
        onSubmitEditing={manejarRegistro}
      />

      <Button title="Registrarme" onPress={manejarRegistro} loading={enviando} disabled={google.conGoogle} />

      {google.disponible ? (
        <>
          <SeparadorO />
          <GoogleButton onPress={manejarGoogle} loading={google.conGoogle} disabled={enviando} />
        </>
      ) : null}
      <AvisoDemora activo={google.conGoogle || enviando} />

      <View style={styles.pie}>
        <Text style={styles.textoPie}>¿Ya tienes cuenta? </Text>
        <Link href="/login" style={styles.enlace}>
          Inicia sesión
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
