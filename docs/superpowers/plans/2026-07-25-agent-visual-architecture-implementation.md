# Agent Visual Architecture Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement Prisma + PostgreSQL storage for API Keys and Tool Registry, build the CLI Agent Runner, and integrate the Telemetry Interceptor Hook.

**Architecture:** Node.js Express backend serving a React (Next.js) frontend. Database managed by Prisma. A secondary CLI entry point (`agent-visual run`) acts as the agent process that executes in a workspace, bypassing Node.js for heavy workloads but sending telemetry to the Visual Server via WebSockets.

**Tech Stack:** Node.js, Express, Socket.io, Prisma, PostgreSQL, React (Next.js).

## Global Constraints

- Prisma schema must enforce required fields correctly.
- CLI code must be standalone and invokeable.
- WebSocket must be non-blocking in the CLI tool.

---

### Task 1: Setup Prisma & Database

**Files:**
- Create: `backend/prisma/schema.prisma`
- Modify: `backend/package.json`
- Modify: `backend/.env`

**Interfaces:**
- Produces: `ApiKey` table (id, provider, apiKey, createdAt) and `RegistryTool` table (id, name, command, type, createdAt).

- [ ] **Step 1: Install Prisma dependencies**
```bash
npm install prisma --save-dev --prefix backend
npm install @prisma/client --prefix backend
```

- [ ] **Step 2: Initialize Prisma schema**
```bash
npx prisma init --prefix backend
```

- [ ] **Step 3: Define schema in `backend/prisma/schema.prisma`**
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model ApiKey {
  id        String   @id @default(uuid())
  provider  String   @unique
  key_value String
  createdAt DateTime @default(now())
}

model RegistryTool {
  id        String   @id @default(uuid())
  name      String   @unique
  command   String
  type      String   // "mcp" or "skill"
  createdAt DateTime @default(now())
}
```

- [ ] **Step 4: Configure environment variable**
Update `backend/.env` to point to a local PostgreSQL instance (assume standard local setup).
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/agent_visual?schema=public"
```

- [ ] **Step 5: Run Prisma Migrate**
```bash
npx prisma migrate dev --name init --prefix backend
```

- [ ] **Step 6: Commit**
```bash
git add backend/prisma backend/package.json backend/package-lock.json backend/.env
git commit -m "feat: setup prisma and postgres database schema"
```

---

### Task 2: Backend CRUD API for API Keys & Registry

**Files:**
- Modify: `backend/index.js`
- Create: `backend/routes/apiKeys.js`
- Create: `backend/routes/registry.js`

**Interfaces:**
- Produces: REST endpoints `GET /api/keys`, `POST /api/keys`, `GET /api/registry`, `POST /api/registry`

- [ ] **Step 1: Write `backend/routes/apiKeys.js`**
```javascript
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  const keys = await prisma.apiKey.findMany();
  res.json(keys);
});

router.post('/', async (req, res) => {
  const { provider, key_value } = req.body;
  const key = await prisma.apiKey.upsert({
    where: { provider },
    update: { key_value },
    create: { provider, key_value }
  });
  res.json(key);
});

module.exports = router;
```

- [ ] **Step 2: Write `backend/routes/registry.js`**
```javascript
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  const tools = await prisma.registryTool.findMany();
  res.json(tools);
});

router.post('/', async (req, res) => {
  const { name, command, type } = req.body;
  const tool = await prisma.registryTool.upsert({
    where: { name },
    update: { command, type },
    create: { name, command, type }
  });
  res.json(tool);
});

module.exports = router;
```

- [ ] **Step 3: Register routes in `backend/index.js`**
```javascript
// Add below app.use(express.json());
const apiKeysRouter = require('./routes/apiKeys');
const registryRouter = require('./routes/registry');
app.use('/api/keys', apiKeysRouter);
app.use('/api/registry', registryRouter);
```

- [ ] **Step 4: Verify routes (manual test via curl)**
```bash
curl -X POST -H "Content-Type: application/json" -d "{\"provider\": \"openai\", \"key_value\": \"sk-test123\"}" http://localhost:4000/api/keys
```

- [ ] **Step 5: Commit**
```bash
git add backend/routes backend/index.js
git commit -m "feat: add api key and registry rest endpoints"
```

---

### Task 3: CLI Runner (agent-visual run)

**Files:**
- Create: `cli/index.js`
- Create: `cli/package.json`

**Interfaces:**
- Produces: CLI binary executable `agent-visual` that connects to WS and sends dummy events.

- [ ] **Step 1: Setup CLI package**
```bash
mkdir cli
cd cli
npm init -y
npm install socket.io-client axios
```

- [ ] **Step 2: Update `cli/package.json` bin field**
Modify `cli/package.json` to include `"bin": { "agent-visual": "./index.js" }`.

