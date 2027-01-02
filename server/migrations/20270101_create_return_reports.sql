USE campus_lost_found;

CREATE TABLE IF NOT EXISTS return_reports (
    report_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    item_id INT NOT NULL,
    returnee_name VARCHAR(150) NOT NULL,
    student_id VARCHAR(30) NOT NULL,
    contact_number VARCHAR(30) NOT NULL,
    report_description TEXT NOT NULL,
    proof_image MEDIUMTEXT NOT NULL,
    report_status ENUM('Pending', 'Verified', 'Rejected', 'Completed') NOT NULL DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (report_id),
    INDEX idx_return_reports_item_status (item_id, report_status),
    CONSTRAINT fk_return_reports_item FOREIGN KEY (item_id)
    REFERENCES items (item_id) ON DELETE RESTRICT ON UPDATE CASCADE
);
