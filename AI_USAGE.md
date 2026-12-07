# AI usage

Team 7, KBTU University Management System.

We used AI tools as assistants. Every change was run, tested or read by a team member before it was committed.

## Tools

| AI tool | Used by (GitHub) | Used for | What we checked or changed |
|---|---|---|---|
| Claude Code (Anthropic) | AmirZholdasali | First drafts of the GPS accuracy functions (`src/utils/geo.ts`, `server/src/geo.js`), the campus-network check (`server/src/network.js`), the 300-student load tests, the coordinate-match test, and the API tests. Explaining Haversine, GPS accuracy and git errors. Drafting the README header and this file. | Ran all tests (server tests with PostgreSQL in Docker, client tests with Vitest) and the TypeScript build. Changed the review rule to "distance minus accuracy must reach the radius" so far-away students are not sent to review. Made the server decide from `accuracy` and stop trusting the browser flag `weakSignal` when accuracy is sent. Fixed test data that failed (a student who already had hours 1-3 checked in). Resolved a merge conflict with a teammate's change and re-ran the tests. Wrote the 12-15 m difference between site and database coordinates for two IS202 sessions into the test as a known exception. |
| Claude (Anthropic) | Nurlybay-Mubarak | Login account and password tables (database v4: `user_credentials`, `password_history`, `set_password()`, `login_failed()`, `login_ok()`, tests 28-37), the first version of course registration and attestation (`register_for_course()`, API routes), checking a teammate's pull request #2, the `seed/` folder and the ER diagram in `docs/er-diagram.md`. Explaining SQL, PBKDF2 and Git branches. | I tried to write the account table myself first. Ran all 37 database tests and 48 API tests. Checked that Node.js and the browser make the same PBKDF2 hash. Noticed that names can repeat, so accounts are linked to `student_id` / `teacher_id` with a UNIQUE key. Changed the README example from `require` to `import` because the project uses ES modules. Approved pull request #2 only after the server (65) and website (245) tests and the build passed. Checked the ER diagram against `01_schema.sql` and `06_portal.sql`. |
| ChatGPT Codex | Team (as stated in the group report) | Student workflows and Supabase integration; investigating attendance coverage and proposing display changes; drafting test cases and helping prepare the group report. | Reviewed the linked changes; tested role scope and data persistence; checked figures against the source check-in and session records; verified example cases with automated tests and a Chrome smoke check. |
| Antigravity / Gemini | S1yax | UI scaffolding for Uninet-style pages, Global Search (`TopBar.tsx` + `GET /api/search`), EN/RU/KZ translation keys (`src/utils/i18n.ts`), interactive KBTU Floor Map (`KbtuMapPage.tsx`), Academic Calendar & Final Exam timetable (`AcademicCalendarPage.tsx`), Admin CRUD fallback (`ManagementPage.tsx`), and documentation formatting (`docs/`). | Manually verified all UI screens on Vercel (`kbtu-ums.vercel.app`) and localhost; caught and removed real personal data (`kbtuRealData.json`) from the public repo; corrected weekly class times and teacher-only exam filtering; fixed untranslated Russian strings in GPS check-in; verified 253/253 Vitest unit tests and clean TypeScript builds before every push. |

Teammates who used AI for their own parts should check and correct their rows of this table before the final.

## Known limits of the AI-written parts

- The live phone GPS check has not been done yet. GPS logic is tested with automated tests, not on a real phone at the classroom.
- The campus-network check is off by default (`CAMPUS_SUBNETS` is empty) because the real KBTU network ranges are not known yet. It only flags a check-in for manual review and never rejects it.
- If the browser sends no `accuracy`, the server still uses the old `weakSignal` flag as a fallback.
- The 300-student Vitest test is a simulation of the check-in rules, not a load test of the running server.

## Rules we follow

- No passwords or API keys are put into prompts or into the repository (`.env` files are git-ignored).
- AI output is not committed before someone has run it and can explain it.
