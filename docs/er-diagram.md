# ER Diagram and Data Model

**Project:** KBTU University Management System (UMS)
**Team:** Team 39
**Course:** BIS201 — Basics of Information Systems
**Database:** PostgreSQL 16 / Supabase

This diagram is made from the real database code:

- academic tables: [`database/01_schema.sql`](../database/01_schema.sql)
- portal tables: [`database/migrations/06_portal.sql`](../database/migrations/06_portal.sql)

Demo data for these tables is in [`seed/02_seed.sql`](../seed/02_seed.sql).

---

## 1. Academic database (`01_schema.sql`)

10 tables: people, rooms, courses, registration, lessons, check-ins, grades and login accounts.

```mermaid
erDiagram
    TEACHERS ||--o{ COURSES : "teaches"
    ROOMS ||--o{ COURSES : "weekly room"
    ROOMS ||--o{ CLASS_SESSIONS : "hosts"
    COURSES ||--o{ CLASS_SESSIONS : "has lessons"
    STUDENTS ||--o{ ENROLLMENTS : "registers"
    COURSES ||--o{ ENROLLMENTS : "is taken in"
    ENROLLMENTS ||--o| ATTESTATION : "gets points"
    CLASS_SESSIONS ||--o{ ATTENDANCE_RECORDS : "check-ins in hours 1-3"
    STUDENTS ||--o{ ATTENDANCE_RECORDS : "checks in"
    STUDENTS ||--o| USER_CREDENTIALS : "login account"
    TEACHERS ||--o| USER_CREDENTIALS : "login account"
    USER_CREDENTIALS ||--o{ PASSWORD_HISTORY : "old passwords"

    STUDENTS {
        varchar student_id PK
        varchar username UK
        varchar full_name
        varchar email UK
        varchar major
        int year "1-4"
        numeric gpa "0-4"
    }
    TEACHERS {
        varchar teacher_id PK
        varchar username UK
        varchar full_name
        varchar email UK
        varchar department
    }
    ROOMS {
        varchar room_id PK
        varchar room_number
        varchar building
        int capacity
        numeric centroid_lat
        numeric centroid_lng
        varchar wifi_bssid
    }
    COURSES {
        varchar course_code PK
        varchar title
        int credits "for the 21-credit limit"
        int ects_credits
        int max_places
        varchar teacher_id FK
        smallint day_of_week
        time start_time
        time end_time
        varchar room_id FK
    }
    ENROLLMENTS {
        int enrollment_id PK
        varchar student_id FK
        varchar course_code FK
        varchar semester
        varchar status "Pending, Approved, Rejected"
    }
    CLASS_SESSIONS {
        varchar session_id PK
        varchar course_code FK
        varchar room_id FK
        int session_number "1-15"
        date session_date
        time start_time
        time end_time
        int allowed_campus_radius_m "default 150"
        varchar status "OPEN, CLOSED"
        smallint tracked_hours "1-3"
    }
    ATTENDANCE_RECORDS {
        int attendance_id PK
        varchar session_id FK
        varchar student_id FK
        smallint hour_slot "1-3"
        timestamp check_in_time
        numeric gps_latitude
        numeric gps_longitude
        numeric distance_to_center_m
        varchar verification_status "PRESENT, REJECTED, MANUAL_REVIEW"
        text rejection_reason
        boolean is_override
        varchar override_by
        text override_reason
    }
    ATTESTATION {
        varchar student_id PK, FK
        varchar course_code PK, FK
        varchar semester PK, FK
        numeric attestation_1 "0-30"
        numeric attestation_2 "0-30"
        numeric final_exam "0-40"
        varchar updated_by
        timestamp updated_at
    }
    USER_CREDENTIALS {
        varchar username PK
        varchar role "STUDENT, TEACHER, MANAGER, ADMIN"
        varchar student_id FK, UK
        varchar teacher_id FK, UK
        text password_hash "PBKDF2-SHA256"
        text salt
        int iterations "at least 100000"
        timestamp password_changed_at
        int failed_attempts
        timestamp locked_until
    }
    PASSWORD_HISTORY {
        int history_id PK
        varchar username FK
        text password_hash
        text salt
        int iterations
        timestamp used_until
    }
```

