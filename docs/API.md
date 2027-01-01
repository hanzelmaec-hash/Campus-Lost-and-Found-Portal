# API reference

Base URL: `http://localhost:5000/api`. JSON request bodies use `Content-Type: application/json` and can be up to 4 MB. Errors return JSON with a `message`; validation errors also include an `errors` object keyed by field.

## Items

| Method and endpoint | Purpose | Success |
| --- | --- | --- |
| `GET /items?search=&type=&status=&page=1&limit=10` | Search (name, category, location), filter by type (`Lost`, `Found`) and status (`Open`, `Claimed`, `Returned`), and paginate (`limit` up to 100) | `200 { items, total }` |
| `GET /items/:id` | Read one item | `200` item |
| `POST /items` | Create an item | `201 { message, item }` |
| `PUT /items/:id` | Replace item fields | `200 { message, item }` |
| `DELETE /items/:id` | Delete an item and its claims | `204` empty body |

Item body:

```json
{
  "item_name": "Blue notebook",
  "description": "Ruled notebook",
  "category": "School Supplies",
  "location": "Library",
  "date_reported": "2026-12-20",
  "item_type": "Found",
  "status": "Open",
  "returner_school_id": "2026-0002",
  "returner_name": "Sam Cruz",
  "returner_year_level": "Grade 12",
  "returner_section": "Mabini",
  "returner_contact_number": "09987654321",
  "proof_image": "data:image/png;base64,..."
}
```

- `returner_school_id` and `returner_contact_number` are required when creating an item.
- `returner_name`, `returner_year_level`, `returner_section` and `proof_image` are optional.
- `status` is optional on create and update, and defaults to `Open`.

## Claims

| Method and endpoint | Purpose | Success |
| --- | --- | --- |
| `GET /claims` | List claims with item names and proof photos | `200` claim array |
| `GET /claims/:id` | Read one claim | `200` claim |
| `POST /claims` | Submit a claim for an open found item | `201 { message, claim_id }` |
| `PUT /claims/:id` | Update claim details or status | `200 { message }` |
| `DELETE /claims/:id` | Delete a claim | `204` empty body |

Claim body:

```json
{
  "item_id": 1,
  "claimant_name": "Alex Lee",
  "student_id": "2026-0001",
  "contact_number": "09123456789",
  "claim_description": "Blue notebook with my name inside",
  "proof_image": "data:image/png;base64,..."
}
```

- `proof_image` is an optional JPG or PNG data URL (maximum 3,000,000 characters). The web form limits files to 2 MB. It is saved only when the claim is created.
- `POST` always saves the claim as `Pending`.
- `PUT` accepts `claim_status` (`Pending`, `Approved`, `Rejected`). If omitted, it is set to `Pending`.

### Claim rules

- Only one claim per item can be `Approved`.
- Approving a claim changes an `Open` item to `Claimed`.
- Removing an approval, by updating or deleting the claim, reopens a `Claimed` item if no other approved claim remains.

## Dashboard and errors

- `GET /dashboard/stats` returns `200` with totals and recent items.
- `400`: invalid IDs, query parameters or request fields, or an item that is not available for claiming.
- `404`: missing record or route.
- `409`: the item already has another approved claim.
- `413`: request body is over 4 MB.
- `500`: unexpected server or database error.

Example validation error (`400`):

```json
{
  "message": "Validation failed.",
  "errors": { "item_name": ["Item name is required."] }
}
```