# Flow Orchestration & Installation Design

## 1. Overview
This feature transforms the Visual Agent Web App into a fully functional **Orchestrator** and **Dashboard**, while maintaining the AI Agent CLI as an autonomous, offline-first execution engine. It introduces a **Hybrid Architecture** (Database + Filesystem) for designing, compiling, and executing agent flows.

## 2. Core Architecture
- **Authoring (Web UI & DB)**: Flow designs, along with the Skill and MCP catalog, are persisted in a centralized local database. The Web UI acts as the visual canvas.
- **Compile to File (Set Active)**: Instead of the CLI polling a REST API, the Web App "compiles" the active flow. It denormalizes the database records (fetching source URLs) and exports an `active.json` manifest directly into the target project's `.agent-flows` directory.
- **Runtime (CLI Agent)**: The CLI operates purely on the filesystem. When started in a project directory, it detects `.agent-flows/active.json`, reads the required tools, automatically installs any missing Skills or MCPs, and bounds its execution context strictly to the flow.

## 3. Database Schema Updates
We will use Prisma with SQLite.

### 3.1. `RegistryTool` Update
Add the following optional field to support automated downloads:
- `sourceUrl` (String?): Holds the GitHub URL for skills or the NPM package identifier for MCPs.

### 3.2. `FlowTemplate` Model
Create a new model to store saved canvas graphs:
- `id` (String / UUID)
- `name` (String): Display name of the flow template.
- `description` (String?): Detailed explanation of what the flow does (critical for differentiating 20+ flows).
- `nodes` (String): JSON string representation of React Flow nodes.
- `edges` (String): JSON string representation of React Flow edges.
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

## 4. UI & API Specifications

### 4.1. Web UI Features
1. **Registry Modals Update**: `SkillModal` and `McpModal` will gain a new input field for "Source URL (GitHub/NPM)".
2. **Canvas Controls**:
   - **Save Flow**: Extracts `nodes` and `edges` from the canvas and prompts the user for a Name and Description to save to the database.
3. **Sidebar Menu - "Flows"**:
   - A new left sidebar tab listing all saved `FlowTemplate`s.
   - Allows users to click on a flow to load it onto the canvas.
   - Includes a **"Set Active"** button for each flow.
4. **Target Directory Picker Modal**:
   - Triggered when "Set Active" is clicked.
   - Asks the user: *"Di mana proyek yang akan menjalankan agen ini?"*
   - Captures an absolute local path (e.g., `C:\Projects\my-app`).

### 4.2. API Endpoints
- `GET /api/flows`: Retrieve all flow templates.
- `POST /api/flows`: Create or update a flow template.
- `POST /api/flows/compile`: 
  - **Payload**: `{ templateId: string, targetDirectory: string }`
  - **Action**: Fetches the template, denormalizes the `nodes` by looking up the full `RegistryTool` objects (including `sourceUrl`), creates the `.agent-flows` folder at `targetDirectory`, and writes `active.json`.

## 5. Compiler Output (`active.json`)
The compiled manifest will have the following structure:
```json
{
  "templateId": "uuid",
  "flowName": "E-Commerce Scaffold Flow",
  "description": "Flow untuk meng-generate kerangka aplikasi e-commerce.",
  "compiledAt": "2026-07-25T10:00:00Z",
  "tools": [
    {
      "type": "skill",
      "name": "brainstorming",
      "command": "superpowers:brainstorming",
      "sourceUrl": "https://github.com/owner/superpowers-repo"
    },
    {
      "type": "mcp",
      "name": "SQLite Context",
      "command": "npx -y @modelcontextprotocol/server-sqlite",
      "sourceUrl": "@modelcontextprotocol/server-sqlite"
    }
  ],
  "graph": {
    "nodes": [...],
    "edges": [...]
  }
}
```

## 6. CLI Execution Logic (Runtime)
Upon executing `agent-visual run` in a target directory:

1. **Discovery**: Checks for `./.agent-flows/active.json`.
2. **Environment Setup (Installation)**:
   - Iterates through the `tools` array.
   - **Skills**: If a skill is missing locally, uses `sourceUrl` to execute `git clone` or standard download into the local skills directory.
   - **MCPs**: Uses `sourceUrl` or `command` to ensure the NPX package is cached or globally installed.
3. **Execution Bounding**: Filters the agent's available toolset to exactly match the manifest, preventing context overload or hallucination.
4. **Telemetry**: Connects to the Web App via WebSocket to broadcast state changes, allowing the UI to visually highlight active nodes.
