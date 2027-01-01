# Smart OPD Flow

**Smart OPD Flow** is an individual product prototype exploring how a hospital can improve outpatient department (OPD) queue visibility and day-to-day patient-flow coordination.

It is designed as a lightweight coordination layer for patients and hospital staff—not as a replacement for a hospital's existing Hospital Information System (HIS).

> **Project status:** Working demonstration prototype. Built for an individual IIIT Nagpur ideathon project and portfolio development. It has not been deployed in a hospital or validated for clinical, privacy, security, or production use.

## Product problem

Patients in busy OPDs may have limited visibility into queue progress and waiting times. Staff may need a clearer shared view of department queues and counter capacity to respond to changing demand.

Smart OPD Flow explores a single interface for patient token issuance, department-level queue visibility, staff queue actions, and a demonstration of patient-inflow forecasting.

## What the prototype demonstrates

### Patient experience
- Patient self-service kiosk flow without requiring an account.
- Department and doctor selection.
- Demo token generation with queue position and estimated waiting time.
- QR code on the landing page that opens the patient registration flow.

### Hospital staff experience
- Admin sign-in flow with five demonstration accounts.
- Department overview with waiting count, current token, estimated wait, and active counters.
- Staff action to call the next token.
- Controls to configure maximum and active counters per department.
- Doctor-wise visit counts and a demo visit register.

### Waiting-area display
- Department-wise now-serving token.
- Number of people waiting.
- Demonstration estimated waiting time.

### Operations and personalisation
- Five admin-workspace colour themes.
- Periodic queue refresh.
- Demo patient-inflow forecast using synthetic sample data.
- Local JSON persistence for prototype queue and visit data.

## Product decisions and scope

- **Patient-first entry:** Patients can request a token without creating an account.
- **Role separation:** Patient registration and hospital administration have distinct entry paths; the display board is available inside the admin workspace.
- **Operational controls:** Staff can call the next token and adjust active counters within the configured maximum.
- **Transparent limitations:** Forecast values are labelled as demonstrations, and the interface warns users not to enter real patient information.
- **Integration direction:** The longer-term concept is to integrate with an existing hospital HIS through an approved integration layer. That integration is not implemented in this prototype.

## Architecture

- **Frontend:** React 18, Vite, CSS, Lucide icons, QRCode React.
- **Backend:** Node.js and Express.
- **Prototype storage:** Local JSON file at `backend/data/store.json`.
- **Forecast demo:** Optional Python script at `ml/prediction.py`, with a backend fallback.
- **API:** Express routes under `/api`; Vite proxies API requests to port 3001.

## Run locally

Requirements: Node.js and npm. Python is optional.

```bash
git clone https://github.com/mr-mrunal/smart-opd-flow-claude-help.git
cd smart-opd-flow-claude-help
npm install
npm run dev
```

Open http://localhost:5173.

Useful scripts:

```bash
npm run frontend
npm run backend
npm run build
npm test
```

## Main API routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/admin/login` | Demonstration admin sign-in |
| POST | `/api/admin/logout` | End demo admin session |
| POST | `/api/tokens` | Issue a demonstration queue token |
| GET | `/api/queue/status` | Read department queue status |
| GET | `/api/doctors` | List demonstration doctors |
| GET | `/api/admin/settings` | Read counter settings (admin session required) |
| POST | `/api/admin/settings` | Save counter settings (admin session required) |
| GET | `/api/admin/history` | Read doctor-wise demonstration visit history (admin session required) |
| POST | `/api/queue/advance` | Call the next token (admin session required) |
| POST | `/api/queue/counters` | Update active counter count (admin session required) |
| POST | `/api/simulate/surge` | Add synthetic arrivals (admin session required) |
| GET | `/api/forecast` | Retrieve the demonstration forecast |

## Known limitations and responsible use

- This is a portfolio/learning prototype, not a hospital-ready system.
- Queue and visit history use local JSON persistence, not a production database.
- Demo admin credentials are hard-coded in the source and are not suitable for real authentication.
- Admin sessions are held in memory and expire when the backend restarts.
- Forecasting uses synthetic sample data. It is not trained or validated on real hospital records.
- SMS/WhatsApp notifications are mocked in the backend terminal; no message is sent.
- Symptom-to-department routing is a small demonstration rule set, not medical triage.
- There is no implemented integration with a hospital HIS/server, identity system, or live bed-management system.
- No security, privacy, load, accessibility, or clinical-safety validation has been completed.

**Do not enter real patient information or use this prototype to make clinical or operational decisions.**

## Next development priorities

1. Run a clean-install smoke test and verify the main patient and admin journeys.
2. Add automated tests for authentication, token generation, queue advancement, and counter settings.
3. Replace demo authentication with secure, role-based identity and session management.
4. Move prototype storage to a database with audit history and data-retention controls.
5. Evaluate accessible kiosk and display-board flows with representative users.
6. Define an approved HIS integration approach with hospital IT stakeholders.
7. Replace synthetic forecasting with approved, anonymised historical data and evaluate forecast error before operational use.
8. Research bed-management needs with hospital staff before defining or building that workflow.

## Portfolio documentation

See [PM Case Study](docs/PM_CASE_STUDY.md) for the problem framing, target users, product scope, key decisions, and limitations.
