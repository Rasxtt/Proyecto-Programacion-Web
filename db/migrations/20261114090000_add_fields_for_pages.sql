-- migrate:up

-- Campos que usan las pantallas y que no estaban en docs/BD.puml.

-- 1. Identificador del club en la URL (/clubes/robotica) y lugar de reunión
ALTER TABLE clubs ADD COLUMN slug VARCHAR(40);
ALTER TABLE clubs ADD COLUMN meeting_place VARCHAR(120);

UPDATE clubs SET slug = 'robotica', meeting_place = 'Laboratorio H-210' WHERE id = 1;
UPDATE clubs SET slug = 'tuna-universitaria', meeting_place = 'Sala de ensayo N-002' WHERE id = 2;
UPDATE clubs SET slug = 'debate', meeting_place = 'Aula Q-205' WHERE id = 3;
UPDATE clubs SET slug = 'fotografia', meeting_place = 'Aula B-104' WHERE id = 4;
UPDATE clubs SET slug = 'voleibol', meeting_place = 'Coliseo' WHERE id = 5;
UPDATE clubs SET slug = 'teatro', meeting_place = 'Aula Magna T-3' WHERE id = 6;
UPDATE clubs SET slug = 'programacion', meeting_place = 'Laboratorio H-305' WHERE id = 7;
UPDATE clubs SET slug = 'basquet', meeting_place = 'Coliseo' WHERE id = 8;
UPDATE clubs SET slug = 'voluntariado', meeting_place = 'Oficina de Bienestar' WHERE id = 9;
UPDATE clubs SET slug = 'economia', meeting_place = 'Aula E-201' WHERE id = 10;
UPDATE clubs SET slug = 'danza', meeting_place = 'Sala de danza D-1' WHERE id = 11;
UPDATE clubs SET slug = 'ajedrez', meeting_place = 'Biblioteca, sala 3' WHERE id = 12;
UPDATE clubs SET slug = 'montanismo', meeting_place = 'Explanada central' WHERE id = 13;
UPDATE clubs SET slug = 'cine', meeting_place = 'Auditorio Q-101' WHERE id = 14;

ALTER TABLE clubs ALTER COLUMN slug SET NOT NULL;
ALTER TABLE clubs ADD CONSTRAINT unique_club_slug UNIQUE (slug);

-- 2. Celular del usuario (vista "Mi cuenta")
ALTER TABLE users ADD COLUMN phone VARCHAR(20);
UPDATE users SET phone = '987 654 321' WHERE id = 2;
UPDATE users SET phone = '987 111 222' WHERE id = 3;

-- 3. Contraseñas cifradas de verdad (scrypt). La contraseña de todas las cuentas de ejemplo es: 123
UPDATE users SET password_hash = 'e47b3b3ab554ccf63cd92a746d55ccf9:41a5e3a1dee249970fd85bbd2c725d1906be65352f747310faa5377480868a63dd13f47a13a1053218ab36a3fc36eb3b54c3343381428e6a41f4319a67c5feb8'
WHERE id BETWEEN 1 AND 15;

-- 4. Lucía también es parte de la directiva del Grupo de Teatro (los mockups muestran dos clubes),
--    y el Grupo de Teatro está en receso.
INSERT INTO memberships (id, joined_at, left_at, removal_reason, user_id, club_id, member_role_id, membership_status_id, removed_by) VALUES
(19, '2025-04-10 10:00', NULL, NULL, 3, 6, 2, 1, NULL);
SELECT setval('memberships_id_seq', (SELECT MAX(id) FROM memberships));
UPDATE clubs SET club_status_id = 2 WHERE id = 6;

-- 5. Las actividades futuras de los mockups eran de septiembre y octubre de 2026, que ya pasaron.
--    Se mueven tres meses hacia adelante para que todavía se pueda inscribir en ellas.
UPDATE activities SET activity_date = activity_date + INTERVAL '3 months' WHERE activity_date > '2026-09-12';

-- migrate:down

UPDATE activities SET activity_date = activity_date - INTERVAL '3 months' WHERE activity_date > '2026-12-12';

UPDATE clubs SET club_status_id = 1 WHERE id = 6;
DELETE FROM memberships WHERE id = 19;
SELECT setval('memberships_id_seq', COALESCE((SELECT MAX(id) FROM memberships), 1), false);

UPDATE users SET password_hash = '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X' WHERE id BETWEEN 1 AND 15;

ALTER TABLE users DROP COLUMN phone;
ALTER TABLE clubs DROP CONSTRAINT unique_club_slug;
ALTER TABLE clubs DROP COLUMN meeting_place;
ALTER TABLE clubs DROP COLUMN slug;
