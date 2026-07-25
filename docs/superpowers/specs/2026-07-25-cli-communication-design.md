# CLI Communication & Caching Architecture Design

## 1. Overview
This spec outlines the technical architecture for resolving, caching, and executing third-party Skills and MCPs via the Agent CLI, as well as the real-time communication pipeline between the CLI and the Web App (Visual Orchestrator).

## 2. Telemetry and Communication
The Agent CLI runs autonomously on the user's filesystem but must broadcast its state to the Web UI for visual tracking.
- **WebSocket Server:** The Web App exposes a WebSocket endpoint at `ws://localhost:4000/telemetry`.
- **CLI Broadcaster:** As the CLI traverses the flow (e.g. running an agent or a skill), it emits JSON payloads.
  - Payload format: `{ type: "status_update", agentId: "#MA", status: "running" | "done" | "error", message: "String" }`
- **UI Listener:** The `FlowCanvas` component listens to these events and updates the visual state of the specific node corresponding to `agentId`, adding glows or status texts dynamically.

## 3. Dependency Version Resolution (Compile Time)
To guarantee reproducible flows, external dependencies (Skills, Sub-Agents) hosted on GitHub are locked to a specific commit.
- **Trigger:** When "Set Active" is clicked.
- **Resolution:** The Node.js backend analyzes tools with a `sourceUrl` (e.g. `https://github.com/user/skill-repo`).
  - It uses GitHub API or `git ls-remote` to determine the latest `HEAD` commit hash (or a specific tag if provided in the URL).
- **Locking:** The backend embeds this specific hash into the generated `.agent-flows/active.json`.
  ```json
  {
    "type": "skill",
    "name": "brainstorming",
    "sourceUrl": "https://github.com/user/skill-repo",
    "commitHash": "a1b2c3d4e5f6"
  }
  ```

## 4. Runtime Caching (CLI Time)
To prevent cross-project dependency conflicts and avoid redundant network requests, the CLI implements a global caching strategy analogous to `pnpm` or Go Modules.
- **Cache Directory:** `~/.agent-visual/skills/<nama-skill>/<commitHash>`
- **Workflow:**
  1. CLI reads `.agent-flows/active.json`.
  2. For each tool, it checks if the exact `<commitHash>` folder exists in the global cache.
  3. If missing: CLI clones the repository to a temporary directory, performs `git checkout <commitHash>`, and moves it to the global cache directory.
  4. If present: CLI immediately references the cached directory.
- **Security / Secrets:**
  - API Keys are **not** stored in `active.json` or downloaded via WebSocket.
  - The CLI reads environment variables natively via a `.env` file located in the user's project directory (where `agent-visual run` is invoked).

## 5. Constraints & Edge Cases
- **Missing Git:** The CLI requires `git` installed on the host system to fetch non-cached repositories.
- **Offline Mode:** The CLI can operate 100% offline **if** all required commit hashes have been previously cached.

