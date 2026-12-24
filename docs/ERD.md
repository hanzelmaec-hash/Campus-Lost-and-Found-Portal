# Entity relationship diagram

```mermaid
erDiagram
    ITEMS ||--o{ CLAIMS : receives
    ITEMS {
        int item_id PK
        string item_name
        string description
        string category
        string location
        date date_reported
        enum item_type "Lost, Found"
        enum status "Open, Claimed, Returned (default Open)"
        timestamp created_at "default current time"
        string returner_school_id "nullable"
        string returner_name "nullable"
        string returner_year_level "nullable"
        string returner_course "nullable"
        string returner_contact_number "nullable"
        mediumtext proof_image "nullable, image data URL"
    }
    CLAIMS {
        int claim_id PK
        int item_id FK
        string claimant_name
        string student_id
        string contact_number
        string claim_description
        enum claim_status "Pending, Approved, Rejected (default Pending)"
        timestamp created_at "default current time"
        mediumtext proof_image "nullable, image data URL"
    }
```

One item may have multiple claims. A claim references its item through `claims.item_id`; deleting an item cascades to its claims.

The `returner_*` fields in `items` hold the details of the person who returned the item.