# Gestión de personal: backend con microservicios

Backend en **Node.js + Express** para administrar personas, teléfonos y perfiles en redes sociales. Se compone de tres microservicios independientes, con inicio de sesión por correo verificado y por Google (OAuth 2.0), y un reporte de todo el personal en PDF.

Evaluación individual del Tecnólogo en Análisis y Desarrollo de Software (SENA), fichas 3406204 y 3406211.

## Arquitectura

```mermaid
flowchart LR
  C[Cliente: app React Native o Postman] -->|registro, login, OAuth| A[srv-autenticacion :3001]
  C -->|HTTPS + JWT| G[srv-gestion :3000]
  C -->|HTTPS + JWT| R[srv-reportes :3002]
  R -->|HTTPS + JWT reenviado| G
  A --> S1[(Supabase - esquema authentication)]
  G --> S2[(Supabase - esquema personal_management)]
  A --> X[EmailJS y Google]
```

`srv-autenticacion` firma el JWT (HS256). `srv-gestion` y `srv-reportes` lo verifican por sí mismos con el mismo `JWT_SECRET`. Ningún servicio consulta las tablas de otro: reportes pide los datos a gestión por HTTPS.

## Servicios, ramas y direcciones

| Servicio | Rama | Plataforma | Puerto local | Dirección pública |
|---|---|---|---|---|
| Autenticación | `srv-autenticacion` | Render | 3001 | https://srv-autenticacion-jr9d.onrender.com |
| Gestión de personal | `srv-gestion` | Render | 3000 | https://srv-gestion-7k1x.onrender.com |
| Reportes | `srv-reportes` | Render | 3002 | https://srv-reportes-w350.onrender.com |

La rama `main` solo contiene documentación: este README, los scripts SQL, la colección de Postman y las evidencias. Las ramas de servicio no se fusionan entre sí ni en `main`.

> **Plan gratuito de Render:** un servicio se suspende tras 15 minutos sin tráfico y tarda cerca de un minuto en volver. La primera petición después de una pausa puede demorar (en el reporte, que usa los tres servicios, hasta unos 30 segundos o más). Conviene abrir la dirección de cada servicio antes de probar.

## Front (React Native)

La app móvil que consume este backend está en la rama `front-app` de este mismo repositorio (Expo + Expo Router). Sus instrucciones de instalación y uso están en el README de esa rama.

Las ramas del backend (`main`, `srv-autenticacion`, `srv-gestion` y `srv-reportes`) quedaron congeladas el 4 de diciembre de 2026 y están marcadas con las etiquetas `entrega-2026-12-04-main`, `entrega-2026-12-04-srv-autenticacion`, `entrega-2026-12-04-srv-gestion` y `entrega-2026-12-04-srv-reportes`.

## Estructura de cada servicio

Cada servicio se organiza por capas: rutas → middleware → controladores → services → modelos (y repositorios).

```
src/
├── config/        # app, base de datos y variables de entorno
├── routes/
├── middleware/    # autenticación JWT, validación y manejo de errores
├── controllers/
├── services/      # lógica de negocio
├── models/        # clases con campos privados (#) y setters que validan
├── repositories/  # acceso a datos (autenticación)
└── utils/         # validadores, helpers y funciones de seguridad
```

## Instalación local

Requiere Node.js 20.12 o superior.

```bash
git clone -b srv-gestion https://github.com/juanitaromanbedoya/gestion-personal-microservicios.git srv-gestion
cd srv-gestion
npm install
cp .env.example .env      # completar los valores
npm start
```

Se repite igual con las ramas `srv-autenticacion` y `srv-reportes`. Los tres servicios deben usar **el mismo `JWT_SECRET`**.

## Base de datos

PostgreSQL en Supabase, usado solo como base de datos (sin Supabase Auth), con dos esquemas: `authentication` y `personal_management`. Cada servicio usa solo el suyo, y las tablas no están en `public`. La conexión es por el *pooler*: modo *session* (puerto 5432) en Render.

Los scripts están en [`parametrizacion/`](parametrizacion):

1. `01_authentication.sql`: esquema de autenticación.
2. `02_personal_management.sql`: esquema de gestión de personal.
3. `03_datos_ejemplo.sql`: datos ficticios de ejemplo.

