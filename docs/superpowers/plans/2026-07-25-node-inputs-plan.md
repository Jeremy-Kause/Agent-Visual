# Node Inputs & Connections Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement expandable nodes on the React Flow canvas to allow local configurations, and introduce Smart Universal Ports to visually connect Personas and API Keys to Agents.

**Architecture:** 
1. `FlowCanvas.js` is updated to handle node state (`isExpanded`) and render internal forms for Agent and Skill nodes when expanded.
2. React Flow handles (ports) are slightly repositioned for visual clarity, keeping a single `target` port on the left (Smart Universal Port) and `source` port on the right.
3. Node logic will visually render connected elements (e.g., if a Persona is connected, the Agent node shows it internally).
4. `backend/routes/flows.js` is updated to resolve node connections during `/compile` and embed connected modifiers (Personas/APIs) into the Agent's active config.

**Tech Stack:** React, `@xyflow/react`, Node.js (Express)

## Global Constraints

- Target platform is Windows/Node.js.
- Ensure all file paths handle cross-platform formatting correctly (use `path` module).
- No API keys in source code or `active.json`.
- Must not use `&&` in Windows `child_process.exec` unless using a shell, prefer `execSync` or promise-based `exec` with sequential commands.

---

### Task 1: Expandable Node UI in FlowCanvas

**Files:**
- Modify: `frontend/src/components/FlowCanvas.js`

**Interfaces:**
- Consumes: Existing `data` and `type` from React Flow nodes.
- Produces: Visual expand/collapse functionality within the `FlowNode` component.

- [ ] **Step 1: Add state and button to `FlowNode`**
Update `FlowNode` in `frontend/src/components/FlowCanvas.js` to support an `isExpanded` state. Add a toggle button inside the header.

```javascript
// Add state to FlowNode
const [isExpanded, setIsExpanded] = useState(false);

// Add to the header section (right side):
<button 
  onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
  style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', padding: '0 4px' }}
>
  {isExpanded ? '⌃' : '⌄'}
</button>
```

- [ ] **Step 2: Add Expanded Form UI**
Below the "Status bar", conditionally render an expanded section.

```javascript
      {/* Expanded Content */}
      {isExpanded && (
        <div style={{
          padding: "8px 12px",
          borderTop: "1px solid rgba(255,255,255,0.04)",
          background: "rgba(0,0,0,0.2)",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: "8px"
        }} className="nodrag">
          {type === 'skillNode' && (
            <div>
              <label style={{ fontSize: 9, color: "#a1a1aa", display: "block", marginBottom: 4 }}>Command</label>
              <input 
                type="text" 
                placeholder="e.g. brainstorming" 
                defaultValue={data.command || ""}
                onChange={(e) => { data.command = e.target.value; }}
                style={{ width: "100%", background: "#18181b", border: "1px solid #3f3f46", color: "#fafafa", fontSize: 10, padding: "4px 6px", borderRadius: 4 }}
              />
            </div>
          )}
          {(type === 'agentNode' || type === 'subAgentNode') && (
            <div>
              <label style={{ fontSize: 9, color: "#818cf8", display: "block", marginBottom: 4 }}>Context Limit</label>
              <input 
                type="number" 
                placeholder="10000" 
                defaultValue={data.contextLimit || ""}
                onChange={(e) => { data.contextLimit = e.target.value; }}
                style={{ width: "100%", background: "#18181b", border: "1px solid #3f3f46", color: "#fafafa", fontSize: 10, padding: "4px 6px", borderRadius: 4 }}
              />
            </div>
          )}
        </div>
      )}
```

- [ ] **Step 3: Adjust height calculation**
To make the node grow, change `height: "100%"` in the outer container to `minHeight: 98` or similar, or just allow it to grow automatically by removing fixed heights. Wait, the outer `div` has `height: "100%"`. Change it to `minHeight: "100px"`.

```javascript
      <div style={{
        width: "100%", minHeight: "98px", // Changed from height: "100%"
        // ...
```

- [ ] **Step 4: Commit**
```bash
git add frontend/src/components/FlowCanvas.js
git commit -m "feat(ui): add expandable node UI for local configuration"
```

---

### Task 2: Smart Universal Port Compilation Logic

**Files:**
- Modify: `backend/routes/flows.js`

**Interfaces:**
- Consumes: The `edges` and `nodes` array in `POST /compile`
- Produces: Enriched agent objects in `active.json` containing `connected_personas`, `api_keys`, etc.

- [ ] **Step 1: Extract Edges and Map Connections**
In `backend/routes/flows.js`, inside the `/compile` route, parse edges and nodes to resolve connections before writing `active.json`.

```javascript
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
```

- [ ] **Step 2: Apply Modifiers to Agent Nodes**
When generating the output graph, enrich the agent nodes with their connected modifiers. Add this right before saving `activeManifest`.

```javascript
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
    
    // Update activeManifest to use enrichedNodes instead of parsedNodes
    activeManifest.graph.nodes = enrichedNodes;
```

- [ ] **Step 3: Update `activeManifest.graph.nodes` assignment**
Make sure the `activeManifest` object uses `enrichedNodes`:

```javascript
    const activeManifest = {
      // ...
      graph: {
        nodes: enrichedNodes,
        edges: parsedEdges
      }
    };
```

- [ ] **Step 4: Commit**
```bash
git add backend/routes/flows.js
git commit -m "feat(backend): resolve smart universal port connections during compilation"
```
