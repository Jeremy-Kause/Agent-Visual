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
