# Agent Visual Architecture Design

**Date:** 2026-07-25  
**Topic:** Core Architecture, MCP Integration, and Agent CLI  

## 1. Overview
Agent Visual is a developer-centric tool designed to provide real-time visualization of autonomous AI agents working within a local project workspace. This design spec outlines the architecture for managing API credentials, registering external capabilities (MCPs/Skills), bridging the workspace CLI with the Visual Server, and intercepting execution telemetry.

## 2. Core Components & Responsibilities

### 2.1. Visual Server & Database (Node.js + Prisma)
The central hub for configuration and visualization.
- **Database (PostgreSQL via Prisma ORM):**
  - Stores all persistent state.
  - **API Keys Table:** Stores credentials for AI providers (e.g., OpenAI, Anthropic, Gemini). Keeps keys secure and out of local workspace `.env` files.
  - **Registry Table:** A local, manual registry for storing configurations of external MCP servers and Skills (e.g., `npx @modelcontextprotocol/server-postgres`).
- **Web UI (Next.js):**
  - "Settings" panel for CRUD operations on API Keys and the Tool Registry.
  - "FlowCanvas" for rendering the real-time node graph based on incoming WebSocket events.

### 2.2. CLI Runner (Terminal-First Execution)
The entry point for developer interaction.
- Executed globally in the user's target workspace directory (e.g., `agent-visual run`).
- **Initialization:** On startup, the CLI detects the workspace path, fetches required API keys and tool definitions from the Visual Server via REST API, and injects them into the agent's runtime environment.
- **Independence:** The agent process runs directly in the terminal, interacting with the local filesystem and spawning subprocesses (like MCP servers) directly, without routing payload traffic through the Node.js Visual Server.

### 2.3. Runtime Interceptor (Telemetry Hook)
The observability layer embedded within the AI Agent.
- **Mechanism:** A callback hook injected into the agent's tool-calling loop.
- **Behavior:** Whenever the agent decides to use a skill, query an MCP server, or spawn a sub-agent, the Interceptor catches the event.
- **Telemetry:** It streams lightweight event payloads (e.g., `agent_id`, `status`, `message`) asynchronously to the Visual Server via WebSocket (`agent_update`). This guarantees 100% visibility on the UI without causing bottlenecks in the agent's core processing loop.

## 3. Data Flow

1. User adds API Keys and an MCP config via the Web UI Settings panel.
2. User opens a terminal in `D:/my-project` and runs the CLI agent.
3. The CLI fetches the config from the database.
4. The CLI starts the AI Agent and directly connects to the configured MCPs.
5. The Agent begins executing a task. The Interceptor Hook fires on every tool usage, emitting events.
6. The Visual Server receives events and broadcasts them to the Next.js Frontend.
7. The React Flow UI updates the specific node's status (e.g., blinking green for `running`).

## 4. Scalability & Modularity
- **Decoupled Traffic:** Large contexts returned by MCP servers stay within the CLI runner's memory. Only metadata/telemetry is sent to the Visual Server.
- **Registry Independence:** The Local Registry approach avoids reliance on third-party marketplace availability, allowing developers to execute proprietary or customized MCPs seamlessly.

## 5. Next Steps
Implementation will begin by setting up Prisma, defining the schemas, and constructing the basic CLI runner wrapper that connects to the existing WebSocket endpoints.
