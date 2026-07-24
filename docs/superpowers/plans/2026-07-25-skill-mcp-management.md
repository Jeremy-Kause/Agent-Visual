# Skill and MCP Management Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement isolated management modals for Skills and MCP Servers and allow them to be dropped onto the visual canvas.

**Architecture:** We use existing `/api/registry` backend endpoints to save/load config. `SidebarLeft` controls modal visibility. `FlowCanvas` is updated to accept object payloads to render specific node names.

**Tech Stack:** React, Next.js, standard fetch.

## Global Constraints

- Must follow the minimal UI aesthetics (glassmorphism/dark mode) seen in ApiKeyModal.
- Canvas nodes must remain 172x76px.
- Use native fetch API.

---

### Task 1: Create Management Modals & Sidebar Integration

**Files:**
- Create: `frontend/src/components/SkillModal.js`
- Create: `frontend/src/components/McpModal.js`
- Modify: `frontend/src/components/SidebarLeft.js`

**Interfaces:**
- Consumes: REST API `GET /api/registry`, `POST /api/registry`
- Produces: UI overlays for managing and injecting Skills/MCPs.

- [ ] **Step 1: Write `SkillModal.js`**

```javascript
"use client";
import { useState, useEffect } from "react";

export default function SkillModal({ onClose }) {
  const [skills, setSkills] = useState([]);
  const [tab, setTab] = useState("list");
  const [name, setName] = useState("");
  const [command, setCommand] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchSkills = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/registry");
      const data = await res.json();
      setSkills(data.filter(t => t.type === "skill"));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => { fetchSkills(); }, []);

  const handleSave = async () => {
    if (!name || !command) return;
    setSaving(true);
    await fetch("http://localhost:4000/api/registry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, command, type: "skill" })
    });
    setSaving(false);
    setName("");
    setCommand("");
    setTab("list");
    fetchSkills();
  };

  const handleAddToCanvas = (skill) => {
    if (typeof window !== "undefined" && window.__flowAddNode) {
      window.__flowAddNode({ type: "skill", name: skill.name, command: skill.command });
      onClose();
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }} onClick={onClose}>
      <div style={{ background: "#18181b", border: "1px solid #27272a", borderRadius: 14, width: 460, maxHeight: "80vh", display: "flex", flexDirection: "column", boxShadow: "0 32px 64px rgba(0,0,0,0.7)" }} onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div style={{ padding: "18px 20px 0", borderBottom: "1px solid #27272a" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#fafafa" }}>Skill Manager</h3>
            <button onClick={onClose} style={{ background: "none", border: "none", color: "#71717a", cursor: "pointer", padding: 4 }}>✕</button>
          </div>
          <div style={{ display: "flex", gap: 0 }}>
            {["list", "add"].map(t => (
              <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 16px", background: "none", color: tab === t ? "#fafafa" : "#71717a", border: "none", borderBottom: tab === t ? "2px solid #f8fafc" : "2px solid transparent", cursor: "pointer", fontWeight: tab === t ? 600 : 400 }}>
                {t === "list" ? "Configured Skills" : "+ Add New"}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
          {tab === "list" && (
            <div>
              {skills.length === 0 ? (
                <div style={{ textAlign: "center", color: "#52525b", padding: "32px 0", fontSize: 13 }}>No Skills configured.</div>
              ) : (
                skills.map(k => (
                  <div key={k.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 10px", borderBottom: "1px solid #27272a" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: "#fafafa" }}>{k.name}</div>
                      <div style={{ fontSize: 12, color: "#52525b", fontFamily: "monospace", marginTop: 2 }}>{k.command.slice(0,25)}{k.command.length > 25 ? '...' : ''}</div>
                    </div>
                    <button onClick={() => handleAddToCanvas(k)} style={{ background: "#3b82f6", color: "#fff", border: "none", padding: "4px 8px", borderRadius: 6, cursor: "pointer", fontSize: 11 }}>+ Add to Canvas</button>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "add" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ display: "block", marginBottom: 7, fontSize: 12, color: "#71717a", fontWeight: 600 }}>Skill Name</label>
                <input placeholder="e.g. Brainstorming" value={name} onChange={e => setName(e.target.value)} style={{ width: "100%", padding: "10px 12px", background: "#09090b", color: "white", border: "1px solid #3f3f46", borderRadius: 8, fontSize: 13, boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: 7, fontSize: 12, color: "#71717a", fontWeight: 600 }}>Command / Path</label>
                <input placeholder="superpowers:brainstorming" value={command} onChange={e => setCommand(e.target.value)} style={{ width: "100%", padding: "10px 12px", background: "#09090b", color: "white", border: "1px solid #3f3f46", borderRadius: 8, fontSize: 13, boxSizing: "border-box" }} />
              </div>
              <button onClick={handleSave} disabled={saving} style={{ padding: "11px 0", background: "#f8fafc", color: "#09090b", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                {saving ? "Saving..." : "Save Skill"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Write `McpModal.js`**

(Code is almost identical to `SkillModal.js`, just replacing "Skill" with "MCP Server", filtering by `type === "mcp"`, and saving with `type: "mcp"`).

```javascript
"use client";
import { useState, useEffect } from "react";

