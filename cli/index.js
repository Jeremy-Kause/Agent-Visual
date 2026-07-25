#!/usr/bin/env node
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');
const { execSync } = require('child_process');
const os = require('os');

const activeJsonPath = path.join(process.cwd(), '.agent-flows', 'active.json');

if (!fs.existsSync(activeJsonPath)) {
  console.error(`No active flow found at: ${activeJsonPath}. Please run 'Set Active' from the Web UI.`);
  process.exit(1);
}

const flow = JSON.parse(fs.readFileSync(activeJsonPath, 'utf8'));
console.log(`Starting flow: ${flow.flowName}`);

function ensureToolsCached(tools) {
  const cacheBase = path.join(os.homedir(), '.agent-visual', 'skills');
  if (!fs.existsSync(cacheBase)) {
    fs.mkdirSync(cacheBase, { recursive: true });
  }

  tools.forEach(tool => {
    if (!tool.sourceUrl || !tool.sourceUrl.startsWith('http') || !tool.commitHash) {
      return; // Skip if no remote hash
    }

    const toolDir = path.join(cacheBase, tool.name, tool.commitHash);
    
    if (!fs.existsSync(toolDir)) {
      console.log(`Caching ${tool.name} version ${tool.commitHash.substring(0,7)}...`);
      // Create parent dir
      fs.mkdirSync(path.join(cacheBase, tool.name), { recursive: true });
      
      // Clone and checkout
      try {
        execSync(`git clone "${tool.sourceUrl}" "${toolDir}"`, { stdio: 'ignore' });
        execSync(`git checkout "${tool.commitHash}"`, { cwd: toolDir, stdio: 'ignore' });
        console.log(`Successfully cached ${tool.name}`);
      } catch (e) {
        console.error(`Failed to cache ${tool.name}:`, e.message);
      }
    } else {
      console.log(`Tool ${tool.name} (v: ${tool.commitHash.substring(0,7)}) is already cached.`);
    }
  });
}

// Call it immediately after reading flow
ensureToolsCached(flow.tools || []);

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
