# API reference

Base URL: `http://localhost:5000/api`. JSON request bodies use `Content-Type: application/json` and can be up to 4 MB. Errors return JSON with a `message`; validation errors also include an `errors` object keyed by field.

## Items

| Method and endpoint | Purpose | Success |
| --- | --- | --- |
| `GET /items?search=&type=&status=&page=1&limit=10` | Search (name/category/location), filter (`Lost`/`Found`, `Open`/`Claimed`/`Returned`), paginate (`limit` up to 100) | `200 { items, total }` |
| `GET /items/:id` | Read one item | `200` item |
| `POST /items` | Create item | `201 { message, item }` |
| `PUT /items/:id` | Replace item fields | `200 { message, item }` |
| `DELETE /items/:id` | Delete item and dependent claims | `204` empty body |

Item body: `{ "item_name": "Blue notebook", "description": "Ruled notebook", "category": "School Supplies", "location": "Library", "date_reported": "2026-12-20", "item_type": "Found", "status": "Open", "returner_school_id": "2026-0002", "returner_name": "Sam Cruz", "returner_year_level": "2nd Year", "returner_course": "BSIT", "returner_contact_number": "09987654321" , "proof_image": "data:image/png;base64,..."}`.

- `proof_image` is optional either the owner have a picture or not. They can be empty (`null`) in the database.
- `status` is optional on create/update and defaults to `Open`.
- The `returner_*` fields describe the person who returned the item. They can be empty (`null`) in the database.

## Claims

| Method and endpoint | Purpose | Success |
| --- | --- | --- |
| `GET /claims` | List claims with item names and proof photos | `200` claim array |
| `GET /claims/:id` | Read one claim | `200` claim |
| `POST /claims` | Submit claim for an open found item | `201 { message, claim_id }` |
| `PUT /claims/:id` | Update claim details/status | `200 { message }` |
| `DELETE /claims/:id` | Delete claim | `204` empty body |

Claim body: `{ "item_id": 1, "claimant_name": "Alex Lee", "student_id": "2026-0001", "contact_number": "09123456789", "claim_description": "Blue notebook with my name inside", "proof_image": "data:image/png;base64,..." }`.

- `proof_image` is an optional JPG or PNG data URL (maximum 3,000,000 characters). The web form requires it and limits files to 2 MB. It is saved only when the claim is created.
- `POST` always saves the claim as `Pending`.
- `PUT` accepts `claim_status` (`Pending`, `Approved`, `Rejected`). If omitted, it is set to `Pending`.

### Claim rules

- Only one claim per item can be `Approved`.
- Approving a claim changes an `Open` item to `Claimed`.
- Removing an approval, by updating or deleting the claim, reopens a `Claimed` item if no other approved claim remains.

## Dashboard and errors

- `GET /dashboard/stats` — `200` totals and recent items.
- `400` — invalid IDs, query parameters, or request fields, or an item that is not available for claiming.
- `404` — missing record or route.
- `409` — the item already has another approved claim.
- `413` — request body is over 10 MB.
- `500` — unexpected server/database error.

Example validation error: `400 { "message": "Validation failed.", "errors": { "item_name": ["Item name is required."] } }`.