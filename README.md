# Smart OPD Flow

A demonstration prototype for outpatient department (OPD) queue visibility and patient-flow coordination.

The repository now contains the source code in normal folders, plus the original ZIP archive for reference.

## What the prototype demonstrates

- Patient kiosk flow for requesting a token.
- Department-wise queue status and estimated waiting time.
- Staff dashboard actions to call the next token and adjust active counters.
- A display-board view for waiting areas.
- A demo patient-inflow forecast generated from synthetic sample data.

## Project structure

```
smart-opd-flow/
├── backend/                 # Express API and in-memory queue
│   ├── package.json
│   └── server.js
├── frontend/                # React + Vite user interface
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── ml/
│   └── prediction.py        # Optional Python forecasting demo
├── package.json             # npm workspaces and root scripts
├── .gitignore
└── smart-opd-flow-master.zip # Original source archive
```

## Run locally

Requirements: Node.js and npm. Python is optional; the API has a fallback forecast if Python is unavailable.

1. Clone the repository:

   ```bash
   git clone https://github.com/mr-mrunal/smart-opd-flow-claude-help.git
   cd smart-opd-flow-claude-help
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the frontend and backend together:

   ```bash
   npm run dev
   ```

4. Open http://localhost:5173.

The Vite development server proxies `/api` requests to the Express API on port 3001. You can also run either part separately with `npm run backend` or `npm run frontend`.

To check the production frontend bundle:

```bash
npm run build
```

Optional Python forecast dependency:

```bash
pip install scikit-learn numpy
python ml/prediction.py
```

The Python script uses synthetic data and includes a fallback if scikit-learn is not installed.

## Main API routes

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/tokens` | Issue a demo queue token |
| GET | `/api/queue/status` | Read department queue status |
| GET | `/api/doctors` | List demo doctors by department |
| GET | `/api/admin/settings` | Read department counter settings (admin auth required) |
| POST | `/api/admin/settings` | Save department counter settings (admin auth required) |
| GET | `/api/admin/history` | Read doctor-wise demo visit history (admin auth required) |
| POST | `/api/queue/advance` | Call the next token |
| POST | `/api/queue/counters` | Update active counter count |
| POST | `/api/simulate/surge` | Add synthetic arrivals for demonstration |
| GET | `/api/forecast` | Retrieve the demo forecast |

## Known limitations — read before presenting

- Demo queue state and visit history are persisted to a local JSON file (`backend/data/store.json`). This is prototype-only persistence, not a database; do not store real patient data. Admin login sessions are held in memory and expire when the backend restarts.
- Forecasting uses synthetic sample data, not real hospital records; it is a demonstration, not a validated prediction model.
- WhatsApp/SMS notifications are mocked in the backend terminal. No real message is sent.
- Symptom-to-department routing is a small demo rule set, not medical triage. Clinical decisions must remain with qualified hospital staff.
- There is no demonstrated integration with a hospital's existing HIS/server, identity system, or live bed-management system.
- This prototype has not been security, privacy, load, or clinical-safety validated.

**Do not enter real patient information or use this prototype to make clinical or operational decisions.** It is intended for learning, portfolio demonstration, and further development only.

## Suggested next engineering milestones

1. Install and run the project on a clean machine; resolve any environment-specific issues.
2. Move queue state to a persistent database.
3. Add authentication and role-based permissions for staff.
4. Add validation, audit logs, and automated tests for queue operations.
5. Replace synthetic forecasting inputs with approved, anonymized historical data and evaluate forecast accuracy.
6. Design and test a secure integration layer for existing hospital systems.
7. Define bed-management workflows with hospital staff before implementing them.
