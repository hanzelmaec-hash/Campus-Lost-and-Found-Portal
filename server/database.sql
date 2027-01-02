CREATE DATABASE IF NOT EXISTS campus_lost_found;
USE campus_lost_found;

CREATE TABLE IF NOT EXISTS items (
    item_id INT NOT NULL AUTO_INCREMENT,
    item_name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(80) NOT NULL,
    location VARCHAR(180) NOT NULL,
    date_reported DATE NOT NULL,
    item_type ENUM('Lost', 'Found') NOT NULL,
    status ENUM('Open', 'Awaiting Owner', 'Claimed', 'Returned') NOT NULL DEFAULT 'Open',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    returner_school_id VARCHAR(30) NULL,
    returner_name VARCHAR(100) NULL,
    returner_year_level VARCHAR(20) NULL,
    returner_section VARCHAR(100) NULL,
    returner_contact_number VARCHAR(20) NULL,
    proof_image MEDIUMTEXT NULL,
    PRIMARY KEY (item_id),
    INDEX idx_items_type_status (item_type, status),
    INDEX idx_items_date (date_reported)
);

CREATE TABLE IF NOT EXISTS claims (
    claim_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    item_id INT NOT NULL,
    claimant_name VARCHAR(150) NOT NULL,
    student_id VARCHAR(30) NOT NULL,
    contact_number VARCHAR(30) NOT NULL,
    claim_description TEXT NOT NULL,
    claim_status ENUM('Pending', 'Approved', 'Rejected', 'Claimed') NOT NULL DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP NULL,
    rejected_at TIMESTAMP NULL,
    claimed_at TIMESTAMP NULL,
    proof_image MEDIUMTEXT NULL,
    PRIMARY KEY (claim_id),
    INDEX idx_claims_item (item_id),
    CONSTRAINT fk_claims_item FOREIGN KEY (item_id)
    REFERENCES items (item_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS return_reports (
    report_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    item_id INT NOT NULL,
    returnee_name VARCHAR(150) NOT NULL,
    grade_level VARCHAR(30) NOT NULL,
    student_id VARCHAR(30) NOT NULL,
    contact_number VARCHAR(30) NULL,
    report_description TEXT NOT NULL,
    proof_image MEDIUMTEXT NOT NULL,
    report_status ENUM('Pending', 'Approved', 'Rejected', 'Returned') NOT NULL DEFAULT 'Pending',
    rejection_reason TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    returned_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,
    PRIMARY KEY (report_id),
    INDEX idx_return_reports_item_status (item_id, report_status),
    CONSTRAINT fk_return_reports_item FOREIGN KEY (item_id)
    REFERENCES items (item_id) ON DELETE RESTRICT ON UPDATE CASCADE
);
