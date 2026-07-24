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
