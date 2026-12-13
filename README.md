# Digital Permit Request System

**Student:** John Loyd A. Solomon  
**Course:** PFEBSIT 002 – Integrative Programming and Technologies 2  
**Project:** Project 32 – Digital Permit Request System  
**Frontend:** Flutter Web  
**Backend:** Node.js + Express REST API  
**Database:** SQLite (relational database for a controlled academic prototype)

## Scope
The prototype covers permit application, validation, review, revision, approval, issuance, use-status monitoring, and expiration. Intended roles are requester/student, reviewer, approving officer, inspector, and administrator.

This is an academic prototype. Use fictional or instructor-approved controlled data only. Do not connect it to production services or real institutional records without written authorization.

## Project structure
- `frontend/` Flutter Web client
- `backend/` REST API, SQLite persistence, authentication, automation and tests
- `documentation/` architecture, security, testing, deployment, UAT and final-report materials
- `Weekly_Evidence/Week_13` through `Week_18/` separate weekly evidence templates
- `scripts/` Windows PowerShell setup, run, test and GitHub publishing scripts

## Prerequisites
- Flutter SDK with web support
- Node.js 20 or newer and npm
- Git
- GitHub CLI (`gh`) only if publishing to GitHub

## Quick start (Windows / VS Code)
1. Extract this folder to a short path, e.g. `C:\Projects\Digital_Permit_Request_System`.
2. Open the extracted folder in VS Code.
3. Run PowerShell as a normal user:
   ```powershell
   Set-ExecutionPolicy -Scope Process Bypass
   .\scripts\setup.ps1
   ```
4. Start the API:
   ```powershell
   .\scripts\run.ps1
   ```
5. In a second terminal, run the Flutter Web app:
   ```powershell
   cd frontend
   flutter run -d chrome
   ```
6. API health: `http://localhost:3000/health`
7. Swagger UI: `http://localhost:3000/docs`

## Demo accounts
The API seeds these local-only demo accounts on first startup:
| Role | Email | Password |
|---|---|---|
| Administrator | `admin@permit.local` | `ChangeMe_Admin123!` |
| Requester | `student@permit.local` | `ChangeMe_Student123!` |
| Reviewer | `reviewer@permit.local` | `ChangeMe_Review123!` |
| Approving Officer | `approver@permit.local` | `ChangeMe_Approve123!` |
| Inspector | `inspector@permit.local` | `ChangeMe_Inspect123!` |

Change all demo passwords before any shared deployment. These credentials are for local controlled demonstration only.

## Backend configuration
Copy `backend/.env.example` to `backend/.env`. Change `JWT_SECRET` to a long random value. The example file is not a production configuration. Never commit `.env`.

## Main API routes
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/permits`
- `POST /api/permits`
- `GET /api/permits/:id`
- `POST /api/permits/:id/review`
- `POST /api/permits/:id/issue`
- `PATCH /api/permits/:id/use-status`
- `GET /api/notifications`
- `GET /api/audit-logs` (administrator/reviewer)

See `backend/docs/openapi.yaml` and `/docs`.

## Testing
```powershell
cd backend
npm test
cd ../frontend
flutter analyze
flutter test
```
Record actual output in the matching weekly evidence report. Do not mark a test as passed unless it was run.

## Weekly Git workflow
Initialize and authenticate once:
```powershell
gh auth login
```
Then use:
```powershell
.\scripts\github-weekly-push.ps1 -Week 13
```
Repeat for each week only after that week's work and evidence are actually complete. The script creates the repository if needed, commits the current staged/unstaged project changes with a week-specific message, and pushes to `main`. It does not fabricate dates or evidence.

## Current verification status
This ZIP is a generated starter implementation and documentation package. Dependencies have not been installed or executed in your computer environment. Run the setup and test commands above and record real results. Project approval, UAT signatures, deployment acceptance, and final technical defense remain instructor/student actions.


## Optional scheduled weekly publishing
After `gh auth login` and a successful manual first push, you can register a local Windows Scheduled Task:
```powershell
.\scripts\install-weekly-task.ps1 -Day Friday -Time 18:00
```
The task runs on this PC, publishes the current week's changes, and advances `scripts/current-week.txt` after a successful push. It will not publish when there are no changes or when authentication/network access fails. Review staged files and evidence before enabling this feature. To remove it:
```powershell
Unregister-ScheduledTask -TaskName DigitalPermitRequestSystemWeeklyPush -Confirm:$false
```
This is local computer automation, not a cloud-side GitHub bot. Your PC must be available and authenticated.
