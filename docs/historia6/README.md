# HU6 — Tablón del club

Implementación frontend de las vistas 6.1 (tablón del club) y 6.2 (anuncio con comentarios), con datos manejados en el navegador. Usa componentes de función con hooks (`useState`, `useEffect`) y un Context (`TablonContext`), igual que HU4.

## Ejecutar

```bash
npm install
npm run build
npm run dev-server
```

Entrar a `http://localhost:3000/login`:

- Estudiante: `student@aloe.ulima.edu.pe` / `123`
- Directiva: `directiva@aloe.ulima.edu.pe` / `123` (también puede abrir las vistas de estudiante)

## Recorrido para presentar

1. **Estudiante:** Mis clubes → Club de Robótica → **Ver tablón**. Se ven los anuncios fijados primero y después los demás, del más reciente al más antiguo. El filtro "Filtrar" muestra solo una prioridad.
2. **Ver anuncio** abre la vista 6.2. Escribir un comentario y pulsar **Comentar** (vacío muestra el error). En los comentarios propios aparecen **Editar · Eliminar**; eliminar pide confirmación.
3. Mis clubes → Club de Fotografía → **Ver tablón**: estado vacío (no tiene anuncios).
4. Abrir `/clubes/debate/tablon`: la estudiante no es miembro (su solicitud está pendiente) y ve "El tablón es solo para miembros".
5. **Directiva:** Mis clubes → Club de Robótica → pestaña **Tablón**. Aparecen **Nuevo anuncio** y **Editar · Eliminar** en cada tarjeta. El modal valida título y contenido junto al campo.
6. Publicar un anuncio con visibilidad **Pública en la ficha del club** y abrir **Ver ficha pública**: aparece en "Anuncios del club". Los anuncios "Solo miembros" no se muestran ahí.

## Archivos nuevos (`src/pages/tablon/`)

| Archivo | Responsabilidad |
| --- | --- |
| `datosTablon.js` | Datos de prueba de los mockups, usuarios, prioridades y funciones de apoyo (fechas, orden, validación). |
| `TablonContext.jsx` | Estado de anuncios y comentarios y sus operaciones: guardar/eliminar anuncio, agregar/editar/eliminar comentario. Se guarda en `sessionStorage` para que lo publicado por la directiva se vea en la vista de estudiante. |
| `ComponentesTablon.jsx` | Barra del club del estudiante, etiqueta de prioridad, modal de nuevo/editar anuncio, modal de confirmación y aviso de resultado. |
| `TablonClub.jsx` | Vista 6.1. Recibe `modo="directiva"` para mostrar las acciones de la directiva. |
| `DetalleAnuncio.jsx` | Vista 6.2: anuncio, comentarios y formulario para comentar. |
| `Tablon.css` | Estilos propios con prefijo `tb-`. Reutiliza los estilos base de HU4 (`act-page`, `act-btn`, `act-field`, `act-modal`). |

## Cambios en archivos existentes

| Archivo | Cambio |
| --- | --- |
| `src/entries/estudiante.jsx`, `directiva.jsx`, `visitante.jsx` | `TablonProvider` y rutas del tablón. |
| `admin/configs/routes.js` | Rutas GET del tablón para enlaces directos y recargas. |
| `src/pages/actividades/ComponentesActividades.jsx`, `directive/PerfilClubDirectiva.jsx`, `MiembrosClubDirectiva.jsx`, `SolicitudesIngresoDirectiva.jsx` | La pestaña "Tablón" ahora abre `/directiva/club/:id/tablon`. |
| `src/pages/estudiante/MisClubesEstudiante.jsx` | Se exporta `MEMBRESIAS_INICIALES` para saber a qué clubes pertenece la estudiante. |
| `src/pages/visitante/FichaPublicaClub.jsx` y `.css` | Sección "Anuncios del club" con los anuncios públicos. |
| `src/partials/NavBarEstudiante.jsx` | En el tablón se marca "Mis clubes" en el navbar. |

## Rutas

| Rol | Ruta |
| --- | --- |
| Estudiante | `/clubes/:id/tablon`, `/clubes/:id/tablon/:anuncioId` |
| Directiva | `/directiva/club/:id/tablon`, `/directiva/club/:id/tablon/:anuncioId` |