export default function McpModal({ onClose }) {
  const [mcps, setMcps] = useState([]);
  const [tab, setTab] = useState("list");
  const [name, setName] = useState("");
  const [command, setCommand] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchMcps = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/registry");
      const data = await res.json();
      setMcps(data.filter(t => t.type === "mcp"));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => { fetchMcps(); }, []);

  const handleSave = async () => {
    if (!name || !command) return;
    setSaving(true);
    await fetch("http://localhost:4000/api/registry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, command, type: "mcp" })
    });
    setSaving(false);
    setName("");
    setCommand("");
    setTab("list");
    fetchMcps();
  };

  const handleAddToCanvas = (mcp) => {
    if (typeof window !== "undefined" && window.__flowAddNode) {
      window.__flowAddNode({ type: "mcp", name: mcp.name, command: mcp.command });
      onClose();
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }} onClick={onClose}>
      <div style={{ background: "#18181b", border: "1px solid #27272a", borderRadius: 14, width: 460, maxHeight: "80vh", display: "flex", flexDirection: "column", boxShadow: "0 32px 64px rgba(0,0,0,0.7)" }} onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div style={{ padding: "18px 20px 0", borderBottom: "1px solid #27272a" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#fafafa" }}>MCP Manager</h3>
            <button onClick={onClose} style={{ background: "none", border: "none", color: "#71717a", cursor: "pointer", padding: 4 }}>✕</button>
          </div>
          <div style={{ display: "flex", gap: 0 }}>
            {["list", "add"].map(t => (
              <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 16px", background: "none", color: tab === t ? "#fafafa" : "#71717a", border: "none", borderBottom: tab === t ? "2px solid #f8fafc" : "2px solid transparent", cursor: "pointer", fontWeight: tab === t ? 600 : 400 }}>
                {t === "list" ? "Configured MCPs" : "+ Add New"}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
          {tab === "list" && (
            <div>
              {mcps.length === 0 ? (
                <div style={{ textAlign: "center", color: "#52525b", padding: "32px 0", fontSize: 13 }}>No MCPs configured.</div>
              ) : (
                mcps.map(k => (
                  <div key={k.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 10px", borderBottom: "1px solid #27272a" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: "#fafafa" }}>{k.name}</div>
                      <div style={{ fontSize: 12, color: "#52525b", fontFamily: "monospace", marginTop: 2 }}>{k.command.slice(0,25)}{k.command.length > 25 ? '...' : ''}</div>
                    </div>
                    <button onClick={() => handleAddToCanvas(k)} style={{ background: "#3b82f6", color: "#fff", border: "none", padding: "4px 8px", borderRadius: 6, cursor: "pointer", fontSize: 11 }}>+ Add to Canvas</button>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "add" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ display: "block", marginBottom: 7, fontSize: 12, color: "#71717a", fontWeight: 600 }}>MCP Name</label>
                <input placeholder="e.g. SQLite MCP" value={name} onChange={e => setName(e.target.value)} style={{ width: "100%", padding: "10px 12px", background: "#09090b", color: "white", border: "1px solid #3f3f46", borderRadius: 8, fontSize: 13, boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: 7, fontSize: 12, color: "#71717a", fontWeight: 600 }}>npx Command</label>
                <input placeholder="npx -y @modelcontextprotocol/server-sqlite" value={command} onChange={e => setCommand(e.target.value)} style={{ width: "100%", padding: "10px 12px", background: "#09090b", color: "white", border: "1px solid #3f3f46", borderRadius: 8, fontSize: 13, boxSizing: "border-box" }} />
              </div>
              <button onClick={handleSave} disabled={saving} style={{ padding: "11px 0", background: "#f8fafc", color: "#09090b", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                {saving ? "Saving..." : "Save MCP Server"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Update `SidebarLeft.js` to render the Modals**

Modify `frontend/src/components/SidebarLeft.js` to add:
```javascript
import SkillModal from "./SkillModal";
import McpModal from "./McpModal";
```
Add state `const [showSkillModal, setShowSkillModal] = useState(false);` and `const [showMcpModal, setShowMcpModal] = useState(false);` next to `showApiModal`.

In the button click handler for `TOOLS.map`:
```javascript
if (t.id === "api") { setShowApiModal(true); return; }
if (t.id === "skill") { setShowSkillModal(true); return; }
if (t.id === "mcp") { setShowMcpModal(true); return; }
```

In the return, add:
```javascript
{showSkillModal && <SkillModal onClose={() => setShowSkillModal(false)} />}
{showMcpModal && <McpModal onClose={() => setShowMcpModal(false)} />}
```

Remove the condition `{openPopup === t.id && t.id !== "api" && (` and replace with `{openPopup === t.id && t.id !== "api" && t.id !== "skill" && t.id !== "mcp" && (` so the ToolPopup doesn't open for skill/mcp.

- [ ] **Step 4: Commit**
```bash
git add frontend/src/components
git commit -m "feat: add skill and mcp management modals"
```

---

### Task 2: Canvas Node Integration

**Files:**
- Modify: `frontend/src/components/FlowCanvas.js`

**Interfaces:**
- Consumes: `window.__flowAddNode(payload)`

- [ ] **Step 1: Update `__flowAddNode` payload handling**
In `frontend/src/components/FlowCanvas.js`:
Change `window.__flowAddNode = (toolId) => {` to:
```javascript
window.__flowAddNode = (payload) => {
    let type = typeof payload === 'string' ? payload : payload.type;
    let label = typeof payload === 'string' ? payload : payload.name;
    let id = `${type}-${Date.now()}`;
    const newNode = {
      id: id,
      type: 'custom',
      position: { x: Math.random() * 200 + 100, y: Math.random() * 200 + 100 },
      data: { type: type, label: label, status: "idle" },
    };
    setNodes((nds) => nds.concat(newNode));
};
```

- [ ] **Step 2: Commit**
```bash
git add frontend/src/components/FlowCanvas.js
git commit -m "feat: handle object payloads in __flowAddNode for dynamic labels"
```