## Variables de entorno

| Servicio | Variable | Descripción |
|---|---|---|
| Todos | `PORT` | Lo define Render; en local usa 3000, 3001 o 3002 |
| Todos | `JWT_SECRET` | Secreto compartido para firmar y verificar el JWT |
| Gestión y autenticación | `DATABASE_URL` | Cadena de conexión del pooler de Supabase |
| Autenticación | `JWT_EXPIRES_IN` | Duración del token (por ejemplo `2h`) |
| Autenticación | `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | Envío del correo de verificación |
| Autenticación | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Credenciales OAuth de Google |
| Autenticación | `SERVICE_URL` | Dirección pública de este servicio |
| Autenticación | `APP_REDIRECT_URL` | Dirección a la que se regresa con el código de un solo uso |
| Reportes | `GESTION_URL` | Dirección pública de `srv-gestion` |

Los secretos solo viven en el `.env` local (excluido por `.gitignore`) y en el panel de Render. Cada rama incluye un `.env.example` sin valores.

## Despliegue en Render

Un *Web Service* por servicio: repositorio `gestion-personal-microservicios`, **Language** Node, **Branch** la rama del servicio, **Build** `npm install`, **Start** `npm start`, plan gratuito. Las variables de entorno se configuran en la pestaña *Environment*.

## Configuración de proveedores

**EmailJS:** servicio de Gmail conectado, plantilla con las variables `{{to_email}}`, `{{nombre}}` y `{{codigo}}`, y en *Account → Security* el modo **Server-side** para permitir el envío desde el backend con la clave privada.

**Google (OAuth 2.0):** cliente de tipo *Aplicación web* en Google Cloud con estas direcciones de redireccionamiento autorizadas:

```
http://localhost:3001/api/auth/google/callback
https://srv-autenticacion-jr9d.onrender.com/api/auth/google/callback
```

La aplicación está en modo de prueba: solo pueden ingresar los usuarios de prueba registrados.

**Facebook:** pendiente en esta entrega.

## Endpoints

### Autenticación

| Método y ruta | Entrada | Resultado |
|---|---|---|
| `POST /api/auth/registro` | `correo`, `password`, `nombre` | `201` y envío del código. `409` si el correo existe |
| `POST /api/auth/verificar` | `correo`, `codigo` | `200`. `400` si es inválido, usado o vencido |
| `POST /api/auth/reenviar-verificacion` | `correo` | `200`; el nuevo código anula al anterior |
| `POST /api/auth/login` | `correo`, `password` | `200` con el token. `401` credenciales incorrectas. `403` cuenta sin verificar |
| `GET /api/auth/google` y `/google/callback` | | Redirección a Google y regreso con un código de un solo uso |
| `POST /api/auth/oauth/token` | `codigo` | `200` con el token. `401` si es inválido, usado o vencido |
| `GET /api/auth/oauth/resultado` | `codigo` (en la URL) | Muestra el código recibido, para probar sin la app |
| `GET /api/auth/perfil` | Token | `200` con los datos de la cuenta, sin información sensible |

### Gestión de personal (todos exigen token)

| Recurso | Endpoints |
|---|---|
| Personas | `GET /api/usuarios`, `GET /api/usuarios/completo`, `GET /api/usuarios/:id`, `POST /api/usuarios`, `PUT /api/usuarios/:id`, `DELETE /api/usuarios/:id` (borrado lógico) |
| Teléfonos | `GET /api/telefonos`, `GET /api/telefonos/usuario/:usuarioId`, `POST /api/telefonos`, `PUT /api/telefonos/:id`, `DELETE /api/telefonos/:id` |
| Redes sociales | `GET /api/redes-sociales`, `POST /api/redes-sociales`, `PUT /api/redes-sociales/:id`, `DELETE /api/redes-sociales/:id` |
| Perfiles sociales | `GET /api/perfiles-sociales`, `GET /api/perfiles-sociales/usuario/:usuarioId`, `POST /api/perfiles-sociales`, `PUT` y `DELETE /api/perfiles-sociales/:redSocialId/:usuarioId` |

### Reportes

| Método y ruta | Resultado |
|---|---|
| `GET /api/reportes/personas` | `200` con el PDF (`Content-Disposition: attachment`). `401` sin token. `502` o `503` si gestión no responde |

Todos los servicios responden `GET /` con un mensaje que confirma que están activos. Los errores tienen el mismo formato: `{ "error": "mensaje", "detalles": [] }`.

## Patrones de diseño

| Patrón | Servicio | Archivo | Problema que resuelve | Justificación |
|---|---|---|---|---|
| Repository | Autenticación | `src/repositories/cuentaRepository.js`, `verificacionRepository.js`, `oauthRepository.js` | Evita SQL en la lógica de negocio | Los services piden datos ("buscar cuenta por correo") sin conocer las consultas |
| Observer | Autenticación | `src/events/eventosCuenta.js`, `suscriptores.js` | Desacopla el registro del envío del correo | El registro anuncia "verificación solicitada" y el módulo de correo reacciona; si el correo falla, la cuenta queda creada y se puede reenviar |
| Strategy | Autenticación | `src/strategies/googleStrategy.js`, `src/services/oauthService.js` | Cada proveedor OAuth se comporta distinto | El servicio usa una interfaz común (construir la URL y obtener el perfil) y no sabe qué proveedor es |
| Facade | Reportes | `src/facades/reporteFacade.js` | Generar el reporte exige varios pasos | `generarReporte()` pide los datos, los organiza y dibuja el PDF, y oculta ese detalle al controlador |
| Decorator | Reportes | `src/utils/reintentos.js` | Gestión puede estar dormida en Render | Agrega reintentos a la llamada entre servicios sin modificarla |

## Validación, encapsulamiento y errores

- Todo dato que entra se valida en el servidor con `400` y el campo que falla: correo, contraseña (8 o más caracteres con mayúscula, minúscula y número), textos, fecha de nacimiento no futura, teléfono (7 a 15 dígitos) y su tipo (Celular, Fijo, Trabajo u Otro), direcciones web (`http://` o `https://`) e identificadores enteros positivos. La edad, el estado de la persona y la verificación de la cuenta nunca se toman de lo que envía el cliente.
- Las clases del dominio tienen campos privados (`#`) con *getters* y *setters* que validan. Las respuestas no incluyen contraseñas, hashes, códigos ni secretos.
- Todas las consultas SQL llevan parámetros (`$1`, `$2`), sin concatenar valores.
- Las contraseñas se guardan con `crypto.scrypt` y una sal aleatoria. Los códigos de verificación se guardan como hash SHA-256, vencen en 15 minutos, admiten 5 intentos y son de un solo uso.
- Las operaciones que pueden fallar (base de datos, correo, proveedor OAuth, llamadas entre servicios y generación del PDF) van en `try / catch`, y un manejador de errores central en cada servicio los traduce a códigos HTTP sin exponer la traza ni el SQL.

