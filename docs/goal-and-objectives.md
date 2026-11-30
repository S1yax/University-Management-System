# Project Goal and Objectives: KBTU University Management System (UMS)
**Team:** Team 39  
**Course:** BIS201 — Basics of Information Systems  
**Institution:** Kazakh-British Technical University (KBTU)  
**Faculty:** School of Information Technology and Engineering (SITE)  
**Academic Term:** Fall Semester 2026–2027  

---

## 1. Introduction and Project Relevance

Kazakh-British Technical University enforces rigorous academic standards for full-time students: in accordance with KBTU academic policy, students must maintain a minimum of **80% attendance** across all lectures, seminars, and laboratory sessions in each registered course. Failure to meet this requirement results in automatic disqualification from the final examination and referral to a mandatory course retake.

Traditional university attendance tracking methodologies exhibit severe systematic vulnerabilities:
1. **Paper Attendance Sheets and Sign-in Rosters:** Consume 10 to 15 minutes of instructional lecture time, are vulnerable to clerical errors and loss, and facilitate proxy-signing ("buddy punching" — students signing on behalf of absent peers).
2. **Campus Turnstiles / Entry Gates:** Only record perimeter entry into the university building, failing to confirm physical presence within a specific classroom or lab (e.g., Hall 301 or Lab 204).
3. **Static Optical QR Codes:** Projected on screens, these codes are instantly photographed and redistributed via instant messengers (Telegram, WhatsApp) to individuals outside the university.
4. **Physical RFID Student ID Cards:** Students frequently pass their RFID cards to classmates for batch-tapping at terminal readers.

---

## 2. Project Goal

> **Primary Goal:**  
> Design and deploy a resilient, cross-platform, web-oriented university management platform, **KBTU UMS**, providing **automated real-time attendance verification with cryptographic geospatial geofencing**, transparent tracking of student academic progression (GPA, attestations, official transcripts), and campus student life management compliant with KBTU academic regulations.

---

## 3. Project Objectives

To achieve this goal, the project is structured across six key engineering and analytical stages:

### 3.1. Stage 1: Domain and Systems Analysis
* Analyze the operational academic workflows of KBTU (Office of the Registrar, Dean's Offices, academic departments, instructors, students).
* Establish the tolerance limits of mobile GPS hardware within dense urban environments and the thick stone masonry of KBTU's historic campus (59 Tole Bi Street).
* Formulate functional (FR) and non-functional requirements (NFR) following the FURPS+ framework.

### 3.2. Stage 2: Architectural and Mathematical Design
* Formulate the geospatial verification model based on the spherical **Haversine formula**, computing the great-circle distance in meters between the student's live location and official classroom centroids (e.g., Hall 301: `43.255320° N, 76.943094° E`, radius: 150 m).
* Design a comprehensive Role-Based Access Control (RBAC) architecture for four user tiers:
  * **Student:** Self-service check-in, personal timetable, unofficial transcript, continuous gradebook, and campus event feed.
  * **Teacher:** Dynamic attendance check-in window management, hourly slot tracking (Hours 1, 2, 3), and justified manual record overrides.
  * **Manager (Registrar):** Automated early-warning risk monitoring for students falling below the 80% threshold, registration approvals, and aggregate reporting.
  * **Administrator:** System audit logging, geofence perimeter tuning, account management, and institutional announcements publishing.
* Construct a normalized relational database schema in Third Normal Form (3NF) equipped with integrity constraints, indexes, and triggers.

### 3.3. Stage 3: Backend Platform Development
* Implement a robust RESTful API leveraging Node.js/Express with PostgreSQL (Supabase).
* Engineer server-side geolocation validation, accuracy sanity checks (filtering spoofed coordinates with 0 m accuracy and handling excessive GPS drift via a `MANUAL_REVIEW` queue).
* Build an hourly slot attendance tracker accommodating multi-hour blocks (Slots 1, 2, 3 from 16:00 to 19:00).
* Implement NIST SP 800-63B compliant authentication with salted PBKDF2-SHA256 password hashing (210,000 iterations), brute-force lockout safeguards, and mandatory semester password rotation.

### 3.4. Stage 4: Frontend Application Development
* Build a high-performance Single Page Application (SPA) using React 19, TypeScript, Vite, and Tailwind CSS.
* Integrate the W3C Geolocation API with graceful fallbacks for campus Wi-Fi subnet verification (`CAMPUS_SUBNETS`).
* Faithfully reproduce the Uninet / WSP portal visual hierarchy (sidebar navigation, color palette `#0B3D91`, official KBTU branding, responsive mobile layouts).
* Incorporate an interactive Campus News & Events module inspired by modern university mobile apps.

### 3.5. Stage 5: Quality Assurance, Testing, and Verification
* Author and execute a comprehensive suite of automated unit tests covering core mathematical and business algorithms (Haversine calculations, RBAC permissions, password policies, lockouts, grade calculations).
* Achieve 100% pass rate across 140 targeted menu function tests (7 student + 7 teacher functions) and over 250 unit tests across the repository.
* Execute end-to-end user scenario validation across all four user roles.

### 3.6. Stage 6: Deployment, Documentation, and Delivery
* Deploy the application to cloud hosting platforms (Render / Vercel) with managed PostgreSQL.
* Generate complete project specifications and architectural documentation in both Markdown (`docs/`) and Microsoft Word (`.docx`) formats.
* Ensure absolute data privacy compliance: zero credentials, secrets, or real student PII stored in public repositories.

---

## 4. Key Performance Indicators (KPIs) and Expected Outcomes

| Metric / Objective | Target Value | Verification Method |
|---|---|---|
| **Attendance Verification Latency** | $< 50$ ms | Client-side Haversine computation test |
| **Attendance Fraud Mitigation** | $100\%$ elimination of optical QR forwarding & proxy card swiping | Dual-constraint geofence validation + unique compound database keys |
| **Instructional Time Saved** | $10–15$ minutes per 3-hour class block | Automated batch check-in vs. manual paper calling |
| **Academic Rule Compliance** | $100\%$ compliance with KBTU 80% attendance rule | Automated threshold alerts and registrar exports |
| **Unit Test Coverage** | $\ge 250$ passing tests | Vitest automated test suite |
| **Security Compliance** | NIST SP 800-63B | PBKDF2 (210k iterations), lockout, 0 PII leak |
