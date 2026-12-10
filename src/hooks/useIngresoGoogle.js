import { useState } from 'react';
import { Platform } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { abrirGoogleEnEstaPestana } from '../services/googleAuth';

// El ingreso con Google es opcional: solo se muestra si EXPO_PUBLIC_GOOGLE_LOGIN=true en el .env.
// Celular: navegador del sistema y vuelta a la app. Web: misma pestaña y vuelta a /auth.
export const GOOGLE_DISPONIBLE = process.env.EXPO_PUBLIC_GOOGLE_LOGIN === 'true';
const esWeb = Platform.OS === 'web';

// Mensaje para la pantalla según el error del ingreso con Google.
function mensajeDeError(e) {
  if (e.cancelado) {
    return { texto: 'Cancelaste el ingreso con Google. Si te apareció un error en el navegador, intenta de nuevo.' };
  }
  if (e.status === 401) {
    return { texto: 'El código de Google venció o ya se usó. Vuelve a tocar "Continuar con Google".' };
  }
  return { texto: e.message || 'No se pudo ingresar con Google.', detalles: e.detalles };
}

/**
 * Ingreso con Google compartido por Login y Registro.
 * ingresar() devuelve null si todo salió bien (Stack.Protected lleva a las pestañas)
 * o { texto, detalles } con el mensaje de error para mostrar.
 */
export default function useIngresoGoogle() {
  const { iniciarSesionConGoogle } = useAuth();
  const [conGoogle, setConGoogle] = useState(false);

  const ingresar = async () => {
    setConGoogle(true);
    if (esWeb) {
      // La página se va a Google; al volver, app/auth.js termina el ingreso.
      try {
        await abrirGoogleEnEstaPestana();
        return null;
      } catch (e) {
        setConGoogle(false);
        return mensajeDeError(e);
      }
    }
    try {
      await iniciarSesionConGoogle();
      return null;
    } catch (e) {
      return mensajeDeError(e);
    } finally {
      setConGoogle(false);
    }
  };

  return { disponible: GOOGLE_DISPONIBLE, conGoogle, ingresar };
}
