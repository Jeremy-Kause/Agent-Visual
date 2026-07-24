# Flow Orchestration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the Database, API, and UI necessary to save Canvas Flows as templates and compile them to `.agent-flows/active.json` for CLI Agent execution.

**Architecture:** We are building the Hybrid Orchestrator. The database stores `FlowTemplate`s and `sourceUrl`s for tools. The Web App acts as a compiler, turning a saved template into an `active.json` manifest physically located in the user-specified project folder.

**Tech Stack:** Next.js (React), Express (Node.js), Prisma (SQLite).

## Global Constraints
- Use Prisma v5 (do not upgrade to v7).
- Canvas UI components must adhere to the dark mode/glassmorphism aesthetic.
- The `active.json` file must match the spec precisely.

---

### Task 1: Prisma Schema Updates

**Files:**
- Modify: `backend/prisma/schema.prisma`

**Interfaces:**
- Produces: Updated database schema for `RegistryTool` and new `FlowTemplate` model.

- [ ] **Step 1: Modify `schema.prisma`**

Open `backend/prisma/schema.prisma` and update/add:
```prisma
model RegistryTool {
  id        Int      @id @default(autoincrement())
  name      String   @unique
  command   String
  type      String
  sourceUrl String?
  createdAt DateTime @default(now())
}

model FlowTemplate {
  id          String   @id @default(uuid())
  name        String
  description String?
  nodes       String
  edges       String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

- [ ] **Step 2: Run Prisma Migration**

Run: `npx prisma migrate dev --name flow_orchestration` (Run inside the `backend` directory).
Expected: Migration successful and database updated.

- [ ] **Step 3: Commit**

```bash
git add backend/prisma/
git commit -m "feat: add FlowTemplate and sourceUrl to schema"
```

---

### Task 2: Backend API for Flows & Compilation

**Files:**
- Modify: `backend/routes/registry.js`
- Modify: `backend/index.js`
- Create: `backend/routes/flows.js`

**Interfaces:**
- Consumes: DB Schema
- Produces: REST API `POST /api/flows`, `GET /api/flows`, `POST /api/flows/compile`.

- [ ] **Step 1: Update `registry.js`**

Modify `backend/routes/registry.js` POST route to handle `sourceUrl`:
```javascript
router.post('/', async (req, res) => {
  const { name, command, type, sourceUrl } = req.body;
  const tool = await prisma.registryTool.upsert({
    where: { name },
    update: { command, type, sourceUrl },
    create: { name, command, type, sourceUrl }
  });
  res.json(tool);
});
```

- [ ] **Step 2: Create `flows.js` Route**

Create `backend/routes/flows.js`:
```javascript
const express = require('express');
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

// Get all flow templates
router.get('/', async (req, res) => {
  const flows = await prisma.flowTemplate.findMany({ orderBy: { updatedAt: 'desc' } });
  res.json(flows);
});

// Save a flow template
router.post('/', async (req, res) => {
  const { id, name, description, nodes, edges } = req.body;
  
  if (id) {
    const updated = await prisma.flowTemplate.update({
      where: { id },
      data: { name, description, nodes, edges }
    });
    return res.json(updated);
  }
  
  const created = await prisma.flowTemplate.create({
    data: { name, description, nodes, edges }
  });
  res.json(created);
});

