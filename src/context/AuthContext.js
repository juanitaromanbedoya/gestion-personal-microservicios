import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { borrarToken, guardarToken, obtenerToken } from '../services/tokenStorage';
import * as authService from '../services/authService';
import { intercambiarCodigo, obtenerCodigoGoogle } from '../services/googleAuth';
import { ApiError, setManejadorNoAutorizado } from '../services/api';

const AuthContext = createContext(null);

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

  // Al abrir la app se restaura la sesión desde expo-secure-store.
  useEffect(() => {
    (async () => {
      try {
        const guardado = await obtenerToken();
        if (guardado) {
          setToken(guardado);
          cargarPerfil();
        }
      } finally {
        setCargando(false);
      }
    })();
  }, [cargarPerfil]);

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

  const valor = useMemo(
    () => ({
      token,
      usuario,
      cargando,
      autenticado: Boolean(token),
      iniciarSesion,
      iniciarSesionConGoogle,
      cerrarSesion,
      cargarPerfil,
    }),
    [token, usuario, cargando, iniciarSesion, iniciarSesionConGoogle, cerrarSesion, cargarPerfil]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return contexto;
}
