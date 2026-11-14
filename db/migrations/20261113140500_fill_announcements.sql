-- migrate:up

-- ================= HU-6: tablón del club (mockups 6.1 y 6.2) =================
-- Prioridades: 1 Alta, 2 Media, 3 Informativo
-- Visibilidad: 1 Solo miembros, 2 Pública (se muestra en la ficha del club)
INSERT INTO announcements (id, title, content, published_at, updated_at, is_pinned, club_id, priority_id, visibility_id, author_id) VALUES
(1, 'Cambio de local para el ensayo del jueves', 'El laboratorio H-210 estará en mantenimiento el jueves 11/09, así que nos reunimos en la Sala de ensayo N-002 a la misma hora, 18:00. Traigan sus kits armados y la práctica de sensores resuelta. Quien no pueda asistir, avísenme por este mismo tablón antes del miércoles.', '2026-09-03 14:20', '2026-09-03 14:20', TRUE, 1, 1, 1, 3),
(2, 'Convocatoria al equipo de competencia', 'Buscamos cuatro integrantes para la liga nacional de sumo robots. Inscripciones hasta el 10/09.', '2026-08-30 10:00', '2026-08-30 10:00', TRUE, 1, 2, 2, 4),
(3, 'Resultados de la visita técnica a planta', 'Gracias a los 17 asistentes. Subimos las fotos y el informe a la galería del club.', '2026-08-29 19:30', '2026-08-29 19:30', FALSE, 1, 3, 2, 2),
(4, 'Nuevo horario de préstamo de kits', 'De lunes a viernes de 10:00 a 17:00 en el H-210, con registro en el cuaderno de cargo.', '2026-08-18 09:15', '2026-08-18 09:15', FALSE, 1, 3, 1, 6),
(5, 'Lleven su instrumento afinado', 'Para el ensayo general del 30/09 cada uno trae su instrumento afinado y la capa completa.', '2026-09-10 18:00', '2026-09-10 18:00', FALSE, 2, 2, 1, 13);

-- Solo comentan miembros activos del club (ver memberships).
INSERT INTO comments (id, content, created_at, updated_at, announcement_id, user_id) VALUES
(1, 'Perfecto, llevo el proyector y las extensiones a la sala N-002.', '2026-09-03 15:10', '2026-09-03 15:10', 1, 4),
(2, 'Yo llego 18:20, tengo clase hasta las 18:00. Dejen dos kits libres, por favor.', '2026-09-03 16:05', '2026-09-03 16:05', 1, 2),
(3, '¿La práctica de sensores es la del PDF que subieron la semana pasada?', '2026-09-03 16:40', '2026-09-03 16:40', 1, 5),
(4, '¿Se necesita experiencia previa en competencias?', '2026-08-30 12:00', '2026-08-30 12:00', 2, 5),
(5, 'Me apunto para el área de programación del robot.', '2026-08-30 13:30', '2026-08-30 13:45', 2, 2),
(6, '¡Gracias por organizarla!', '2026-08-29 21:00', '2026-08-29 21:00', 3, 5),
(7, 'Las fotos quedaron muy bien.', '2026-08-30 08:20', '2026-08-30 08:20', 3, 6);

SELECT setval('announcements_id_seq', (SELECT MAX(id) FROM announcements));
SELECT setval('comments_id_seq', (SELECT MAX(id) FROM comments));

-- migrate:down

DELETE FROM comments WHERE id BETWEEN 1 AND 7;
DELETE FROM announcements WHERE id BETWEEN 1 AND 5;

SELECT setval('comments_id_seq', COALESCE((SELECT MAX(id) FROM comments), 1), false);
SELECT setval('announcements_id_seq', COALESCE((SELECT MAX(id) FROM announcements), 1), false);
