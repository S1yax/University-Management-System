# Relational Data Model & ER Diagram (Database Schema & ERD)
**Project:** KBTU University Management System (UMS)  
**Team:** Team 39  
**Course:** BIS201 — Basics of Information Systems  
**RDBMS Target:** PostgreSQL 16+ / Supabase  
**Normalization:** Third Normal Form (3NF)  

---

## 1. Entity-Relationship Diagram (Mermaid ERD)

```mermaid
erDiagram
    PORTAL_USERS ||--o| USER_CREDENTIALS : "has security profile"
    PORTAL_USERS ||--o{ PASSWORD_HISTORY : "retains previous hashes"
    PORTAL_USERS ||--o{ ENROLLMENTS : "registers into"
    PORTAL_USERS ||--o{ ATTENDANCE_RECORDS : "generates check-ins"
    PORTAL_USERS ||--o{ ATTESTATIONS : "receives grades"
    PORTAL_USERS ||--o{ AUDIT_LOGS : "triggers actions"
    PORTAL_USERS ||--o{ AFISHA_EVENTS : "organizes / attends"
    PORTAL_USERS ||--o{ NEWS_POSTS : "publishes"

    ROOMS ||--o{ CLASS_SESSIONS : "hosts"
    ROOMS ||--o{ AFISHA_EVENTS : "locates"

    COURSES ||--o{ CLASS_SESSIONS : "schedules weekly"
    COURSES ||--o{ ENROLLMENTS : "offers sections for"
    COURSES ||--o{ ATTESTATIONS : "evaluates scores"

    CLASS_SESSIONS ||--o{ ATTENDANCE_RECORDS : "records presence in slots 1-3"

    PORTAL_USERS {
        varchar user_id PK "u-1, u-2"
        varchar username UK "s_niyazkhan"
        varchar full_name "Saniya Niyazkhan"
        varchar role "STUDENT, TEACHER, MANAGER, ADMIN"
        varchar email "s_niyazkhan@kbtu.kz"
        varchar student_id UK "24B031926"
        varchar faculty "SITE (FIT)"
        varchar major "6B06101 Information Systems"
        int year_of_study "1..4"
        numeric gpa "2.81"
        varchar phone "+7 701 555 1926"
        timestamp created_at
    }

    USER_CREDENTIALS {
        varchar username PK, FK
        text password_hash "PBKDF2-SHA256"
        text salt "16-byte random Base64"
        int iterations "210000"
        int failed_attempts "0..5"
        timestamp locked_until "Null or lockout expiry"
        timestamp password_changed_at "Semester rotation date"
    }

    PASSWORD_HISTORY {
        bigserial history_id PK
        varchar username FK
        text password_hash
        text salt
        int iterations
        timestamp created_at
    }

    ROOMS {
        varchar room_id PK "room-301, room-442, room-204"
        varchar room_number "Hall 301, Aud 442"
        varchar building "Main Building, Tole Bi 59"
        int capacity "120"
        numeric latitude "43.255320"
        numeric longitude "76.943094"
        varchar wifi_bssid "KBTU-STUDENT-AP-301"
    }

    COURSES {
        varchar course_id PK "c-1, c-2"
        varchar course_code UK "INFT3107, CSCI2208"
        varchar course_title "Basics of Information Systems"
        int credits "3"
        int ects "5"
        varchar department "SITE"
        varchar instructor_id FK
        varchar semester "Fall 2026"
        int max_capacity "40"
    }

    CLASS_SESSIONS {
        varchar session_id PK "ses-1, ses-2"
        varchar course_code FK
        int session_number "1..15 (Week)"
        date session_date "2026-09-07"
        varchar day_of_week "Monday"
        time start_time "16:00"
        time end_time "19:00"
        varchar room_id FK
        int allowed_radius_m "150"
        numeric center_lat "43.255320"
        numeric center_lng "76.943094"
        varchar status "OPEN, CLOSED"
    }

    ENROLLMENTS {
        bigserial enrollment_id PK
        varchar student_id FK
        varchar course_code FK
        varchar semester "Fall 2026"
        varchar status "Approved, Pending, Dropped"
        timestamp enrolled_at
    }

    ATTENDANCE_RECORDS {
        bigserial attendance_id PK
        varchar session_id FK
        varchar student_id FK
        int hour_slot "1, 2, 3"
        timestamp check_in_time "2026-09-07 16:05:22"
        numeric gps_latitude "43.255318"
        numeric gps_longitude "76.943090"
        numeric distance_to_center_m "14.2"
        numeric accuracy_m "12.5"
        varchar verification_status "PRESENT, REJECTED, MANUAL_REVIEW, EXCUSED"
        varchar rejection_reason "RADIUS_EXCEEDED, CLOSED"
        boolean is_override "true / false"
        varchar override_by "Ainur Issabek"
        text override_reason "Oral defense of laboratory project"
    }

    ATTESTATIONS {
        bigserial attestation_id PK
        varchar student_id FK
        varchar course_code FK
        numeric attestation_1 "0.0 .. 30.0"
        numeric attestation_2 "0.0 .. 30.0"
        numeric final_exam "0.0 .. 40.0"
        numeric total_score "0.0 .. 100.0"
        varchar letter_grade "A, B+, B, C+, F"
        numeric gpa_points "0.0 .. 4.0"
    }

    AUDIT_LOGS {
        bigserial log_id PK
        timestamp timestamp "ISO 8601"
        varchar username FK
        varchar user_role "STUDENT, TEACHER, ADMIN"
        varchar action_type "CHECK_IN, OVERRIDE, LOCKOUT"
        text details "IP, device, distance, justification"
        varchar severity "INFO, WARNING, ERROR"
        varchar ip_address "10.20.14.88"
    }

    AFISHA_EVENTS {
        varchar event_id PK "ev-1, ev-2"
        varchar title "HackDay KBTU 2026"
        varchar organizer "SITE Faculty"
        date event_date "2026-12-05"
        varchar event_time "10:00 - 19:00"
        varchar location "Independence Hall"
        varchar category "Hackathon, Career"
        text description
        varchar price "Free"
        int capacity "120"
        int registered_count "84"
        boolean needs_volunteers "true / false"
        varchar created_by FK
    }

    NEWS_POSTS {
        varchar post_id PK "post-1, post-2"
        varchar title "Call for Mentors: Fall 2026"
        text content
        varchar tag "News, Recruitment, Results"
        varchar author "SITE Faculty"
        date post_date
        boolean is_pinned "true / false"
        int likes_count "42"
        int views_count "380"
        varchar created_by FK
    }
```

