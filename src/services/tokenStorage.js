import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'auth_token';
const esWeb = Platform.OS === 'web';

// En el celular el token va cifrado con expo-secure-store. En el navegador no existe ese
// almacenamiento, así que se usa localStorage. Si localStorage falla (modo privado o
// bloqueado), el token queda solo en memoria mientras la pestaña esté abierta.
let tokenEnMemoria = null;

export async function guardarToken(token) {
  if (esWeb) {
    tokenEnMemoria = token;
    try {
      window.localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // Se queda en memoria.
    }
    return;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function obtenerToken() {
  if (esWeb) {
    try {
      return window.localStorage.getItem(TOKEN_KEY) ?? tokenEnMemoria;
    } catch {
      return tokenEnMemoria;
    }
  }
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function borrarToken() {
  if (esWeb) {
    tokenEnMemoria = null;
    try {
      window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      // Nada que borrar.
    }
    return;
  }
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
