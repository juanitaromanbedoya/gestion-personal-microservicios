import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { borrarToken, guardarToken, obtenerToken } from '../services/tokenStorage';
import * as authService from '../services/authService';
import {
  escucharRetornoGoogle,
  intercambiarCodigo,
  obtenerCodigoGoogle,
  tomarCodigoDeUrlInicial,
} from '../services/googleAuth';
import { ApiError, setManejadorNoAutorizado } from '../services/api';

const AuthContext = createContext(null);

// En web el código de Google lo canjea la ruta app/auth.js. Por eso la escucha de enlaces
// y la URL inicial (que en web es la URL de la página) solo se usan en el celular.
const esWeb = Platform.OS === 'web';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true); // true mientras se lee el token guardado

  const cerrarSesion = useCallback(async () => {
    await borrarToken();
    setToken(null);
    setUsuario(null);
  }, []);

  // Cualquier 401 en una petición con token cierra la sesión; Stack.Protected lleva al login.
  useEffect(() => {
    setManejadorNoAutorizado(() => {
      cerrarSesion();
    });
    return () => setManejadorNoAutorizado(null);
  }, [cerrarSesion]);

  const cargarPerfil = useCallback(async () => {
    try {
      const datos = await authService.perfil();
      setUsuario(datos);
      return datos;
    } catch {
      // Un 401 ya cerró la sesión mediante el manejador global.
      return null;
    }
  }, []);

  // Guarda el token de una respuesta { token, cuenta } (login normal o Google) e inicia la sesión.
  const establecerSesion = useCallback(
    async (datos) => {
      const nuevoToken = authService.extraerToken(datos);
      if (!nuevoToken) {
        throw new ApiError('El servidor no devolvió un token', 500);
      }
      await guardarToken(nuevoToken);
      if (datos.cuenta) setUsuario(datos.cuenta);
      setToken(nuevoToken); // Stack.Protected lleva a las pestañas
      cargarPerfil();
    },
    [cargarPerfil]
  );

  // Cambia un código de Google que llegó fuera del flujo del botón (tarde, o porque Expo Go
  // reabrió la app con el enlace de retorno). Si falla (vencido o ya usado), se ignora.
  const ingresarConCodigoPendiente = useCallback(
    async (codigo) => {
      try {
        await establecerSesion(await intercambiarCodigo(codigo));
        return true;
      } catch {
        return false;
      }
    },
    [establecerSesion]
  );

  // Escucha los enlaces de retorno de Google mientras la app está abierta.
  useEffect(
    () => (esWeb ? undefined : escucharRetornoGoogle(ingresarConCodigoPendiente)),
    [ingresarConCodigoPendiente]
  );

  // Al abrir la app: si se abrió con un código de Google pendiente, se usa; si no,
  // se restaura la sesión guardada en expo-secure-store.
  useEffect(() => {
    (async () => {
      try {
        const codigo = esWeb ? null : await tomarCodigoDeUrlInicial();
        if (codigo && (await ingresarConCodigoPendiente(codigo))) return;

        const guardado = await obtenerToken();
        if (guardado) {
          setToken(guardado);
          cargarPerfil();
        }
      } finally {
        setCargando(false);
      }
    })();
    // Solo al montar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const iniciarSesion = useCallback(
    async (correo, password) => {
      await establecerSesion(await authService.login({ correo, password }));
    },
    [establecerSesion]
  );

  // Ingreso con Google: navegador del sistema → código de un solo uso → token.
  const iniciarSesionConGoogle = useCallback(async () => {
    const codigo = await obtenerCodigoGoogle();
    await establecerSesion(await intercambiarCodigo(codigo));
  }, [establecerSesion]);

  // Solo web: canjea el código que llegó a app/auth.js. Lanza el error si falla.
  const iniciarSesionConCodigoGoogle = useCallback(
    async (codigo) => {
      await establecerSesion(await intercambiarCodigo(codigo));
    },
    [establecerSesion]
  );

  const valor = useMemo(
    () => ({
      token,
      usuario,
      cargando,
      autenticado: Boolean(token),
      iniciarSesion,
      iniciarSesionConGoogle,
      iniciarSesionConCodigoGoogle,
      cerrarSesion,
      cargarPerfil,
    }),
    [token, usuario, cargando, iniciarSesion, iniciarSesionConGoogle, iniciarSesionConCodigoGoogle, cerrarSesion, cargarPerfil]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return contexto;
}
