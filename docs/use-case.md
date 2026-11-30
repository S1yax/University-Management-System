# Use-Case Model & UML Specifications
**Project:** KBTU University Management System (UMS)  
**Team:** Team 39  
**Course:** BIS201 — Basics of Information Systems  
**Standards:** UML 2.5 / FURPS+  

---

## 1. Use-Case Diagram (Mermaid Diagram)

```mermaid
flowchart TD
    %% Actors
    subgraph Actors["System Actors (RBAC)"]
        Student["👨‍🎓 Student"]
        Teacher["👩‍🏫 Teacher / Instructor"]
        Manager["📋 Academic Registrar / Manager"]
        Admin["🛠 System Administrator"]
    end

    %% Use Cases Subsystem
    subgraph UMS["KBTU UMS & Uninet Platform"]
        subgraph CoreAuth["Authentication & Security"]
            UC_Auth["UC-01: Authenticate into Portal (SSO / Login)"]
            UC_Lock["UC-02: Brute-Force Protection (30s Lockout)"]
            UC_ChangePwd["UC-03: Mandatory Password Rotation"]
        end

        subgraph AttendanceMod["Geospatial Attendance (Geofencing)"]
            UC_CheckIn["UC-04: Submit GPS Check-In (150m Haversine)"]
            UC_HourSlot["UC-05: Hourly Check-In (Slots 1, 2, 3)"]
            UC_Wi-Fi["UC-06: Campus Wi-Fi Subnet Verification"]
            UC_Override["UC-07: Teacher Manual Override with Justification"]
            UC_Review["UC-08: Review Flagged GPS Drift Records"]
        end

        subgraph AcademicMod["Academic Governance & Registrar"]
            UC_Timetable["UC-09: View Class & Exam Timetable"]
            UC_Gradebook["UC-10: Manage Gradebook (30+30+40)"]
            UC_Attestation["UC-11: View Attestation & Transcript"]
            UC_Threshold["UC-12: Monitor 80% Attendance Threshold"]
            UC_Enrollment["UC-13: Process Course Registrations"]
        end

        subgraph CampusLife["Campus Life & Administration"]
            UC_Afisha["UC-14: Browse & Register for Campus Events"]
            UC_CreatePost["UC-15: Publish Official News & Announcements"]
            UC_Audit["UC-16: Review Immutable System Audit Logs"]
        end
    end

    %% Student Connections
    Student --> UC_Auth
    Student --> UC_CheckIn
    Student --> UC_HourSlot
    Student --> UC_Wi-Fi
    Student --> UC_Timetable
    Student --> UC_Attestation
    Student --> UC_Afisha

    %% Teacher Connections
    Teacher --> UC_Auth
    Teacher --> UC_Timetable
    Teacher --> UC_Gradebook
    Teacher --> UC_Override
    Teacher --> UC_Review

    %% Manager Connections
    Manager --> UC_Auth
    Manager --> UC_Threshold
    Manager --> UC_Enrollment
    Manager --> UC_Audit

    %% Admin Connections
    Admin --> UC_Auth
    Admin --> UC_Lock
    Admin --> UC_ChangePwd
    Admin --> UC_CreatePost
    Admin --> UC_Audit

    %% Relationships
    UC_CheckIn -.->|<<include>>| UC_Auth
    UC_CheckIn -.->|<<extend>>| UC_Review
    UC_Override -.->|<<include>>| UC_Audit
```

---

## 2. Actor Specifications

1. **Student (👨‍🎓):** Enrolled undergraduate or graduate student. Submits real-time GPS check-ins, tracks hourly attendance, checks academic timetables, inspects GPA and attestations, and registers for campus events.
2. **Teacher (👩‍🏫):** Course instructor. Configures attendance check-in windows, evaluates students according to the 30+30+40 framework, reviews flagged records, and applies manual overrides with written audit justification.
3. **Academic Registrar / Manager (📋):** Responsible for academic compliance across faculties. Tracks students at risk of violating the 80% attendance rule, approves course registrations, and exports compliance rosters.
4. **System Administrator (🛠):** Manages user accounts, enforces NIST SP 800-63B password policies, configures classroom geofence perimeters, oversees system audit trails, and publishes university announcements.

---

## 3. Detailed Use-Case Specifications

