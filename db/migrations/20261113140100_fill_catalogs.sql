-- migrate:up

-- HU-1
INSERT INTO roles (id, name) VALUES
(1, 'Administrador'),
(2, 'Estudiante');

INSERT INTO careers (id, name) VALUES
(1, 'Ingeniería de Sistemas'),
(2, 'Ingeniería Industrial'),
(3, 'Ingeniería Mecatrónica'),
(4, 'Ingeniería Electrónica'),
(5, 'Comunicación'),
(6, 'Derecho'),
(7, 'Economía'),
(8, 'Administración'),
(9, 'Arquitectura'),
(10, 'Psicología');

INSERT INTO interests (id, name) VALUES
(1, 'Tecnología'),
(2, 'Robótica'),
(3, 'Programación'),
(4, 'Fotografía'),
(5, 'Música'),
(6, 'Deportes'),
(7, 'Debate'),
(8, 'Voluntariado'),
(9, 'Teatro'),
(10, 'Emprendimiento');

-- HU-2 (colores de etiqueta del sistema de diseño de los mockups)
INSERT INTO categories (id, name, color) VALUES
(1, 'Cultura', '#B5305F'),
(2, 'Deportes', '#1F7A4D'),
(3, 'Tecnología', '#2563A8'),
(4, 'Social', '#C2681C'),
(5, 'Académico', '#5A3FA0'),
(6, 'Arte', '#A63BA6');

INSERT INTO club_statuses (id, name) VALUES
(1, 'Activo'),
(2, 'En receso'),
(3, 'Inactivo');

INSERT INTO admission_types (id, name) VALUES
(1, 'Abierto'),
(2, 'Con aprobación');

INSERT INTO social_networks (id, name) VALUES
(1, 'Instagram'),
(2, 'Facebook'),
(3, 'TikTok'),
(4, 'LinkedIn'),
(5, 'YouTube');

-- HU-3
INSERT INTO request_statuses (id, name) VALUES
(1, 'Pendiente'),
(2, 'Aprobada'),
(3, 'Rechazada'),
(4, 'Retirada');

INSERT INTO membership_statuses (id, name) VALUES
(1, 'Activa'),
(2, 'Retirada'),
(3, 'Removida');

-- is_board = TRUE: el rol forma parte de la directiva del club
INSERT INTO member_roles (id, name, is_board) VALUES
(1, 'Presidencia', TRUE),
(2, 'Vicepresidencia', TRUE),
(3, 'Tesorería', TRUE),
(4, 'Coordinación de actividades', FALSE),
(5, 'Miembro', FALSE);

-- HU-4
INSERT INTO activity_types (id, name) VALUES
(1, 'Taller'),
(2, 'Charla'),
(3, 'Competencia'),
(4, 'Torneo'),
(5, 'Salida'),
(6, 'Ensayo'),
(7, 'Debate'),
(8, 'Visita'),
(9, 'Feria');

INSERT INTO activity_statuses (id, name) VALUES
(1, 'Borrador'),
(2, 'Publicada'),
(3, 'Cerrada'),
(4, 'Cancelada');

-- HU-5
INSERT INTO registration_statuses (id, name) VALUES
(1, 'Confirmada'),
(2, 'Lista de espera'),
(3, 'Cancelada');

-- HU-6
INSERT INTO priorities (id, name) VALUES
(1, 'Alta'),
(2, 'Media'),
(3, 'Informativo');

INSERT INTO visibilities (id, name) VALUES
(1, 'Solo miembros'),
(2, 'Pública');

SELECT setval('roles_id_seq', (SELECT MAX(id) FROM roles));
SELECT setval('careers_id_seq', (SELECT MAX(id) FROM careers));
SELECT setval('interests_id_seq', (SELECT MAX(id) FROM interests));
SELECT setval('categories_id_seq', (SELECT MAX(id) FROM categories));
SELECT setval('club_statuses_id_seq', (SELECT MAX(id) FROM club_statuses));
SELECT setval('admission_types_id_seq', (SELECT MAX(id) FROM admission_types));
SELECT setval('social_networks_id_seq', (SELECT MAX(id) FROM social_networks));
SELECT setval('request_statuses_id_seq', (SELECT MAX(id) FROM request_statuses));
SELECT setval('membership_statuses_id_seq', (SELECT MAX(id) FROM membership_statuses));
SELECT setval('member_roles_id_seq', (SELECT MAX(id) FROM member_roles));
SELECT setval('activity_types_id_seq', (SELECT MAX(id) FROM activity_types));
SELECT setval('activity_statuses_id_seq', (SELECT MAX(id) FROM activity_statuses));
SELECT setval('registration_statuses_id_seq', (SELECT MAX(id) FROM registration_statuses));
SELECT setval('priorities_id_seq', (SELECT MAX(id) FROM priorities));
SELECT setval('visibilities_id_seq', (SELECT MAX(id) FROM visibilities));

-- migrate:down

DELETE FROM visibilities;
DELETE FROM priorities;
DELETE FROM registration_statuses;
DELETE FROM activity_statuses;
DELETE FROM activity_types;
DELETE FROM member_roles;
DELETE FROM membership_statuses;
DELETE FROM request_statuses;
DELETE FROM social_networks;
DELETE FROM admission_types;
DELETE FROM club_statuses;
DELETE FROM categories;
DELETE FROM interests;
DELETE FROM careers;
DELETE FROM roles;

SELECT setval('visibilities_id_seq', 1, false);
SELECT setval('priorities_id_seq', 1, false);
SELECT setval('registration_statuses_id_seq', 1, false);
SELECT setval('activity_statuses_id_seq', 1, false);
SELECT setval('activity_types_id_seq', 1, false);
SELECT setval('member_roles_id_seq', 1, false);
SELECT setval('membership_statuses_id_seq', 1, false);
SELECT setval('request_statuses_id_seq', 1, false);
SELECT setval('social_networks_id_seq', 1, false);
SELECT setval('admission_types_id_seq', 1, false);
SELECT setval('club_statuses_id_seq', 1, false);
SELECT setval('categories_id_seq', 1, false);
SELECT setval('interests_id_seq', 1, false);
SELECT setval('careers_id_seq', 1, false);
SELECT setval('roles_id_seq', 1, false);
