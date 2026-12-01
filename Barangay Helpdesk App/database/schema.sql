-- Barangay Helpdesk: schema (CREATE TABLE statements)
-- Tables are ordered so every foreign key points to a table that already exists.
-- Changes from the original database project (see docs/02-crud-map.md, Schema changes):
--   resident.username/password_hash, complaint/service_request.current_status,
--   barangay_staff.is_active, and updated_by in both history tables is now nullable.

CREATE DATABASE IF NOT EXISTS `barangay_helpdesk` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE `barangay_helpdesk`;

-- Lookup / parent tables -----------------------------------------------------

CREATE TABLE IF NOT EXISTS `barangay_staff` (
  `staff_id` int unsigned NOT NULL AUTO_INCREMENT,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `position` varchar(50) NOT NULL,
  `contact_number` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` varchar(30) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`staff_id`),
  UNIQUE KEY `uq_staff_username` (`username`),
  UNIQUE KEY `uq_staff_email` (`email`),
  CONSTRAINT `chk_staff_role` CHECK (`role` in ('Admin','Staff','Secretary','Kagawad'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `complaint_category` (
  `category_id` int unsigned NOT NULL AUTO_INCREMENT,
  `category_name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `uq_category_name` (`category_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `request_type` (
  `request_type_id` int unsigned NOT NULL AUTO_INCREMENT,
  `request_type_name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `processing_fee` decimal(10,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`request_type_id`),
  UNIQUE KEY `uq_request_type_name` (`request_type_name`),
  CONSTRAINT `chk_processing_fee` CHECK (`processing_fee` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `resident` (
  `resident_id` int unsigned NOT NULL AUTO_INCREMENT,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `middle_name` varchar(50) DEFAULT NULL,
  `birth_date` date NOT NULL,
  `sex` varchar(10) NOT NULL,
  `contact_number` varchar(20) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `house_number` varchar(20) DEFAULT NULL,
  `street` varchar(100) DEFAULT NULL,
  `purok` varchar(50) NOT NULL,
  `registration_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`resident_id`),
  UNIQUE KEY `uq_resident_email` (`email`),
  UNIQUE KEY `uq_resident_username` (`username`),
  CONSTRAINT `chk_resident_sex` CHECK (`sex` in ('Male','Female'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `respondent` (
  `respondent_id` int unsigned NOT NULL AUTO_INCREMENT,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `contact_number` varchar(20) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`respondent_id`),
  UNIQUE KEY `uq_respondent_identity` (`first_name`,`last_name`,`contact_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Main tables ----------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `complaint` (
  `complaint_id` int unsigned NOT NULL AUTO_INCREMENT,
  `resident_id` int unsigned NOT NULL,
  `category_id` int unsigned NOT NULL,
  `assigned_staff_id` int unsigned DEFAULT NULL,
  `complaint_title` varchar(150) NOT NULL,
  `complaint_description` text NOT NULL,
  `incident_location` varchar(255) NOT NULL,
  `incident_date` date NOT NULL,
  `submission_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `current_status` varchar(30) NOT NULL DEFAULT 'Submitted',
  PRIMARY KEY (`complaint_id`),
  UNIQUE KEY `uq_complaint_natural` (`resident_id`,`category_id`,`complaint_title`,`submission_date`),
  KEY `fk_complaint_category` (`category_id`),
  KEY `fk_complaint_staff` (`assigned_staff_id`),
  CONSTRAINT `fk_complaint_category` FOREIGN KEY (`category_id`) REFERENCES `complaint_category` (`category_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_complaint_resident` FOREIGN KEY (`resident_id`) REFERENCES `resident` (`resident_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_complaint_staff` FOREIGN KEY (`assigned_staff_id`) REFERENCES `barangay_staff` (`staff_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `service_request` (
  `request_id` int unsigned NOT NULL AUTO_INCREMENT,
  `resident_id` int unsigned NOT NULL,
  `request_type_id` int unsigned NOT NULL,
  `assigned_staff_id` int unsigned DEFAULT NULL,
  `purpose` varchar(255) NOT NULL,
  `submission_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `completion_date` datetime DEFAULT NULL,
  `current_status` varchar(30) NOT NULL DEFAULT 'Submitted',
  PRIMARY KEY (`request_id`),
  UNIQUE KEY `uq_sr_natural` (`resident_id`,`request_type_id`,`submission_date`),
  KEY `fk_sr_request_type` (`request_type_id`),
  KEY `fk_sr_staff` (`assigned_staff_id`),
  CONSTRAINT `fk_sr_request_type` FOREIGN KEY (`request_type_id`) REFERENCES `request_type` (`request_type_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_sr_resident` FOREIGN KEY (`resident_id`) REFERENCES `resident` (`resident_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_sr_staff` FOREIGN KEY (`assigned_staff_id`) REFERENCES `barangay_staff` (`staff_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Link and history tables ----------------------------------------------------

CREATE TABLE IF NOT EXISTS `complaint_respondent` (
  `complaint_id` int unsigned NOT NULL,
  `respondent_id` int unsigned NOT NULL,
  `involvement_description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`complaint_id`,`respondent_id`),
  KEY `fk_cr_respondent` (`respondent_id`),
  CONSTRAINT `fk_cr_complaint` FOREIGN KEY (`complaint_id`) REFERENCES `complaint` (`complaint_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_cr_respondent` FOREIGN KEY (`respondent_id`) REFERENCES `respondent` (`respondent_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `complaint_status_history` (
  `complaint_id` int unsigned NOT NULL,
  `history_no` int unsigned NOT NULL,
  `status` varchar(30) NOT NULL,
  `remarks` text,
  `updated_by` int unsigned DEFAULT NULL COMMENT 'NULL = row 1, written by the system when the resident submits',
  `status_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`complaint_id`,`history_no`),
  KEY `fk_csh_staff` (`updated_by`),
  CONSTRAINT `fk_csh_complaint` FOREIGN KEY (`complaint_id`) REFERENCES `complaint` (`complaint_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_csh_staff` FOREIGN KEY (`updated_by`) REFERENCES `barangay_staff` (`staff_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `request_status_history` (
  `request_id` int unsigned NOT NULL,
  `history_no` int unsigned NOT NULL,
  `status` varchar(30) NOT NULL,
  `remarks` text,
  `updated_by` int unsigned DEFAULT NULL COMMENT 'NULL = row 1, written by the system when the resident submits',
  `status_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`request_id`,`history_no`),
  KEY `fk_rsh_staff` (`updated_by`),
  CONSTRAINT `fk_rsh_request` FOREIGN KEY (`request_id`) REFERENCES `service_request` (`request_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_rsh_staff` FOREIGN KEY (`updated_by`) REFERENCES `barangay_staff` (`staff_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
