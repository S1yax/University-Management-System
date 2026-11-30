# SWOT Analysis: KBTU University Management System (UMS)
**Project:** Geofenced Geolocation Attendance Verification & Academic Management Platform  
**Team:** Team 39  
**Course:** BIS201 — Basics of Information Systems  
**Academic Term:** Fall Semester 2026–2027  

---

## 1. SWOT Matrix

| Category | Internal Factors | External Factors |
|---|---|---|
| **Positive / Helpful** | **STRENGTHS (S)**<br>1. High-speed verification ($< 50$ ms) using the spherical Haversine formula.<br>2. Dual-mode resilience: seamless operation with PostgreSQL/Supabase or standalone local demo fallback.<br>3. Native KBTU compliance: automated 80% attendance threshold enforcement and 30+30+40 attestation breakdown.<br>4. Multi-layered anti-spoofing: validation of GPS accuracy, filtering spoofed 0 m coordinates, and manual review routing.<br>5. NIST SP 800-63B compliant security: PBKDF2-SHA256 password hashing (210,000 iterations) and brute-force lockout.<br>6. Unified user experience combining Uninet portal workflows with KBTU App campus event feeds. | **OPPORTUNITIES (O)**<br>1. Scalability across all five KBTU faculties and adoption by partner universities in Kazakhstan.<br>2. Direct integration with the official KBTU Telegram bot (@KBTUappBot) for push notifications.<br>3. Expansion with Bluetooth Low Energy (BLE) beacons for multi-floor vertical positioning.<br>4. Predictive machine learning models to identify at-risk students during weeks 5–6 before attendance failure. |
| **Negative / Harmful** | **WEAKNESSES (W)**<br>1. GPS satellite attenuation in basement auditoriums and dense stone-walled chambers of KBTU's historic building.<br>2. Dependence on user permission for browser geolocation access.<br>3. Battery consumption during sustained satellite searching.<br>4. Requirement for instructor review on borderline drift cases (`MANUAL_REVIEW`). | **THREATS (T)**<br>1. Student usage of mock location applications or device root exploits.<br>2. Cellular network congestion at class start times within KBTU's thick masonry walls.<br>3. Tightening browser security restrictions (Chrome, Safari) concerning Geolocation APIs.<br>4. Faculty resistance to transitioning from legacy paper calling to digital check-ins. |

---

## 2. Strategic TOWS Matrix

### 2.1. SO Strategies (Maxi-Maxi: Strengths + Opportunities)
* **SO-1 (Ecosystem Synchronization):** Integrate the academic journal API with `@KBTUappBot` (`kbtu.sow.kz`) to dispatch push notifications to students' Telegram accounts 5 minutes before class commences.
* **SO-2 (Rapid Multi-Campus Deployment):** Because the Haversine calculation runs independently of proprietary hardware, new classrooms, off-campus labs (e.g., Alatau IT City), or sports complexes can be onboarded in minutes by inputting latitude, longitude, and radius.
* **SO-3 (Early-Warning Academic Analytics):** Utilize continuous attendance logs to generate automated weekly risk reports directly for the Office of the Registrar and Faculty Deans.

### 2.2. WO Strategies (Mini-Maxi: Weaknesses + Opportunities)
* **WO-1 (Hybrid Geolocation & Campus Wi-Fi Verification):** Mitigate indoor GPS attenuation by verifying client presence on official university Wi-Fi access points (`KBTU-STUDENT-AP-301`, `KBTU-SITE-LAB-204`) and university subnets (`CAMPUS_SUBNETS`).
* **WO-2 (Streamlined Digital Review):** When GPS signals exhibit high inaccuracy ($> 100$ m), automatically route requests to the teacher's dashboard under a `MANUAL_REVIEW` status, eliminating manual paper memos.

### 2.3. ST Strategies (Maxi-Mini: Strengths + Threats)
* **ST-1 (Multi-Layered Anti-Spoofing Heuristics):** Neutralize mock location software by flagging anomalous coordinates:
  * Accuracy values $< 1.0$ meter in indoor settings are rejected (hardware GPS cannot physically achieve 0.0 m accuracy indoors).
  * Timestamps and coordinates are checked for velocity anomalies (impossible transit speeds between consecutive check-ins).
* **ST-2 (Bandwidth-Optimized Lightweight Payload):** Ensure the check-in API request payload is under 1 KB, enabling immediate completion even over congested 3G/EDGE campus cell towers.

### 2.4. WT Strategies (Mini-Mini: Weaknesses + Threats)
* **WT-1 (Faculty Onboarding and One-Click Overrides):** Provide instructors with a dedicated single-click attendance override interface with mandatory justification logging, ensuring smooth adoption and zero friction.
* **WT-2 (Offline Contingency Mode):** If campus networks experience complete outages, allow the instructor's local browser to buffer records and synchronize with the master database once connectivity is restored.

---

## 3. Risk Management Matrix

| Risk Event | Severity | Likelihood | Impact Area | Mitigation Strategy |
|---|:---:|:---:|:---:|---|
| **GPS indoor drift exceeds 150m** | High | Medium | Check-in rejection | Classroom radius configured to 150 m buffer + campus Wi-Fi verification fallback |
| **Brute-force password attack** | Critical | Low | Account takeover | 5-attempt threshold with 30-second escalating lockout (NIST SP 800-63B) |
| **Database server outage** | High | Low | System unavailability | Automatic failover to local mock dataset for uninterrupted classroom demo |
| **Unauthorized grade tampering** | Critical | Very Low | Academic integrity | Strict RBAC permissions; read-only for students; immutable audit logging |
