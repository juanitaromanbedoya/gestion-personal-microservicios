# Gestión de personal: app móvil

App en **React Native con Expo y Expo Router** (JavaScript) para el backend de gestión de personal. Permite registrarse, verificar el correo, iniciar sesión, administrar personas con sus teléfonos y redes sociales, y descargar el reporte en PDF.

El backend está en este mismo repositorio, en otras ramas:

| Rama | Contenido |
|---|---|
| `main` | Documentación del backend, scripts SQL y colección de Postman |
| `srv-autenticacion` | Registro, verificación por correo, login y Google (OAuth 2.0) |
| `srv-gestion` | Personas, teléfonos y redes sociales |
| `srv-reportes` | Reporte de personas en PDF |
| `front-app` | Esta app |

## Requisitos

- **Node.js 22.13 o superior** (lo exige Expo SDK 58).
- **Expo Go** en el celular (Android o iOS), en su versión más reciente.
- El computador y el celular en la **misma red Wi-Fi**.

## Cómo correrla

```bash
git clone https://github.com/juanitaromanbedoya/gestion-personal-microservicios.git
cd gestion-personal-microservicios
git checkout front-app
npm install
cp .env.example .env
```

Abre `.env` y escribe las direcciones públicas de los tres servicios en Render, sin barra final. Están en la tabla *Servicios, ramas y direcciones* del README de la rama `main`.

```
EXPO_PUBLIC_AUTH_URL=
EXPO_PUBLIC_GESTION_URL=
EXPO_PUBLIC_REPORTES_URL=
EXPO_PUBLIC_GOOGLE_LOGIN=false
```

Deja `EXPO_PUBLIC_GOOGLE_LOGIN=false` salvo que quieras probar el ingreso con Google (ver *Ingreso con Google (opcional)* más abajo).

Después inicia la app:

```bash
npx expo start
```

Escanea el código QR con Expo Go (en iOS, con la cámara). Si el celular no puede conectarse al computador, prueba con `npx expo start --tunnel`.

## Pantallas

| Pantalla | Qué hace |
|---|---|
| **Login** | Ingreso con correo y contraseña. Si la cuenta no está verificada, lleva a la verificación. El botón "Continuar con Google" solo aparece si está activado (ver más abajo). |
| **Registro** | Crea una cuenta con nombre, correo y contraseña (8 o más caracteres, con mayúscula, minúscula y número). Envía un código al correo. |
| **Verificación** | Recibe el código del correo. Permite pedir un código nuevo, que anula el anterior. |
| **Personas** | Lista las personas con sus teléfonos y redes sociales. Se actualiza deslizando hacia abajo. El botón "Nueva persona" abre un formulario (datos personales, teléfonos y perfiles sociales) con las mismas validaciones del servidor. Cada persona tiene un botón para eliminarla, con confirmación. |
| **Reporte** | Genera el PDF de todo el personal y abre el menú del sistema para verlo, guardarlo o compartirlo. |
| **Perfil** | Muestra el correo de la cuenta y el botón para cerrar sesión. |

Si el token vence o es inválido, la app cierra la sesión y vuelve al login.

## Estructura

```
app/                Pantallas (Expo Router: cada archivo es una ruta)
├── (auth)/         login, registro y verificación (sin sesión)
└── (tabs)/         Personas, Reporte y Perfil (con sesión)
src/
├── services/       Cliente de API (fetch + token), llamadas a cada servicio, PDF y Google
├── context/        AuthContext: sesión, login y logout
├── components/     Componentes reutilizables, estilos y validaciones
└── hooks/          useDemora (aviso cuando el servidor tarda)
```

Los estilos están hechos solo con `StyleSheet`. El token se guarda cifrado en el dispositivo con `expo-secure-store`.

## Notas

- **Servidores en plan gratuito:** Render suspende los servicios tras 15 minutos sin uso, y la primera petición puede tardar hasta un minuto. La app muestra un aviso mientras tanto. Conviene abrir las tres direcciones en el navegador antes de probar.
- **Cuenta de prueba:** se entrega por un medio privado. No está en el repositorio.

## Ingreso con Google (opcional)

Viene desactivado. Para revisar la app, **el camino principal es el login con correo**. Para activarlo, en el `.env` de la app cambia a `EXPO_PUBLIC_GOOGLE_LOGIN=true` y reinicia con `npx expo start -c` (la APK ya lo trae activado).

La app le dice al servidor a dónde volver con el parámetro `redirect`, así que no hay que cambiar nada en Render:

- **Expo Go:** `exp://<IP-del-computador>:8081/--/auth`. El celular y el computador deben estar en la misma red local (no sirve con `--tunnel`).
- **Web:** `http://localhost:8000/auth` (inicia con `npx expo start --port 8000`).
- **APK:** `gestionpersonal://auth`.

Si el servidor no acepta la dirección, la app muestra un mensaje en lugar de abrir Google. Además, la aplicación de Google está en modo de prueba: solo pueden ingresar los usuarios de prueba registrados.

## Seguridad

El repositorio no guarda secretos. El archivo `.env` está en `.gitignore`, y `.env.example` solo trae los nombres de las variables, sin valores. La app solo necesita las direcciones públicas de los servicios: no usa claves, contraseñas ni tokens fijos.
