-- migrate:up

-- ================= HU-4: actividades (las mismas de la cartelera del frontend) =================
-- Tipos: 1 Taller, 2 Charla, 3 Competencia, 4 Torneo, 5 Salida, 6 Ensayo, 7 Debate, 8 Visita, 9 Feria
-- Estados: 1 Borrador, 2 Publicada, 3 Cerrada, 4 Cancelada
INSERT INTO activities (id, title, description, activity_date, start_time, end_time, location, capacity, open_to_non_members, image_url, cancellation_reason, cancelled_at, published_at, created_at, club_id, activity_type_id, activity_status_id, created_by, source_activity_id) VALUES
(1, 'Taller de introducción a Arduino', 'Sesión práctica de tres horas: armado del circuito, entradas analógicas y programación del microcontrolador. Se presta el kit de trabajo; trae tu laptop con el IDE instalado. No se requiere experiencia previa en electrónica.', '2026-09-18', '18:00', '21:00', 'Laboratorio H-210', 25, TRUE, NULL, NULL, NULL, '2026-09-01 10:00', '2026-08-30 18:00', 1, 1, 2, 3, NULL),
(2, 'Salida fotográfica al centro histórico', 'Recorrido por el centro de Lima para practicar fotografía urbana.', '2026-09-26', '09:00', '13:00', 'Explanada central', 20, TRUE, NULL, NULL, NULL, '2026-09-03 12:00', '2026-09-02 17:00', 4, 5, 2, 10, NULL),
(3, 'Competencia de sumo robots', 'Competencia interna con robots de 500 g. Inscripción por equipos de dos.', '2026-10-02', '15:00', '19:00', 'Explanada central', 40, TRUE, NULL, NULL, NULL, '2026-09-04 09:00', '2026-09-03 20:00', 1, 3, 2, 3, NULL),
(4, 'Torneo interno de voleibol', 'Torneo mixto por equipos de seis. Se juega por eliminación directa.', '2026-09-22', '16:00', '20:00', 'Coliseo', 30, TRUE, NULL, NULL, NULL, '2026-09-01 08:00', '2026-08-31 19:00', 5, 4, 2, 7, NULL),
(5, 'Ensayo general de fin de ciclo', 'Último ensayo antes de la presentación de fin de ciclo. Solo para miembros.', '2026-09-30', '19:00', '21:30', 'Sala de ensayo N-002', 30, FALSE, NULL, NULL, NULL, '2026-09-05 18:00', '2026-09-05 17:30', 2, 6, 2, 13, NULL),
(6, 'Debate abierto: energía y desarrollo', 'Debate en formato parlamentario británico abierto al público.', '2026-10-07', '18:30', '20:30', 'Auditorio Q-101', 80, TRUE, NULL, NULL, NULL, '2026-09-06 10:00', '2026-09-05 21:00', 3, 7, 2, 12, NULL),
(7, 'Charla: visión artificial aplicada', 'Charla sobre detección de objetos con cámaras de bajo costo.', '2026-10-09', '19:00', '20:30', 'Auditorio Q-101', 80, TRUE, NULL, NULL, NULL, NULL, '2026-09-07 16:00', 1, 2, 1, 3, NULL),
(8, 'Mantenimiento del laboratorio', 'Limpieza y orden de los kits del laboratorio.', '2026-09-12', '09:00', '12:00', 'Laboratorio H-210', 12, FALSE, NULL, NULL, NULL, '2026-09-01 11:00', '2026-08-31 10:00', 1, 1, 3, 3, NULL),
(9, 'Visita técnica a planta', 'Visita a una planta de manufactura automatizada. Salida en bus desde la puerta 3.', '2026-08-28', '08:00', '14:00', 'Salida puerta 3', 20, TRUE, NULL, NULL, NULL, '2026-08-10 09:00', '2026-08-08 18:00', 1, 8, 3, 3, NULL),
(10, 'Feria de proyectos de robótica', 'Exposición de los proyectos del ciclo.', '2026-10-24', '11:00', '17:00', 'Explanada central', 60, TRUE, NULL, 'Cierre de la explanada por mantenimiento.', '2026-09-05 09:00', '2026-08-25 10:00', '2026-08-24 15:00', 1, 9, 4, 3, NULL),
-- Borrador duplicado a partir del taller de Arduino (source_activity_id = 1)
(11, 'Taller de introducción a Arduino (2.ª edición)', 'Sesión práctica de tres horas: armado del circuito, entradas analógicas y programación del microcontrolador. Se presta el kit de trabajo; trae tu laptop con el IDE instalado. No se requiere experiencia previa en electrónica.', '2026-11-06', '18:00', '21:00', 'Laboratorio H-210', 25, TRUE, NULL, NULL, NULL, NULL, '2026-09-08 12:00', 1, 1, 1, 3, 1);

