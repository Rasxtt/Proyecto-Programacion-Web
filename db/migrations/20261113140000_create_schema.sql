-- migrate:up

-- Base de datos de Vida Universitaria (Tema 9), creada a partir de docs/BD.puml.

-- =====================================================
-- HU-1 Cuenta y acceso
-- =====================================================

CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(15) UNIQUE NOT NULL
);

CREATE TABLE careers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(60) UNIQUE NOT NULL
);

CREATE TABLE interests (
    id SERIAL PRIMARY KEY,
    name VARCHAR(40) UNIQUE NOT NULL
);

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    first_names VARCHAR(60) NOT NULL,
    last_names VARCHAR(60) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    cycle INT CHECK (cycle BETWEEN 1 AND 12),
    photo_url VARCHAR(255),
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    failed_attempts INT NOT NULL DEFAULT 0,
    locked_until TIMESTAMP WITHOUT TIME ZONE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    role_id INT NOT NULL REFERENCES roles(id),
    career_id INT REFERENCES careers(id) ON DELETE SET NULL
);

CREATE TABLE users_interests (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    interest_id INT NOT NULL REFERENCES interests(id) ON DELETE CASCADE,
    CONSTRAINT unique_user_interest UNIQUE (user_id, interest_id)
);

CREATE TABLE password_resets (
    id SERIAL PRIMARY KEY,
    token VARCHAR(100) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    used_at TIMESTAMP WITHOUT TIME ZONE,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE
);

-- =====================================================
-- HU-2 Perfil del club
-- =====================================================

CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(30) UNIQUE NOT NULL,
    color VARCHAR(7) NOT NULL
);

CREATE TABLE club_statuses (
    id SERIAL PRIMARY KEY,
    name VARCHAR(15) UNIQUE NOT NULL
);

CREATE TABLE admission_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(20) UNIQUE NOT NULL
);

CREATE TABLE social_networks (
    id SERIAL PRIMARY KEY,
    name VARCHAR(20) UNIQUE NOT NULL
);

CREATE TABLE clubs (
    id SERIAL PRIMARY KEY,
    name VARCHAR(80) UNIQUE NOT NULL,
    description VARCHAR(1000) NOT NULL,
    mission VARCHAR(500),
    foundation_year INT CHECK (foundation_year >= 1962),
    logo_url VARCHAR(255),
    cover_url VARCHAR(255),
    contact_email VARCHAR(100),
    contact_phone VARCHAR(20),
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    category_id INT NOT NULL REFERENCES categories(id),
    club_status_id INT NOT NULL REFERENCES club_statuses(id),
    admission_type_id INT NOT NULL REFERENCES admission_types(id),
    created_by INT NOT NULL REFERENCES users(id)
);

CREATE TABLE club_images (
    id SERIAL PRIMARY KEY,
    url VARCHAR(255) NOT NULL,
    caption VARCHAR(120),
    sort_order INT NOT NULL DEFAULT 0,
    club_id INT NOT NULL REFERENCES clubs(id) ON DELETE CASCADE
);

CREATE TABLE club_social_links (
    id SERIAL PRIMARY KEY,
    url VARCHAR(255) NOT NULL,
    club_id INT NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    social_network_id INT NOT NULL REFERENCES social_networks(id),
    CONSTRAINT unique_club_social_network UNIQUE (club_id, social_network_id)
);

-- =====================================================
-- HU-3 Directorio y membresías
-- =====================================================

CREATE TABLE request_statuses (
    id SERIAL PRIMARY KEY,
    name VARCHAR(15) UNIQUE NOT NULL
);

CREATE TABLE membership_statuses (
    id SERIAL PRIMARY KEY,
    name VARCHAR(15) UNIQUE NOT NULL
);

CREATE TABLE member_roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(40) UNIQUE NOT NULL,
    is_board BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE membership_requests (
    id SERIAL PRIMARY KEY,
    message VARCHAR(500),
    requested_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITHOUT TIME ZONE,
    rejection_reason VARCHAR(300),
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    club_id INT NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    request_status_id INT NOT NULL REFERENCES request_statuses(id),
    resolved_by INT REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE memberships (
    id SERIAL PRIMARY KEY,
    joined_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    left_at TIMESTAMP WITHOUT TIME ZONE,
    removal_reason VARCHAR(300),
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    club_id INT NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    member_role_id INT NOT NULL REFERENCES member_roles(id),
    membership_status_id INT NOT NULL REFERENCES membership_statuses(id),
    removed_by INT REFERENCES users(id) ON DELETE SET NULL
);

-- =====================================================
-- HU-4 Actividades
-- =====================================================

CREATE TABLE activity_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(30) UNIQUE NOT NULL
);

