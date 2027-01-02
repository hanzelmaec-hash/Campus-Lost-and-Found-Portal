USE campus_lost_found;

ALTER TABLE return_reports ADD COLUMN deleted_at TIMESTAMP NULL AFTER returned_at;
