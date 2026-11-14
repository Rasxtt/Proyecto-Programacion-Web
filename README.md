# Vida Universitaria — Clubes y Actividades Estudiantiles

Plataforma web full-stack para la gestión y difusión de clubes estudiantiles y actividades extracurriculares de la Universidad de Lima, desarrollada para el curso de Programación Web (2026-2).

Combina un servidor **Node.js + Express** con vistas **EJS** (sitio público, autenticación y carga de entradas SPA), una aplicación cliente en **React 18 + Vite** dividida por portales (`visitante`, `estudiante` y `directiva`) y una base de datos **PostgreSQL (Supabase)** gestionada mediante **Sequelize** y migraciones **dbmate**.

---

## Funcionalidades por Historia de Usuario

| Historia | Módulo | Funcionalidades principales |
|---|---|---|
| **HU-1** | **Cuenta y acceso** | Página de inicio pública (`/`), inicio de sesión con cifrado `scrypt` y bloqueo temporal tras 5 intentos fallidos (15 min), registro de estudiantes con correo institucional (`@aloe.ulima.edu.pe`), gestión de perfil y cambio de contraseña (`/miCuenta`), y recuperación de acceso en 3 pasos. |
| **HU-2** | **Perfil del club** | Registro de nuevos clubes desde la directiva, edición de identidad, misión, contacto, lugar de reunión y redes sociales, gestión de galería de imágenes, configuración de modalidad de ingreso (`Abierto` / `Con aprobación`) y estado del club (`Activo`, `En receso`, `Inactivo`), además de la ficha pública. |
| **HU-3** | **Directorio y membresías** | Directorio público y autenticado con búsqueda sin tildes, filtros por categoría/estado y ordenamiento; vista **Mis clubes** con retiro voluntario o retiro de solicitud; bandeja de **Solicitudes** (aprobación/rechazo individual o múltiple con motivo) y gestión de **Miembros** (cambio de rol interno y retiro con motivo). |
| **HU-4** | **Actividades** | Cartelera de actividades con filtros por texto, categoría, club, tipo, rango de fechas y paginación; gestión de actividades por la directiva (borradores, publicación, cierre, duplicación y cancelación con motivo obligatorio) y vista de detalle. |
| **HU-5** | **Inscripciones y asistencia** | Inscripción a actividades con validación de cupos, exclusividad para miembros (con opción de solicitar ingreso al club), lista de espera con numeración y promoción automática al cancelar, vista **Mis inscripciones** (próximas, históricas y cancelación hasta 24 h antes), listado de inscritos con exportación a CSV y registro/cierre de asistencia. |
| **HU-6** | **Tablón del club** | Tablón exclusivo para miembros activos y directiva con anuncios fijados, filtro por prioridad (`Alta`, `Media`, `Informativo`), visibilidad (`Solo miembros` o `Pública` en la ficha del club), creación/edición/eliminación de anuncios por la directiva y comentarios en cada anuncio. |

---

## Stack Tecnológico

- **Backend:** Node.js (ES Modules), Express 5, Sequelize 6 + `pg`, `express-session` (`session-file-store`), `connect-flash`, `ejs`, `ejs-mate`, `morgan`.
- **Frontend:** React 18, React Router DOM 7, Axios, Vite 5, Bootstrap 5, FontAwesome.
- **Base de datos y migraciones:** PostgreSQL (Supabase) + `dbmate`.
- **Despliegue:** Vercel (`@vercel/node` y `@vercel/static`).

---

## Estructura del Proyecto

| Ruta | Descripción |
|---|---|
| `admin/apis/` | Endpoints REST `/api/v1/*` para catálogos, clubes, membresías, actividades, inscripciones, asistencia y tablón. |
| `admin/configs/routes.js` | Rutas de la API v1 y entradas Express para las vistas React (`/visitante/*`, `/estudiante/*`, `/directiva/*`). |
| `admin/controllers/` | Controladores que renderizan las vistas EJS contenedoras de cada portal React. |
| `admin/models/` | Modelos Sequelize y definición de asociaciones (`admin/models/index.js`). |
| `admin/repositories/` | Capa de acceso a datos con Sequelize. |
| `admin/services/` | Reglas de negocio, validaciones y control de permisos por historia. |
| `website/` | Rutas, controladores, servicios, repositorios y API de sesión para HU-1 (`routes.js`, `controllers.js`, `services.js`, `repositories.js`, `apis.js`). |
| `configs/` | Bootstrap de Express (`bootstrap.js`), conexión a PostgreSQL (`database.js`), middlewares de autenticación/errores (`middlewares.js`) y utilidades (`helpers.js`). |
| `db/migrations/` | Migraciones SQL vigentes (`dbmate`) para el esquema de Vida Universitaria y carga inicial de catálogos, usuarios, clubes, actividades y anuncios. |
| `docs/` | Modelo relacional de la base de datos (`BD.puml`) y documentación por historias (`historia4/`, `historia5/`, `historia6/`). |
| `public/` | Archivos estáticos, hojas de estilo de vistas EJS (`assets/css/`), imágenes y salida compilada de Vite (`public/dist/`). |
| `src/entries/` | Puntos de entrada Vite/React por portal (`visitante.jsx`, `estudiante.jsx`, `directiva.jsx`). |
| `src/pages/` | Pantallas React organizadas por módulo (`actividades/`, `directive/`, `estudiante/`, `tablon/`, `visitante/`). |
| `src/partials/` y `src/widgets/` | Barras de navegación por rol, pie de página y componentes reutilizables. |
| `views/` | Plantillas EJS para inicio, autenticación (`website/`), errores (`401`, `403`, `404`), layouts y contenedores SPA. |
| `api/index.js` | Punto de entrada serverless para Vercel. |
| `server.js` | Punto de entrada del servidor Express local. |
| `vite.config.js` | Configuración multi-entrada de Vite hacia `public/dist/`. |
| `vercel.json` | Configuración de build y enrutamiento para Vercel. |

