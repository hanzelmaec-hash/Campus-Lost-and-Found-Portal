# API reference

Base URL: `http://localhost:5000/api`. JSON request bodies use `Content-Type: application/json`. Errors return JSON with a `message`; validation errors also include an `errors` object keyed by field.

## Items

| Method and endpoint | Purpose | Success |
| --- | --- | --- |
| `GET /items?search=&type=&status=&page=1&limit=10` | Search (name/category/location), filter (`Lost`/`Found`, `Open`/`Claimed`/`Returned`), paginate | `200 { items, total, page, limit }` |
| `GET /items/:id` | Read one item | `200` item |
| `POST /items` | Create item | `201 { message, item }` |
| `PUT /items/:id` | Replace item fields | `200 { message, item }` |
| `DELETE /items/:id` | Delete item and dependent claims | `204` empty body |

Item body: `{ "item_name": "Blue notebook", "description": "Ruled notebook", "category": "School Supplies", "location": "Library", "date_reported": "2026-12-20", "item_type": "Found", "status": "Open" }`. `status` is optional on create/update and defaults to `Open`.

## Claims

| Method and endpoint | Purpose | Success |
| --- | --- | --- |
| `GET /claims` | List claims with item names | `200` claim array |
| `GET /claims/:id` | Read one claim | `200` claim |
| `POST /claims` | Submit claim for an open found item | `201 { message, claim_id }` |
| `PUT /claims/:id` | Update claim details/status | `200 { message }` |
| `DELETE /claims/:id` | Delete claim | `204` empty body |

Claim body: `{ "item_id": 1, "claimant_name": "Alex Lee", "student_id": "2026-0001", "contact_number": "09123456789", "claim_description": "Blue notebook with my name inside", "claim_status": "Pending" }`. `claim_status` is optional and defaults to `Pending`.

## Dashboard and errors

- `GET /dashboard/stats` — `200` totals and recent items.
- `400` — invalid IDs, query parameters, or request fields.
- `404` — missing record or route.
- `500` — unexpected server/database error.

Example validation error: `400 { "message": "Validation failed.", "errors": { "item_name": ["Item name is required."] } }`.