## 2. Portal tables (`migrations/06_portal.sql`)

8 tables for the web portal: managers and admins, portal login and sessions, the action log, messages, events and phone numbers. `portal_users` is a **view**, not a table: it joins `students`, `teachers` and `portal_staff` into one list of users.

```mermaid
erDiagram
    PORTAL_CREDENTIALS ||--o{ PORTAL_SESSIONS : "open sessions"
    PORTAL_EVENTS ||--o{ PORTAL_EVENT_REGISTRATIONS : "has sign-ups"
    STUDENTS ||--o{ PORTAL_EVENT_REGISTRATIONS : "signs up"

    PORTAL_STAFF {
        text username PK
        text full_name
        text email UK
        text role "MANAGER, ADMIN"
    }
    PORTAL_CREDENTIALS {
        text username PK
        text password_hash "scrypt"
        boolean must_change "change on first login"
    }
    PORTAL_SESSIONS {
        text token_hash PK
        text username FK
        timestamptz expires_at
    }
    PORTAL_AUDIT {
        bigint id PK
        timestamptz created_at
        text username
        text role
        text action
        text details
        text status
    }
    PORTAL_NOTIFICATIONS {
        bigint id PK
        text recipient
        text sender
        text subject
        text message
        timestamptz created_at
        timestamptz read_at
    }
    PORTAL_EVENTS {
        bigint id PK
        text title
        text description
        timestamptz starts_at
        boolean volunteer
    }
    PORTAL_EVENT_REGISTRATIONS {
        bigint event_id PK, FK
        varchar student_id PK, FK
        timestamptz created_at
    }
    PORTAL_PROFILES {
        text username PK
        text phone
    }
    STUDENTS {
        varchar student_id PK
    }
```

## 3. Main rules inside the database

| Rule | Where |
|---|---|
| One check-in per student per hour of a lesson | `UNIQUE (session_id, student_id, hour_slot)` in `attendance_records` |
| A student registers for a course only once per semester | `UNIQUE (student_id, course_code, semester)` in `enrollments` |
| Points only for a student registered for the course | `attestation` → `enrollments` (composite foreign key) |
| Final exam only with at least 30 points for the two attestations | `CHECK` in `attestation` |
| A teacher's override must have a reason | `CHECK chk_override_reason` in `attendance_records` |
| A login belongs to the right person (student → `student_id`, teacher → `teacher_id`, manager/admin → none) | `CHECK chk_account_owner` in `user_credentials` |
| Registration checks free places, the 21-credit limit and time clashes | function `register_for_course()` |
| Lock after 5 wrong passwords for 30 seconds | function `login_failed()` |
| The last 3 passwords cannot be used again | function `set_password()` and table `password_history` |

## 4. Why it is in third normal form (3NF)

- Every table has one primary key, and every column depends only on that key.
- Course data (title, credits, teacher, room) is stored once in `courses`. Enrollments and lessons only keep `course_code`.
- Room coordinates are stored once in `rooms`. Lessons only keep `room_id`.
- Passwords are kept apart from personal data: `user_credentials` and `password_history` do not repeat names or e-mails.

## 5. Indexes

| Index | Table and columns | Used for |
|---|---|---|
| `idx_attendance_student` | `attendance_records (student_id)` | a student's attendance |
| `idx_enrollments_course_sem` | `enrollments (course_code, semester)` | a teacher's class list |
| `idx_enrollments_student` | `enrollments (student_id, semester)` | a student's courses |
| `idx_sessions_course` | `class_sessions (course_code)` | lessons of a course |
| `idx_courses_room_day` | `courses (room_id, day_of_week)` | room clash checks |
| `idx_password_history_user` | `password_history (username)` | old-password check |
| `idx_sessions_semester_course` | `class_sessions (semester, course_code)` | lessons of a semester |
| `portal_sessions_user`, `portal_sessions_expiry` | `portal_sessions` | finding and expiring sessions |
| `portal_notifications_recipient` | `portal_notifications (recipient, created_at)` | a user's messages |

## 6. Not in the database yet

The campus news feed and the event poster on the website use demo data in the browser. Only events and event sign-ups (`portal_events`, `portal_event_registrations`) are stored in the database.
