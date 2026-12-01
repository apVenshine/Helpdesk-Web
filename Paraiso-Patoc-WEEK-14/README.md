# Barangay Helpdesk Web App

A web application based on the Barangay Helpdesk database project. Staff manage resident **complaints**: list, search, filter, view, add, edit, and delete. Built with React, Express, and PostgreSQL (Supabase).

**Live URL:** _add your Vercel client URL here_

## Members
- Janelle Cara V. Paraiso
- Angel Mae C. Patoc

## Project structure
- `client/` React (Vite) front end
- `server/` Express REST API (`/api/...`)
- `database/` `db_project.sql` (original MySQL), `schema.sql` and `seed.sql` (MySQL parts), `supabase_schema.sql` and `supabase_seed.sql` (PostgreSQL for Supabase)
- `docs/` project brief, CRUD map, style guide, `diagrams/`, `wireframes/`
- `prototype/` static HTML/CSS pages from Week 14

## Run locally
1. In Supabase, open SQL Editor and run `database/supabase_schema.sql`, then `database/supabase_seed.sql`.
2. `cd server`, copy `.env.example` to `.env`, paste your Supabase `DATABASE_URL`, then run `npm install` and `npm run dev` (http://localhost:3000).
3. In a second terminal: `cd client`, run `npm install` and `npm run dev` (http://localhost:5173).

## Environment variables
| Where | Name | Meaning |
|-------|------|---------|
| `server/.env` | `DATABASE_URL` | Supabase transaction pooler URL (port 6543) |
| `server/.env` | `CLIENT_URL` | Allowed React site(s) for CORS, no trailing slash |
| Vercel client project | `VITE_API_URL` | Deployed API URL, no trailing slash, no `/api` |

## API routes (major table: `complaint`)
| Method | Route | Purpose | Success | Errors |
|--------|-------|---------|---------|--------|
| GET | `/api/complaints?q=&status=&category_id=` | List | 200 + array | 500 |
| GET | `/api/complaints/:id` | One complaint + status history | 200 + object | 404, 500 |
| POST | `/api/complaints` | Create | 201 + new record | 400, 500 |
| PUT | `/api/complaints/:id` | Update | 200 + updated record | 400, 404, 500 |
| DELETE | `/api/complaints/:id` | Delete | 204 | 400, 404, 500 |
| GET | `/api/categories`, `/api/residents`, `/api/staff` | Dropdown options | 200 + array | 500 |

## Changes from the Database project
- Converted MySQL to PostgreSQL (SERIAL, BOOLEAN, TIMESTAMP).
- Complaints can now be deleted, because the final project requires Delete. Their status history is removed with them (`ON DELETE CASCADE`).
- No login yet: the app is staff-only, and "updated by" in the history uses the assigned staff member.
