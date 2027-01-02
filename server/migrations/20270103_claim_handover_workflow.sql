USE campus_lost_found;

ALTER TABLE items
    MODIFY COLUMN status ENUM('Open', 'Awaiting Owner', 'Claimed', 'Returned') NOT NULL DEFAULT 'Open';

ALTER TABLE claims
    MODIFY COLUMN claim_status ENUM('Pending', 'Approved', 'Rejected', 'Claimed') NOT NULL DEFAULT 'Pending',
    ADD COLUMN approved_at TIMESTAMP NULL AFTER created_at,
    ADD COLUMN rejected_at TIMESTAMP NULL AFTER approved_at,
    ADD COLUMN claimed_at TIMESTAMP NULL AFTER rejected_at;

UPDATE claims SET approved_at = created_at WHERE claim_status = 'Approved' AND approved_at IS NULL;
UPDATE claims SET rejected_at = created_at WHERE claim_status = 'Rejected' AND rejected_at IS NULL;

-- Older application versions marked approved claims as Claimed immediately.
-- Move those still-approved claims to the correct awaiting-owner item state.
UPDATE items i
INNER JOIN claims c ON c.item_id = i.item_id AND c.claim_status = 'Approved'
SET i.status = 'Awaiting Owner'
WHERE i.item_type = 'Found' AND i.status = 'Claimed';
