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
        enum item_type
        enum status
    }
    CLAIMS {
        int claim_id PK
        int item_id FK
        string claimant_name
        string student_id
        string contact_number
        string claim_description
        enum claim_status
    }
```

One item may have multiple claims. A claim references its item through `claims.item_id`; deleting an item cascades to its claims.
