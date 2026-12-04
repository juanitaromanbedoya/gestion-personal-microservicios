import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'auth_token';

export function guardarToken(token) {
  return SecureStore.setItemAsync(TOKEN_KEY, token);
}

export function obtenerToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export function borrarToken() {
  return SecureStore.deleteItemAsync(TOKEN_KEY);
}
