# Gestión de personal: app móvil y web

## 1. Qué es

App para el backend de gestión de personal. Permite registrarse, verificar el correo, iniciar sesión (con correo o con Google), administrar personas con sus teléfonos y redes sociales, y descargar el reporte en PDF. Funciona en el celular (Android e iOS) y en el navegador.

**Tecnologías:** Expo (SDK 58), Expo Router, React Native y JavaScript. Los estilos están hechos solo con `StyleSheet`.

El backend está en este mismo repositorio, en otras ramas:

| Rama | Contenido |
|---|---|
| `main` | Documentación del backend, scripts SQL y colección de Postman |
| `srv-autenticacion` | Registro, verificación por correo, login y Google (OAuth 2.0) |
| `srv-gestion` | Personas, teléfonos y redes sociales |
| `srv-reportes` | Reporte de personas en PDF |
| `front-app` | Esta app |

## 2. Requisitos y variables de entorno

- **Node.js 22.13 o superior** (lo exige Expo SDK 58).
- **Expo Go** en el celular, en su versión más reciente.

```bash
git clone https://github.com/juanitaromanbedoya/gestion-personal-microservicios.git
cd gestion-personal-microservicios
git checkout front-app
npm install
cp .env.example .env
```

Completa el `.env` con las direcciones del backend (ver sección 6), sin barra final:

```
EXPO_PUBLIC_AUTH_URL=
EXPO_PUBLIC_GESTION_URL=
EXPO_PUBLIC_REPORTES_URL=
EXPO_PUBLIC_GOOGLE_LOGIN=false
```

`EXPO_PUBLIC_GOOGLE_LOGIN=true` muestra el botón "Continuar con Google". Si cambias el `.env`, reinicia con `npx expo start -c`.

**Nunca subas el `.env` al repositorio.** Ya está en `.gitignore`; `.env.example` solo trae los nombres de las variables.

## 3. Cómo ejecutarlo

**En el celular (Expo Go):** el computador y el celular deben estar en la **misma red Wi-Fi**.

```bash
npx expo start
```

Escanea el código QR con Expo Go (en iOS, con la cámara).

**En la web:**

```bash
npx expo start --port 8000
```

Luego abre `http://localhost:8000`. Usa el puerto 8000 porque el backend, por CORS, solo acepta peticiones desde esa dirección.

## 4. Inicio de sesión

**Correo y contraseña:** en *Registro* se crea la cuenta (contraseña de 8 o más caracteres, con mayúscula, minúscula y número) y el servidor envía un código al correo. En *Verificación* se escribe ese código; se puede pedir uno nuevo, que anula el anterior. Después se ingresa desde *Login*.

**Google:** la aplicación de Google está en **modo de pruebas**, así que solo pueden ingresar los usuarios de prueba registrados. El camino principal para revisar la app es el login con correo.

Al tocar "Continuar con Google", la app envía al servidor el parámetro `redirect` con la dirección a la que debe volver. El backend lo valida contra una lista permitida y, si no está, responde con error y la app muestra un mensaje:

| Dónde corre la app | `redirect` |
|---|---|
| APK | `gestionpersonal://auth` |
| Web | `http://localhost:8000/auth` |
| Expo Go | `exp://IP:PUERTO/--/auth` (IP privada de la red local) |

El servidor devuelve un código de un solo uso, que la app cambia por el token. En el celular el token se guarda cifrado con `expo-secure-store`; en la web, en el almacenamiento del navegador. Si el token vence, la app cierra la sesión y vuelve al login.

## 5. Generar la APK con EAS

El archivo `eas.json` ya trae el perfil `preview`, que genera una APK instalable con las direcciones del backend y Google activado. Se necesita una cuenta gratuita en expo.dev.

```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build -p android --profile preview
```

Cuando pregunte por el *Android Keystore*, responde que sí para que EAS lo genere. Al terminar, la terminal muestra el enlace de descarga.

La APK se entrega como **archivo aparte**, porque el enlace de descarga de EAS caduca. Para instalarla, el celular debe permitir apps de origen desconocido.

## 6. Backend

Son tres servicios en Render:

| Servicio | Dirección |
|---|---|
| Autenticación | https://srv-autenticacion-jr9d.onrender.com |
| Gestión | https://srv-gestion-7k1x.onrender.com |
| Reportes | https://srv-reportes-w350.onrender.com |

Están en el plan gratuito: se suspenden tras 15 minutos sin uso y **el primer llamado puede tardar hasta 1 minuto**. La app muestra un aviso mientras tanto. Conviene abrir las tres direcciones en el navegador antes de probar.

## Pantallas

| Pantalla | Qué hace |
|---|---|
| **Login** | Ingreso con correo y contraseña, o con Google si está activado. Si la cuenta no está verificada, lleva a la verificación. |
| **Registro** | Crea una cuenta con nombre, correo y contraseña. |
| **Verificación** | Recibe el código del correo y permite pedir uno nuevo. |
| **Personas** | Lista las personas con sus teléfonos y redes sociales. Permite crear (con las mismas validaciones del servidor) y eliminar, con confirmación. |
| **Reporte** | Genera el PDF de todo el personal para verlo, guardarlo o compartirlo. |
| **Perfil** | Muestra el correo de la cuenta y el botón para cerrar sesión. |

## Estructura

```
app/                Pantallas (Expo Router: cada archivo es una ruta)
├── (auth)/         login, registro y verificación (sin sesión)
├── (tabs)/         Personas, Reporte y Perfil (con sesión)
└── auth.js         Regreso de Google en la web
src/
├── services/       Cliente de API (fetch + token), servicios, PDF y Google
├── context/        AuthContext: sesión, login y logout
├── components/     Componentes reutilizables, estilos y validaciones
├── hooks/          Aviso de demora, diseño responsive e ingreso con Google
└── utils/          Diálogos y estilos globales de la web
```

## Seguridad

El repositorio no guarda secretos: la app solo usa las direcciones públicas de los servicios, sin claves, contraseñas ni tokens fijos. La cuenta de prueba se entrega por un medio privado.
