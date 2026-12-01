-- Barangay Helpdesk: sample data for Supabase (PostgreSQL)
-- Run supabase_schema.sql first. Rows are ordered parent tables first.


INSERT INTO barangay_staff (staff_id, first_name, last_name, position, contact_number, email, username, password_hash, role, is_active) VALUES
  (1, 'Pedro', 'Santos', 'Secretary', '09270000001', 'pedro@email.com', 'pedro_s', 'hash001', 'Staff', TRUE),
  (2, 'Jose', 'Garcia', 'Kagawad', '09270000002', 'jose@email.com', 'jose_g', 'hash002', 'Staff', TRUE),
  (3, 'Elena', 'Ramos', 'Barangay Captain', '09270000003', 'elena@email.com', 'elena_r', 'hash003', 'Admin', TRUE);

INSERT INTO complaint_category (category_id, category_name, description) VALUES
  (1, 'Noise Complaint', 'Excessive noise complaints'),
  (2, 'Property Dispute', 'Boundary and property concerns'),
  (3, 'Peace and Order', 'Public disturbance concerns');

INSERT INTO request_type (request_type_id, request_type_name, description, processing_fee) VALUES
  (1, 'Barangay Clearance', 'Clearance document', 50.00),
  (2, 'Certificate of Residency', 'Residency certification', 30.00),
  (3, 'Certificate of Indigency', 'Indigency certification', 0.00);

INSERT INTO resident (resident_id, first_name, last_name, middle_name, birth_date, sex, contact_number, email, username, password_hash, house_number, street, purok, registration_date) VALUES
  (1, 'Juan', 'Dela Cruz', 'Santos', '1995-05-10', 'Male', '09171234567', 'juan@email.com', 'juan_dc', 'hash101', '12', 'Mabini', '1', '2026-03-01 08:00:00'),
  (2, 'Maria', 'Santos', 'Reyes', '1998-08-15', 'Female', '09181234567', 'maria@email.com', 'maria_s', 'hash102', '15', 'Rizal', '2', '2026-03-02 08:00:00'),
  (3, 'Ana', 'Reyes', 'Cruz', '2000-03-20', 'Female', '09191234567', 'ana@email.com', 'ana_r', 'hash103', '18', 'Bonifacio', '3', '2026-03-03 08:00:00'),
  (4, 'Rosa', 'Garcia', 'Lopez', '1989-11-02', 'Female', '09201234567', 'rosa@email.com', 'rosa_g', 'hash104', '21', 'Luna', '1', '2026-03-04 08:00:00'),
  (5, 'Miguel', 'Torres', 'Dela Cruz', '1992-01-25', 'Male', '09211234567', 'miguel@email.com', 'miguel_t', 'hash105', '7', 'Del Pilar', '2', '2026-03-05 08:00:00');

INSERT INTO respondent (respondent_id, first_name, last_name, contact_number, address) VALUES
  (1, 'Mark', 'Reyes', '09170000001', 'Purok 1'),
  (2, 'Ana', 'Cruz', '09170000002', 'Purok 2'),
  (3, 'Carlo', 'Lim', '09170000003', 'Purok 3'),
  (4, 'Ben', 'Flores', '09170000004', 'Purok 4'),
  (5, 'Nina', 'Ramos', '09170000005', 'Purok 1');

-- Complaint 6 is unassigned and has no respondent (both are optional).
INSERT INTO complaint (complaint_id, resident_id, category_id, assigned_staff_id, complaint_title, complaint_description, incident_location, incident_date, submission_date, current_status) VALUES
  (1, 1, 1, 1, 'Noise Complaint', 'Excessive noise', 'Purok 1', '2026-03-10', '2026-03-15 09:00:00', 'Under Review'),
  (2, 2, 2, 2, 'Property Dispute', 'Boundary dispute', 'Purok 2', '2026-03-12', '2026-03-16 09:00:00', 'In Progress'),
  (3, 1, 3, 1, 'Disturbance', 'Public disturbance', 'Purok 1', '2026-03-17', '2026-03-18 09:00:00', 'Submitted'),
  (4, 4, 1, 2, 'Loud karaoke at night', 'Loud karaoke past 10 PM every weekend', 'Purok 1', '2026-03-19', '2026-03-20 08:30:00', 'Under Review'),
  (5, 5, 2, 1, 'Fence on the boundary', 'Neighbor built a fence over the property line', 'Purok 2', '2026-03-18', '2026-03-20 10:00:00', 'In Progress'),
  (6, 3, 3, NULL, 'Disturbance near the court', 'Shouting and fighting near the basketball court', 'Purok 3', '2026-03-21', '2026-03-22 09:00:00', 'Submitted');

