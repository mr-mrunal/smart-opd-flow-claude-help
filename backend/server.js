// Smart OPD Flow - backend API (in-memory store). Start: `npm run dev -w backend` (port 3001)
const express = require('express');
const cors = require('cors');
const path = require('path');
const { execFile } = require('child_process');

const app = express();
app.use(cors(), express.json());

// ---------- In-memory queue state ----------
const DEPTS = { Medicine: 'M', Orthopedics: 'O', ENT: 'E' };
const MAX_COUNTERS = 3;
const state = {};
for (const [name, prefix] of Object.entries(DEPTS)) {
  state[name] = { prefix, next: 1, serving: null, queue: [], counters: 1, avgConsult: 6, served: 0 };
}
const label = (d, n) => `${state[d].prefix}-${String(n).padStart(3, '0')}`;
// ETA (minutes) for the patient at 1-based position `pos`: rounds of consults across open counters
const eta = (d, pos) => Math.ceil(pos / state[d].counters) * state[d].avgConsult;

// ---------- Mock Twilio (WhatsApp/SMS) ----------
function sendMessage(channel, phone, body) {
  console.log(`\n[MOCK TWILIO | ${channel}] to ${phone}\n   ${body}\n`);
}

// Very small complaint -> department router so patients can type symptoms instead
function routeComplaint(text = '') {
  const t = text.toLowerCase();
  if (/(bone|fracture|joint|knee|back|spine|shoulder|sprain)/.test(t)) return 'Orthopedics';
  if (/(ear|nose|throat|sinus|tonsil|hearing|cold)/.test(t)) return 'ENT';
  return 'Medicine';
}

// Bottleneck level: patients waiting per open counter
function level(s) {
  const load = s.queue.length / s.counters;
  return load > 15 ? 'critical' : load > 8 ? 'warning' : 'normal';
}

// ---------- Routes ----------
// Issue a token + initial ETA + notification
app.post('/api/tokens', (req, res) => {
  let { department, complaint, phone } = req.body;
  if (!department || !state[department]) department = routeComplaint(complaint);
  const s = state[department];
  const num = s.next++;
  const entry = { num, label: label(department, num), phone: phone || null, issuedAt: Date.now() };
  s.queue.push(entry);
  const etaMin = eta(department, s.queue.length);
  if (phone) {
    sendMessage('WhatsApp', phone,
      `Smart OPD Flow: Your token is ${entry.label} (${department}). ${s.queue.length} ahead/incl. you. Estimated wait: ~${etaMin} min.`);
  }
  res.status(201).json({ token: entry.label, department, position: s.queue.length, etaMinutes: etaMin });
});

// Live metrics per department
app.get('/api/queue/status', (req, res) => {
  const out = Object.entries(state).map(([name, s]) => ({
    department: name,
    nowServing: s.serving,
    waiting: s.queue.length,
    avgWaitMinutes: eta(name, s.queue.length + 1), // wait a new arrival would face
    activeCounters: s.counters,
    maxCounters: MAX_COUNTERS,
    served: s.served,
    level: level(s),
    alert: level(s) === 'normal' ? null
      : `${s.queue.length} patients waiting on ${s.counters} counter(s)` +
        (s.counters < MAX_COUNTERS ? ` - open Counter ${s.counters + 1}` : ' - all counters open, escalate'),
  }));
  res.json({ updatedAt: Date.now(), departments: out });
});

// Doctor finishes consultation -> call next token
app.post('/api/queue/advance', (req, res) => {
  const s = state[req.body.department];
  if (!s) return res.status(400).json({ error: 'Unknown department' });
  const next = s.queue.shift();
  if (next) {
    s.serving = next.label; s.served++;
    // Nudge the patient who is now 3rd in line
    const third = s.queue[2];
    if (third && third.phone) sendMessage('SMS', third.phone, `Your token ${third.label} is almost up. Please be near the OPD counter.`);
  } else s.serving = null;
  res.json({ nowServing: s.serving, waiting: s.queue.length });
});

// Open/close a counter (Surge Response)
app.post('/api/queue/counters', (req, res) => {
  const s = state[req.body.department];
  if (!s) return res.status(400).json({ error: 'Unknown department' });
  s.counters = Math.min(MAX_COUNTERS, Math.max(1, Number(req.body.counters) || 1));
  res.json({ activeCounters: s.counters });
});

// Inject a surge of walk-ins (default +30)
app.post('/api/simulate/surge', (req, res) => {
  const { department = 'Medicine', count = 30 } = req.body;
  const s = state[department];
  if (!s) return res.status(400).json({ error: 'Unknown department' });
  for (let i = 0; i < count; i++) s.queue.push({ num: s.next, label: label(department, s.next++), phone: null, issuedAt: Date.now() });
  res.json({ added: count, waiting: s.queue.length, level: level(s) });
});

// Forecast: calls the Python model; falls back to a static profile if python/sklearn is unavailable
app.get('/api/forecast', (req, res) => {
  const script = path.join(__dirname, '..', 'ml', 'prediction.py');
  execFile(process.env.PYTHON || 'python3', [script], (err, stdout) => {
    if (err) return res.json({ source: 'fallback', peaks: { Medicine: { hour: 10, patients: 22 }, Orthopedics: { hour: 11, patients: 12 }, ENT: { hour: 10, patients: 9 } } });
    res.json({ source: 'python', ...JSON.parse(stdout) });
  });
});

app.listen(3001, () => console.log('Smart OPD Flow API on http://localhost:3001'));
