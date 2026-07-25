const express = require('express');
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);

const router = express.Router();
const prisma = new PrismaClient();

async function getLatestCommitHash(repoUrl) {
  try {
    // Use git ls-remote to get the HEAD hash without cloning
    const { stdout } = await execAsync(`git ls-remote "${repoUrl}" HEAD`);
    if (!stdout) return null;
    return stdout.split('\t')[0].trim();
  } catch (e) {
    console.error('Failed to resolve git hash for', repoUrl, e.message);
    return null; // fallback gracefully
  }
}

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
    for (const node of parsedNodes) {
      if (node.type === 'skillNode' || node.type === 'mcpNode' || node.data?.type === 'skill' || node.data?.type === 'mcp') {
        const toolName = node.data?.label || node.data?.title;
        const dbTool = toolsDb.find(t => t.name === toolName);
        if (dbTool) {
          const toolData = {
            type: dbTool.type,
            name: dbTool.name,
            command: dbTool.command,
            sourceUrl: dbTool.sourceUrl || ""
          };
          
          // Resolve commit hash if it's a Git URL
          if (dbTool.sourceUrl && dbTool.sourceUrl.startsWith('http')) {
            const hash = await getLatestCommitHash(dbTool.sourceUrl);
            if (hash) {
              toolData.commitHash = hash;
            }
          }
          
          requiredTools.push(toolData);
        }
      }
    }

    // Deduplicate tools
    const uniqueTools = Array.from(new Map(requiredTools.map(t => [t.name, t])).values());

    const parsedEdges = JSON.parse(flow.edges || '[]');
    
    // Create a map of node connections
    const nodeConnections = {}; // targetId -> array of source Nodes
    for (const edge of parsedEdges) {
      if (!nodeConnections[edge.target]) {
        nodeConnections[edge.target] = [];
      }
      const sourceNode = parsedNodes.find(n => n.id === edge.source);
      if (sourceNode) {
        nodeConnections[edge.target].push(sourceNode);
      }
    }

    const enrichedNodes = parsedNodes.map(node => {
      const enriched = { ...node };
      
      // If it's an agent, attach modifiers
      if (node.type === 'agentNode' || node.type === 'subAgentNode') {
        const modifiers = nodeConnections[node.id] || [];
        enriched.data = { ...enriched.data };
        
        const personas = modifiers.filter(m => m.type === 'personaNode').map(m => m.data.title || m.data.label);
        const apiKeys = modifiers.filter(m => m.type === 'apiNode').map(m => m.data.title || m.data.label);
        const mcpServers = modifiers.filter(m => m.type === 'mcpNode').map(m => m.data.title || m.data.label);
        
        if (personas.length > 0) enriched.data.personas = personas;
        if (apiKeys.length > 0) enriched.data.apiKeys = apiKeys;
        if (mcpServers.length > 0) enriched.data.mcpServers = mcpServers;
      }
      return enriched;
    });

    const activeManifest = {
      templateId: flow.id,
      flowName: flow.name,
      description: flow.description || "",
      compiledAt: new Date().toISOString(),
      tools: uniqueTools,
      graph: {
        nodes: enrichedNodes,
        edges: parsedEdges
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
