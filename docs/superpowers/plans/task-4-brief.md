### Task 4: UI - Save Flow and Flow Menu (Set Active)

**Files:**
- Modify: `frontend/src/components/Topbar.js`
- Modify: `frontend/src/components/SidebarLeft.js`
- Create: `frontend/src/components/FlowsModal.js`
- Modify: `frontend/src/components/FlowCanvas.js` (for Save Flow button instead of Topbar.js, as specified in Step 2)

- [ ] **Step 1: Add "Save Flow" button to `FlowCanvas.js`**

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

- [ ] **Step 2: Create `FlowsModal.js`**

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

- [ ] **Step 3: Update `SidebarLeft.js` to access FlowsModal**

In `SidebarLeft.js`, add the `FlowsModal` component and hook it to a new sidebar button `icon: "design"`.
```javascript
import FlowsModal from "./FlowsModal";

// Add state
const [showFlowsModal, setShowFlowsModal] = useState(false);

// Update button click logic for 'design' tool ID
if (t.id === "design") { setShowFlowsModal(true); return; }

// Add modal render
{showFlowsModal && <FlowsModal onClose={() => setShowFlowsModal(false)} />}
```
Make sure to add `t.id !== "design"` to the popup exclusions in SidebarLeft.js if applicable. (There's a condition that shows `AgentProperties` for nodes. "design" is not a node, so it shouldn't trigger the properties popup. Just handle `if(t.id === 'design') { setShowFlowsModal(true); return; }` before setting activeTool if necessary).

- [ ] **Step 4: Verify Implementation**
Run `npm run build`. Expected: Pass.

- [ ] **Step 5: Commit**
```bash
git add frontend/
git commit -m "feat: add Flow saving and Flows Manager modal with compilation"
```
