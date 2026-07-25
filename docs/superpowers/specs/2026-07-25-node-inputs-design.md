# Node Inputs & Connections Design Spec

## Overview
This document specifies the UI/UX architecture for adding inputs and relational logic to tools and agents within the Agent Visual orchestrator. It covers Sub-Agents, Skills, MCP servers, API Keys, and Personas.

## 1. Global Tool Management (The Registry)
Before tools can be configured on the canvas, they must be registered in the system.
- **Access Pattern:** Users click the corresponding tool icon in the left `SidebarLeft.js` to open its specific Modal (or a generic registry modal).
- **Functionality:** Inside the modal, users can Add, Edit, or Delete global configurations.
  - *API Key Modal:* Input API Key name, select provider (OpenAI, Gemini, etc.), and store the key.
  - *Persona Modal:* Define a persona's name, system prompt, and description.
  - *Skill/MCP/Sub-Agent:* Register repositories or endpoints.
- **Integration:** Registered items appear as draggable items to be dropped onto the React Flow canvas.

## 2. Canvas Node Configuration (Expandable Nodes)
Nodes on the canvas represent specific instances of a registered tool. They need local configurations.
- **Compact Default State:** Nodes default to a compact ~170x100 size showing only their icon, name, and status.
- **Expandable UI:** Each node features a toggle button (e.g., an arrow or gear icon). Clicking it expands the node's dimensions to reveal internal form controls.
- **Node-Specific Inputs:**
  - *Skill Node:* A dropdown to select which specific command from the skill's library to execute (e.g., `brainstorming`, `write plan`).
  - *Sub-Agent Node:* Toggles for specific agent behaviors or context windows.

## 3. Relational Composition (Smart Universal Ports)
To attach configurations that exist as standalone nodes (like Personas or API Keys) to an Agent, the system uses visual graph edges.
- **Node Roles:**
  - *Modifier Nodes:* Persona, API Key, MCP Server, Skill.
  - *Target Nodes:* Main Agent, Sub-Agent.
- **Smart Universal Port:** 
  - Target Nodes expose a single "Input" handle (port) on their left edge.
  - Modifier Nodes expose a single "Output" handle on their right edge.
- **Connection Logic:** Users draw an edge from a Modifier Node to the Target Node's Input port. 
- **Compilation/Execution:** When `active.json` is generated or when the flow runs, the backend traverser looks at all incoming edges to an Agent Node. It auto-detects the types of the connected modifier nodes (e.g., `type === 'personaNode'`) and assigns their payload (the persona text or the API key) to the Agent's execution context. This prevents visual clutter by avoiding 5 different typed ports on a single agent node.

## Scope & Implementation Phasing
This feature is UI/UX focused but requires updates to both React Flow node components and the data payload schema. It should be implemented in steps:
1. Implement Expandable Node wrapper and integrate into existing node types.
2. Build specific internal forms for Skill and Agent nodes.
3. Update edge connection rules (Smart Ports) and compilation logic to group modifiers into the Agent's payload.