---

## 2. Data Dictionary & Table Specifications

### 2.1. Table `PORTAL_USERS` (System Identities)
* **Description:** Master identity table storing students, teachers, managers, and administrators.
* **Primary Key:** `user_id` (VARCHAR(64)).
* **Unique Constraints:** `username` (e.g. `s_niyazkhan`), `student_id` (e.g. `24B031926`).
* **Role Check Constraint:** `CHECK (role IN ('STUDENT', 'TEACHER', 'MANAGER', 'ADMIN'))`.

### 2.2. Table `ATTENDANCE_RECORDS` (Hourly Attendance Tracking)
* **Description:** Records individual student presence for each 1-hour block within multi-hour sessions.
* **Compound Unique Constraint (Anti-Duplication):**
  ```sql
  CONSTRAINT uq_session_student_hour UNIQUE (session_id, student_id, hour_slot)
  ```
  *Prevents duplicate check-ins by the same student within the same class hour.*
* **Geospatial & Metric Attributes:**
  * `gps_latitude`, `gps_longitude`: Client coordinates recorded during check-in (`NUMERIC(10, 7)`).
  * `distance_to_center_m`: Computed distance in meters to classroom centroid (`NUMERIC(6, 2)`).
  * `accuracy_m`: Browser-reported accuracy circle in meters (`NUMERIC(6, 2)`).
  * `verification_status`: Status enum (`PRESENT`, `REJECTED`, `MANUAL_REVIEW`, `EXCUSED`, `ABSENT`).
  * `override_by`, `override_reason`: Audit trail tracking manual instructor overrides.

### 2.3. Table `CLASS_SESSIONS` (Scheduled Class Meetings)
* **Description:** Timetable instances mapping courses to specific rooms, calendar dates, and geofence coordinates.
* **Attributes:**
  * `session_id`: Unique session identifier (`ses-1`, `ses-2`).
  * `course_code`: Foreign key referencing `COURSES(course_code)`.
  * `room_id`: Foreign key referencing `ROOMS(room_id)`.
  * `center_lat`, `center_lng`: Target classroom centroid coordinates.
  * `allowed_radius_m`: Permitted check-in perimeter (default: 150 meters).
  * `status`: Session state (`OPEN`, `CLOSED`).

### 2.4. Table `ATTESTATIONS` (Academic Performance)
* **Description:** Continuous academic assessments following KBTU grading policies.
* **Grading Formula:**
  $$\text{Total Score} = \text{Attestation 1 (0..30)} + \text{Attestation 2 (0..30)} + \text{Final Exam (0..40)}$$
* **Computed Outputs:** Total numerical score (0..100), Letter Grade (`A`, `B+`, `B`, `C+`, `F`), and GPA Quality Points (0.00..4.00).

### 2.5. Table `AUDIT_LOGS` (Immutable Security Trail)
* **Description:** Non-repudiable audit log recording security, authentication, and attendance events.
* **Attributes:** Event timestamp, user ID, user role, action type (`CHECK_IN`, `OVERRIDE`, `LOCKOUT`, `LOGIN`), IP address, user-agent string, and contextual payload.
