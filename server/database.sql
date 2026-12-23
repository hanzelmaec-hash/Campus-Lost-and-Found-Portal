CREATE DATABASE IF NOT EXISTS campus_lost_found;
USE campus_lost_found;

CREATE TABLE IF NOT EXISTS items (
    item_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    item_name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(80) NOT NULL,
    location VARCHAR(180) NOT NULL,
    date_reported DATE NOT NULL,
    item_type ENUM('Lost', 'Found') NOT NULL,
    status ENUM('Open', 'Claimed', 'Returned') NOT NULL DEFAULT 'Open',
    PRIMARY KEY (item_id),
    INDEX idx_items_type_status (item_type, status),
    INDEX idx_items_date (date_reported)
    ALTER TABLE items
    ADD COLUMN returner_school_id VARCHAR(30) NULL,
    ADD COLUMN returner_name VARCHAR(100) NULL,
    ADD COLUMN returner_year_level VARCHAR(20) NULL,
    ADD COLUMN returner_course VARCHAR(100) NULL,
);

CREATE TABLE IF NOT EXISTS claims (
    claim_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    item_id INT UNSIGNED NOT NULL,
    claimant_name VARCHAR(150) NOT NULL,
    student_id VARCHAR(20) NOT NULL,
    contact_number VARCHAR(30) NOT NULL,
    claim_description TEXT NOT NULL,
    claim_status ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
    PRIMARY KEY (claim_id),
    INDEX idx_claims_item (item_id),
    CONSTRAINT fk_claims_item FOREIGN KEY (item_id)
        REFERENCES items (item_id) ON DELETE CASCADE ON UPDATE CASCADE
);