- [ ] **Step 3: Write `cli/index.js` (CLI Runner & Interceptor stub)**
```javascript
#!/usr/bin/env node
const { io } = require('socket.io-client');
const axios = require('axios');
const path = require('path');

const SERVER_URL = 'http://localhost:4000';
const socket = io(SERVER_URL);

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (command === 'run') {
    const cwd = process.cwd();
    const projectName = path.basename(cwd);
    
    console.log(`Starting Agent Visual in workspace: ${projectName}`);
    
    // Simulate Interceptor Hook fetching config
    const { data: keys } = await axios.get(`${SERVER_URL}/api/keys`);
    console.log(`Fetched ${keys.length} API Keys.`);

    // Send start telemetry
    socket.emit('agent_update', {
      agent_id: '#MA',
      status: 'running',
      message: `Running agent in ${projectName}`,
      timestamp: new Date().toISOString()
    });

    // Dummy task
    setTimeout(() => {
      socket.emit('agent_update', {
        agent_id: '#MA',
        status: 'done',
        message: 'Task completed',
        timestamp: new Date().toISOString()
      });
      console.log('Task complete. Exiting.');
      process.exit(0);
    }, 3000);
  } else {
    console.log("Usage: agent-visual run");
    process.exit(1);
  }
}

socket.on('connect', () => {
  main().catch(err => {
    console.error(err);
    process.exit(1);
  });
});
```

- [ ] **Step 4: Make executable and link**
```bash
chmod +x cli/index.js
cd cli && npm link
```

- [ ] **Step 5: Commit**
```bash
git add cli
git commit -m "feat: create agent-visual cli runner with telemetry hook"
```

---

### Task 4: Next.js Settings UI (API Keys)

**Files:**
- Modify: `frontend/src/app/page.js`
- Create: `frontend/src/components/SettingsPanel.js`

**Interfaces:**
- Consumes: REST endpoint `/api/keys`

- [ ] **Step 1: Write `SettingsPanel.js`**
```javascript
"use client";
import { useState, useEffect } from "react";

export default function SettingsPanel() {
  const [keys, setKeys] = useState([]);
  const [provider, setProvider] = useState("");
  const [keyValue, setKeyValue] = useState("");

  const fetchKeys = async () => {
    const res = await fetch("http://localhost:4000/api/keys");
    const data = await res.json();
    setKeys(data);
  };

  useEffect(() => { fetchKeys(); }, []);

  const handleSave = async () => {
    await fetch("http://localhost:4000/api/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider, key_value: keyValue })
    });
    setProvider("");
    setKeyValue("");
    fetchKeys();
  };

  return (
    <div style={{ position: "fixed", top: 52, left: 68, right: 0, bottom: 0, padding: 32, background: "#09090b", color: "#fff", zIndex: 10 }}>
      <h2>API Keys</h2>
      <div style={{ marginBottom: 20 }}>
        <input placeholder="Provider (e.g. openai)" value={provider} onChange={e => setProvider(e.target.value)} style={{ padding: 8, marginRight: 8, background: "#18181b", color: "white", border: "1px solid #3f3f46" }} />
        <input placeholder="API Key" value={keyValue} onChange={e => setKeyValue(e.target.value)} style={{ padding: 8, marginRight: 8, background: "#18181b", color: "white", border: "1px solid #3f3f46" }} />
        <button onClick={handleSave} style={{ padding: "8px 16px", background: "#3b82f6", color: "white", border: "none", cursor: "pointer" }}>Save</button>
      </div>
      <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: "1px solid #3f3f46" }}><th>Provider</th><th>Key (Masked)</th></tr>
        </thead>
        <tbody>
          {keys.map(k => (
            <tr key={k.id} style={{ borderBottom: "1px solid #27272a" }}>
              <td style={{ padding: 8 }}>{k.provider}</td>
              <td style={{ padding: 8 }}>{k.key_value.slice(0, 4)}...</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 2: Update `page.js` to conditionally render Settings**
```javascript
import { useState } from "react";
import Topbar from "../components/Topbar";
import SidebarLeft from "../components/SidebarLeft";
import FlowCanvas from "../components/FlowCanvas";
import LogViewer from "../components/LogViewer";
import SettingsPanel from "../components/SettingsPanel"; // NEW

export default function Home() {
  const [activeTool, setActiveTool] = useState(null);
  const [activeTab, setActiveTab] = useState("Canvas");

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden" }}>
      <Topbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <SidebarLeft activeTool={activeTool} onToolSelect={setActiveTool} />
      
      {activeTab === "Canvas" && <FlowCanvas />}
      {activeTab === "Logs" && <LogViewer />}
      {activeTab === "Settings" && <SettingsPanel />} {/* NEW */}
    </div>
  );
}
```

- [ ] **Step 3: Update `Topbar.js` to include Settings Tab**
Modify `frontend/src/components/Topbar.js` to include a "Settings" option in the map array.
```javascript
const TABS = ["Canvas", "Design", "Persona", "Logs", "Settings"];
```

- [ ] **Step 4: Commit**
```bash
git add frontend/src/app/page.js frontend/src/components/SettingsPanel.js frontend/src/components/Topbar.js
git commit -m "feat: add settings ui for managing api keys"
```