// Compile flow to target directory
router.post('/compile', async (req, res) => {
  const { templateId, targetDirectory } = req.body;
  if (!targetDirectory) return res.status(400).json({ error: "targetDirectory is required" });

  try {
    const flow = await prisma.flowTemplate.findUnique({ where: { id: templateId } });
    if (!flow) return res.status(404).json({ error: "Flow not found" });

    const toolsDb = await prisma.registryTool.findMany();
    const parsedNodes = JSON.parse(flow.nodes);
    
    // Extract required tools based on nodes
    const requiredTools = [];
    parsedNodes.forEach(node => {
      if (node.type === 'skillNode' || node.type === 'mcpNode' || node.data?.type === 'skill' || node.data?.type === 'mcp') {
        const toolName = node.data?.label || node.data?.title;
        const dbTool = toolsDb.find(t => t.name === toolName);
        if (dbTool) {
          requiredTools.push({
            type: dbTool.type,
            name: dbTool.name,
            command: dbTool.command,
            sourceUrl: dbTool.sourceUrl || ""
          });
        }
      }
    });

    // Deduplicate tools
    const uniqueTools = Array.from(new Map(requiredTools.map(t => [t.name, t])).values());

    const activeManifest = {
      templateId: flow.id,
      flowName: flow.name,
      description: flow.description || "",
      compiledAt: new Date().toISOString(),
      tools: uniqueTools,
      graph: {
        nodes: parsedNodes,
        edges: JSON.parse(flow.edges)
      }
    };

    const targetPath = path.join(targetDirectory, '.agent-flows');
    if (!fs.existsSync(targetPath)) {
      fs.mkdirSync(targetPath, { recursive: true });
    }

    fs.writeFileSync(path.join(targetPath, 'active.json'), JSON.stringify(activeManifest, null, 2));
    res.json({ success: true, path: path.join(targetPath, 'active.json') });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
```

- [ ] **Step 3: Register `flows.js` in `index.js`**

Modify `backend/index.js` to include the route:
```javascript
const flowsRouter = require('./routes/flows');
app.use('/api/flows', flowsRouter);
```

- [ ] **Step 4: Verify Node API Starts**

Run `node backend/index.js` manually or rely on existing running task. Ensure no crash.

- [ ] **Step 5: Commit**

```bash
git add backend/
git commit -m "feat: add Flow API and Compiler endpoint"
```

---

### Task 3: UI - Add `sourceUrl` to Modals

**Files:**
- Modify: `frontend/src/components/SkillModal.js`
- Modify: `frontend/src/components/McpModal.js`

**Interfaces:**
- Consumes: Updated `/api/registry` POST endpoint.

- [ ] **Step 1: Modify `SkillModal.js`**

Add `const [sourceUrl, setSourceUrl] = useState("");` below `command` state.
In `handleSave`, include `sourceUrl` in the POST body:
`body: JSON.stringify({ name, command, type: "skill", sourceUrl })`
And clear it after save: `setSourceUrl("");`.

In the `tab === "add"` render block, add a new input field:
```javascript
<div>
  <label style={{ display: "block", marginBottom: 7, fontSize: 12, color: "#71717a", fontWeight: 600 }}>Source URL (GitHub Repo)</label>
  <input placeholder="https://github.com/user/repo" value={sourceUrl} onChange={e => setSourceUrl(e.target.value)} style={{ width: "100%", padding: "10px 12px", background: "#09090b", color: "white", border: "1px solid #3f3f46", borderRadius: 8, fontSize: 13, boxSizing: "border-box" }} />
</div>
```

- [ ] **Step 2: Modify `McpModal.js`**

Repeat Step 1 entirely for `McpModal.js`, just change the placeholder to `"e.g. @modelcontextprotocol/server-sqlite"` and the label to `"Source Package / NPX"`.

- [ ] **Step 3: Verify Compilation**
Run `npm run build` in `frontend/`. Expected: success.

- [ ] **Step 4: Commit**
```bash
git add frontend/src/components/SkillModal.js frontend/src/components/McpModal.js
git commit -m "feat: add sourceUrl input to Registry modals"
```

---

### Task 4: UI - Save Flow and Flow Menu (Set Active)

**Files:**
- Modify: `frontend/src/components/Topbar.js`
- Modify: `frontend/src/components/SidebarLeft.js`
- Create: `frontend/src/components/FlowsModal.js`

- [ ] **Step 1: Add "Save Flow" button to `Topbar.js`**

In `Topbar.js`, receive a new prop `onSaveFlow`. Add a button next to the Export button:
```javascript
<button onClick={onSaveFlow} style={{ background: "#3b82f6", color: "#fff", border: "none", padding: "6px 14px", borderRadius: 6, fontSize: 13, fontWeight: 500, cursor: "pointer", marginRight: 8 }}>
  Save Flow
</button>
```

- [ ] **Step 2: Implement Save Logic in `FlowCanvas.js` or `page.js`**

Since `Topbar` is rendered in `page.js`, we need to extract nodes and edges.
In `frontend/src/app/page.js` or wherever the canvas state lives, implement `handleSaveFlow`.
*Correction*: The nodes and edges state live inside `FlowCanvas.js`. We should put the Save Flow button inside `FlowCanvas.js` controls or use a ref to expose it.
Actually, let's just add a floating "Save Flow" button directly inside `FlowCanvas.js` to access the state directly.

In `frontend/src/components/FlowCanvas.js`:
Add a save function:
```javascript
const saveFlow = async () => {
  const name = prompt("Flow Name:");
  if (!name) return;
  const description = prompt("Description:");
  
  await fetch("http://localhost:4000/api/flows", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, description, nodes: JSON.stringify(nodes), edges: JSON.stringify(edges) })
  });
  alert("Flow saved!");
};
```
Render a button absolute positioned at the top right of `FlowCanvas`:
```javascript
<div style={{ position: "absolute", top: 20, right: 20, zIndex: 10 }}>
  <button onClick={saveFlow} style={{ background: "#10b981", color: "#fff", border: "none", padding: "8px 16px", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.3)" }}>
    Save as Template
  </button>
</div>
```

- [ ] **Step 3: Create `FlowsModal.js`**

Create `frontend/src/components/FlowsModal.js` for loading and Setting Active.
```javascript
"use client";
import { useState, useEffect } from "react";

export default function FlowsModal({ onClose }) {
  const [flows, setFlows] = useState([]);

  useEffect(() => {
    fetch("http://localhost:4000/api/flows")
      .then(r => r.json())
      .then(setFlows);
  }, []);

  const handleSetActive = async (id) => {
    const targetDir = prompt("Enter Target Project Directory (absolute path):");
    if (!targetDir) return;
    
    try {
      const res = await fetch("http://localhost:4000/api/flows/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: id, targetDirectory: targetDir })
      });
      const data = await res.json();
      if (data.success) {
        alert("Flow compiled successfully to " + data.path);
        onClose();
      } else {
        alert("Failed: " + data.error);
      }
    } catch (e) {
      alert("Error compiling flow.");
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }} onClick={onClose}>
      <div style={{ background: "#18181b", border: "1px solid #27272a", borderRadius: 14, width: 560, maxHeight: "80vh", padding: 20, overflowY: "auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
          <h2 style={{ color: "#fff", margin: 0, fontSize: 18 }}>Saved Flow Templates</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#71717a", cursor: "pointer" }}>✕</button>
        </div>
        
        {flows.length === 0 ? (
           <p style={{ color: "#a1a1aa" }}>No flows saved yet.</p>
        ) : (
           <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
             {flows.map(f => (
               <div key={f.id} style={{ background: "#09090b", padding: 16, borderRadius: 8, border: "1px solid #27272a", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                 <div>
                   <h3 style={{ margin: "0 0 4px", color: "#fff", fontSize: 15 }}>{f.name}</h3>
                   <p style={{ margin: 0, color: "#a1a1aa", fontSize: 12 }}>{f.description}</p>
                 </div>
                 <button onClick={() => handleSetActive(f.id)} style={{ background: "#3b82f6", color: "#fff", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Set Active</button>
               </div>
             ))}
           </div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Update `SidebarLeft.js` to access FlowsModal**

In `SidebarLeft.js`, add the `FlowsModal` component and hook it to a new sidebar button `icon: "design"`. (You can reuse the design icon or map `design` id to `FlowsModal`).
```javascript
import FlowsModal from "./FlowsModal";

// Add state
const [showFlowsModal, setShowFlowsModal] = useState(false);

// Update button click logic for 'design' tool ID
if (t.id === "design") { setShowFlowsModal(true); return; }

// Add modal render
{showFlowsModal && <FlowsModal onClose={() => setShowFlowsModal(false)} />}
```
Make sure to add `t.id !== "design"` to the popup exclusions.

- [ ] **Step 5: Verify Implementation**
Run `npm run build`. Expected: Pass.

- [ ] **Step 6: Commit**
```bash
git add frontend/
git commit -m "feat: add Flow saving and Flows Manager modal with compilation"
```
