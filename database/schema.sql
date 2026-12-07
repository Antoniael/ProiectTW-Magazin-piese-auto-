-- Schema Magazin Piese Auto (VYC PROD), Etapa 10
-- Rulează automat la prima pornire a containerului de MariaDB
-- (montat în /docker-entrypoint-initdb.d prin docker-compose.yml)

-- Fără această linie, diacriticele se pot salva greșit
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS magazin_piese
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE magazin_piese;

DROP TABLE IF EXISTS piese;
DROP TABLE IF EXISTS categorii;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categorii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE piese (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  categorie_id INT UNSIGNED NULL,
  titlu VARCHAR(100) NOT NULL,
  inStoc BOOLEAN NOT NULL DEFAULT TRUE,
  tip ENUM('motor', 'franare', 'suspensie', 'caroserie') NOT NULL DEFAULT 'motor',
  pret DECIMAL(10, 2) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_piese_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_piese_categorie
    FOREIGN KEY (categorie_id) REFERENCES categorii (id) ON DELETE SET NULL,
  INDEX idx_piese_user (user_id)
);

-- Date inițiale: categorii de produse auto
INSERT INTO categorii (nume) VALUES
  ('Piese Originale (OEM)'),
  ('Aftermarket Premium'),
  ('Consumabile'),
  ('Accesorii');

-- Utilizatori demo, parola pentru amândoi: parola123 (hash bcrypt, cost 10)
INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Ana Demo', 'ana@vycprod.local',
   '$2b$10$aPqXwOFR8nyN302htJSlYeV3g3BiJul.lc.2EidbixmdHfwK92gw2'),
  (2, 'Bogdan Demo', 'bogdan@vycprod.local',
   '$2b$10$aPqXwOFR8nyN302htJSlYeV3g3BiJul.lc.2EidbixmdHfwK92gw2');

-- Elemente diferite pentru fiecare utilizator, ca separarea datelor să se vadă
INSERT INTO piese (user_id, categorie_id, titlu, inStoc, tip, pret) VALUES
  (1, 1, 'Plăcuțe frână față', TRUE, 'franare', 240.00),
  (1, 3, 'Filtru ulei motor', TRUE, 'motor', 85.00),
  (1, 2, 'Amortizor spate', FALSE, 'suspensie', 310.00),
  (2, 1, 'Far stânga față', TRUE, 'caroserie', 450.00),
  (2, NULL, 'Bujie incandescentă', TRUE, 'motor', 65.00);
