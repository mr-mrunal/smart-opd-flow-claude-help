# Smart OPD Flow

A demonstration prototype for outpatient department (OPD) queue visibility and patient-flow coordination.

This repository contains the project source archive, `smart-opd-flow-master.zip`. Extract it to access the React/Vite frontend, Express backend, and optional Python forecasting module.

## What the prototype demonstrates

- Patient kiosk flow for requesting a token.
- Department-wise queue status and estimated waiting time.
- Staff dashboard actions to call the next token and adjust active counters.
- A display-board view for waiting areas.
- A demo patient-inflow forecast generated from synthetic sample data.

## Project structure (inside the ZIP)

```
smart-opd-flow-master/
├── backend/       # Express API and in-memory queue
├── frontend/      # React + Vite user interface
├── ml/            # Optional Python forecasting demo
├── package.json   # npm workspaces and run scripts
└── README.md
```

## Run locally

Requirements: Node.js and npm. Python is optional unless you want to run the forecasting script separately.

1. Extract `smart-opd-flow-master.zip`.
2. Open a terminal in the extracted `smart-opd-flow-master` folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the frontend and backend together:

   ```bash
   npm run dev
   ```

5. Open http://localhost:5173.

The Vite development server proxies `/api` requests to the Express API on port 3001.

Optional forecast dependency:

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
| POST | `/api/queue/advance` | Call the next token |
| POST | `/api/queue/counters` | Update active counter count |
| POST | `/api/simulate/surge` | Add synthetic arrivals for demonstration |
| GET | `/api/forecast` | Retrieve the demo forecast |

## Known limitations — read before presenting

- Queue state is stored in backend memory and resets when the backend restarts.
- Forecasting uses synthetic sample data, not real hospital records; it is a demonstration, not a validated prediction model.
- WhatsApp/SMS notifications are mocked in the backend terminal. No real message is sent.
- Symptom-to-department routing is a small demo rule set, not medical triage. Clinical decisions must remain with qualified hospital staff.
- There is no demonstrated integration with a hospital's existing HIS/server, identity system, or live bed-management system.
- This prototype has not been security, privacy, load, or clinical-safety validated.

**Do not enter real patient information or use this prototype to make clinical or operational decisions.** It is intended for learning, portfolio demonstration, and further development only.

## Suggested next engineering milestones

1. Move queue state to a persistent database.
2. Add authentication and role-based permissions for staff.
3. Add validation, audit logs, and tests for queue operations.
4. Replace synthetic forecasting inputs with approved, anonymized historical data and evaluate forecast accuracy.
5. Design and test a secure integration layer for existing hospital systems.
6. Define bed-management workflows with hospital staff before implementing them.
