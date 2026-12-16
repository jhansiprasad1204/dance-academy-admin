# Dance Academy Admin & Faculty Portal (`dance-academy-admin`)

**Port:** `4202`  
**Architecture:** Angular 19+ Standalone SPA with Reactive Signals & RBAC Functional Guards  
**Target Audience:** Super Administrators, Academy Administrators / Registrars, and Faculty Gurus

---

## Role-Based Access Control Matrix

| Role | Portals Accessible | Scoped Capabilities |
| :--- | :--- | :--- |
| **`ROLE_SUPER_ADMIN`** | `:4202` (All Modules) | Full ERP Access, User & Role Provisioning (M14), Audit Log Inspection (M16), Financial Reports |
| **`ROLE_ACADEMY_ADMIN`** | `:4202` (M1–M13, M15) | Students & Batches Management, Admissions Desk, CMS & Moderation, Attendance Reports |
| **`ROLE_INSTRUCTOR`** | `:4202` (Faculty Desk) | My Classes, Teaching Schedule, Attendance Roll Sheets Marking |
| **`ROLE_STUDENT`** | `:4201` Only | **Blocked on `:4202`** |

---

## Implemented Modules (Day 11)

- **Authentication:**
  - Stateless JWT authentication via `POST /api/v1/auth/login`
  - All portal API calls use POST, including session verification, lists, updates, removals and report downloads. See the admin POST API section of the backend README for paths and payloads.
  - Administrator and instructor access controls
  - Tab-scoped sessions, server-verified roles on reload and a single shared refresh on concurrent 401 responses
- **Shell Layout (`AdminLayoutComponent`):**
  - Collapsible responsive sidebar with dynamic navigation links tailored to the user's role
  - Topbar displaying active role badge, user initials avatar, and links to public (`:4200`) and student (`:4201`) frontends
- **Module 1 — Operational Dashboard (`/dashboard`):**
  - Real-time KPI summary cards (Active Students, Active Batches, Today's Scheduled Sessions, Pending Enquiries, Reviews to Moderate, Faculty Count)
  - Administrative quick action shortcuts
- **Module 2 — Student Management (`/students`):**
  - Searchable, filterable student directory table with attendance percentages and status badges
  - Account suspension toggle and cohort batch enrollment modal
- **Module 3 — Instructor Roster (`/instructors`):**
  - Faculty directory with artistic bios, specialization classical styles, and assigned batch counts
- **Module 4 — Dance Styles Catalog CMS (`/dance-styles`):**
  - Repertoire CMS cards with origin regions, URL slugs, syllabus overviews, and "Add New Style" modal
- **Module 5 — Batch Management (`/batches`):**
  - Class cohorts table displaying assigned guru, studio room, schedule, and live capacity threshold progress bars
- **Modules 6–16 Integration:**
  - Route definitions and component stubs for Timetable, Attendance Marking, Certificates, CMS, Media Gallery, Reviews, Enquiries, Users & Roles (`ROLE_SUPER_ADMIN`), Reports, and Faculty Desk

---

## Local Development

```bash
# Install dependencies
npm install

# Build and preview the compiled app on port 4202
npm start

# For live editing use this instead
npm run dev
```

Visit [http://localhost:4202](http://localhost:4202).

### Evaluation Credentials

| Username / Email | Password | Role |
| :--- | :--- | :--- |
| `admin@academy.local` | `Admin@123` | `ROLE_SUPER_ADMIN` |
| `staff@academy.local` | `Admin@123` | `ROLE_ACADEMY_ADMIN` |
| `guru.ananya@academy.local` | `Instructor@123` | `ROLE_INSTRUCTOR` |
