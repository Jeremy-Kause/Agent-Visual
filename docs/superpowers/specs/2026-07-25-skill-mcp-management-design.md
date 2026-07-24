# Skill and MCP Server Management Design

## 1. Overview
This feature introduces dedicated management modals for "Skills" and "MCP Servers", allowing the user to configure these external tools and dynamically add them as Nodes on the visual canvas. The design follows a modular approach, creating separate Modals for each configuration type, accessed via the left sidebar.

## 2. Architecture & Data Flow
- **Database:** Reuses the existing `RegistryTool` table in the SQLite database (managed via Prisma). The table structure includes `id`, `name`, `command`, and `type`.
- **Backend API:** Reuses the existing `GET /api/registry` and `POST /api/registry` REST endpoints.
- **Frontend State:** `SidebarLeft.js` maintains the visibility state for the modals. 
- **Data Fetching:** Modals fetch data from `/api/registry` and filter it locally or rely on the UI list filtering. Since `RegistryTool` stores both, `type` (e.g. `"mcp"` or `"skill"`) will be used to differentiate the lists in their respective modals.

## 3. UI Components
### 3.1 `SkillModal.js`
- **Purpose:** A standalone popup modal for managing AI Skills.
- **Layout:** 
  - Tabs: "Configured Skills" (List) and "+ Add New" (Form).
  - List View: Displays saved Skills. Each row has a small blue "+ Add to Canvas" button.
  - Form View: Inputs for `name` (e.g., "superpowers:brainstorming") and `command` (the skill command/path).
- **Behavior:** Clicking "+ Add to Canvas" invokes `window.__flowAddNode` with a payload specific to this skill.

### 3.2 `McpModal.js`
- **Purpose:** A standalone popup modal for managing MCP Servers.
- **Layout:**
  - Tabs: "Configured MCPs" and "+ Add New".
  - List View: Displays saved MCPs. Each row has a small blue "+ Add to Canvas" button.
  - Form View: Inputs for `name` (e.g., "SQLite MCP") and `command` (e.g., `npx -y @modelcontextprotocol/server-sqlite`).
- **Behavior:** Clicking "+ Add to Canvas" invokes `window.__flowAddNode` with a payload specific to this MCP.

### 3.3 Sidebar Integration
- Modified `SidebarLeft.js` to manage states: `showSkillModal` and `showMcpModal`.
- Replaces the generic dropdown popup (`ToolPopup`) for the `skill` and `mcp` buttons with direct triggers to open their respective Modals.

## 4. Canvas Node Integration
- **`__flowAddNode` Modification:** Updates `frontend/src/components/FlowCanvas.js` to accept structured node payloads rather than simple strings. 
- **Payload Structure:** 
  ```javascript
  {
    type: "skill", // or "mcp"
    name: "Skill/MCP Name",
    command: "..."
  }
  ```
- **Node UI:** The canvas renders these nodes strictly in the minimal fixed-size format (172x76px). The node label will show the specific `name` of the chosen tool, providing clear context on the canvas.

## 5. Security & Edge Cases
- **Missing Data:** Form submission requires both `name` and `command`.
- **Empty States:** The list view provides a clear "No items configured yet" message with a prompt to add one.
- **Modularity:** Modals must trap clicks (using standard event propagation stops) so clicking inside the modal doesn't close it, but clicking the backdrop does.