### Modelo de Base de Datos

El esquema completo de **Vida Universitaria** y sus relaciones están definidos en PlantUML en [docs/BD.puml](./docs/BD.puml) y materializados en [db/migrations/20261113140000_create_schema.sql](./db/migrations/20261113140000_create_schema.sql) junto con [db/migrations/20261114090000_add_fields_for_pages.sql](./db/migrations/20261114090000_add_fields_for_pages.sql).

---

## Requisitos Previos e Instalación

- **Node.js** (v18 o superior recomendado) y **npm**.
- Una instancia de **PostgreSQL** (local o en **Supabase**).

Instala las dependencias del proyecto:

```bash
npm install
```

---

## Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con las credenciales de conexión a PostgreSQL/Supabase y la configuración del servidor:

| Variable | Uso | Ejemplo / Valor por defecto |
|---|---|---|
| `DB` | Cadena de conexión PostgreSQL usada por `dbmate` (`db:up`, `db:rollback`, `db:new`) | `postgres://usuario:clave@host:5432/postgres?sslmode=require` |
| `DB_HOST` | Host de PostgreSQL para Sequelize | `db.xxxxx.supabase.co` |
| `DB_PORT` | Puerto de PostgreSQL | `5432` |
| `DB_NAME` | Nombre de la base de datos | `postgres` |
| `DB_USER` | Usuario de la base de datos | `postgres` |
| `DB_PASS` | Contraseña de la base de datos | `tu_password` |
| `DB_SSL` | Habilitar SSL en Sequelize (`true` para Supabase/producción) | `true` |
| `PORT` | Puerto HTTP del servidor Express local | `3000` |
| `SESSION_SECRET` | Clave secreta para firmar cookies de sesión | cadena aleatoria segura |
| `NODE_ENV` | Entorno de ejecución (`development` / `production`) | `development` |
| `CORS_ORIGIN` | Orígenes permitidos separados por coma (opcional) | `http://localhost:3000` |
| `VITE_MINIFY` | Minificar bundles de Vite (`true` / `false`) | `false` |
| `SHOW_DB_ERRORS` | Mostrar logs detallados de errores de BD (`true` / `false`) | `true` |
| `LOGGING` | Activar logs HTTP `morgan` también en producción (`true` / `false`) | `false` |

---

## Base de Datos y Migraciones

Las migraciones SQL vigentes están en `db/migrations/` (esquema completo y datos semilla de catálogos, 15 usuarios, 14 clubes, actividades, inscripciones, asistencias, anuncios y comentarios).

```bash
# Aplicar todas las migraciones y cargar los datos de ejemplo
npm run db:up

# Revertir la última migración
npm run db:rollback

# Crear una nueva migración
npm run db:new nombre_migracion
```

---

## Ejecución del Proyecto

### Modo desarrollo (compilación automática + servidor)

```bash
npm run dev
```

Este comando compila los bundles React en `public/dist/`, observa cambios en `src/` y `views/` con `chokidar`, y levanta Express con `nodemon` en `http://localhost:3000`.

### Compilación manual y ejecución del servidor

```bash
npm run build
npm run dev-server
```

También puedes iniciar el servidor directamente con `node server.js`.

### Pruebas

Ejecutar las pruebas unitarias de validación de actividades (`node:test`):

```bash
node --test src/pages/actividades/datosActividades.test.js
```

> Nota: `npm run lint` requiere agregar un archivo `eslint.config.js` en la raíz para la versión de ESLint 9 instalada.

---

## Cuentas de Ejemplo (Datos Semilla)

Después de ejecutar `npm run db:up`, la contraseña de todas las cuentas precargadas es **`123`**:

