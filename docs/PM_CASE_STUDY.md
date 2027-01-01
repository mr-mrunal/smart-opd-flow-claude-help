# Smart OPD Flow — Product Management Case Study

> **Project type:** Individual product prototype  
> **Context:** IIIT Nagpur ideathon; finalist  
> **Preparation:** One week  
> **Status:** Working demonstration prototype presented to judges  
> **Role:** Product problem framing, solution direction, feature prioritisation, prototype iteration, and presentation  
> **Important:** This is a concept/prototype case study. It is not a live hospital deployment and has no measured clinical or operational impact.

## 1. Problem

Outpatient departments can experience uneven patient arrivals, long or unpredictable waits, and operational pressure across departments. Patients may not know how the queue is progressing, while staff may lack one shared view of queue status and counter availability.

The product opportunity was to explore how a lightweight coordination interface could make the patient queue more visible and give staff simple actions to respond to demand.

## 2. Users and jobs to be done

### Patients
- Request an OPD token without installing an app or creating an account.
- Understand their queue position and a demonstration estimate of waiting time.
- See which token is currently being served.

### Hospital staff and administrators
- View queue pressure across departments.
- Call the next token.
- Adjust active counters within a department's configured capacity.
- Review demonstration visit counts by doctor.

### Waiting-area visitors
- Read department-wise queue information from a shared display board.

These are intended user groups and needs identified during product framing; they have not yet been validated through formal user research.

## 3. Product hypothesis

If patients can obtain a token and see queue progress, and staff can monitor department queues and adjust counter activity, then the product may reduce uncertainty for patients and help staff coordinate routine OPD flow.

This is a hypothesis to test—not a proven outcome.

## 4. Proposed solution

Smart OPD Flow is a demonstration web application with three connected experiences:

1. **Patient kiosk:** select a department and doctor, request a token, and view queue position plus estimated wait.
2. **Admin workspace:** monitor department queues, call the next token, adjust counter capacity, and view doctor-wise demonstration visit history.
3. **Display board:** show now-serving tokens, people waiting, and estimated waiting time by department.

A demo forecast panel illustrates how patient-inflow information could be surfaced to administrators. It currently uses synthetic data and is not an operational prediction model.

## 5. MVP scope and prioritisation

| Priority | Capability | Why it belongs in the prototype |
|---|---|---|
| P0 | Patient token generation | Core entry point to the queue experience |
| P0 | Department queue status | Makes queue progress visible |
| P0 | Admin call-next action | Demonstrates a staff-side queue operation |
| P1 | Counter capacity controls | Explores a simple operational response to queue pressure |
| P1 | Waiting-area display board | Makes queue information visible beyond the admin screen |
| P1 | Doctor-wise demo history | Explores basic operational reporting |
| P2 | Synthetic inflow forecast | Demonstrates a possible future planning aid |
| Later | HIS integration, real notifications, live bed management | Requires hospital stakeholder input, security review, and integration design |

Priorities describe the prototype scope, not a validated roadmap agreed with a hospital.

## 6. Key product decisions

### No-app patient entry
The patient flow is designed as a browser-based kiosk journey. The landing page includes a QR code that opens the patient registration route.

### Separate patient and admin experiences
Patients should not need to navigate an administrative dashboard. Admin functions require a separate sign-in flow.

### Department-level controls
The admin can set maximum and active counter counts per department, with a configured upper limit in the demo.

### Honest estimates
The current waiting-time estimate is a simple calculation based on queue length, active counters, and a fixed average consultation duration. It is not a validated prediction of an individual's wait.

### Integration rather than replacement
The longer-term concept is to sit alongside an existing hospital HIS through an approved integration layer. No real HIS/server integration is implemented in the prototype.

## 7. Prototype and technical implementation

- React and Vite frontend.
- Node.js and Express backend.
- Local JSON persistence for demonstration queue and visit records.
- Five selectable colour themes in the admin workspace.
- Synthetic Python-based forecast with a backend fallback.
- Basic backend test coverage for token and queue operations.

Repository: https://github.com/mr-mrunal/smart-opd-flow-claude-help

## 8. What is demonstrated today

- Patient token request and token confirmation.
- Department queue status and estimated wait display.
- Admin login demonstration.
- Admin queue advancement and counter controls.
- Waiting-area display board.
- Doctor-wise demonstration visit counts.
- Admin theme selection.
- Synthetic forecast display.

The codebase includes a backend test file, but a passing test run and full end-to-end browser QA should be confirmed before describing the product as fully tested.

## 9. Risks and limitations

| Risk | Current status | What would be needed next |
|---|---|---|
| Patient data privacy | No real patient data should be used | Privacy review, data minimisation, access controls, retention policy |
| Authentication | Demo credentials are hard-coded | Secure identity, password handling, role-based permissions |
| Data reliability | Local JSON persistence | Production database, backups, audit logs |
| Forecast accuracy | Synthetic sample data | Approved anonymised data and forecast evaluation |
| Department routing | Small demo rule set | Clinical workflow review; never treat as medical triage |
| HIS integration | Not implemented | Hospital IT discovery, API/interface mapping, security review |
| Bed management | Not implemented | Workflow discovery with hospital staff |
| Operational fit | Not field-tested | Staff and patient usability testing |

## 10. Success metrics to validate in a pilot

These are proposed metrics, not achieved results:

- Median time required for a patient to request a token.
- Percentage of patients who can complete token generation without staff assistance.
- Difference between estimated and actual waiting time.
- Time taken by staff to update queue status or call the next token.
- Queue length and waiting-time distribution by department.
- Admin task completion rate and error rate.
- System availability and API response time under an agreed test load.

A pilot would need baseline measurements, clear definitions, consent and privacy safeguards, and hospital approval before collecting or interpreting these metrics.

## 11. Next steps

1. Complete clean-install and end-to-end smoke testing.
2. Test the patient, admin, and display journeys with representative users.
3. Validate accessibility, responsive layouts, error states, and theme application.
4. Replace demo credentials and local storage before any real-data use.
5. Conduct hospital IT discovery for a possible HIS integration.
6. Validate waiting-time estimation with approved, anonymised historical data.
7. Revisit bed-management scope only after staff workflow research.

## 12. Reflection

The project helped translate a broad hospital operations problem into a focused prototype with distinct patient and staff journeys. The next product challenge is not simply adding more features: it is validating the assumptions with real users, measuring whether the workflow helps, and addressing privacy, security, and integration requirements before any real-world deployment.
