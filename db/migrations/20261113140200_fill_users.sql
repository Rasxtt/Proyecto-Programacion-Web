-- migrate:up

-- password_hash: hash bcrypt de ejemplo, igual para todos (todavía no hay bcrypt en el proyecto).
-- Camila (estudiante) y Lucía (presidenta del Club de Robótica) usan los correos del login actual.
-- Martín tiene la cuenta bloqueada por intentos fallidos y el correo sin verificar (caso límite).
INSERT INTO users (id, first_names, last_names, email, password_hash, cycle, photo_url, email_verified, failed_attempts, locked_until, created_at, role_id, career_id) VALUES
(1, 'Rosa', 'Paredes Lozano', 'bienestar@ulima.edu.pe', '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X', NULL, NULL, TRUE, 0, NULL, '2026-03-01 08:00', 1, NULL),
(2, 'Camila', 'Andrade Quispe', 'student@aloe.ulima.edu.pe', '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X', 6, NULL, TRUE, 0, NULL, '2026-03-10 10:00', 2, 2),
(3, 'Lucía', 'Mendoza Ríos', 'directiva@aloe.ulima.edu.pe', '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X', 8, NULL, TRUE, 0, NULL, '2025-03-15 09:00', 2, 1),
(4, 'Joaquín', 'Barrantes Nieto', '20221034@aloe.ulima.edu.pe', '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X', 7, NULL, TRUE, 0, NULL, '2025-03-16 11:00', 2, 3),
(5, 'Fiorella', 'Ramos Quiroz', '20231187@aloe.ulima.edu.pe', '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X', 5, NULL, TRUE, 0, NULL, '2026-03-12 15:30', 2, 1),
(6, 'Gonzalo', 'Salazar Ttito', '20220876@aloe.ulima.edu.pe', '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X', 8, NULL, TRUE, 0, NULL, '2025-03-20 08:45', 2, 4),
(7, 'Renzo', 'Palomino Vargas', '20240211@aloe.ulima.edu.pe', '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X', 3, NULL, TRUE, 0, NULL, '2025-08-18 10:10', 2, 3),
(8, 'Ana Lucía', 'Ccahuana Torres', '20240345@aloe.ulima.edu.pe', '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X', 3, NULL, TRUE, 0, NULL, '2025-08-19 12:00', 2, 1),
(9, 'Diego', 'Farfán Solís', '20240412@aloe.ulima.edu.pe', '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X', 3, NULL, TRUE, 0, NULL, '2025-08-20 09:20', 2, 2),
(10, 'Milagros', 'Huamán Loayza', '20230529@aloe.ulima.edu.pe', '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X', 5, NULL, TRUE, 0, NULL, '2025-03-18 16:00', 2, 5),
(11, 'Sebastián', 'Ríos Ayala', '20230618@aloe.ulima.edu.pe', '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X', 4, NULL, TRUE, 0, NULL, '2025-03-21 14:00', 2, 4),
(12, 'Kiara', 'Bellido Aguirre', '20220734@aloe.ulima.edu.pe', '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X', 7, NULL, TRUE, 0, NULL, '2025-03-17 10:30', 2, 6),
(13, 'Iván', 'Chávez Mamani', '20230845@aloe.ulima.edu.pe', '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X', 4, NULL, TRUE, 0, NULL, '2025-03-19 13:15', 2, 7),
(14, 'Valeria', 'Tito Paredes', '20240953@aloe.ulima.edu.pe', '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X', 2, NULL, TRUE, 0, NULL, '2025-08-22 11:40', 2, 8),
(15, 'Martín', 'Quispe Rojas', '20251062@aloe.ulima.edu.pe', '$2b$10$e8T/k9w4g8A2s1D3f4G5h.H6j7K8l9M0n1O2P3Q4R5S6T7U8V9W0X', 1, NULL, FALSE, 5, '2026-09-10 10:30', '2026-03-05 09:00', 2, 9);

INSERT INTO users_interests (id, user_id, interest_id) VALUES
(1, 2, 1),
(2, 2, 2),
(3, 2, 4),
(4, 3, 2),
(5, 3, 3),
(6, 4, 2),
(7, 5, 4),
(8, 7, 6),
(9, 10, 5),
(10, 12, 7);

-- Un enlace de recuperación ya usado y otro pendiente
INSERT INTO password_resets (id, token, expires_at, used_at, user_id) VALUES
(1, 'a3f9c1e7b2d44f6e9a1c3b5d7e9f1a2c', '2026-09-05 12:00', '2026-09-05 11:20', 5),
(2, '7d2e4b6a8c0e42f1b3d5f7a9c1e3b5d7', '2026-09-12 18:00', NULL, 9);

SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));
SELECT setval('users_interests_id_seq', (SELECT MAX(id) FROM users_interests));
SELECT setval('password_resets_id_seq', (SELECT MAX(id) FROM password_resets));

-- migrate:down

DELETE FROM password_resets WHERE id BETWEEN 1 AND 2;
DELETE FROM users_interests WHERE id BETWEEN 1 AND 10;
DELETE FROM users WHERE id BETWEEN 1 AND 15;

SELECT setval('password_resets_id_seq', COALESCE((SELECT MAX(id) FROM password_resets), 1), false);
SELECT setval('users_interests_id_seq', COALESCE((SELECT MAX(id) FROM users_interests), 1), false);
SELECT setval('users_id_seq', COALESCE((SELECT MAX(id) FROM users), 1), false);