CREATE TABLE activity_statuses (
    id SERIAL PRIMARY KEY,
    name VARCHAR(15) UNIQUE NOT NULL
);

CREATE TABLE activities (
    id SERIAL PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    description VARCHAR(2000),
    activity_date DATE,
    start_time TIME,
    end_time TIME,
    location VARCHAR(120),
    capacity INT CHECK (capacity > 0),
    open_to_non_members BOOLEAN NOT NULL DEFAULT TRUE,
    image_url VARCHAR(255),
    cancellation_reason VARCHAR(300),
    cancelled_at TIMESTAMP WITHOUT TIME ZONE,
    published_at TIMESTAMP WITHOUT TIME ZONE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    club_id INT NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    activity_type_id INT NOT NULL REFERENCES activity_types(id),
    activity_status_id INT NOT NULL REFERENCES activity_statuses(id),
    created_by INT NOT NULL REFERENCES users(id),
    source_activity_id INT REFERENCES activities(id) ON DELETE SET NULL,
    CONSTRAINT check_activity_times CHECK (end_time IS NULL OR start_time IS NULL OR end_time > start_time)
);

-- =====================================================
-- HU-5 Inscripciones y asistencia
-- =====================================================

CREATE TABLE registration_statuses (
    id SERIAL PRIMARY KEY,
    name VARCHAR(20) UNIQUE NOT NULL
);

CREATE TABLE registrations (
    id SERIAL PRIMARY KEY,
    registered_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    waitlist_position INT CHECK (waitlist_position > 0),
    cancelled_at TIMESTAMP WITHOUT TIME ZONE,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    activity_id INT NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    registration_status_id INT NOT NULL REFERENCES registration_statuses(id),
    CONSTRAINT unique_user_activity UNIQUE (user_id, activity_id)
);

CREATE TABLE attendance_sheets (
    id SERIAL PRIMARY KEY,
    closed_at TIMESTAMP WITHOUT TIME ZONE,
    activity_id INT UNIQUE NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    closed_by INT REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE attendances (
    id SERIAL PRIMARY KEY,
    attended BOOLEAN NOT NULL DEFAULT FALSE,
    marked_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    registration_id INT UNIQUE NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
    marked_by INT NOT NULL REFERENCES users(id)
);

-- =====================================================
-- HU-6 Tablón del club
-- =====================================================

CREATE TABLE priorities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(15) UNIQUE NOT NULL
);

CREATE TABLE visibilities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(20) UNIQUE NOT NULL
);

CREATE TABLE announcements (
    id SERIAL PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    content TEXT NOT NULL,
    published_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
    club_id INT NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    priority_id INT NOT NULL REFERENCES priorities(id),
    visibility_id INT NOT NULL REFERENCES visibilities(id),
    author_id INT NOT NULL REFERENCES users(id)
);

CREATE TABLE comments (
    id SERIAL PRIMARY KEY,
    content VARCHAR(1000) NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    announcement_id INT NOT NULL REFERENCES announcements(id) ON DELETE CASCADE,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE
);

-- migrate:down

DROP TABLE IF EXISTS comments CASCADE;
DROP TABLE IF EXISTS announcements CASCADE;
DROP TABLE IF EXISTS visibilities CASCADE;
DROP TABLE IF EXISTS priorities CASCADE;
DROP TABLE IF EXISTS attendances CASCADE;
DROP TABLE IF EXISTS attendance_sheets CASCADE;
DROP TABLE IF EXISTS registrations CASCADE;
DROP TABLE IF EXISTS registration_statuses CASCADE;
DROP TABLE IF EXISTS activities CASCADE;
DROP TABLE IF EXISTS activity_statuses CASCADE;
DROP TABLE IF EXISTS activity_types CASCADE;
DROP TABLE IF EXISTS memberships CASCADE;
DROP TABLE IF EXISTS membership_requests CASCADE;
DROP TABLE IF EXISTS member_roles CASCADE;
DROP TABLE IF EXISTS membership_statuses CASCADE;
DROP TABLE IF EXISTS request_statuses CASCADE;
DROP TABLE IF EXISTS club_social_links CASCADE;
DROP TABLE IF EXISTS club_images CASCADE;
DROP TABLE IF EXISTS clubs CASCADE;
DROP TABLE IF EXISTS social_networks CASCADE;
DROP TABLE IF EXISTS admission_types CASCADE;
DROP TABLE IF EXISTS club_statuses CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS password_resets CASCADE;
DROP TABLE IF EXISTS users_interests CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS interests CASCADE;
DROP TABLE IF EXISTS careers CASCADE;
DROP TABLE IF EXISTS roles CASCADE;
