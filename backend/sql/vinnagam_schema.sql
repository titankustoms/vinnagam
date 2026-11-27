-- VINNAGAM (THIRUVENGADAMPALAYAM SUDUKADU MEETPU ARAKATTALAI)
-- Database Schema (Compatible with MySQL 8+ on Hostinger & PostgreSQL 15+)

CREATE TABLE families (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ration_card_number VARCHAR(32) NOT NULL UNIQUE,
  address TEXT NOT NULL,
  latitude DECIMAL(10, 7),
  longitude DECIMAL(10, 7),
  referral_code VARCHAR(32) UNIQUE,
  referred_by_code VARCHAR(32),
  is_approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  family_id INT NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  age INT NOT NULL,
  sex VARCHAR(16) NOT NULL,
  whatsapp_mobile VARCHAR(20) UNIQUE,
  email VARCHAR(150) UNIQUE,
  password_hash VARCHAR(255),
  role ENUM(
    'Admin',
    'Village Level Office Bearer',
    'Event Organising Team',
    'Government Connecting Volunteer',
    'Volunteer',
    'Family Member'
  ) DEFAULT 'Family Member',
  designation VARCHAR(150),
  photo_url VARCHAR(255),
  accepted_terms BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE
);

CREATE TABLE vault_documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100),
  size_bytes BIGINT NOT NULL,
  storage_path VARCHAR(500) NOT NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE obituaries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name_en VARCHAR(150) NOT NULL,
  name_ta VARCHAR(150),
  age INT,
  street VARCHAR(150),
  passed_date DATE NOT NULL,
  tribute_en TEXT,
  tribute_ta TEXT,
  photo_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE team_queries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_user_id INT,
  recipient_team VARCHAR(100) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  cc_email VARCHAR(150) DEFAULT 'admin@vinnagam.org',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed Default Admin (Dr. Chellakumarasamy T S - 9655929498)
INSERT INTO families (ration_card_number, address, latitude, longitude, referral_code, is_approved)
VALUES ('334890120001', '33, Tank Street, T V Palayam, Perundurai - 638052', 11.2758, 77.5831, 'VINNAGAM-ADMIN', TRUE);

INSERT INTO users (family_id, full_name, age, sex, whatsapp_mobile, email, role, designation, accepted_terms)
VALUES (1, 'Dr. Chellakumarasamy T S', 58, 'Male', '9655929498', 'admin@vinnagam.org', 'Admin', 'Patron & National Head Co-ordinator', TRUE);