### 3.1. UC-04: Submit GPS Geofence Check-In
* **Primary Actor:** Student
* **Preconditions:**
  1. Student is authenticated and possesses active enrollment in the course.
  2. The current dated session is in `OPEN` status.
  3. The current hourly slot has not been checked in previously by this student.
* **Main Success Scenario:**
  1. The student selects the active session in the attendance module.
  2. The browser requests high-accuracy geolocation via the W3C Geolocation API.
  3. The client computes the spherical Haversine distance $d$ to the classroom centroid (e.g., Hall 301).
  4. The client verifies that $d \le 150$ meters and accuracy is within tolerance ($< 100$ m and $\ne 0$ m).
  5. The client submits coordinates, computed distance, accuracy, and slot number to `/api/attendance/check-in`.
  6. The server validates constraints and inserts an `ATTENDANCE_RECORDS` row with status `PRESENT`.
  7. The student receives immediate visual confirmation with a green badge and distance indicator.
* **Alternative Flows:**
  * **3a. Distance exceeds 150m:** The system flags `RADIUS_EXCEEDED` and marks the record `REJECTED`.
  * **3b. High GPS inaccuracy ($> 100$m):** The system routes the check-in to `MANUAL_REVIEW`.
  * **3c. Duplicate slot check-in:** The database compound unique key rejects the request with code `409 Conflict`.

---

### 3.2. UC-07: Teacher Manual Override
* **Primary Actor:** Teacher / Instructor
* **Preconditions:** Teacher is assigned as the course instructor and an attendance session has occurred.
* **Main Success Scenario:**
  1. The teacher navigates to the session roster and locates the student's entry.
  2. The teacher selects the override action and chooses the target status (`PRESENT`, `EXCUSED`, `ABSENT`).
  3. The teacher enters a mandatory textual justification (e.g., "Student defended course project at whiteboard").
  4. The system updates the record: sets `is_override = true`, records `override_by` and `override_reason`.
  5. An immutable entry is written to `AUDIT_LOGS` with the teacher's identity, IP address, and timestamp.

---

### 3.3. UC-12: Monitor 80% Attendance Threshold
* **Primary Actor:** Academic Registrar / Manager
* **Preconditions:** Active academic semester with recorded attendance entries.
* **Main Success Scenario:**
  1. The manager navigates to the Registrar Attendance Risk dashboard.
  2. The system computes attendance percentages across all enrolled students: $\text{Attendance \%} = \frac{\text{Attended Hours}}{\text{Total Scheduled Hours}} \times 100\%$.
  3. The system highlights students falling below 80% in amber (Warning, 80–84%) and red (Critical Risk, $< 80\%$).
  4. The manager exports the at-risk student list for notification and dean referral.

---

## 4. Sequence Diagram: Geofence Check-In Flow

```mermaid
sequenceDiagram
    autonumber
    actor Student as 👨‍🎓 Student
    participant Browser as 🌐 Client SPA (React 19)
    participant GeoAPI as 🛰 W3C Geolocation API
    participant Server as ⚡ Backend (Node.js/Express)
    participant DB as 🗄 PostgreSQL (Supabase)

    Student->>Browser: Click "Check In (Slot 1)"
    Browser->>GeoAPI: getCurrentPosition({enableHighAccuracy: true})
    GeoAPI-->>Browser: Coordinates (Lat: 43.255318, Lng: 76.943090, Acc: 12.5m)
    
    rect rgb(240, 245, 255)
        Note over Browser: Haversine Calculation<br/>d = 2R · asin(sqrt(h))<br/>Result: d = 14.2m (<= 150m)
    end

    Browser->>Server: POST /api/attendance/check-in<br/>{sessionId, slot: 1, lat, lng, dist: 14.2}
    
    Server->>DB: Check enrollment & duplicate slot
    DB-->>Server: Valid enrollment, no prior check-in
    
    Server->>DB: INSERT INTO attendance_records (status: 'PRESENT')
    DB-->>Server: 201 Created (record_id: 1042)
    
    Server->>DB: INSERT INTO audit_logs (action: 'CHECK_IN')
    DB-->>Server: OK
    
    Server-->>Browser: 200 OK {status: 'PRESENT', distance: 14.2}
    Browser-->>Student: Display Green Confirmation Badge
```
