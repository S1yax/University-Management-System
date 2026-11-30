# KBTU UMS Project Documentation (Team 39)
**Institution:** Kazakh-British Technical University (KBTU)  
**Faculty:** School of Information Technology and Engineering (SITE)  
**Course:** BIS201 — Basics of Information Systems  
**Team:** Team 39  
**Academic Term:** Fall Semester 2026–2027  

This directory contains the complete technical, analytical, architectural, and operational documentation for the **KBTU University Management System (UMS)** with geofenced attendance verification.

---

## Project Documentation Catalog

| Document | Description | Format |
|---|---|---|
| 🎯 [**Goal and Objectives (goal-and-objectives.md)**](./goal-and-objectives.md) | Problem formulation, attendance compliance rules, project objectives decomposed by stages (FURPS+), and target KPIs. | Markdown / [DOCX](./KBTU_UMS_Goal_and_Objectives.docx) |
| 📊 [**Competitor Analysis (competitor-analysis.md)**](./competitor-analysis.md) | Benchmarking of 5 systems (Legacy WSP, Platonus, Canvas/Moodle, Top Hat, KBTU App), 11-point comparison matrix, and Team 39 advantages. | Markdown / [DOCX](./KBTU_UMS_Competitor_Analysis.docx) |
| 🛡 [**SWOT Analysis (swot-analysis.md)**](./swot-analysis.md) | Matrix of Strengths, Weaknesses, Opportunities, and Threats; strategic TOWS matrix (SO, WO, ST, WT); risk mitigation plan. | Markdown / [DOCX](./KBTU_UMS_SWOT_Analysis.docx) |
| 🔄 [**Use-Case Specifications (use-case.md)**](./use-case.md) | UML 2.5 Use-Case model, Mermaid diagram across 4 roles (Student, Teacher, Manager, Admin), check-in sequence diagram, and detailed flows. | Markdown / [DOCX](./KBTU_UMS_UseCase_Specifications.docx) |
| 🗄 [**Database Schema & ERD (er-diagram.md)**](./er-diagram.md) | Third Normal Form (3NF) relational schema, complete Mermaid ERD, table definitions, unique anti-duplication constraints, and data dictionary. | Markdown / [DOCX](./KBTU_UMS_ERD_Database_Model.docx) |
| 🚀 [**Deployment Guide (deployment.md)**](./deployment.md) | Instructions for local frontend and backend setup, PostgreSQL database configuration, migrations, and cloud hosting on Render / Vercel. | Markdown |
| 🧪 [**Quality Assurance & Verification (qa.md)**](./qa.md) | End-to-end account verification results, live authentication tests, database migration checks, and test coverage metrics. | Markdown |
| 📝 [**Change Log (changed-files.md)**](./changed-files.md) | Audit trail of modified files, components, and security enhancements. | Markdown |
| 📦 [**Complete Project Documentation (All-in-One DOCX)**](./KBTU_UMS_Project_Documentation_Complete.docx) | Single unified Microsoft Word document aggregating all analytical, architectural, and technical specifications. | Microsoft Word (.docx) |

---

## Technical Architecture Overview

* **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, Recharts, W3C Geolocation API.
* **Backend:** Node.js, Express, PostgreSQL 16 / Supabase, connection pooling with `pg-pool`.
* **Mathematical Geofence Engine:** Spherical **Haversine formula** computing great-circle distance with sub-meter numerical precision.
* **Security & Compliance:** **NIST SP 800-63B** compliance, PBKDF2-SHA256 password hashing (210,000 iterations), Role-Based Access Control (RBAC), brute-force account lockouts, and immutable audit logging.
