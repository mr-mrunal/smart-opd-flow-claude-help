const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const baseUrl = 'http://127.0.0.1:3017';
let server;
let tempDir;

before(async () => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'smart-opd-test-'));
  server = spawn(process.execPath, ['backend/server.js'], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      PORT: '3017',
      OPD_DATA_FILE: path.join(tempDir, 'store.json')
    },
    stdio: 'ignore'
  });

  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error('Backend exited before becoming ready.');
    try {
      const response = await fetch(`${baseUrl}/api/queue/status`);
      if (response.ok) return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  throw new Error('Backend did not become ready within 10 seconds.');
});

after(async () => {
  if (server && server.exitCode === null) {
    server.kill('SIGTERM');
    await Promise.race([once(server, 'exit'), new Promise(resolve => setTimeout(resolve, 2000))]);
  }
  if (tempDir) fs.rmSync(tempDir, { recursive: true, force: true });
});

test('OPD token, queue operations, surge response and forecast API', async () => {
  let response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });

  response = await fetch(`${baseUrl}/api/queue/status`);
  assert.equal(response.status, 200);
  let status = await response.json();
  assert.deepEqual(status.departments.map(d => d.department), ['Medicine', 'Orthopedics', 'ENT']);

  response = await fetch(`${baseUrl}/api/tokens`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ department: 'Medicine' })
  });
  assert.equal(response.status, 201);
  const token = await response.json();
  assert.equal(token.token, 'M-001');
  assert.equal(token.department, 'Medicine');
  assert.equal(token.position, 1);
  assert.ok(token.etaMinutes > 0);

  response = await fetch(`${baseUrl}/api/tokens`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ complaint: 'knee pain' })
  });
  assert.equal(response.status, 201);
  assert.equal((await response.json()).department, 'Orthopedics');

  response = await fetch(`${baseUrl}/api/queue/advance`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ department: 'Medicine' })
  });
  assert.equal(response.status, 401, 'queue actions must require an admin session');

  response = await fetch(`${baseUrl}/api/admin/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'admin01', password: 'Care@101' })
  });
  assert.equal(response.status, 200);
  const session = await response.json();
  const authHeaders = { 'content-type': 'application/json', authorization: `Bearer ${session.token}` };

  response = await fetch(`${baseUrl}/api/queue/advance`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ department: 'Medicine' })
  });
  assert.equal(response.status, 200);
  const advanced = await response.json();
  assert.equal(advanced.nowServing, 'M-001');
  assert.equal(advanced.waiting, 0);

  response = await fetch(`${baseUrl}/api/queue/counters`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ department: 'Medicine', counters: 2 })
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).activeCounters, 2);

  response = await fetch(`${baseUrl}/api/simulate/surge`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ department: 'Medicine', count: 30 })
  });
  assert.equal(response.status, 200);
  const surge = await response.json();
  assert.equal(surge.added, 30);
  assert.equal(surge.waiting, 30);
  assert.equal(surge.level, 'warning');

  response = await fetch(`${baseUrl}/api/queue/status`);
  status = await response.json();
  const medicine = status.departments.find(d => d.department === 'Medicine');
  assert.equal(medicine.waiting, 30);
  assert.equal(medicine.activeCounters, 2);
  assert.equal(medicine.level, 'warning');

  response = await fetch(`${baseUrl}/api/forecast`);
  assert.equal(response.status, 200);
  const forecast = await response.json();
  assert.ok(forecast.peaks?.Medicine);
  assert.ok(forecast.peaks?.Orthopedics);
  assert.ok(forecast.peaks?.ENT);

  response = await fetch(`${baseUrl}/api/queue/advance`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ department: 'Unknown' })
  });
  assert.equal(response.status, 400);

  response = await fetch(`${baseUrl}/api/admin/logout`, {
    method: 'POST',
    headers: authHeaders
  });
  assert.equal(response.status, 200);

  response = await fetch(`${baseUrl}/api/admin/settings`, {
    headers: { authorization: `Bearer ${session.token}` }
  });
  assert.equal(response.status, 401, 'logged-out session must no longer be accepted');
});
