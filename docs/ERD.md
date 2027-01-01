# Entity relationship diagram

```mermaid
erDiagram
    ITEMS ||--o{ CLAIMS : receives
    ITEMS {
        int item_id PK
        varchar(100) item_name
        text description
        varchar(50) category
        varchar(100) location
        date date_reported
        enum item_type "Lost, Found"
        enum status "nullable; Open, Claimed, Returned (default Open)"
        timestamp created_at "nullable, default current time"
        varchar(30) returner_school_id "nullable"
        varchar(100) returner_name "nullable"
        varchar(20) returner_year_level "nullable"
        varchar(100) returner_section "nullable"
        varchar(20) returner_contact_number "nullable"
        mediumtext proof_image "nullable, image data URL"
    }
    CLAIMS {
        int claim_id PK
        int item_id FK
        varchar(100) claimant_name
        varchar(30) student_id
        varchar(20) contact_number
        text claim_description
        enum claim_status "nullable; Pending, Approved, Rejected (default Pending)"
        timestamp created_at "nullable, default current time"
        mediumtext proof_image "nullable, image data URL"
    }
```

One item may have zero or more claims. Each claim references exactly one item through `claims.item_id`; deleting an item cascades to its claims.

The `returner_*` fields in `items` hold the details of the person who returned the item.