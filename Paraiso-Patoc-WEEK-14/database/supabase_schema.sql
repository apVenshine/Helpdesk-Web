-- Barangay Helpdesk: PostgreSQL schema for Supabase (converted from MySQL schema.sql)
-- Run this first in Supabase > SQL Editor, then run supabase_seed.sql.
-- Conversion: AUTO_INCREMENT -> SERIAL, unsigned INT -> INT, DATETIME -> TIMESTAMP,
-- TINYINT(1) -> BOOLEAN, ENUM/CHECK kept as CHECK, backticks and ENGINE removed.

CREATE TABLE IF NOT EXISTS barangay_staff (
  staff_id SERIAL PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  position VARCHAR(50) NOT NULL,
  contact_number VARCHAR(20),
  email VARCHAR(100) UNIQUE,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(30) NOT NULL CHECK (role IN ('Admin','Staff','Secretary','Kagawad')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS complaint_category (
  category_id SERIAL PRIMARY KEY,
  category_name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS request_type (
  request_type_id SERIAL PRIMARY KEY,
  request_type_name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255),
  processing_fee NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (processing_fee >= 0)
);

CREATE TABLE IF NOT EXISTS resident (
  resident_id SERIAL PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  middle_name VARCHAR(50),
  birth_date DATE NOT NULL,
  sex VARCHAR(10) NOT NULL CHECK (sex IN ('Male','Female')),
  contact_number VARCHAR(20) NOT NULL,
  email VARCHAR(100) UNIQUE,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  house_number VARCHAR(20),
  street VARCHAR(100),
  purok VARCHAR(50) NOT NULL,
  registration_date TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS respondent (
  respondent_id SERIAL PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  contact_number VARCHAR(20),
  address VARCHAR(255),
  UNIQUE (first_name, last_name, contact_number)
);

CREATE TABLE IF NOT EXISTS complaint (
  complaint_id SERIAL PRIMARY KEY,
  resident_id INT NOT NULL REFERENCES resident(resident_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  category_id INT NOT NULL REFERENCES complaint_category(category_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  assigned_staff_id INT REFERENCES barangay_staff(staff_id) ON DELETE SET NULL ON UPDATE CASCADE,
  complaint_title VARCHAR(150) NOT NULL,
  complaint_description TEXT NOT NULL,
  incident_location VARCHAR(255) NOT NULL,
  incident_date DATE NOT NULL,
  submission_date TIMESTAMP NOT NULL DEFAULT NOW(),
  current_status VARCHAR(30) NOT NULL DEFAULT 'Submitted',
  UNIQUE (resident_id, category_id, complaint_title, submission_date)
);

CREATE TABLE IF NOT EXISTS service_request (
  request_id SERIAL PRIMARY KEY,
  resident_id INT NOT NULL REFERENCES resident(resident_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  request_type_id INT NOT NULL REFERENCES request_type(request_type_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  assigned_staff_id INT REFERENCES barangay_staff(staff_id) ON DELETE SET NULL ON UPDATE CASCADE,
  purpose VARCHAR(255) NOT NULL,
  submission_date TIMESTAMP NOT NULL DEFAULT NOW(),
  completion_date TIMESTAMP,
  current_status VARCHAR(30) NOT NULL DEFAULT 'Submitted',
  UNIQUE (resident_id, request_type_id, submission_date)
);

CREATE TABLE IF NOT EXISTS complaint_respondent (
  complaint_id INT NOT NULL REFERENCES complaint(complaint_id) ON DELETE CASCADE ON UPDATE CASCADE,
  respondent_id INT NOT NULL REFERENCES respondent(respondent_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  involvement_description VARCHAR(255),
  PRIMARY KEY (complaint_id, respondent_id)
);

CREATE TABLE IF NOT EXISTS complaint_status_history (
  complaint_id INT NOT NULL REFERENCES complaint(complaint_id) ON DELETE CASCADE ON UPDATE CASCADE,
  history_no INT NOT NULL,
  status VARCHAR(30) NOT NULL,
  remarks TEXT,
  updated_by INT REFERENCES barangay_staff(staff_id) ON DELETE RESTRICT ON UPDATE CASCADE, -- NULL = row 1, written by the system
  status_date TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (complaint_id, history_no)
);

CREATE TABLE IF NOT EXISTS request_status_history (
  request_id INT NOT NULL REFERENCES service_request(request_id) ON DELETE CASCADE ON UPDATE CASCADE,
  history_no INT NOT NULL,
  status VARCHAR(30) NOT NULL,
  remarks TEXT,
  updated_by INT REFERENCES barangay_staff(staff_id) ON DELETE RESTRICT ON UPDATE CASCADE, -- NULL = row 1, written by the system
  status_date TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (request_id, history_no)
);

-- Lock the tables from Supabase's public Data API. Express (the postgres user) still has full access.
ALTER TABLE barangay_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaint_category ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_type ENABLE ROW LEVEL SECURITY;
ALTER TABLE resident ENABLE ROW LEVEL SECURITY;
ALTER TABLE respondent ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaint ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_request ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaint_respondent ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaint_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_status_history ENABLE ROW LEVEL SECURITY;
