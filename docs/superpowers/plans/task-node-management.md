### Task: Unified Management & Node Templates

#### 1. Generic Management Modals (`frontend/src/components/GenericRegistryModal.js`)
Create a new reusable modal component `GenericRegistryModal` similar to `SkillModal` but configurable via props:
- `title` (e.g., "Sub-Agent Manager")
- `type` (e.g., "sub-agent")
- `commandLabel` (e.g., "Role / Responsibilities", "Description", "Markdown Path")
- It reads/writes to `/api/registry` using the passed `type`.
- It has an "Add to Canvas" button that calls `window.__flowAddNode({ type, name, command })`.

#### 2. Update `SidebarLeft.js`
- Import `GenericRegistryModal`.
- Remove the `ToolPopup` logic for `sub-agent`, `persona`, and `agentsmd`.
- When clicking those tools in the sidebar, open a `GenericRegistryModal` configured appropriately for each type.
  - Sub-Agent: `type="sub-agent"`, `title="Sub-Agent Manager"`, `commandLabel="Role"`
  - Persona: `type="persona"`, `title="Persona Manager"`, `commandLabel="Description"`
  - AgentsMD: `type="agentsmd"`, `title="Markdown Manager"`, `commandLabel="File Path/Content"`

#### 3. FlowCanvas - Node Toolbar (Delete feature)
- In `FlowCanvas.js`, update the `FlowNode` (or create separate node components) to include `<NodeToolbar isVisible={selected} position={Position.Top}>`.
- Inside the toolbar, place a small "Delete" button (trash icon).
- The button calls a function to delete the node. `useReactFlow()` provides `deleteElements`.

#### 4. FlowCanvas - Node Templates
- Separate `FlowNode` into distinct templates or make it highly conditional so that:
  - Skill nodes clearly show Name + Command.
  - MCP nodes show Name + URL.
  - MD nodes show Name + File Path.
- The height of nodes was fixed to `98` in `layout.js` recently. Ensure the layout still works gracefully.

#### 5. Drag-and-Drop Markdown files
- In `FlowCanvasInner`, add `onDragOver` and `onDrop` handlers to the `<ReactFlow>` wrapper `div`.
- `onDragOver`: `e.preventDefault()`
- `onDrop`: 
  - `e.preventDefault()`
  - Check if `e.dataTransfer.files` has a `.md` file.
  - If so, get the file name. Create a new `agentsMdNode` at the drop position `screenToFlowPosition({ x: e.clientX, y: e.clientY })` (use `useReactFlow()` to get this function).
  - Add it to the nodes state.

#### 6. Verification
- `npm run build` must pass.
