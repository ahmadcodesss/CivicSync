<div align="center">

# CivicSync

Report a local problem and it reaches the organization that fixes it.

</div>

<p align="center"><img src="https://img.shields.io/badge/FastAPI-backend-009688?logo=fastapi&logoColor=white" alt="FastAPI"> <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js"> <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL"> <img src="https://img.shields.io/badge/TypeScript-frontend-3178C6?logo=typescript&logoColor=white" alt="TypeScript"> <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS"> <img src="https://img.shields.io/badge/License-MIT-yellow" alt="MIT License"></p>

> **Citizens report, the system routes, organizations resolve.** A full-stack platform that sends each report to the organization responsible for that category and area, and keeps the citizen updated until it is fixed.

<!-- After you deploy, add the live link here: -->
<!-- **[Live demo](https://your-app-url.com)** -->

<!-- After you take a screenshot, save it as docs/screenshot.png and un-comment: -->
<!-- <p align="center"><img src="docs/screenshot.png" alt="CivicSync report page showing the progress line and updates" width="700"></p> -->

## The problem

When something breaks in a city, most people do not know who is responsible. Streetlights, gas, water, sewers and garbage each belong to a different organization, so reports get lost and the citizen never hears back. CivicSync removes the guessing: the citizen describes the problem, and the system works out who should handle it.

## Features

- **Automatic routing**: each report is assigned by category and area, with no manual triage and no admin
- **Two roles**: citizens report and track, organizations receive and resolve
- **Self-service coverage**: organizations register themselves and choose which categories and areas they cover
- **Waiting reports are never lost**: if nobody covers a category and area yet, the report waits and is assigned automatically once an organization starts covering it
- **Status workflow with a timeline**: assigned, in progress and resolved, with every change recorded
- **Strict access control**: a report is visible only to the citizen who made it and the organization it is assigned to
- **Photo and video upload** through Cloudinary
- **Cookie-based authentication** with JWT in an httpOnly cookie and rate-limited login

## How it works

```
Citizen submits report (category + area)
        |
        v
Server looks up which organizations cover that pair
        |
        +-- one or more found --> assigned to the organization whose account was created first
        |
        +-- none found ---------> waiting for organization
                                       |
                    an organization adds that coverage
                                       |
                                       v
                          waiting reports are assigned automatically
```

| Status | Meaning |
| --- | --- |
| Waiting for organization | No organization covers this category and area yet |
| Assigned | Routed to an organization, not started |
| In progress | The organization is working on it |
| Resolved | The organization marked it fixed |

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | FastAPI, SQLModel, Alembic |
| Database | PostgreSQL 16 |
| Auth | JWT in an httpOnly cookie, bcrypt password hashing, slowapi rate limiting |
| Media | Cloudinary |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Client state | Zustand, axios |

## Getting started

**Prerequisites:** Python 3.10+, Node.js 20+, a PostgreSQL database, and a Cloudinary account.

### 1. Backend

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate    macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
```

Create a `.env` file in the project root:

```env
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/civicsync
SECRET_KEY=change-me-to-a-long-random-string
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

Create the tables, load the reference data, and start the server:

```bash
alembic upgrade head
python -m app.db.seed
uvicorn app.main:app --reload
```

The seed script creates 5 categories (Electricity, Gas, Water, Sewerage, Garbage) and 6 Lahore areas. The interactive API docs are at `http://localhost:8000/docs`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`. Use `localhost`, not `127.0.0.1`: the API address, CORS and the login cookie are configured for local development on ports 3000 and 8000.

### 3. Try it

1. Register an **organization** account, then open its dashboard and add coverage (for example, Electricity in Johar Town).
2. In a private window, register a **citizen** account and report a problem in that category and area.
3. Switch back to the organization: the report is already assigned. Mark it in progress, then resolved.
4. As the citizen, open the report to see the progress line and the updates.

## Project structure

```
app/
  api/v1/        routes: auth, reports, categories, areas, organizations
  services/      routing logic (report_service.py)
  models/        SQLModel tables
  schemas/       request and response models
  core/          config, security, rate limiter, Cloudinary
  db/            session and seed script
alembic/         database migrations
frontend/
  app/           pages: login, register, dashboard, reports/new, reports/[id], org
  components/    shared UI (header, route line, coverage manager)
  lib/ store/    API client, types, auth state
```

## API reference

All routes live under `/api/v1`.

| Method | Path | Who | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Anyone | Create a citizen or organization account |
| POST | `/auth/login` | Anyone | Log in and set the session cookie |
| POST | `/auth/logout` | Logged in | Clear the cookie |
| GET | `/auth/me` | Logged in | Current user |
| GET | `/categories/` | Anyone | List categories |
| GET | `/areas/` | Anyone | List areas |
| POST | `/reports/` | Citizen | Create a report and route it |
| GET | `/reports/` | Citizen or organization | Own or assigned reports, optional `?status=` |
| GET | `/reports/mine` | Citizen | Own reports |
| GET | `/reports/{id}` | Owner or assigned organization | Report details |
| GET | `/reports/{id}/history` | Owner or assigned organization | Timeline |
| PATCH | `/reports/{id}/status` | Assigned organization | Change status |
| POST | `/reports/{id}/media` | Reporter | Upload a photo or video |
| GET | `/organizations/me` | Organization | Profile, coverage and status counts |
| POST | `/organizations/me/coverage` | Organization | Add coverage and assign waiting reports |
| POST | `/organizations/me/coverage/remove` | Organization | Remove coverage |
| GET | `/` and `/db-check` | Anyone | Health check and database check |

<details>
<summary>Database schema</summary>

```
user                 id, name, email, password_hash, role, created_at
organizationprofile  id, user_id, organization_name, org_type, description
category             id, name
area                 id, name, city
coverage             id, organization_id, category_id, area_id
report               id, title, description, category_id, area_id, severity, address,
                     status, reporter_id, organization_id, created_at, updated_at
reportmedia          id, report_id, file_url, file_type, uploaded_at
statushistory        id, report_id, status, note, changed_by_id, timestamp
```

`coverage` is unique per organization, category and area. Several organizations may cover the same pair.

</details>

## Design decisions

- **Routing is a data lookup, not a manual step.** An earlier design had organizations claim reports. Removing the claim step means organizations never compete or do extra work, and every report has exactly one owner.
- **Area is chosen from a fixed list, not GPS.** It is deterministic, works on any device and keeps routing a simple query. Coordinates and nearest-branch routing are among the planned features.
- **When two organizations cover the same pair,** the one whose account was created first gets the report, so the result is always predictable.
- **Waiting is a real state.** Reports in uncovered areas are stored, visible to the citizen, and assigned automatically later, so the platform can start before every organization has joined.
- **Authorization is enforced in the API,** not only the UI: report reads and status changes check ownership or assignment on every request.
- **A status change and its history entry are saved in one transaction,** so the timeline never disagrees with the report.


## Features To Add

- Branches per organization, with nearest-branch routing from GPS coordinates
- Citizen confirmation that a fix really worked, with reopening
- Duplicate detection and a public map of reports
- Multi-city support
- Refresh tokens for longer sessions

## Author

Built by **Ahmad Iftikhar** ([ahmadcodesss](https://github.com/ahmadcodesss)).

[![GitHub](https://img.shields.io/badge/GitHub-Follow-181717?style=flat&logo=github&logoColor=white)](https://github.com/ahmadcodesss)

## License

MIT. See [LICENSE](LICENSE) for details.