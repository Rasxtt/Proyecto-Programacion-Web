# HU5 — Inscripción y Mis inscripciones

Implementación frontend de los puntos 5.1 y 5.2 sobre el proyecto H4. Las vistas nuevas usan componentes de clase de React, `this.state`, `this.setState` y métodos de ciclo de vida. No agregan hooks ni Context. Se reutilizan el navbar, el pie de página y el enrutamiento existentes.

## Ejecutar

Desde la carpeta H4 que contiene `package.json`:

```bash
npm install
npm run build
npm run dev-server
```

Abrir `http://localhost:3000/login` e ingresar con la cuenta de ejemplo existente:

- Correo: `student@aloe.ulima.edu.pe`
- Contraseña: `123`

La redirección de acceso de HU1 permanece en `/estudiante`. Desde allí, el navbar permite abrir Directorio, Cartelera, Mis clubes y Mis inscripciones. La entrega no agrega servicios de datos ni requiere configurar una base de datos para HU5; Express sigue sirviendo las páginas del proyecto original.

## Recorrido para presentar

1. Entrar a **Cartelera**, abrir Arduino y pulsar **Inscribirme**. La vista 5.1 muestra el resumen y los cupos disponibles. **Confirmar** registra la inscripción; **Cancelar** regresa a la cartelera sin registrar nada.
2. Abrir **Mis inscripciones** desde la confirmación o el navbar: Arduino figura confirmada.
3. Desde **Cartelera**, abrir cada actividad y pulsar su botón de inscripción. El torneo de voleibol está lleno y tiene cinco personas en espera. **Unirme a la lista** agrega a la estudiante en la posición seis y muestra el segundo panel de resultado.
4. En el ensayo de la Tuna, pulsar **Solicitar ingreso al club**. Confirmar en el diálogo con un mensaje opcional. Se muestra la respuesta de solicitud pendiente y esta aparece en **Mis clubes**. La solicitud NO inscribe en la actividad, NO concede membresía y NO reserva cupo. Volver desde el diálogo no registra la solicitud. La resolución de la solicitud corresponde a HU3.
5. En **Mis inscripciones**, combinar filtros de estado y fecha de la actividad. Las fechas son inclusivas. Si el inicio del rango supera al final, se informa el error.
6. Pulsar **Cancelar inscripción**. **Volver** mantiene la inscripción. **Confirmar cancelación** conserva el registro como cancelado y actualiza los cupos y la espera.
7. Al pie de las vistas, abrir **Datos de ejemplo**. **Cargar ejemplo 5.2** muestra las tres confirmadas, la inscripción en espera y las tres históricas del mockup. **Empezar sin inscripciones** permite demostrar el estado vacío. Ambos cambios piden confirmación y reemplazan los datos de esta demostración.
8. Si la estudiante está en espera en voleibol, usar **Simular una cancelación en voleibol**. Cada clic representa a otra persona confirmada que cancela. La espera avanza; después de seis cancelaciones desde la posición seis, la estudiante queda confirmada y recibe un aviso en la vista.

## Fechas y conservación de datos

Se conservan las fechas de agosto, septiembre y octubre de 2026 de las referencias. Para que los ejemplos se puedan demostrar después de esas fechas, el reloj de la demostración comienza el **10/09/2026 a las 09:00 de Perú**. Está identificado en la sección de datos de ejemplo y se puede cambiar para comprobar el límite de cancelación de 24 horas y el paso a históricas.

La aplicación guarda exclusivamente los datos ficticios de HU5 en `sessionStorage`, bajo `vida-universitaria-h5-v1`. Se conservan al navegar y recargar en la misma pestaña. No se guardan contraseñas. No hay comunicación de inscripciones con el servidor. No se sincroniza entre dispositivos o pestañas independientes.

La carga inicial tiene el historial de ejemplo y permite comenzar las inscripciones próximas desde los botones. Los dos paneles de éxito aparecen únicamente cuando existe la inscripción correspondiente; el ejemplo 5.2 también permite mostrarlos.

## Archivos nuevos

Todos están en la carpeta existente `src/pages/estudiante/`:

| Archivo | Responsabilidad |
| --- | --- |
| `InscripcionesDatos.jsx` | Datos de prueba y operaciones compartidas: cupos, inscripción, cola, cancelación, solicitud y almacenamiento de la demostración. |
| `ComponentesInscripcion.jsx` | Componentes de clase para diálogos, panel del detalle, contadores, solicitudes pendientes y herramientas de ejemplo; componentes de presentación sin hooks. |
| `InscripcionActividadEstudiante.jsx` | Vista 5.1: tres variantes, inscripción individual, solicitud al club y resultados. |
| `MisInscripcionesEstudiante.jsx` | Vista 5.2: próximas, históricas, filtros, avisos y cancelación. |
| `Inscripciones.css` | Estilos de HU5, acotados a las clases `h5`, con adaptación a móvil. |

## Integración en archivos existentes

Cada intervención manual se identifica con `// h5 - desarrollo de ...` (dentro de comentarios JSX cuando corresponde).

| Archivo | Cambio |
| --- | --- |
| `src/entries/estudiante.jsx` | Importaciones y rutas React de las dos vistas; carga del CSS del navbar existente. |
| `admin/configs/routes.js` | Tres rutas GET que sirven la misma entrada React al abrir o recargar una URL. No se agregan APIs. |
| `src/partials/NavBarEstudiante.jsx` | Inicio vuelve al área estudiante y Cartelera permanece marcada durante la inscripción. El botón Mis inscripciones ya existente utiliza su ruta ahora implementada. |
| `src/pages/estudiante/DetalleActividad.jsx` | Sustituye la simulación del bloque de inscripción por el panel HU5. El resto del detalle de HU4 mantiene su estructura. |
| `src/pages/actividades/ComponentesActividades.jsx` | Los contadores de las tarjetas leen las inscripciones de HU5; la vista previa del formulario conserva su comportamiento. |
| `src/pages/actividades/datosActividades.js` | El ensayo de Tuna se configura como exclusivo para miembros, según el caso de 5.1. |
| `src/pages/estudiante/MisClubesEstudiante.jsx` | Muestra las solicitudes pendientes enviadas desde HU5, sin cambiar la gestión anterior de HU3. |

Los archivos `.js` ya existentes solo reciben los ajustes mínimos de rutas y del caso Tuna. Todo el código nuevo de la funcionalidad se entrega en `.jsx` y `.css`. La compilación genera automáticamente archivos `.js` en `public/dist`.

## Rutas

| URL | Vista |
| --- | --- |
| `/inscripciones` | Redirige a Cartelera; se retiró el catálogo de ejemplos. |
| `/actividades/arduino/inscripcion` | Inscripción directa de una actividad. |
| `/actividades/torneo-voleibol/inscripcion` | Inscripción en espera. |
| `/actividades/ensayo-tuna/inscripcion` | Restricción por membresía y solicitud. |
| `/mis-inscripciones` | Vista 5.2. |

## Reglas implementadas

- Solo se inscribe en una actividad publicada y futura respecto a la fecha de referencia.
- La exclusividad exige membresía aprobada; una solicitud pendiente no equivale a membresía.
- Solo existe una inscripción activa por usuario y actividad.
- Confirmados y personas en espera se cuentan a partir de registros, sin aumentar cupos mediante números independientes.
- La cola sigue la fecha de entrada y el ID como desempate. La posición se calcula.
- Cancelar un cupo confirmado promueve a la primera persona elegible en espera. Cancelar una espera no libera un cupo confirmado.
- La cancelación requiere confirmación y se bloquea cuando faltan menos de 24 horas.
- Cancelar mantiene el registro histórico. Reinscribirse crea un nuevo registro.
- Los resultados de asistencia del historial son ejemplos de solo lectura: el registro de asistencia queda fuera de estos dos puntos.

## Alcance de integración

Las membresías de Robótica y Fotografía corresponden a los ejemplos de HU3. La colección compartida de membresías definitiva y la aprobación de solicitudes siguen siendo responsabilidad de la integración del grupo. Esta entrega muestra las solicitudes de HU5 en Mis clubes y no simula su aprobación.

Los hooks y el Context que ya existían en otras historias se conservan. Las vistas y componentes nuevos de HU5 no los consumen. No se modifica la autenticación original ni se implementan permisos de servidor nuevos.

## Ajustes solicitados

- Se retiró el botón Explorar inscripciones de Mis inscripciones.
- Se retiró la pantalla conjunta de modalidades; cada caso se abre desde el detalle de su actividad.
- El panel de resultado aparece solo después de confirmar la operación y sustituye al panel inicial.
- El estado vacío utiliza el texto del mockup y cuenta las actividades próximas de los datos disponibles.
- El botón del detalle conserva el texto blanco y cambia el fondo morado al pasar el cursor.