## Paquete de npm para el PDF

El reporte se genera con **`pdfkit`**, declarado en `dependencies` de la rama `srv-reportes`:

```bash
npm install pdfkit
```

## Pruebas y evidencias

- Colección de Postman: [`postman/Gestion_Personal_Microservicios.postman_collection.json`](postman). Usa las variables `urlAuth`, `urlGestion`, `urlReportes`, `correoPrueba`, `passwordPrueba`, `correoNuevo`, `codigoVerificacion`, `codigoOAuth` y `token`. Incluye casos correctos y de error.
- Capturas: [`docs/evidencias/`](docs/evidencias).
- Reporte de ejemplo generado por el sistema desplegado: [`docs/reporte_ejemplo.pdf`](docs/reporte_ejemplo.pdf).

## Notas y limitaciones

- **Facebook:** el inicio de sesión con Facebook no está implementado en esta entrega. Las direcciones y la estructura (`Strategy`) están preparadas para agregarlo.
- **Aviso de Chrome:** la protección de navegación segura de Chrome puede marcar la dirección de autenticación como sitio engañoso al abrir `/api/auth/google`. Es un falso positivo de un dominio nuevo, ya reportado a Google. Si aparece, se puede continuar desde *Detalles*, o probar desde Postman.
- **Cuenta de prueba:** se entrega por un medio privado, no está en el repositorio. Los datos de las personas son ficticios.
- Los secretos de los proveedores están solo en las variables de entorno de cada servicio.