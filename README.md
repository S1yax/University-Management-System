# KBTU University Management System

| | |
|---|---|
| Lecture day and time | Monday, 16:00–19:00 (Almaty time) |
| Group | BIS201, Basics of Information Systems, Monday group |
| Team number | 7 |
| Project name | KBTU University Management System |

## Team and contributions

| Student ID | GitHub username | My contribution |
|---|---|---|
| 24B031926 | S1yax | Systems analysis & requirements; Uninet-style portal UI, GPS attendance check-in UI, Global multi-entity search (API + TopBar), full EN/RU/KZ i18n, interactive KBTU Floor Map (0–4), Academic Calendar & Final Exams, Campus Events (Afisha), Admin standalone CRUD fallback, RBAC sidebar filtering, project docs. |
| 24B031901 | Nurlybay-Mubarak | Data and database: PostgreSQL schema, seed data, dashboard views, Express API for the hourly tracker, course registration and attestation, login account and password tables (history of 3, lockout after 5 mistakes), database tests. |
| 25B032145 | yuelrv | Application and development: shared Supabase data for the four role dashboards and portal authorization. |
| 24B031666 | aluabagdat | Architecture and security: server-side authentication, password policy, roles (RBAC), account blocking and inactivity limit, profile and security pages. |
| 24B031787 | AmirZholdasali | Testing, analytics and integration: GPS accuracy check, campus-network flag, 300-student load test, coordinate-match test, API tests. |

## What the system does

A role-based portal for students, teachers, managers and administrators. Students see courses, attendance, grades and deadlines, register for courses (seat, ECTS and timetable checks) and check in once per class hour with GPS. Teachers review check-ins and update assessments. Managers see attendance reports. Administrators manage users, courses, rooms and schedules. The backend decides access by role and course.

## Status of the 4 demo components

| Component | Status | Code |
|---|---|---|
| 5 or more functions | Works: sign-in, GPS check-in (Haversine 150m, 3 slots), KBTU Map (floors 0–4), Academic Calendar & Final Exams, weekly timetable, Attestation & Transcript, Campus Events (Afisha), Dormitory & Requests, Notifications, Teacher Live Roster | [src/components](src/components), [server/src](server/src) |
| Multi-language | Works: full and consistent EN, RU, and KZ switching across Sidebar, TopBar, Search, Attendance Check-in, Live Roster, KBTU Map, Academic Calendar, Exam Schedule, and Admin Panel | [src/utils/i18n.ts](src/utils/i18n.ts) |
| Search | Works: Global Search in TopBar + `GET /api/search` parameterized SQL `ILIKE` across 4 data types (Courses, Users, Events & News, Classrooms) with category filters, plus in-table search in Attendance, Audit Log, and Admin Panel | [TopBar.tsx](src/components/layout/TopBar.tsx), [portal.js](server/src/routes/portal.js) |
| Admin panel | Works: full CRUD (Create, Read, Update, Delete) for students, teachers, staff, rooms, courses, sessions, and events with strict RBAC role protection and NIST Audit Log | [ManagementPage.tsx](src/components/admin/ManagementPage.tsx), [rbac.ts](src/utils/rbac.ts) |

How to run the system: see **Run locally** below. Demo data is in [seed/](seed/) ([seed/02_seed.sql](seed/02_seed.sql)); documents (aim, competitors, SWOT, use-case and ER diagrams) are in [docs/](docs/). AI use is described in [AI_USAGE.md](AI_USAGE.md).

## About the project

The portal uses React, TypeScript and Vite for the frontend, Express for the API, and a shared Supabase PostgreSQL database. The backend enforces account and course scope for students, teachers, managers and administrators.

## Run locally

1. Use Node.js 22.12 or newer. Run `npm ci` in the repository root and again in `server/`.
2. Copy `server/.env.example` to `server/.env`, configure PostgreSQL, and supply the Supabase CA certificate when using Supabase.
3. For a fresh development database only, run `database/01_schema.sql`, `database/02_seed.sql`, and `database/03_dashboards.sql` in order. Then run `npm run migrate` from `server/`. On an existing database, use only the migrations.
4. If the database is fresh, provision credentials with `scripts/bootstrap.ps1` on Windows or `npm run provision -- <username>` from `server/`, with the password supplied privately over standard input. An administrator can also send a one-time email link so the person chooses the password ([details](docs/deployment.md#password-links-by-email)).
5. Copy `.env.example` to `.env.local` in the repository root. `VITE_API_URL=auto` uses the local backend on port 4000.
6. Start the backend with `npm start` in `server/` and the frontend with `npm run dev` in the repository root.

On Windows, if npm reports a malformed ComSpec path, set `$env:ComSpec = "$env:SystemRoot\System32\cmd.exe"` in the current PowerShell session.

- [Local portal](http://localhost:5173/)
- [API health](http://localhost:4000/api/health)
- [Deployment, team access, backup and demonstration](docs/deployment.md)
- [QA report and verified account roster](docs/qa.md)
- [Express API and tests](server/README.md)

## Academic data

Approved registrations count toward enrolled credits. Pending and approved requests reserve seats and count toward the 21 ECTS registration threshold. Courses with no ECTS value use the database credit value for that calculation. The system preserves existing registrations. Cumulative GPA uses credit-weighted final results and the project's database grading scale.

GPS verification uses the assigned classroom coordinates, radius, lesson time in Asia/Almaty, approved enrollment, and the current open session. Registrations, assessment revisions, attendance, account settings, warnings, and event registrations are stored in PostgreSQL. The current schema holds weekly schedules on courses and dated attendance sessions separately.

## 🎯 Hero Feature: GPS Geofenced Attendance System

The attendance verification algorithm calculates the precise great-circle distance between the student's device location and the classroom centroid coordinates using the spherical Haversine formula:

$$\Delta\sigma = 2 \arcsin \left( \sqrt{\sin^2\left(\frac{\Delta\phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta\lambda}{2}\right)} \right)$$
$$d = R \cdot \Delta\sigma$$

- **Hall 301 Centroid**: `Latitude 43.255320, Longitude 76.943094` (Main Campus, Tole Bi 59, Astana Square)
- **Allowed Geofence Radius**: `150 meters`

### Verification Rule Engine:
1. **Distance Check**: Device coordinates must resolve within `allowed_campus_radius_m` (150 m).
2. **Enrollment Check**: Student must possess an approved registration record for the target course and semester.
3. **Session Window**: Target class session must be actively toggled `OPEN` by the instructor.
4. **Duplicate Prevention**: Enforces a strict composite unique constraint on `(session_id, student_id)`.
5. **GPS Drift / Weak Signal**: Weak or suspicious GPS readings can be routed to the teacher for manual review.

### Verification States:
- `PRESENT`: Green status chip with exact computed meter distance and verification timestamp.
- `REJECTED`: Outside campus boundary (e.g. 850m > 150m), session closed, or student not registered.
- `ALREADY CHECKED IN`: Blocks duplicate submission with timestamp of existing record.
- `INDOOR GPS DRIFT`: Weak signal alert with Wi-Fi AP fallback note and manual review dispatch.

---
