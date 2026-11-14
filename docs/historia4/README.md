# Historia 4 — Actividades

Implementación de la entrega 1 (solo interfaz), siguiendo los mockups 4.1 a 4.5 de `Tema9_Mockups_f.pdf` y el patrón de las historias anteriores.

## Ejecutar

Desde la carpeta que contiene este archivo, subir dos niveles hasta la raíz del proyecto: `HU3/HU2/HU2`.

```powershell
npm install
npm run build
npm run dev-server
```

Abrir `http://localhost:3000`. Si las dependencias ya están instaladas, no es necesario repetir `npm install`. Para recompilar al editar, ejecutar `npm run watch` en otra terminal.

El comando `build` ahora utiliza el script `prepare:dist` que ya existía en la plantilla, compatible con Windows.

## Recorrido para presentar

1. Entrar a `/directiva`, administrar el Club de Robótica y abrir **Actividades**. La tabla conserva las seis actividades y sus cuatro estados del PDF. Los filtros de estado y periodo funcionan.
2. Abrir **Nueva actividad**. Completar título, descripción, fecha, horario, lugar y cupo. La tarjeta de la derecha se actualiza mientras se escribe. Se puede cargar una portada JPG, PNG o WebP de hasta 5 MB, también arrastrándola.
3. **Guardar borrador** permite dejar campos pendientes. El borrador aparece en la tabla y puede editarse; todavía no aparece en la cartelera.
4. **Publicar actividad** valida los campos y abre el modal de confirmación. Para la demostración, usar una fecha de hoy o posterior: las fechas de septiembre y octubre de 2026 del documento son ejemplos históricos.
5. Desde una actividad publicada, **Editar → Cancelar actividad** solicita un motivo obligatorio. La cancelación aparece en la tabla, cartelera y detalle durante esa sesión de navegación.
6. Abrir **Cartelera**. Probar búsqueda sin tildes, categoría, club, tipo, fechas y paginación. Si la actividad creada queda fuera del intervalo 15/09–30/10/2026, elegir **Todas las fechas**.
7. Abrir Arduino para ver cupo disponible e inscribirse. Abrir el torneo de voleibol para probar lista de espera. La inscripción es una simulación local para mostrar las variantes del bloque 4.5.
8. Abrir `/visitante/actividades/arduino` para comprobar que el visitante ve los accesos a iniciar sesión y crear cuenta.
9. Abrir `/directiva/club/teatro/actividades` para ver el estado vacío y el botón de crear la primera actividad.

## Rutas principales

| Vista | Ruta |
| --- | --- |
| Actividades del club | `/directiva/club/robotica/actividades` |
| Nueva actividad | `/directiva/club/robotica/actividades/nueva` |
| Editar actividad | `/directiva/club/robotica/actividades/arduino/editar` |
| Cartelera de estudiante | `/cartelera` |
| Detalle de estudiante | `/actividades/arduino` |
| Lista de espera | `/actividades/torneo-voleibol` |
| Actividad cancelada | `/actividades/feria-robotica` |
| Cartelera de directiva | `/directiva/cartelera` |
| Cartelera de visitante | `/visitante/cartelera` |
| Detalle de visitante | `/visitante/actividades/arduino` |

Todas estas rutas tienen una entrada en Express para que funcionen al recargar y al pegarlas directamente en el navegador.

## Organización

- `src/pages/directive/ActividadesClubDirectiva.jsx`: tabla, filtros, contadores y estado vacío.
- `src/pages/directive/FormularioActividadDirectiva.jsx`: creación, edición, portada, validación, publicación y cancelación.
- `src/pages/estudiante/CarteleraActividades.jsx`: filtros y tarjetas de cartelera.
- `src/pages/estudiante/DetalleActividad.jsx`: detalle y variantes del bloque de inscripción; reutilizado para visitante y directiva.
- `src/pages/actividades/datosActividades.js`: datos del PDF y validación.
- `src/pages/actividades/ActividadesContext.jsx`: estado compartido de React durante la navegación.
- `src/pages/actividades/ComponentesActividades.jsx`: barra del club, tarjeta, cupo, fecha y modal reutilizables.
- `src/pages/actividades/Actividades.css`: estilos de HU4. Los ajustes de cabecera y pie solo se aplican cuando se muestra una pantalla de actividades.
- Las entradas React, las vistas EJS y `admin/configs/routes.js` conectan estas pantallas con la estructura original. Las vistas cargan también `DetalleActividad.css`, el archivo de estilos compartidos emitido por Vite.

## Alcance de la entrega

Se conserva React 18, JavaScript/JSX, CSS, React Router, Express, EJS y Vite. No se agregaron dependencias al proyecto.

Como en HU3, los cambios se simulan con estado local. Recargar la página o cambiar entre las aplicaciones de cada rol restaura los ejemplos. No se guardan datos en la base de datos ni se envían notificaciones.

Solo se incluyeron actividades identificables en el documento. Los contadores se calculan con esos registros: no se inventaron actividades para completar el texto ilustrativo de “12 actividades en 8 clubes”. Las actividades relacionadas pertenecen realmente al club de la ficha. El estado vacío y los errores se muestran cuando corresponde, en vez de aparecer simultáneamente con datos válidos como en la lámina de ejemplos.

Los accesos **Inscritos** y **Asistencia** conservan su posición y muestran un aviso de disponibilidad pendiente: sus pantallas pertenecen a HU5. El flujo completo de inscripciones, las reglas temporales de cancelación, las notificaciones y la asistencia quedan fuera de esta historia. Las membresías de ejemplo para el bloque de inscripción son las aprobadas en HU3: Robótica y Fotografía.

Las portadas rayadas reproducen los espacios de imagen del PDF. Inter y Outfit se cargan desde Google Fonts; si no hay conexión se utiliza la fuente de sistema.

## Verificación

- `npm run build`: correcto.
- `node --test src/pages/actividades/datosActividades.test.js`: seis pruebas correctas.
- Navegador: validación, vista previa, guardar y editar borrador, publicación, cancelación con motivo, filtros combinados, inscripción, liberación de cupo y lista de espera.
- Portada: rechazo de archivo no válido y carga correcta de una imagen local.
- Modales: apertura, confirmación y cierre con Escape.
- Rutas directas y estilos: respuestas correctas; revisión de perfiles, imágenes, ingreso, solicitudes, miembros, directorio y mis clubes.
- Diseño: capturas a 1920×1080; revisión a 390 y 768 píxeles sin desbordamiento horizontal.
- No se detectaron errores de ejecución de JavaScript en las rutas revisadas.
- `npm run lint` no puede ejecutarse: la plantilla no contiene un archivo `eslint.config.js`, requerido por la versión de ESLint instalada.

Las capturas y los scripts de comprobación de esta sesión están en `output/playwright/`; se excluyen de Git junto con los archivos temporales de Playwright.
