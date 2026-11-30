# Competitor Analysis: Academic Management & Attendance Systems
**Project:** KBTU University Management System (UMS)  
**Team:** Team 39  
**Course:** BIS201 — Basics of Information Systems  
**Date of Review:** November 2026  

---

## 1. Domain Overview and Competitive Landscape

Academic progress monitoring and classroom attendance tracking in higher education institutions are typically addressed through **LMS** (Learning Management Systems), **SIS** (Student Information Systems), or specialized classroom geofencing platforms.

To evaluate strengths, limitations, and technological gaps, a benchmark analysis was performed across five relevant platforms utilized in Kazakhstan and internationally:
1. **Legacy KBTU WSP (Web Student Portal):** KBTU's historical portal built on the Vaadin Framework (`wsp.kbtu.kz`).
2. **AIS Platonus:** The most widespread commercial SIS across colleges and universities in the Republic of Kazakhstan.
3. **Canvas LMS / Moodle:** Leading global learning management platforms equipped with standard attendance logging plugins.
4. **iClicker / Top Hat / Arlo:** Specialized commercial platforms providing interactive polling and classroom geofencing.
5. **KBTU App (@KBTUappBot / `kbtu.sow.kz`):** Mobile student application focused on campus clubs, event feeds, and student activities.

---

## 2. In-Depth Solution Analysis

### 2.1. Legacy KBTU WSP (`wsp.kbtu.kz`)
* **Strengths:** Full integration with the university's historical database; official management of scholarships, rector decrees, transcripts, and schedules.
* **Weaknesses:**
  * Outdated user interface based on the Vaadin framework, resulting in sluggish performance on mobile devices.
  * Manual instructor mark entry at the end of class or retroactively at the end of the week.
  * The "Register Online" (`/RegistrationOnline`) section lacks real-time geolocation validation and frequently returns errors or "No disciplines available".
  * Lacks automated, proactive student warning systems when nearing the 80% absence threshold.

### 2.2. AIS Platonus
* **Strengths:** Standardized compliance with Ministry of Education regulations across Kazakhstan; comprehensive transcript, diploma, and state reporting tools.
* **Weaknesses:**
  * Monolithic and rigid enterprise architecture with slow deployment cycles.
  * No native mobile geofencing or real-time physical presence verification.
  * Instructors must manually input attendance records per student, consuming valuable instructional time.
  * Vulnerable to retroactive grade/attendance editing without detailed audit trails.

### 2.3. Canvas LMS & Moodle (Attendance Modules)
* **Strengths:** Flexible assignment, quiz, and syllabus integration; extensive open-source plugin ecosystem.
* **Weaknesses:**
  * Built primarily for online, remote, or hybrid coursework rather than physical in-person classroom verification.
  * Default attendance modules rely on static PIN codes or optical QR codes, which are easily captured and forwarded via Telegram or WhatsApp to off-campus students.
  * Limited fine-grained support for multi-hour blocks (e.g., 3-hour laboratory slots).

### 2.4. iClicker / Top Hat
* **Strengths:** Native mobile GPS geofencing; high classroom interactivity through real-time polling.
* **Weaknesses:**
  * High commercial licensing costs per enrolled student.
  * Proprietary international cloud systems with no integration into KBTU academic rules (80% retake rule, 30+30+40 attestation breakdown).
  * Require instructors to maintain separate disconnected gradebooks outside the university registrar.

### 2.5. KBTU App (@KBTUappBot / `kbtu.sow.kz`)
* **Strengths:** Modern responsive mobile UI; convenient student engagement around campus clubs, announcements, and events.
* **Weaknesses:**
  * Focuses solely on extracurricular and social activities.
  * No academic registrar integration, no gradebook, and no geolocation attendance verification.

---

## 3. Comparative Benchmark Matrix

| Feature / Criteria | Legacy KBTU WSP | AIS Platonus | Canvas / Moodle | Top Hat / iClicker | **KBTU UMS (Team 39)** |
|---|:---:|:---:|:---:|:---:|:---:|
| **Real-time Geofencing (GPS 150m)** | ❌ No | ❌ No | ❌ No | ✅ Yes | **✅ Yes (Haversine)** |
| **Hourly Slot Tracking (Slots 1, 2, 3)** | ❌ No | ❌ No | ⚠️ Partial | ❌ No | **✅ Yes (3-Hour Slots)** |
| **Anti-Spoofing & Accuracy Filter** | ❌ No | ❌ No | ❌ No | ⚠️ Basic | **✅ Yes (Accuracy & Latency)** |
| **KBTU 80% Rule Compliance** | ⚠️ Manual | ⚠️ Manual | ❌ No | ❌ No | **✅ Yes (Automatic Alerts)** |
| **KBTU Grading Scale (30+30+40)** | ✅ Yes | ✅ Yes | ⚠️ Configurable | ❌ No | **✅ Yes (Native Built-in)** |
| **Campus Wi-Fi Fallback Verification**| ❌ No | ❌ No | ❌ No | ❌ No | **✅ Yes (Campus Subnets)** |
| **NIST SP 800-63B Auth & Lockout** | ❌ Basic | ⚠️ Basic | ⚠️ Configurable | ✅ Good | **✅ Yes (PBKDF2 210k)** |
| **Integrated Campus News & Events** | ❌ No | ❌ No | ❌ No | ❌ No | **✅ Yes (KBTU App Style)** |
| **Modern Responsive Mobile UX** | ❌ Outdated | ⚠️ Average | ✅ Good | ✅ Good | **✅ Yes (Tailwind / React 19)** |
| **Immutable Audit Logging** | ⚠️ Partial | ⚠️ Partial | ⚠️ Basic | ⚠️ Basic | **✅ Yes (Action & IP Audit)** |
| **Standalone Demo / Offline Mode** | ❌ No | ❌ No | ❌ No | ❌ No | **✅ Yes (Mock Fallback)** |

---

## 4. Key Competitive Advantages of KBTU UMS (Team 39)

1. **Precision Geofencing without Proprietary Hardware:** Employs the spherical Haversine formula directly in the browser with sub-50ms execution, removing the need for costly external hardware, Bluetooth beacons, or paid third-party vendor licenses.
2. **Elimination of Proxy Signing ("Buddy Punching"):** Enforces physical proximity within a 150-meter radius of the classroom centroid combined with single-device authentication, eliminating QR sharing and proxy RFID swiping.
3. **Tailored to KBTU Academic Framework:** Built specifically around the KBTU academic calendar, 15-week semesters, 3-hour course blocks, and the 80% attendance requirement.
4. **All-in-One Academic & Social Hub:** Unifies official academic workflows (schedules, attendance, grades, transcripts) with campus life (events, hackathons, club recruitment) in a single modern interface.
