-- migrate:up

-- ================= HU-2: clubes del directorio (mismos ids que en el frontend) =================
INSERT INTO clubs (id, name, description, mission, foundation_year, logo_url, cover_url, contact_email, contact_phone, created_at, category_id, club_status_id, admission_type_id, created_by) VALUES
(1, 'Club de Robótica', 'Diseñamos, construimos y programamos robots para competencias nacionales e internacionales.', 'Acercar la robótica a todos los estudiantes, sin importar su carrera.', 2015, NULL, NULL, 'robotica@aloe.ulima.edu.pe', '01 437 6767', '2025-03-15 09:30', 3, 1, 2, 3),
(2, 'Tuna Universitaria', 'Agrupación musical que mantiene viva la tradición de la tuna con presentaciones dentro y fuera del campus.', NULL, 1998, NULL, NULL, 'tuna@aloe.ulima.edu.pe', NULL, '2025-03-19 13:30', 1, 1, 1, 13),
(3, 'Club de Debate', 'Entrenamos oratoria y argumentación para torneos interuniversitarios.', NULL, 2010, NULL, NULL, 'debate@aloe.ulima.edu.pe', NULL, '2025-03-17 11:00', 5, 1, 2, 12),
(4, 'Club de Fotografía', 'Salidas fotográficas, talleres de edición y exposiciones en el campus.', NULL, 2012, NULL, NULL, 'fotografia@aloe.ulima.edu.pe', NULL, '2025-03-18 16:30', 6, 1, 2, 10),
(5, 'Club de Voleibol', 'Entrenamientos semanales y torneos internos para todos los niveles.', NULL, 2005, NULL, NULL, 'voleibol@aloe.ulima.edu.pe', NULL, '2025-08-18 10:30', 2, 1, 2, 7),
(6, 'Grupo de Teatro', 'Montamos dos obras por ciclo y talleres de actuación abiertos.', NULL, 2001, NULL, NULL, 'teatro@aloe.ulima.edu.pe', NULL, '2025-03-21 14:30', 6, 1, 2, 11),
(7, 'Comunidad de Programación', 'Hackatones, retos de programación competitiva y charlas de la industria.', NULL, 2018, NULL, NULL, 'programacion@aloe.ulima.edu.pe', NULL, '2025-03-20 09:00', 3, 1, 1, 6),
(8, 'Club de Básquet', 'Selección interna y entrenamientos abiertos tres veces por semana.', NULL, 2008, NULL, NULL, 'basquet@aloe.ulima.edu.pe', NULL, '2025-08-20 09:40', 2, 1, 2, 9),
(9, 'Voluntariado Universitario', 'Proyectos de ayuda social con comunidades de Lima.', NULL, 2011, NULL, NULL, 'voluntariado@aloe.ulima.edu.pe', NULL, '2025-08-22 12:00', 4, 1, 1, 14),
(10, 'Círculo de Economía', 'Análisis de coyuntura, simulaciones de mercado y charlas con economistas.', NULL, 2014, NULL, NULL, 'economia@aloe.ulima.edu.pe', NULL, '2025-03-19 13:45', 5, 1, 2, 13),
(11, 'Elenco de Danza', 'Danzas folclóricas y contemporáneas para festivales universitarios.', NULL, 2003, NULL, NULL, 'danza@aloe.ulima.edu.pe', NULL, '2026-03-12 16:00', 1, 1, 2, 5),
(12, 'Club de Ajedrez', 'Partidas semanales, clases para principiantes y torneos rápidos.', NULL, 2016, NULL, NULL, 'ajedrez@aloe.ulima.edu.pe', NULL, '2025-03-16 11:30', 5, 1, 1, 4),
(13, 'Club de Montañismo', 'Caminatas y ascensos guiados en los alrededores de Lima.', NULL, 2009, NULL, NULL, 'montanismo@aloe.ulima.edu.pe', NULL, '2025-03-21 15:00', 2, 2, 2, 11),
(14, 'Cine Club', 'Proyecciones y foros sobre cine latinoamericano.', NULL, 2006, NULL, NULL, 'cine@aloe.ulima.edu.pe', NULL, '2025-03-18 17:00', 6, 3, 1, 10);

INSERT INTO club_images (id, url, caption, sort_order, club_id) VALUES
(1, '/assets/img/clubes/robotica-1.jpg', 'Equipo en la competencia nacional 2025', 1, 1),
(2, '/assets/img/clubes/robotica-2.jpg', 'Taller de soldadura', 2, 1),
(3, '/assets/img/clubes/robotica-3.jpg', 'Robot de sumo terminado', 3, 1),
(4, '/assets/img/clubes/tuna-1.jpg', 'Presentación de aniversario', 1, 2);

INSERT INTO club_social_links (id, url, club_id, social_network_id) VALUES
(1, 'https://instagram.com/robotica.ulima', 1, 1),
(2, 'https://facebook.com/robotica.ulima', 1, 2),
(3, 'https://instagram.com/tuna.ulima', 2, 1),
(4, 'https://tiktok.com/@teatro.ulima', 6, 3);

