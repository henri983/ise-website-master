CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100) DEFAULT 'Soirée étudiante',
  location VARCHAR(255),
  address TEXT,
  city VARCHAR(100) DEFAULT 'Lille',
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP,
  image_url TEXT,
  status VARCHAR(30) DEFAULT 'draft',
  total_capacity INT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ticket_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  name VARCHAR(100),
  description TEXT,
  price DECIMAL(10,2) DEFAULT 0,
  ticket_kind VARCHAR(30),
  quantity_available INT,
  quantity_sold INT DEFAULT 0,
  sale_start TIMESTAMP,
  sale_end TIMESTAMP
);

CREATE TABLE IF NOT EXISTS promo_codes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(50) UNIQUE NOT NULL,
  discount_type VARCHAR(20),
  discount_value DECIMAL(10,2),
  max_uses INT,
  used_count INT DEFAULT 0,
  expires_at TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  promo_code_id UUID REFERENCES promo_codes(id),
  total_amount DECIMAL(10,2),
  status VARCHAR(30) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  event_id UUID REFERENCES events(id),
  ticket_type_id UUID REFERENCES ticket_types(id),
  qr_code TEXT UNIQUE NOT NULL,
  status VARCHAR(30) DEFAULT 'valid',
  generated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id),
  amount DECIMAL(10,2),
  method VARCHAR(50),
  status VARCHAR(30),
  transaction_reference VARCHAR(255),
  paid_at TIMESTAMP
);

INSERT INTO users (
  first_name,
  last_name,
  email,
  password_hash,
  role
)
VALUES (
  'Admin',
  'ISE',
  'admin@ise-lille.fr',
  '$2a$10$t8YIfRjJL.R0HZL4j2CNmOwr1tg2VnJnvM/cRgIK2x8QfRy0QhYHS',
  'admin'
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO events (
  title,
  description,
  category,
  location,
  address,
  city,
  start_date,
  end_date,
  image_url,
  status,
  total_capacity,
  created_by
)
SELECT
  'ISE Opening Party',
  'La soirée de lancement officielle ISE pour les étudiants de la métropole lilloise. Ambiance néon, DJ set, cadeaux et tarifs étudiants.',
  'Soirée étudiante',
  'La Relève Lille',
  '14 Rue de la Soif',
  'Lille',
  '2026-06-14 22:00:00',
  '2026-06-15 04:00:00',
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30',
  'published',
  500,
  u.id
FROM users u
WHERE u.email = 'admin@ise-lille.fr'
ON CONFLICT DO NOTHING;

INSERT INTO events (
  title,
  description,
  category,
  location,
  address,
  city,
  start_date,
  end_date,
  image_url,
  status,
  total_capacity,
  created_by
)
SELECT
  'Gala Étudiant Lille',
  'Un gala chic et festif pour réunir les écoles et universités lilloises autour d’une soirée élégante.',
  'Gala',
  'Salle Le Grand Sud',
  '50 Rue de l’Europe',
  'Lille',
  '2026-07-03 20:00:00',
  '2026-07-04 02:00:00',
  'https://images.unsplash.com/photo-1511795409834-ef04bbd61622',
  'published',
  800,
  u.id
FROM users u
WHERE u.email = 'admin@ise-lille.fr'
ON CONFLICT DO NOTHING;

INSERT INTO events (
  title,
  description,
  category,
  location,
  address,
  city,
  start_date,
  end_date,
  image_url,
  status,
  total_capacity,
  created_by
)
SELECT
  'Afterwork Étudiant Tech',
  'Afterwork networking pour étudiants en informatique, cybersécurité, développement et data.',
  'Afterwork',
  'Euratechnologies',
  '165 Avenue de Bretagne',
  'Lille',
  '2026-06-21 18:30:00',
  '2026-06-21 23:00:00',
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4',
  'published',
  300,
  u.id
FROM users u
WHERE u.email = 'admin@ise-lille.fr'
ON CONFLICT DO NOTHING;

INSERT INTO events (
  title,
  description,
  category,
  location,
  address,
  city,
  start_date,
  end_date,
  image_url,
  status,
  total_capacity,
  created_by
)
SELECT
  'Campus Neon Night',
  'Une soirée inspirée du flyer ISE : néons, violet, rose, orange, DJ et ambiance 100% étudiante.',
  'Club',
  'Magazine Club',
  '84 Rue de Trévise',
  'Lille',
  '2026-08-08 23:00:00',
  '2026-08-09 05:00:00',
  'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4',
  'published',
  650,
  u.id
FROM users u
WHERE u.email = 'admin@ise-lille.fr'
ON CONFLICT DO NOTHING;

INSERT INTO ticket_types (
  event_id,
  name,
  description,
  price,
  ticket_kind,
  quantity_available,
  quantity_sold,
  sale_start,
  sale_end
)
SELECT
  e.id,
  'Early Bird',
  'Tarif étudiant limité pour les premiers inscrits.',
  5.00,
  'paid',
  100,
  0,
  NOW(),
  e.start_date
FROM events e
WHERE e.title = 'ISE Opening Party'
ON CONFLICT DO NOTHING;

INSERT INTO ticket_types (
  event_id,
  name,
  description,
  price,
  ticket_kind,
  quantity_available,
  quantity_sold,
  sale_start,
  sale_end
)
SELECT
  e.id,
  'Standard',
  'Billet standard pour accéder à l’événement.',
  10.00,
  'paid',
  400,
  0,
  NOW(),
  e.start_date
FROM events e
WHERE e.title = 'ISE Opening Party'
ON CONFLICT DO NOTHING;

INSERT INTO ticket_types (
  event_id,
  name,
  description,
  price,
  ticket_kind,
  quantity_available,
  quantity_sold,
  sale_start,
  sale_end
)
SELECT
  e.id,
  'Entrée gratuite',
  'Accès gratuit sur inscription, places limitées.',
  0.00,
  'free',
  150,
  0,
  NOW(),
  e.start_date
FROM events e
WHERE e.title = 'Afterwork Étudiant Tech'
ON CONFLICT DO NOTHING;

INSERT INTO ticket_types (
  event_id,
  name,
  description,
  price,
  ticket_kind,
  quantity_available,
  quantity_sold,
  sale_start,
  sale_end
)
SELECT
  e.id,
  'Gala Standard',
  'Accès au gala étudiant.',
  25.00,
  'paid',
  500,
  0,
  NOW(),
  e.start_date
FROM events e
WHERE e.title = 'Gala Étudiant Lille'
ON CONFLICT DO NOTHING;

INSERT INTO ticket_types (
  event_id,
  name,
  description,
  price,
  ticket_kind,
  quantity_available,
  quantity_sold,
  sale_start,
  sale_end
)
SELECT
  e.id,
  'Neon Pass',
  'Entrée pour la Campus Neon Night.',
  12.00,
  'paid',
  650,
  0,
  NOW(),
  e.start_date
FROM events e
WHERE e.title = 'Campus Neon Night'
ON CONFLICT DO NOTHING;

INSERT INTO promo_codes (
  code,
  discount_type,
  discount_value,
  max_uses,
  used_count,
  expires_at,
  is_active
)
VALUES
  ('WELCOME10', 'percent', 10, 100, 0, '2026-12-31 23:59:59', TRUE),
  ('ISE5', 'fixed', 5, 50, 0, '2026-12-31 23:59:59', TRUE),
  ('FREEISE', 'fixed', 100, 10, 0, '2026-12-31 23:59:59', TRUE)
ON CONFLICT (code) DO NOTHING;