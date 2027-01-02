USE campus_lost_found;

ALTER TABLE return_reports
    ADD COLUMN rejection_reason TEXT NULL AFTER report_status,
    MODIFY COLUMN report_status ENUM(
        'Pending Verification', 'Verified', 'Pending', 'Approved', 'Rejected', 'Completed', 'Returned'
    ) NOT NULL DEFAULT 'Pending';

UPDATE return_reports SET report_status = 'Pending' WHERE report_status = 'Pending Verification';
UPDATE return_reports SET report_status = 'Approved' WHERE report_status = 'Verified';
UPDATE return_reports SET report_status = 'Returned' WHERE report_status = 'Completed';

ALTER TABLE return_reports
    MODIFY COLUMN report_status ENUM('Pending', 'Approved', 'Rejected', 'Returned') NOT NULL DEFAULT 'Pending';