| Rol / Vista | Correo | Notas |
|---|---|---|
| **Estudiante** | `student@aloe.ulima.edu.pe` | Camila Andrade Quispe (miembro en Club de Robótica y Fotografía, con solicitudes e inscripciones de ejemplo). |
| **Directiva** | `directiva@aloe.ulima.edu.pe` | Lucía Mendoza Ríos (presidencia en Club de Robótica y vicepresidencia en Grupo de Teatro; incluye conmutador entre vista **Directiva** y **Estudiante**). |
| **Administrador** | `bienestar@ulima.edu.pe` | Rosa Paredes Lozano (Bienestar Estudiantil). |
| **Visitante** | *(sin sesión)* | Navegación en `/` y `/visitante/*` en modo lectura. |

---

## Rutas Principales

### Vistas Web

| Portal | Rutas principales |
|---|---|
| **Público y HU-1** | `/`, `/login`, `/registro`, `/cuentaCreada`, `/miCuenta`, `/nueva-password`, `/nueva-paso2`, `/nueva-paso3/:token`, `/logout` |
| **Visitante** | `/visitante`, `/visitante/directorio`, `/visitante/clubes/:id`, `/visitante/cartelera`, `/visitante/actividades/:actividadId` |
| **Estudiante** | `/estudiante`, `/directorio`, `/clubes/:id`, `/clubes/:id/tablon`, `/clubes/:id/tablon/:anuncioId`, `/mis-clubes`, `/cartelera`, `/actividades/:actividadId`, `/actividades/:actividadId/inscripcion`, `/mis-inscripciones` |
| **Directiva** | `/directiva`, `/directiva/mis-clubes`, `/directiva/registrar-club`, `/directiva/club/:id`, `/directiva/club/:id/solicitudes`, `/directiva/club/:id/miembros`, `/directiva/club/:id/actividades`, `/directiva/club/:id/actividades/nueva`, `/directiva/club/:id/actividades/:actividadId/editar`, `/directiva/club/:id/actividades/:actividadId/inscritos`, `/directiva/club/:id/actividades/:actividadId/asistencia`, `/directiva/club/:id/tablon`, `/directiva/club/:id/tablon/:anuncioId`, `/directiva/cartelera`, `/directiva/actividades/:actividadId` |

### API REST (`/api/v1`)

| Recurso | Endpoints |
|---|---|
| **Sesión y catálogos** | `GET /api/v1/sessions`, `GET /api/v1/catalogs` |
| **Clubes** | `GET /api/v1/clubs`, `GET /api/v1/clubs/managed`, `POST /api/v1/clubs`, `GET /api/v1/clubs/:slug`, `PUT /api/v1/clubs/:slug`, `PUT /api/v1/clubs/:slug/admission`, `PUT /api/v1/clubs/:slug/images`, `DELETE /api/v1/clubs/:slug` |
| **Membresías y solicitudes** | `GET /api/v1/memberships/me`, `DELETE /api/v1/memberships/:id`, `PUT /api/v1/memberships/:id/role`, `PUT /api/v1/memberships/:id/remove`, `GET /api/v1/clubs/:slug/members`, `GET /api/v1/clubs/:slug/requests`, `POST /api/v1/clubs/:slug/requests`, `PUT /api/v1/clubs/:slug/requests/approve`, `PUT /api/v1/clubs/:slug/requests/reject`, `DELETE /api/v1/requests/:id` |
| **Actividades** | `GET /api/v1/activities`, `GET /api/v1/activities/:id`, `POST /api/v1/activities`, `PUT /api/v1/activities/:id`, `DELETE /api/v1/activities/:id`, `POST /api/v1/activities/:id/duplicate` |
| **Inscripciones y asistencia** | `GET /api/v1/registrations/me`, `POST /api/v1/activities/:id/registrations`, `PUT /api/v1/registrations/:id/cancel`, `GET /api/v1/activities/:id/registrations`, `GET /api/v1/activities/:id/attendance`, `PUT /api/v1/activities/:id/attendance`, `PUT /api/v1/activities/:id/attendance/close` |
| **Tablón y comentarios** | `GET /api/v1/clubs/:slug/board`, `GET /api/v1/clubs/:slug/announcements/public`, `POST /api/v1/clubs/:slug/announcements`, `PUT /api/v1/announcements/:id`, `DELETE /api/v1/announcements/:id`, `POST /api/v1/announcements/:id/comments`, `PUT /api/v1/comments/:id`, `DELETE /api/v1/comments/:id` |

---

## Despliegue en Vercel

El proyecto está configurado mediante `vercel.json` y `api/index.js` para ejecutar Express como función serverless (`@vercel/node`) y servir los bundles compilados desde `/dist/` (`npm run build`).

```bash
npm install -g vercel
vercel login
vercel --prod
```

Recuerda configurar en el panel de Vercel las variables de entorno de base de datos (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_SSL=true`), `SESSION_SECRET` y `NODE_ENV=production`.
