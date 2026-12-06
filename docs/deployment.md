# Deployment and team access

## Shared Supabase database

Use the direct PostgreSQL connection or the IPv4 session pooler on port 5432. Download the CA from Supabase Database Settings and configure certificate verification in the backend. Apply the files in `database/migrations` in numeric order with `npm run migrate` from `server/`. Run the older reset and seed SQL only against a fresh development database. [Supabase connections](https://supabase.com/docs/guides/database/connecting-to-postgres) · [TLS settings](https://supabase.com/docs/guides/platform/ssl-enforcement)

The portal administrator can manage students, teachers, staff, classrooms, assignments, dated sessions, events and volunteer registrations. Use `scripts/bootstrap.ps1` on Windows to create initial credentials for identities that do not have an account password yet. The script stores new passwords in the local DPAPI vault under `%LOCALAPPDATA%\KBTU UMS`. The bootstrap script preserves existing passwords. The account owner chooses a new password during first sign-in.

### Password links by email

An administrator can email a one-time link instead of handing out an initial password. In **Student Management**, **Teacher Management** or **Staff and Roles**, keep *Email a link so the person sets the password* checked when creating an account, or press **Send password link** on an existing row (also a reset). The person opens the link, sees their username and chooses the password under the normal rules (8–20 characters, letters and digits, history of 3). Nobody else sees that password.

- The link works once and for 30 minutes (`PASSWORD_LINK_MINUTES`). A new link replaces the unused one. Only a SHA-256 hash of the token is stored (`portal_password_links`), and the token sits after `#` in the address, so it does not reach server logs.
- Set `APP_URL=https://<frontend-host>` on Express so the link points to the website. Set `SMTP_URL` (for example `smtps://user:password@smtp.example.com:465`) and `MAIL_FROM`. In production without `SMTP_URL` the server refuses to create a link (503) instead of showing it anywhere else. In development the email is printed in the server console.
- Sending a link, using it and every password set this way are written to the audit log.

Give each authorized participant a separate identity and share initial access with the account holder through an approved private channel. The vault owner can use `scripts/copy-initial-password.ps1 -Username <username>` to pass one initial password through the Windows clipboard. Supabase project access is needed only for team members performing database maintenance.

## HTTPS hosting

Render can host the educational preview as an Express web service and a React static site. Connect the reviewed Git branch in Render. Read the current free service limits before choosing a plan. [Express on Render](https://render.com/docs/deploy-node-express-app) · [Static sites](https://render.com/docs/static-sites) · [Free service limits](https://render.com/docs/free)

| Service | Setting | Value |
| --- | --- | --- |
| Express | Root directory | `server` |
| Express | Build command | `npm ci` |
| Express | Start command | `npm start` |
| Express | Health check | `/api/health` |
| React | Build command | `npm ci && npm run build` |
| React | Publish directory | `dist` |
| React | Public build variable | `VITE_API_URL=https://<backend-host>/api` |

Set `NODE_ENV=production`, `SHOW_DEMO_ACCOUNTS=false`, `ALLOW_DEMO_TIME=false`, and `CORS_ORIGIN=https://<frontend-host>` on Express. Set `CURRENT_SEMESTER` for the active term. Configure `DATABASE_URL` without SSL query options and supply the certificate PEM via `SUPABASE_CA_CERT`, or use the separate connection variables in `server/.env.example`. Store database connection settings in the backend's environment. [Render environment variables](https://render.com/docs/configure-environment-variables)

Before a public launch, configure a limited Postgres runtime account with access to the university tables, views, functions and sequences. Enable the required RLS policies for that account. The migration account retains schema ownership. Local integration uses the existing owner account and a verified TLS connection.

Use the same HTTPS site from both devices. A student must grant location permission and check in during an actual lesson from the assigned classroom. The teacher should see the record on the next refresh. The main workspace refreshes every five seconds while the tab is visible and on focus.

## Private classroom demonstration

Use a separate seeded database or schema and a private deployment. Set `SHOW_DEMO_ACCOUNTS=true` and `ALLOW_DEMO_TIME=true` on a development backend and `VITE_SHOW_DEMO_ACCOUNTS=true` on the frontend. The picker fills usernames. Each account uses a provisioned password.

1. In Teacher **Gradebook**, select a course and save test points. In another browser profile, open the student's **Attestation** and **Transcript**.
2. Use a fresh test student to make a registration. Approve it in **Enrollments** with an admin or manager account and check the teacher's roster.
3. In **Live Attendance**, select the relevant session and open its check-in window. Submit a check-in or manual review as an approved student. Check the teacher's session and the manager's attendance report.
4. Reload, sign out, and sign back in. The academic records should remain available.

## Backup and recovery

The repository contains an [encrypted backup workflow](../.github/workflows/database-backup.yml). It exports the full university application schema, including the academic and portal tables for all roles. The archive excludes active session rows. Supabase-managed schemas and external storage are outside this application backup. Hosted backups and retention depend on the project's plan. [Supabase backups](https://supabase.com/docs/guides/platform/backups)

Configure the workflow's repository secrets and keep its encryption key in the team password manager. Set the repository variable `UMS_BACKUPS_ENABLED=true` when ready. Run the workflow manually and confirm the expected table inventory. The workflow encrypts the archive, verifies decryption and retains the encrypted artifact for 14 days.

Run a recovery drill with `server/scripts/restore-drill.sh`. It never touches the real database: it restores into a new throwaway database, runs the migrations on it, prints the row counts, starts the API against the copy and checks `/api/health`, then deletes the copy (`--keep` keeps it).

```bash
cd server
./scripts/restore-drill.sh --from-current                       # dump the configured database and restore the copy; counts must match
BACKUP_KEY=... ./scripts/restore-drill.sh university.dump.gpg   # an archive from the backup workflow
```

To restore by hand: `createdb <test-database>`, then `psql -d <test-database> -c 'DROP SCHEMA public'` (the archive creates the schema itself, and `--exit-on-error` stops on "schema public already exists"), then `pg_restore --no-owner --no-acl --exit-on-error -d <test-database> university.dump` and `npm run migrate` against it.

A local drill passed on 06.12.2026 (PostgreSQL 16): all 14 university tables were in the archive, the restore took about 1 second, every row count matched the source, and the API answered on the copy. The scheduled run of the hosted workflow and a drill with a hosted archive still need the repository secrets.
