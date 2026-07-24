### Task 4: Next.js Settings UI (API Keys)

**Files:**
- Modify: `frontend/src/app/page.js`
- Create: `frontend/src/components/SettingsPanel.js`
- Modify: `frontend/src/components/Topbar.js`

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

- [ ] **Step 2: Update `Topbar.js` to include Settings Tab**
Modify `frontend/src/components/Topbar.js` to include a "Settings" option in the map array.
```javascript
const TABS = ["Canvas", "Design", "Persona", "Logs", "Settings"];
```
Make sure `Settings` is inside the TABS array mapped inside `Topbar.js`.

- [ ] **Step 3: Update `page.js` to conditionally render Settings**
```javascript
// Import it
import SettingsPanel from "../components/SettingsPanel";

// Inside the return block, add this line right after {activeTab === "Logs" && <LogViewer />}
{activeTab === "Settings" && <SettingsPanel />}
```

- [ ] **Step 4: Commit**
```bash
git add frontend
git commit -m "feat: add settings ui for managing api keys"
```