-- ================= HU-5: inscripciones =================
-- Estados: 1 Confirmada, 2 Lista de espera, 3 Cancelada
-- Son solo algunos inscritos de ejemplo; no completan el cupo de cada actividad.
INSERT INTO registrations (id, registered_at, waitlist_position, cancelled_at, user_id, activity_id, registration_status_id) VALUES
-- Taller de Arduino
(1, '2026-09-03 10:15', NULL, NULL, 2, 1, 1),
(2, '2026-09-02 19:40', NULL, NULL, 5, 1, 1),
(3, '2026-09-04 08:30', NULL, NULL, 7, 1, 1),
(4, '2026-09-04 12:10', NULL, NULL, 8, 1, 1),
-- Torneo de voleibol: Camila en lista de espera
(5, '2026-09-01 09:00', NULL, NULL, 9, 4, 1),
(6, '2026-09-05 11:20', 1, NULL, 2, 4, 2),
-- Inscripción cancelada
(7, '2026-09-04 10:00', NULL, '2026-09-06 08:00', 4, 3, 3),
-- Visita técnica a planta (actividad pasada, con asistencia registrada)
(8, '2026-08-12 10:00', NULL, NULL, 2, 9, 1),
(9, '2026-08-12 11:30', NULL, NULL, 5, 9, 1),
(10, '2026-08-13 09:15', NULL, NULL, 6, 9, 1),
(11, '2026-08-13 16:45', NULL, NULL, 4, 9, 1),
(12, '2026-08-14 08:20', NULL, NULL, 3, 9, 1),
-- Ensayo de la Tuna (solo miembros)
(13, '2026-09-06 19:00', NULL, NULL, 13, 5, 1);

-- ================= HU-5: registro de asistencia =================
-- La visita técnica tiene el registro cerrado; el taller de Arduino lo tiene abierto.
INSERT INTO attendance_sheets (id, closed_at, activity_id, closed_by) VALUES
(1, '2026-08-28 15:00', 9, 3),
(2, NULL, 1, NULL);

INSERT INTO attendances (id, attended, marked_at, registration_id, marked_by) VALUES
(1, TRUE, '2026-08-28 08:05', 8, 3),
(2, TRUE, '2026-08-28 08:06', 9, 3),
(3, FALSE, '2026-08-28 08:30', 10, 3),
(4, TRUE, '2026-08-28 08:07', 11, 3),
(5, TRUE, '2026-08-28 08:02', 12, 3);

SELECT setval('activities_id_seq', (SELECT MAX(id) FROM activities));
SELECT setval('registrations_id_seq', (SELECT MAX(id) FROM registrations));
SELECT setval('attendance_sheets_id_seq', (SELECT MAX(id) FROM attendance_sheets));
SELECT setval('attendances_id_seq', (SELECT MAX(id) FROM attendances));

-- migrate:down

DELETE FROM attendances WHERE id BETWEEN 1 AND 5;
DELETE FROM attendance_sheets WHERE id BETWEEN 1 AND 2;
DELETE FROM registrations WHERE id BETWEEN 1 AND 13;
DELETE FROM activities WHERE id BETWEEN 1 AND 11;

SELECT setval('attendances_id_seq', COALESCE((SELECT MAX(id) FROM attendances), 1), false);
SELECT setval('attendance_sheets_id_seq', COALESCE((SELECT MAX(id) FROM attendance_sheets), 1), false);
SELECT setval('registrations_id_seq', COALESCE((SELECT MAX(id) FROM registrations), 1), false);
SELECT setval('activities_id_seq', COALESCE((SELECT MAX(id) FROM activities), 1), false);
