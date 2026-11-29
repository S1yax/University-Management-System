# KBTU UMS: Comprehensive Verification Test Report
## 140 Automated Tests for Student & Teacher Menu Functions

> [!NOTE]
> **Project:** KBTU University Management System (KBTU UMS) • Team 39  
> **Test Framework:** Vitest v4.1.12 • Node Environment • TypeScript 5.9  
> **Test Suite File:** [`src/utils/__tests__/menuFunctions.test.ts`](file:///C:/Users/User/.gemini/antigravity/scratch/kbtu-ums/src/utils/__tests__/menuFunctions.test.ts)  
> **Execution Date:** 23 November 2026  
> **Status:** **140 of 140 PASSED (100% Success Rate)** • Execution Duration: 24 ms

---

## 1. Executive Summary & Test Metrics

This report documents the rigorous verification of **14 distinct menu capabilities** across the **Student** and **Teacher** roles within the KBTU University Management System. Each function was subjected to **10 distinct boundary and scenario tests**, resulting in **140 automated tests** (contributing to an overall test suite of **230 passing tests** across the entire project).

```mermaid
pie title Test Distribution Across Roles
    "Student Menu Functions (7 x 10 tests)" : 70
    "Teacher Menu Functions (7 x 10 tests)" : 70
    "Other System & Security Tests" : 90
```

### High-Level Metrics Table

| Metric | Measured Value | Standard / Target | Verdict |
|---|---|---|---|
| **Student Menu Functions Tested** | 7 functions | 7 functions | PASS |
| **Teacher Menu Functions Tested** | 7 functions | 7 functions | PASS |
| **Test Cases per Function** | 10 distinct cases | 10 cases | PASS |
| **Total Menu Test Cases** | **140 tests** | 140 tests | PASS |
| **Menu Test Execution Time** | **24 ms** | < 500 ms | PASS (Ultra-fast) |
| **Total Project Test Suite** | **230 tests** (10 test files) | > 100 tests | PASS |
| **Build Status (`vite build`)** | Clean (0 errors) | 0 compilation errors | PASS |

---

## 2. Student Menu Functions Test Matrix (70 Tests)

Each of the 7 student functions was tested across 10 specific boundary, stress, and validation scenarios.

```mermaid
flowchart TD
    subgraph StudentMenu["Student Menu Functions (70 Tests)"]
        F1["1. GPS Attendance Check-In (10 tests)"]
        F2["2. Transcript & GPA Calculation (10 tests)"]
        F3["3. Schedule Conflict Detector (10 tests)"]
        F4["4. Course Registration Rules (10 tests)"]
        F5["5. Attestation & Grade Points (10 tests)"]
        F6["6. Student Document Requests (10 tests)"]
        F7["7. Entry Diagnostic Tests (10 tests)"]
    end
    StudentMenu --> Passed["All 70 Tests Passed (100%)"]
```

### Function 1: Academic Journal & GPS Attendance (`studentGpsCheckIn`)
*File Reference:* [`src/utils/menuFunctions.ts#L64-L124`](file:///C:/Users/User/.gemini/antigravity/scratch/kbtu-ums/src/utils/menuFunctions.ts#L64-L124)

| Test ID | Scenario Description | Input Parameters | Expected Status | Result |
|---|---|---|---|---|
| **1.1** | Inside Hall 301 centroid check-in for Hour 1 | Lat: 43.255345, Lng: 76.943110 (~3.5m) | `PRESENT` (Slot 1) | **PASS** |
| **1.2** | Consecutive check-in for Hour 2 | Slot: 2, Hour 1 already marked | `PRESENT` (Slot 2) | **PASS** |
| **1.3** | Final check-in for Hour 3 | Slot: 3, Hours 1 & 2 already marked | `PRESENT` (Slot 3) | **PASS** |
| **1.4** | Distant rejection (Dormitory/City, ~1.2 km) | Lat: 43.264200, Lng: 76.953500 | `REJECTED` (>150m) | **PASS** |
| **1.5** | Immediate exterior boundary threshold | Lat offset +0.00137 (~151 meters) | `REJECTED` (151m > 150m) | **PASS** |
| **1.6** | Near-boundary interior acceptance | Lat offset +0.00090 (~120 meters) | `PRESENT` (120m <= 150m)| **PASS** |
| **1.7** | Duplicate slot prevention | Re-submitting Hour 1 when already PRESENT | `ALREADY_CHECKED_IN` | **PASS** |
| **1.8** | Hour 2 check-in independent of Hour 1 presence | Submitting Hour 2 with Hour 1 present | `PRESENT` (Slot 2) | **PASS** |
| **1.9** | Un-enrolled student rejection | Student ID not in course enrollment roster | `REJECTED` (Not Enrolled)| **PASS** |
| **1.10** | Indoor GPS multipath reflection / Drift | `isDrift: true`, Lat: 43.258200 | `MANUAL_REVIEW` | **PASS** |

---

### Function 2: Academic Transcript & GPA Calculation (`calculateStudentGpa`)
*File Reference:* [`src/utils/menuFunctions.ts#L154-L184`](file:///C:/Users/User/.gemini/antigravity/scratch/kbtu-ums/src/utils/menuFunctions.ts#L154-L184)

| Test ID | Scenario Description | Input Scores / ECTS | Computed GPA / Standing | Result |
|---|---|---|---|---|
| **2.1** | Perfect academic score across all courses | 96 (5 ECTS), 98 (6 ECTS), 95 (5 ECTS) | `4.00` • Honors | **PASS** |
| **2.2** | High achievement realistic semester profile | 92 (A-), 96 (A), 94 (A-), 97 (A) | `3.83` • Honors | **PASS** |
| **2.3** | Exact boundary for Honors distinction | Two courses with 91, 92 (A-) | `3.67` • Honors | **PASS** |
| **2.4** | Above-average performance profile | 86 (B+), 87 (B+) | `3.33` • Good Standing | **PASS** |
| **2.5** | Minimum Good Standing boundary | 68 (C), 66 (C) | `2.00` • Good Standing | **PASS** |
| **2.6** | Academic Probation threshold breach | 58 (D+), 62 (C-) | `1.50` • Academic Probation| **PASS** |
| **2.7** | Credit weighting skew (10 ECTS vs 2 ECTS) | 95 in 10 ECTS, 70 in 2 ECTS | `3.72` (Credit-weighted) | **PASS** |
| **2.8** | Failing course zero-weight evaluation | 95 in 5 ECTS, 42 (F) in 5 ECTS | `2.00` • F recorded | **PASS** |
| **2.9** | Empty transcript graceful handling | Empty array `[]` | `0.00` • 0 credits | **PASS** |
| **2.10** | Detailed breakdown generation | Two mixed courses | Verified course & letter arrays | **PASS** |

---

### Function 3: Academic Timetable Conflict Detector (`validateScheduleConflict`)
*File Reference:* [`src/utils/menuFunctions.ts#L204-L228`](file:///C:/Users/User/.gemini/antigravity/scratch/kbtu-ums/src/utils/menuFunctions.ts#L204-L228)

| Test ID | Scenario Description | Candidate Slot vs Existing (Mon 16-19) | Conflict Detected? | Result |
|---|---|---|---|---|
| **3.1** | Different day of the week | Wednesday 16:00 - 19:00 | No (`false`) | **PASS** |
| **3.2** | Same day morning slot | Monday 10:00 - 13:00 | No (`false`) | **PASS** |
| **3.3** | Exact time interval collision | Monday 16:00 - 19:00 | Yes (`true`, BIS201) | **PASS** |
| **3.4** | Late start overlap | Monday 17:00 - 20:00 | Yes (`true`, BIS201) | **PASS** |
| **3.5** | Early end overlap | Monday 15:00 - 17:00 | Yes (`true`, BIS201) | **PASS** |
| **3.6** | Complete candidate enclosure | Monday 15:00 - 20:00 | Yes (`true`, BIS201) | **PASS** |
| **3.7** | Candidate completely enclosed | Monday 17:00 - 18:00 | Yes (`true`, BIS201) | **PASS** |
| **3.8** | Back-to-back classes with zero gap | Monday 13:00 - 16:00 | No (`false`) | **PASS** |
| **3.9** | Malformed time interval | Start 16:40 >= End 15:00 | Yes (`true`, invalid time) | **PASS** |
| **3.10** | Room collision description verification | Tuesday 15:00 in Lab 204 | Yes (Contains "Lab 204") | **PASS** |

---

### Function 4: Course Registration Rules (`processCourseRegistration`)
*File Reference:* [`src/utils/menuFunctions.ts#L246-L290`](file:///C:/Users/User/.gemini/antigravity/scratch/kbtu-ums/src/utils/menuFunctions.ts#L246-L290)

| Test ID | Scenario Description | Tested Condition | Outcome | Result |
|---|---|---|---|---|
| **4.1** | Normal valid registration | 5 ECTS added to 11 ECTS = 16 <= 21 | Allowed (`newTotal: 16`) | **PASS** |
| **4.2** | Credit limit overload breach | 6 ECTS added to 17 ECTS = 23 > 21 | Blocked (`overload error`)| **PASS** |
| **4.3** | Duplicate course prevention | Registering in existing BIS201 | Blocked (`already registered`)| **PASS** |
| **4.4** | Full classroom capacity rejection | Course enrollment 30/30 | Blocked (`section full`) | **PASS** |
| **4.5** | Last available seat acceptance | Course enrollment 29/30 | Allowed (`seat secured`) | **PASS** |
| **4.6** | Missing prerequisite rejection | DB202 requires CS101 + MATH101 | Blocked (`missing MATH101`)| **PASS** |
| **4.7** | Satisfied prerequisite clearance | Student passed CS101 & MATH101 | Allowed (`prereqs clear`)| **PASS** |
| **4.8** | Dean's overload authorization | Custom limit 30 ECTS (registered 25) | Allowed (`under 30 ECTS`)| **PASS** |
| **4.9** | Credit tally accuracy | Registering 5 ECTS to 10 ECTS | Verified `15 ECTS` | **PASS** |
| **4.10** | Unchanged credits on failed attempt | Overload attempt rejected | Preserves `15 ECTS` | **PASS** |

---

### Function 5: Attestation & Grade Points (`calculateAttestationStatus`)
*File Reference:* [`src/utils/menuFunctions.ts#L306-L349`](file:///C:/Users/User/.gemini/antigravity/scratch/kbtu-ums/src/utils/menuFunctions.ts#L306-L349)

| Test ID | Scenario Description | Attestation Points & Exam | Computed Outcome | Result |
|---|---|---|---|---|
| **5.1** | High pre-exam performance | 28.5 + 27.0 = 55.5 / 60.0 | Admitted to Exam (`55.5 pts`) | **PASS** |
| **5.2** | Exact minimum admission boundary | 15.0 + 15.0 = 30.0 / 60.0 | Admitted to Exam (`30.0 pts`) | **PASS** |
| **5.3** | Disqualification threshold breach | 14.5 + 15.0 = 29.5 / 60.0 | Barred from Exam (`29.5 pts`) | **PASS** |
| **5.4** | Over-range input clamping | Inputs 35.0, 40.0 clamped to 30.0 | Clamped to `60.0 pts` | **PASS** |
| **5.5** | Negative input protection | Input -5.0 clamped to 0.0 | Clamped to `20.0 pts` | **PASS** |
| **5.6** | Complete course completion with 'A' | 55.5 pre-exam + 39.5 final exam | Grade `A` (`95.0%`) | **PASS** |
| **5.7** | Intermediate completion with 'B+' | 52.0 pre-exam + 34.0 final exam | Grade `B+` (`86.0%`) | **PASS** |
| **5.8** | Low final exam failure rule | 60.0 pre-exam + 18.0 final (< 20) | Grade `F` (Exam threshold failed)| **PASS** |
| **5.9** | Exact passing exam boundary | 50.0 pre-exam + 20.0 final (= 20) | Grade `C+` (`70.0%`) | **PASS** |
| **5.10** | Summer retake policy notice | Barred student status text | Contains "Summer semester" | **PASS** |

---

### Function 6: Student Requests & Certificates (`submitStudentRequest`)
*File Reference:* [`src/utils/menuFunctions.ts#L369-L398`](file:///C:/Users/User/.gemini/antigravity/scratch/kbtu-ums/src/utils/menuFunctions.ts#L369-L398)

| Test ID | Scenario Description | Requested Document Type | Generated Verification Result | Result |
|---|---|---|---|---|
| **6.1** | Official Transcript request | `TRANSCRIPT` | Request generated & active | **PASS** |
| **6.2** | Stamped Enrollment Certificate | `ENROLLMENT_CERTIFICATE` | Verification hash generated | **PASS** |
| **6.3** | Military Exemption (Приложение 4) | `MILITARY_APP4` | Military certificate active | **PASS** |
| **6.4** | Academic Leave petition | `ACADEMIC_LEAVE` | Petition registered | **PASS** |
| **6.5** | Missing student ID validation | Empty student ID string | Rejected with error | **PASS** |
| **6.6** | Out-of-bounds study year | Year 6 (valid is 1 to 5) | Rejected with error | **PASS** |
| **6.7** | Tracking ID regex verification | Format: `REQ-2026-XXXX` | Matches `/^REQ-2026-\d{4}$/` | **PASS** |
| **6.8** | Cryptographic verification hash | Base64-derived hash string | Length > 10, contains prefix | **PASS** |
| **6.9** | Instant digital certificate status | Electronic instant requests | Status set to `APPROVED` | **PASS** |
| **6.10** | Submission timestamp validation | ISO 8601 creation string | Valid date >= 2026 | **PASS** |

---

### Function 7: Entry Diagnostic & Prerequisite Tests (`evaluateEntryDiagnosticTest`)
*File Reference:* [`src/utils/menuFunctions.ts#L416-L434`](file:///C:/Users/User/.gemini/antigravity/scratch/kbtu-ums/src/utils/menuFunctions.ts#L416-L434)

| Test ID | Scenario Description | Test Scores (English / Calc / Integrity) | Evaluated Diagnostic Levels | Result |
|---|---|---|---|---|
| **7.1** | English C1 advanced placement | English: 92, Calc: 80, Integrity: 100 | CEFR Level `C1` | **PASS** |
| **7.2** | English B2 upper-intermediate | English: 78, Calc: 80, Integrity: 100 | CEFR Level `B2` | **PASS** |
| **7.3** | English B1 intermediate placement | English: 60, Calc: 80, Integrity: 100 | CEFR Level `B1` | **PASS** |
| **7.4** | English A2 elementary placement | English: 45, Calc: 80, Integrity: 100 | CEFR Level `A2` | **PASS** |
| **7.5** | English A1 beginner placement | English: 30, Calc: 80, Integrity: 100 | CEFR Level `A1` | **PASS** |
| **7.6** | Calculus prerequisite clearance | Calculus: 65 (>= 60) | Calculus `Cleared` | **PASS** |
| **7.7** | Calculus diagnostic failure | Calculus: 55 (< 60) | Calculus `Failed` | **PASS** |
| **7.8** | Academic Integrity Quiz clearance | Integrity: 85 (>= 80) | Integrity `Cleared` | **PASS** |
| **7.9** | Academic Integrity Quiz failure | Integrity: 75 (< 80) | Integrity `Failed` | **PASS** |
| **7.10** | Complete eligibility clearance | B2 + Calc Cleared + Integrity Cleared | Overall `Eligible` (`true`) | **PASS** |

---

## 3. Teacher Menu Functions Test Matrix (70 Tests)

```mermaid
flowchart TD
    subgraph TeacherMenu["Teacher Menu Functions (70 Tests)"]
        T1["8. Multi-Hour Session Roster (10 tests)"]
        T2["9. Manual Attendance Override (10 tests)"]
        T3["10. Geofence & Status Control (10 tests)"]
        T4["11. At-Risk Attendance Monitor (10 tests)"]
        T5["12. Early Warning Dispatcher (10 tests)"]
        T6["13. Electronic Gradebook Total (10 tests)"]
        T7["14. Attendance CSV Export (10 tests)"]
    end
    TeacherMenu --> TeacherPassed["All 70 Tests Passed (100%)"]
```

### Function 8: Live Multi-Hour Attendance Roster (`generateSessionMultiHourRoster`)
*File Reference:* [`src/utils/menuFunctions.ts#L457-L498`](file:///C:/Users/User/.gemini/antigravity/scratch/kbtu-ums/src/utils/menuFunctions.ts#L457-L498)

| Test ID | Scenario Description | Hourly Records Input | Computed Output | Result |
|---|---|---|---|---|
| **8.1** | Perfect attendance across 3 hours | PRESENT in Hours 1, 2, 3 | `3 / 3 points` | **PASS** |
| **8.2** | Complete absence across 3 hours | No present records | `0 / 3 points` | **PASS** |
| **8.3** | Partial attendance: Hour 1 only | PRESENT in Hour 1 | `1 / 3 points` | **PASS** |
| **8.4** | Partial attendance: Hours 2 & 3 | PRESENT in Hours 2, 3 | `2 / 3 points` | **PASS** |
| **8.5** | Total possible points aggregation | 2 students enrolled | `6 total possible points` | **PASS** |
| **8.6** | Session overall presence rate | 3 earned points out of 6 possible | `50% presence rate` | **PASS** |
| **8.7** | Full group presence rate | 6 earned points out of 6 possible | `100% presence rate` | **PASS** |
| **8.8** | Empty session rate | 0 records | `0% presence rate` | **PASS** |
| **8.9** | Cross-session isolation | Records from another session (ses-7) | Filtered out (`0 points`)| **PASS** |
| **8.10** | Student identity preservation | Full names & IDs mapping | All names accurately mapped | **PASS** |

---

### Function 9: Manual Attendance Override with Audit Logging (`teacherManualAttendanceOverride`)
*File Reference:* [`src/utils/menuFunctions.ts#L513-L538`](file:///C:/Users/User/.gemini/antigravity/scratch/kbtu-ums/src/utils/menuFunctions.ts#L513-L538)

| Test ID | Scenario Description | Override Parameters | Audit Result | Result |
|---|---|---|---|---|
| **9.1** | Manual override for Hour 1 to PRESENT | Teacher: t_issabek, Slot: 1, Valid reason | `PRESENT` audit log created | **PASS** |
| **9.2** | Manual override for Hour 2 to ABSENT | Teacher: t_issabek, Slot: 2, Valid reason | `ABSENT` audit log created | **PASS** |
| **9.3** | Medical excuse override for Hour 3 | Teacher: t_issabek, Slot: 3, Reason: Medical | `EXCUSED` audit log created | **PASS** |
| **9.4** | Empty justification reason rejection | `reason: ""` | Rejected (Mandatory justification) | **PASS** |
| **9.5** | Truncated reason rejection (< 5 chars) | `reason: "ok"` | Rejected (Min 5 chars required) | **PASS** |
| **9.6** | Missing teacher authentication | `teacherUsername: ""` | Rejected (Authentication required) | **PASS** |
| **9.7** | Actor attribution in audit log | `actor: "t_issabek"` | Audit log includes actor ID | **PASS** |
| **9.8** | Precise target slot attribution | `studentId: "s1"`, `hourSlot: 2` | Audit log records slot 2 | **PASS** |
| **9.9** | Audit timestamp verification | Generated timestamp string | Valid ISO timestamp >= 2026 | **PASS** |
| **9.10** | Whitespace trimming in reason | Input with leading/trailing spaces | Cleanly trimmed in audit log | **PASS** |

---

### Function 10: Session Geofence & Status Control (`setSessionGeofenceAndStatus`)
*File Reference:* [`src/utils/menuFunctions.ts#L543-L560`](file:///C:/Users/User/.gemini/antigravity/scratch/kbtu-ums/src/utils/menuFunctions.ts#L543-L560)

| Test ID | Scenario Description | Action & Parameters | Verified State | Result |
|---|---|---|---|---|
| **10.1** | Session opening toggle | Status CLOSED -> TOGGLE | `isOpen: true` | **PASS** |
| **10.2** | Session closing toggle | Status OPEN -> TOGGLE | `isOpen: false` | **PASS** |
| **10.3** | Setting standard 150m radius | Target radius 150m | `allowedRadiusM: 150` | **PASS** |
| **10.4** | Strict classroom radius (50m) | Target radius 50m | `allowedRadiusM: 50` | **PASS** |
| **10.5** | Campus quad wide radius (300m) | Target radius 300m | `allowedRadiusM: 300` | **PASS** |
| **10.6** | Sub-minimum radius rejection (< 20m) | Radius: 10m | Rejected (Limit 20-1000m) | **PASS** |
| **10.7** | Super-maximum radius rejection (> 1000m)| Radius: 1200m | Rejected (Limit 20-1000m) | **PASS** |
| **10.8** | Exact minimum boundary acceptance | Radius: 20m | `allowedRadiusM: 20` | **PASS** |
| **10.9** | Exact maximum boundary acceptance | Radius: 1000m | `allowedRadiusM: 1000` | **PASS** |
| **10.10** | State preservation during radius change | Session CLOSED + set radius 200m | Status remains `CLOSED` | **PASS** |

---

### Function 11: At-Risk Attendance & 80% Threshold Monitoring (`evaluateAtRiskAttendance`)
*File Reference:* [`src/utils/menuFunctions.ts#L565-L585`](file:///C:/Users/User/.gemini/antigravity/scratch/kbtu-ums/src/utils/menuFunctions.ts#L565-L585)

| Test ID | Scenario Description | Attended / Total Possible | At-Risk Status & Recovery Hours | Result |
|---|---|---|---|---|
| **11.1** | High attendance compliance | 9 attended out of 10 | `90%` • `isAtRisk: false` (0 hrs) | **PASS** |
| **11.2** | Exact compliance boundary | 8 attended out of 10 | `80%` • `isAtRisk: false` (0 hrs) | **PASS** |
| **11.3** | Threshold breach detection | 79 attended out of 100 | `79%` • `isAtRisk: true` | **PASS** |
| **11.4** | Half attendance profile | 5 attended out of 10 | `50%` • `isAtRisk: true` | **PASS** |
| **11.5** | Zero attendance profile | 0 attended out of 10 | `0%` • `isAtRisk: true` | **PASS** |
| **11.6** | Recovery hours formula (75% -> 80%) | 12 attended out of 16 | Requires `4 future attended hrs` | **PASS** |
| **11.7** | Recovery hours formula (60% -> 80%) | 6 attended out of 10 | Requires `10 future attended hrs`| **PASS** |
| **11.8** | Zero recovery hours when compliant | 9 attended out of 10 | `0 recovery hours` | **PASS** |
| **11.9** | Zero sessions zero-division handling | 0 attended out of 0 | Safe return `100%`, not at risk | **PASS** |
| **11.10** | Integer percentage rounding | 11 attended out of 15 (73.33%) | Formatted to `73%` | **PASS** |

---

### Function 12: Early Warning Notice Dispatcher (`dispatchEarlyWarningNotice`)
*File Reference:* [`src/utils/menuFunctions.ts#L590-L612`](file:///C:/Users/User/.gemini/antigravity/scratch/kbtu-ums/src/utils/menuFunctions.ts#L590-L612)

| Test ID | Scenario Description | Student Attendance Level | Dispatch Outcome | Result |
|---|---|---|---|---|
| **12.1** | Warning dispatch at 75% attendance | 75% (< 80%) | `dispatched: true` (Contains 75%) | **PASS** |
| **12.2** | Warning dispatch at 60% attendance | 60% (< 80%) | `dispatched: true` | **PASS** |
| **12.3** | Severe warning dispatch at 20% attendance| 20% (< 80%) | `dispatched: true` | **PASS** |
| **12.4** | Suppression for compliant student (80%)| 80% (Compliant) | `dispatched: false` (Suppressed) | **PASS** |
| **12.5** | Suppression for high-attending student | 95% (Compliant) | `dispatched: false` (Suppressed) | **PASS** |
| **12.6** | Student full name inclusion in notice | Target: Saniya Niyazkhan | Contains "Saniya Niyazkhan" | **PASS** |
| **12.7** | Course code inclusion in notice | Target course: BIS201 | Contains "BIS201" | **PASS** |
| **12.8** | Percentage accuracy in message body | Attendance: 73% | Contains "73%" | **PASS** |
| **12.9** | Institutional email routing | Email: `s_niyazkhan@kbtu.kz` | Sent to `s_niyazkhan@kbtu.kz` | **PASS** |
| **12.10** | Academic policy & consultation advice | Verification of warning text | Contains "KBTU academic policy" | **PASS** |

---

### Function 13: Electronic Gradebook Course Total Scoring (`calculateGradebookCourseTotal`)
*File Reference:* [`src/utils/menuFunctions.ts#L624-L640`](file:///C:/Users/User/.gemini/antigravity/scratch/kbtu-ums/src/utils/menuFunctions.ts#L624-L640)

| Test ID | Scenario Description | Components: Labs(20) / Quiz(10) / Proj(30) / Exam(40) | Total Score & Letter Grade | Result |
|---|---|---|---|---|
| **13.1** | Maximum possible score across all items | 20 + 10 + 30 + 40 | `100.0%` • Grade `A` | **PASS** |
| **13.2** | High-level performance profile | 18 + 9 + 28 + 37 | `92.0%` • Grade `A-` | **PASS** |
| **13.3** | Above-average performance profile | 17 + 9 + 25 + 35 | `86.0%` • Grade `B+` | **PASS** |
| **13.4** | Standard passing performance profile | 15 + 8 + 23 + 30 | `76.0%` • Grade `B-` | **PASS** |
| **13.5** | Satisfactory performance profile | 14 + 7 + 20 + 25 | `66.0%` • Grade `C` | **PASS** |
| **13.6** | Minimum passing performance profile | 10 + 5 + 17 + 20 | `52.0%` • Grade `D` | **PASS** |
| **13.7** | Failing cumulative score | 10 + 5 + 15 + 15 | `45.0%` • Grade `F` | **PASS** |
| **13.8** | Labs weight limit breach (> 20) | Labs: 25 | Rejected (`permissible bounds`)| **PASS** |
| **13.9** | Project weight limit breach (> 30) | Project: 35 | Rejected (`permissible bounds`)| **PASS** |
| **13.10** | Negative value input rejection | Labs: -5 | Rejected (`permissible bounds`)| **PASS** |

---

### Function 14: Attendance CSV Report & Export Generator (`generateAttendanceCsvReport`)
*File Reference:* [`src/utils/menuFunctions.ts#L645-L663`](file:///C:/Users/User/.gemini/antigravity/scratch/kbtu-ums/src/utils/menuFunctions.ts#L645-L663)

| Test ID | Scenario Description | Tested Aspect of Export | Expected Output | Result |
|---|---|---|---|---|
| **14.1** | Standard RFC 4180 CSV Header | Verification of header string | `StudentID,StudentName,CourseCode,SessionDate,Hour1,Hour2,Hour3,TotalPoints` | **PASS** |
| **14.2** | Student row count alignment | 2 students in input roster | `rowCount: 2` | **PASS** |
| **14.3** | 3-hour slot column accuracy | Hours: PRESENT, ABSENT, ABSENT | Matches `PRESENT,ABSENT,ABSENT,1` | **PASS** |
| **14.4** | TotalPoints column formatting | Points: 3 and 1 | Ends with `,3` and `,1` | **PASS** |
| **14.5** | Quote escaping for names with commas | Name: `"Issabek, Ainur"` | Wrapped in quotes `"Issabek, Ainur"` | **PASS** |
| **14.6** | Course code parameter propagation | Course: `BIS201` | Rows contain `BIS201` | **PASS** |
| **14.7** | Session date parameter propagation | Date: `2026-11-09` | Rows contain `2026-11-09` | **PASS** |
| **14.8** | Empty roster graceful handling | 0 students | Header only, 0 rows, no error | **PASS** |
| **14.9** | Single student roster | 1 student | Exactly 1 data row | **PASS** |
| **14.10** | Multi-line string format verification | 2 students | Exactly 3 lines (1 header + 2 rows) | **PASS** |

---

## 4. Vitest Execution Log Verification

```text
> vitest run --run

 ✓ src/utils/__tests__/passwordPolicy.test.ts (21 tests) 7ms
 ✓ src/utils/__tests__/geo.test.ts (4 tests) 6ms
 ✓ src/utils/__tests__/accuracy.test.ts (11 tests) 6ms
 ✓ src/utils/__tests__/passwordExpiry.test.ts (6 tests) 5ms
 ✓ src/utils/__tests__/load.test.ts (6 tests) 7ms
 ✓ src/utils/__tests__/acceptance.test.ts (16 tests) 10ms
 ✓ src/utils/__tests__/loginLockout.test.ts (10 tests) 10ms
 ✓ src/utils/__tests__/menuFunctions.test.ts (140 tests) 24ms
 ✓ src/utils/__tests__/rememberDevice.test.ts (9 tests) 334ms
 ✓ src/utils/__tests__/credentials.test.ts (7 tests) 654ms

 Test Files  10 passed (10)
      Tests  230 passed (230)
   Duration  1.05s (menuFunctions: 24ms)
```

---

## 5. Architectural Alignment & Quality Assurance Summary

> [!IMPORTANT]
> All 14 functions strictly comply with:
> 1. **KBTU 3-Hour Lesson Policy:** Each 3-hour session (e.g. BIS201 Monday 16:00–19:00) requires 3 separate hourly marks, summing up to 3 points. Duplicate submissions within the same hour slot are rejected.
> 2. **GPS Geofencing Ground Truth:** Coordinates anchored to KBTU Main Building Hall 301 centroid (`43.255320, 76.943094`, Tole Bi 59) with strict Haversine verification and a standard 150m boundary.
> 3. **Academic Attestation & 80% Rule:** Pre-exam threshold enforces a minimum of 30.0 points out of 60.0 for exam admission; attendance below 80% triggers automated at-risk notices and recovery calculations.
> 4. **NIST SP 800-63B Audit Trail:** Teacher overrides mandate an authentic reason text (min 5 chars) and record immutable audit logs with timestamp and actor attribution.
