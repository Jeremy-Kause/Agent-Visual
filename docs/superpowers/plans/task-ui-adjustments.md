### Task: UI Adjustments for Modals and Canvas Nodes

**Objective:**
1. Improve and harmonize the styling of the "Add" tabs in `SkillModal`, `McpModal`, and the `ApiKeyModal` (inside `SidebarLeft`).
2. Upgrade the `FlowNode` rendering in `FlowCanvas` to display specific metadata inside the node based on its type.

#### Step 1: Update Modal Styles
**Files to Edit:** 
- `frontend/src/components/SkillModal.js`
- `frontend/src/components/McpModal.js`
- `frontend/src/components/SidebarLeft.js` (ApiKeyModal)

**Changes:**
- Apply a consistent, sleek styling to all labels in the `tab === "add"` sections:
  `{ display: "block", marginBottom: 7, fontSize: 12, color: "#71717a", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 600 }`
- Ensure all inputs have consistent borders and hover/focus states where applicable, or just consistent padding, background (`#09090b`), and border (`1px solid #3f3f46`).
- Standardize the primary "Save" buttons to:
  `{ padding: "11px 0", background: "#f8fafc", color: "#09090b", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "opacity 0.15s" }`

#### Step 2: Update Node Dimensions
**File to Edit:** 
- `frontend/src/lib/layout.js`

**Changes:**
- Increase `NODE_HEIGHT` to accommodate extra information. Change from `76` to `98`. (Width remains `172`).

#### Step 3: Custom Information inside Nodes
**File to Edit:** 
- `frontend/src/components/FlowCanvas.js`

**Changes:**
- In `TOOL_NODE_TEMPLATE`, update `defaultFields` to reflect the specific required info:
  - `sub-agent`: `[{ label: "Role", value: "General Tasks" }]`
  - `skill`: `[{ label: "Command", value: "run" }]`
  - `mcp`: `[{ label: "Server", value: "local" }]`
  - `api`: `[{ label: "Endpoint", value: "api.example.com" }]`
  - `design`: `[{ label: "File", value: "design.md" }]`
  - `persona`: `[{ label: "Desc", value: "Helpful AI" }]`
  - `agentsmd`: `[{ label: "File", value: "AGENTS.md" }]`
- Update `addNode` so it maps payload data intelligently:
  - If type is `skill`, set `fields: [{ label: "Command", value: payload.command || "N/A" }]`.
  - If type is `mcp`, set `fields: [{ label: "Server", value: payload.command || "N/A" }]`.
- In `FlowNode` component, add a middle flex container between the Header and the Status bar.
  - This container should map over `data.fields` (taking max 2 fields for space) and display them in a compact, readable way (e.g., small grey label, white value).
  ```javascript
  {/* Middle Content */}
  <div style={{ flex: 1, padding: "4px 12px", display: "flex", flexDirection: "column", gap: 4, justifyContent: "center" }}>
    {(data.fields || []).slice(0,2).map((f, i) => (
      <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 9, color: "#71717a", textTransform: "uppercase" }}>{f.label}</span>
        <span style={{ fontSize: 10, color: "#d4d4d8", fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 90 }}>{f.value}</span>
      </div>
    ))}
  </div>
  ```
  - Adjust the `Status bar` height slightly if needed, or leave it at 28px. Since `NODE_HEIGHT` is 98, Header (28) + Middle (42) + Status (28) = 98 perfectly.

#### Step 4: Verify
- Build Next.js app to verify no syntax errors.
