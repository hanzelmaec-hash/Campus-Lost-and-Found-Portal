# Campus Lost & Found Portal

A full-stack campus portal for reporting lost and found items and managing claims. The app uses a React and TypeScript client, an Express and TypeScript REST API, and MySQL/MariaDB storage.

## Features

- Create, view, edit, and delete item reports.
- Search items by name, category, or location, filter by type and status, and paginate on the server.
- Record the details of the person who returned an item.
- Submit claims against open found items with a proof photo.
- View claim details and evidence, then approve, reject, or delete claims.
- Search claims by multiple keywords and filter them by status.
- Allow only one approved claim per item, and mark the item as Claimed on approval.
- Dashboard totals and recent item reports loaded from the API.
- Required field and format validation in the browser and API, loading/error/empty states, and confirmation before deletes.

## Tech stack

- React, TypeScript, React Router, Vite
- Express 5, TypeScript, Zod
- MySQL/MariaDB with `mysql2/promise`
- `fetch` through `client/src/services/api.ts`

## Setup

1. Install Node.js and MySQL or MariaDB (XAMPP works).
2. Create the database and tables by running `server/database.sql`.
3. Copy `server/.env.example` to `server/.env` and set your local database credentials.
4. Copy `client/.env.example` to `client/.env` if the API is not at its default URL.
5. In `server`, run `npm install`, then `npm run dev`.
6. In another terminal, in `client`, run `npm install`, then `npm run dev`.
7. Open the Vite URL printed in the client terminal.

Production server build: `npm run build`; start with `npm start` from `server`.

## API and database docs

- Endpoint reference: [`docs/API.md`](docs/API.md)
- ERD: [`docs/ERD.md`](docs/ERD.md)
- Postman collection: [`docs/Campus-Lost-Found.postman_collection.json`](docs/Campus-Lost-Found.postman_collection.json)
- Database schema: [`server/database.sql`](server/database.sql)

## Project roles

Replace these placeholders with the group members and their actual responsibilities before submission.

| Member | Role / contribution |
| --- | --- |
| Member 1: Name | Client pages and UI |
| Member 2: Name | API, database, and integration |

Both members should be able to explain their own commits and the end-to-end flow during the individual defense.