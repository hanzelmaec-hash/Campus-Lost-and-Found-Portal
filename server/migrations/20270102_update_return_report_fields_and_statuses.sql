USE campus_lost_found;

-- Upgrade databases created with the first version of return_reports.
ALTER TABLE return_reports
    ADD COLUMN grade_level VARCHAR(30) NOT NULL DEFAULT '' AFTER returnee_name,
    ADD COLUMN returned_at TIMESTAMP NULL AFTER created_at,
    MODIFY COLUMN contact_number VARCHAR(30) NULL,
    MODIFY COLUMN report_status ENUM(
        'Pending', 'Pending Verification', 'Verified', 'Rejected', 'Completed', 'Returned'
    ) NOT NULL DEFAULT 'Pending';

UPDATE return_reports SET report_status = 'Pending Verification' WHERE report_status = 'Pending';
UPDATE return_reports SET report_status = 'Returned' WHERE report_status = 'Completed';

ALTER TABLE return_reports
    MODIFY COLUMN report_status ENUM('Pending Verification', 'Verified', 'Rejected', 'Returned')
    NOT NULL DEFAULT 'Pending Verification',
    DROP FOREIGN KEY fk_return_reports_item,
    ADD CONSTRAINT fk_return_reports_item FOREIGN KEY (item_id)
        REFERENCES items (item_id) ON DELETE RESTRICT ON UPDATE CASCADE;