INSERT INTO service_request (request_id, resident_id, request_type_id, assigned_staff_id, purpose, submission_date, completion_date, current_status) VALUES
  (1, 1, 1, 1, 'Employment', '2026-03-15 09:30:00', NULL, 'Processing'),
  (2, 2, 2, 2, 'School Requirement', '2026-03-16 09:30:00', '2026-03-18 15:00:00', 'Completed'),
  (3, 3, 3, 1, 'Medical Assistance', '2026-03-18 09:30:00', NULL, 'Submitted'),
  (4, 4, 1, 1, 'Job application', '2026-03-19 10:00:00', NULL, 'Processing'),
  (5, 5, 2, 2, 'Bank requirement', '2026-03-20 09:00:00', '2026-03-21 14:00:00', 'Completed'),
  (6, 2, 3, NULL, 'Scholarship application', '2026-03-21 09:15:00', NULL, 'Submitted');

INSERT INTO complaint_respondent (complaint_id, respondent_id, involvement_description) VALUES
  (1, 1, 'Primary respondent'),
  (1, 2, 'Witness/respondent'),
  (2, 3, 'Property dispute respondent'),
  (3, 4, 'Disturbance respondent'),
  (4, 5, 'Primary respondent'),
  (5, 3, 'Fence owner');

-- updated_by is NULL for history row 1: the system writes it when the resident submits.
INSERT INTO complaint_status_history (complaint_id, history_no, status, remarks, updated_by, status_date) VALUES
  (1, 1, 'Submitted', 'Complaint received', NULL, '2026-03-15 09:00:00'),
  (1, 2, 'Under Review', 'Reviewing complaint', 1, '2026-03-16 10:00:00'),
  (2, 1, 'Submitted', 'Complaint received', NULL, '2026-03-16 09:00:00'),
  (2, 2, 'In Progress', 'Investigation started', 2, '2026-03-17 10:00:00'),
  (3, 1, 'Submitted', 'Complaint received', NULL, '2026-03-18 09:00:00'),
  (4, 1, 'Submitted', 'Complaint received', NULL, '2026-03-20 08:30:00'),
  (4, 2, 'Under Review', 'Reviewing complaint', 2, '2026-03-21 09:00:00'),
  (5, 1, 'Submitted', 'Complaint received', NULL, '2026-03-20 10:00:00'),
  (5, 2, 'Under Review', 'Assigned for review', 1, '2026-03-20 14:00:00'),
  (5, 3, 'In Progress', 'Mediation scheduled', 1, '2026-03-21 10:00:00'),
  (6, 1, 'Submitted', 'Complaint received', NULL, '2026-03-22 09:00:00');

INSERT INTO request_status_history (request_id, history_no, status, remarks, updated_by, status_date) VALUES
  (1, 1, 'Submitted', 'Request received', NULL, '2026-03-15 09:30:00'),
  (1, 2, 'Processing', 'Preparing document', 1, '2026-03-16 10:30:00'),
  (2, 1, 'Submitted', 'Request received', NULL, '2026-03-16 09:30:00'),
  (2, 2, 'Completed', 'Document released', 2, '2026-03-18 15:00:00'),
  (3, 1, 'Submitted', 'Request received', NULL, '2026-03-18 09:30:00'),
  (4, 1, 'Submitted', 'Request received', NULL, '2026-03-19 10:00:00'),
  (4, 2, 'Processing', 'Preparing document', 1, '2026-03-20 09:00:00'),
  (5, 1, 'Submitted', 'Request received', NULL, '2026-03-20 09:00:00'),
  (5, 2, 'Completed', 'Document released', 2, '2026-03-21 14:00:00'),
  (6, 1, 'Submitted', 'Request received', NULL, '2026-03-21 09:15:00');

-- The rows above were inserted with explicit ids, so move each counter forward.
-- Without this, the next Add fails with "duplicate key".
SELECT setval(pg_get_serial_sequence('barangay_staff', 'staff_id'), (SELECT MAX(staff_id) FROM barangay_staff));
SELECT setval(pg_get_serial_sequence('complaint_category', 'category_id'), (SELECT MAX(category_id) FROM complaint_category));
SELECT setval(pg_get_serial_sequence('request_type', 'request_type_id'), (SELECT MAX(request_type_id) FROM request_type));
SELECT setval(pg_get_serial_sequence('resident', 'resident_id'), (SELECT MAX(resident_id) FROM resident));
SELECT setval(pg_get_serial_sequence('respondent', 'respondent_id'), (SELECT MAX(respondent_id) FROM respondent));
SELECT setval(pg_get_serial_sequence('complaint', 'complaint_id'), (SELECT MAX(complaint_id) FROM complaint));
SELECT setval(pg_get_serial_sequence('service_request', 'request_id'), (SELECT MAX(request_id) FROM service_request));
