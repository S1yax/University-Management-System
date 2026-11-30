# AI usage

Team 39, KBTU University Management System.

We used AI tools as assistants. Every change was run, tested or read by a team member before it was committed.

## Tools

| AI tool | Used by (GitHub) | Used for | What we checked or changed |
|---|---|---|---|
| Claude Code (Anthropic) | AmirZholdasali | First drafts of the GPS accuracy functions (`src/utils/geo.ts`, `server/src/geo.js`), the campus-network check (`server/src/network.js`), the 300-student load tests, the coordinate-match test, and the API tests. Explaining Haversine, GPS accuracy and git errors. Drafting the README header and this file. | Ran all tests (server tests with PostgreSQL in Docker, client tests with Vitest) and the TypeScript build. Changed the review rule to "distance minus accuracy must reach the radius" so far-away students are not sent to review. Made the server decide from `accuracy` and stop trusting the browser flag `weakSignal` when accuracy is sent. Fixed test data that failed (a student who already had hours 1-3 checked in). Resolved a merge conflict with a teammate's change and re-ran the tests. Wrote the 12-15 m difference between site and database coordinates for two IS202 sessions into the test as a known exception. |
| ChatGPT Codex | Team (as stated in the group report) | Student workflows and Supabase integration; investigating attendance coverage and proposing display changes; drafting test cases and helping prepare the group report. | Reviewed the linked changes; tested role scope and data persistence; checked figures against the source check-in and session records; verified example cases with automated tests and a Chrome smoke check. |

Teammates who used AI for their own parts should check and correct their rows of this table before the final.

## Known limits of the AI-written parts

- The live phone GPS check has not been done yet. GPS logic is tested with automated tests, not on a real phone at the classroom.
- The campus-network check is off by default (`CAMPUS_SUBNETS` is empty) because the real KBTU network ranges are not known yet. It only flags a check-in for manual review and never rejects it.
- If the browser sends no `accuracy`, the server still uses the old `weakSignal` flag as a fallback.
- The 300-student Vitest test is a simulation of the check-in rules, not a load test of the running server.

## Rules we follow

- No passwords or API keys are put into prompts or into the repository (`.env` files are git-ignored).
- AI output is not committed before someone has run it and can explain it.
