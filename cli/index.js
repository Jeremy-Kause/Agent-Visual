#!/usr/bin/env node
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const activeJsonPath = path.join(process.cwd(), '.agent-flows', 'active.json');

if (!fs.existsSync(activeJsonPath)) {
  console.error("No active flow found. Please run 'Set Active' from the Web UI.");
  process.exit(1);
}

const flow = JSON.parse(fs.readFileSync(activeJsonPath, 'utf8'));
console.log(`Starting flow: ${flow.flowName}`);

const ws = new WebSocket('ws://localhost:4000/telemetry');

ws.on('open', () => {
  console.log('Connected to Visual Orchestrator telemetry.');
  
  // Example telemetry ping
  ws.send(JSON.stringify({
    type: 'status_update',
    agentId: 'system',
    status: 'running',
    message: 'CLI started successfully'
  }));

  // Simulate work completion then exit for now
  setTimeout(() => {
    console.log('Flow finished successfully.');
    process.exit(0);
  }, 2000);
});

ws.on('error', (err) => {
  console.error('Telemetry connection failed. Running completely offline.');
  setTimeout(() => process.exit(0), 1000);
});