-- ================= HU-3: solicitudes de ingreso =================
-- Estados: 1 Pendiente, 2 Aprobada, 3 Rechazada, 4 Retirada
INSERT INTO membership_requests (id, message, requested_at, resolved_at, rejection_reason, user_id, club_id, request_status_id, resolved_by) VALUES
-- Solicitudes de Camila (vista "Mis clubes")
(1, 'Me interesa la robótica y quiero aprender a programar microcontroladores.', '2026-04-08 09:30', '2026-04-12 10:00', NULL, 2, 1, 2, 3),
(2, 'Me gusta la fotografía urbana.', '2026-07-30 15:00', '2026-08-03 12:00', NULL, 2, 4, 2, 10),
(3, 'Quiero mejorar mi oratoria.', '2026-09-02 11:00', NULL, NULL, 2, 3, 1, NULL),
(4, 'Me interesan los mercados financieros.', '2026-08-21 16:20', '2026-08-25 09:00', 'El cupo de nuevos miembros para este ciclo ya está completo.', 2, 10, 3, 13),
-- Bandeja de solicitudes del Club de Robótica (mockup 3.4)
(5, 'Armé un brazo robótico en el taller del colegio.', '2026-09-02 08:15', NULL, NULL, 7, 1, 1, NULL),
(6, 'Quiero apoyar en la programación del equipo.', '2026-09-02 10:40', NULL, NULL, 8, 1, 1, NULL),
(7, 'Sin experiencia previa, con muchas ganas de aprender.', '2026-09-01 17:05', NULL, NULL, 9, 1, 1, NULL),
(8, 'Puedo encargarme de la difusión de las actividades.', '2026-08-31 12:30', NULL, NULL, 10, 1, 1, NULL),
(9, 'Manejo soldadura y diseño de PCB.', '2026-08-30 09:50', NULL, NULL, 11, 1, 1, NULL),
(10, 'Me interesa la difusión legal de las competencias.', '2026-08-29 14:20', NULL, NULL, 12, 1, 1, NULL),
(11, 'Quiero aprender electrónica básica.', '2026-08-28 18:10', NULL, NULL, 13, 1, 1, NULL),
-- Otros casos
(12, 'Quiero participar en el equipo de competencia.', '2026-03-15 10:00', '2026-03-18 09:00', NULL, 5, 1, 2, 3),
(13, 'Me gustaría actuar en la próxima obra.', '2026-08-15 11:00', '2026-08-20 08:30', NULL, 14, 6, 4, NULL);

-- ================= HU-3: membresías =================
-- Roles: 1 Presidencia, 2 Vicepresidencia, 3 Tesorería (directiva), 4 Coordinación de actividades, 5 Miembro
-- Estados: 1 Activa, 2 Retirada, 3 Removida
INSERT INTO memberships (id, joined_at, left_at, removal_reason, user_id, club_id, member_role_id, membership_status_id, removed_by) VALUES
-- Club de Robótica (64 miembros en el frontend; aquí solo los que aparecen en los mockups)
(1, '2025-03-20 10:00', NULL, NULL, 3, 1, 1, 1, NULL),
(2, '2025-03-20 10:00', NULL, NULL, 4, 1, 2, 1, NULL),
(3, '2025-04-02 12:00', NULL, NULL, 6, 1, 3, 1, NULL),
(4, '2026-04-12 10:00', NULL, NULL, 2, 1, 4, 1, NULL),
(5, '2026-03-18 09:00', NULL, NULL, 5, 1, 5, 1, NULL),
(6, '2025-08-10 15:00', '2026-02-15 11:00', 'Retiro voluntario por cruce de horarios.', 14, 1, 5, 2, NULL),
-- Presidencias de los demás clubes
(7, '2025-03-19 13:30', NULL, NULL, 13, 2, 1, 1, NULL),
(8, '2025-03-17 11:00', NULL, NULL, 12, 3, 1, 1, NULL),
(9, '2025-03-18 16:30', NULL, NULL, 10, 4, 1, 1, NULL),
(10, '2025-08-18 10:30', NULL, NULL, 7, 5, 1, 1, NULL),
(11, '2025-03-21 14:30', NULL, NULL, 11, 6, 1, 1, NULL),
(12, '2025-03-20 09:00', NULL, NULL, 6, 7, 1, 1, NULL),
(13, '2025-08-20 09:40', NULL, NULL, 9, 8, 1, 1, NULL),
-- Otros miembros
(14, '2026-08-03 12:00', NULL, NULL, 2, 4, 5, 1, NULL),
(15, '2025-09-01 16:00', NULL, NULL, 9, 5, 5, 1, NULL),
(16, '2025-09-05 10:00', NULL, NULL, 8, 7, 5, 1, NULL),
(17, '2025-09-10 08:00', NULL, NULL, 14, 9, 5, 1, NULL),
(18, '2026-03-20 18:00', '2026-07-01 09:00', 'Inasistencias reiteradas a los entrenamientos.', 15, 8, 5, 3, 9);

SELECT setval('clubs_id_seq', (SELECT MAX(id) FROM clubs));
SELECT setval('club_images_id_seq', (SELECT MAX(id) FROM club_images));
SELECT setval('club_social_links_id_seq', (SELECT MAX(id) FROM club_social_links));
SELECT setval('membership_requests_id_seq', (SELECT MAX(id) FROM membership_requests));
SELECT setval('memberships_id_seq', (SELECT MAX(id) FROM memberships));

-- migrate:down

DELETE FROM memberships WHERE id BETWEEN 1 AND 18;
DELETE FROM membership_requests WHERE id BETWEEN 1 AND 13;
DELETE FROM club_social_links WHERE id BETWEEN 1 AND 4;
DELETE FROM club_images WHERE id BETWEEN 1 AND 4;
DELETE FROM clubs WHERE id BETWEEN 1 AND 14;

SELECT setval('memberships_id_seq', COALESCE((SELECT MAX(id) FROM memberships), 1), false);
SELECT setval('membership_requests_id_seq', COALESCE((SELECT MAX(id) FROM membership_requests), 1), false);
SELECT setval('club_social_links_id_seq', COALESCE((SELECT MAX(id) FROM club_social_links), 1), false);
SELECT setval('club_images_id_seq', COALESCE((SELECT MAX(id) FROM club_images), 1), false);
SELECT setval('clubs_id_seq', COALESCE((SELECT MAX(id) FROM clubs), 1), false);
