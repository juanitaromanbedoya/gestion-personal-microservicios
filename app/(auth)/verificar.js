import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AuthScreen from '../../src/components/AuthScreen';
import FormInput from '../../src/components/FormInput';
import Button from '../../src/components/Button';
import Message from '../../src/components/Message';
import { validarCorreo } from '../../src/components/validaciones';
import { reenviarVerificacion, verificar } from '../../src/services/authService';

export default function VerificarScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const [correo, setCorreo] = useState(typeof params.correo === 'string' ? params.correo : '');
  const [codigo, setCodigo] = useState('');
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState(null); // { tipo, texto, detalles }
  const [verificando, setVerificando] = useState(false);
  const [reenviando, setReenviando] = useState(false);

  const manejarVerificar = async () => {
    const nuevosErrores = {
      correo: validarCorreo(correo),
      codigo: codigo.trim() ? null : 'Ingresa el código que llegó a tu correo',
    };
    setErrores(nuevosErrores);
    setMensaje(null);
    if (nuevosErrores.correo || nuevosErrores.codigo) return;

    setVerificando(true);
    try {
      // POST /api/auth/verificar { correo, codigo } → 200
      await verificar({ correo: correo.trim(), codigo: codigo.trim() });
      router.replace({ pathname: '/login', params: { correo: correo.trim(), verificado: '1' } });
    } catch (e) {
      const texto =
        e.status === 400 ? 'El código es inválido, ya fue usado o venció. Puedes pedir uno nuevo.' : e.message;
      setMensaje({ tipo: 'error', texto, detalles: e.status === 400 ? [] : e.detalles });
    } finally {
      setVerificando(false);
    }
  };

  const manejarReenviar = async () => {
    const errorCorreo = validarCorreo(correo);
    setErrores({ correo: errorCorreo });
    setMensaje(null);
    if (errorCorreo) return;

    setReenviando(true);
    try {
      // POST /api/auth/reenviar-verificacion { correo } → 200 (el nuevo código anula al anterior)
      await reenviarVerificacion({ correo: correo.trim() });
      setCodigo('');
      setMensaje({ tipo: 'exito', texto: 'Te enviamos un código nuevo. El anterior ya no sirve.' });
    } catch (e) {
      setMensaje({ tipo: 'error', texto: e.message, detalles: e.detalles });
    } finally {
      setReenviando(false);
    }
  };

  return (
    <AuthScreen
      titulo="Verifica tu correo"
      subtitulo="Escribe el código que enviamos a tu correo. Vence en 15 minutos."
    >
      <Message tipo={mensaje?.tipo} texto={mensaje?.texto} detalles={mensaje?.detalles} />

      <FormInput
        label="Correo"
        value={correo}
        onChangeText={setCorreo}
        error={errores.correo}
        placeholder="tucorreo@ejemplo.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <FormInput
        label="Código"
        value={codigo}
        onChangeText={setCodigo}
        error={errores.codigo}
        placeholder="Código de verificación"
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.codigo}
        onSubmitEditing={manejarVerificar}
      />

      <Button title="Verificar" onPress={manejarVerificar} loading={verificando} disabled={reenviando} />
      <Button
        title="Reenviar código"
        variant="secundario"
        onPress={manejarReenviar}
        loading={reenviando}
        disabled={verificando}
      />
      <Button title="Volver al inicio de sesión" variant="secundario" onPress={() => router.replace('/login')} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  codigo: { fontSize: 20, letterSpacing: 4, textAlign: 'center' },
});
