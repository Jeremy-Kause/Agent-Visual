"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ReactFlow,
  useNodesState,
  useEdgesState,
  addEdge,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  Handle,
  Position,
  useReactFlow,
  ReactFlowProvider,
  Panel,
  NodeToolbar,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useSocket } from "../context/SocketContext";
import { getLayoutedElements, NODE_WIDTH, NODE_HEIGHT } from "../lib/layout";

/* ─────────────────────────────────────────────
   VISUAL CONFIG PER NODE TYPE
───────────────────────────────────────────── */
const NODE_STYLE = {
  agentNode:    { accent: "#3b82f6", accentBg: "rgba(59,130,246,0.1)",  border: "rgba(59,130,246,0.35)" },
  subAgentNode: { accent: "#818cf8", accentBg: "rgba(129,140,248,0.1)", border: "rgba(129,140,248,0.35)" },
  skillNode:    { accent: "#a1a1aa", accentBg: "rgba(255,255,255,0.06)", border: "rgba(255,255,255,0.1)"  },
  mcpNode:      { accent: "#c084fc", accentBg: "rgba(192,132,252,0.1)", border: "rgba(192,132,252,0.3)" },
  apiNode:      { accent: "#34d399", accentBg: "rgba(52,211,153,0.1)",  border: "rgba(52,211,153,0.3)"  },
  designNode:   { accent: "#fb923c", accentBg: "rgba(251,146,60,0.1)",  border: "rgba(251,146,60,0.3)"  },
  personaNode:  { accent: "#f472b6", accentBg: "rgba(244,114,182,0.1)", border: "rgba(244,114,182,0.3)" },
  agentsMdNode: { accent: "#a78bfa", accentBg: "rgba(167,139,250,0.1)", border: "rgba(167,139,250,0.3)" },
};

const STATUS_COLOR = {
  running: "#22c55e",
  idle:    "#52525b",
  waiting: "#eab308",
  error:   "#ef4444",
};

/* ─────────────────────────────────────────────
   STATUS CONFIG
───────────────────────────────────────────── */
const STATUS_CONFIG = {
  idle:    { color: "#3f3f46", label: "Standby",     glow: false, pulse: false },
  running: { color: "#22c55e", label: "Processing",  glow: true,  pulse: true  },
  waiting: { color: "#eab308", label: "Waiting",     glow: false, pulse: true  },
  done:    { color: "#3b82f6", label: "Selesai",     glow: false, pulse: false },
  error:   { color: "#ef4444", label: "Error",       glow: true,  pulse: false },
};

/* ─────────────────────────────────────────────
   GENERIC NODE COMPONENT — compact, fixed size
───────────────────────────────────────────── */
function FlowNode({ id, data, selected, type }) {
  const s   = NODE_STYLE[type] || NODE_STYLE.skillNode;
  const st  = STATUS_CONFIG[data.status] || STATUS_CONFIG.idle;
  const isRunning = data.status === "running";
  const isDone    = data.status === "done";
  const { deleteElements } = useReactFlow();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      <NodeToolbar isVisible={selected} position={Position.Top}>
        <button
          onClick={() => deleteElements({ nodes: [{ id }] })}
          style={{ background: "#ef4444", border: "none", borderRadius: 4, padding: "4px 8px", color: "white", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 4 }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          Delete
        </button>
      </NodeToolbar>
      <div style={{
        width: "100%", minHeight: "98px",
        background: "#09090b",
        border: `1px solid ${selected ? s.accent : isDone ? `${s.accent}66` : s.border}`,
        borderRadius: 10,
        boxShadow: isRunning ? `0 0 0 2px ${s.accentBg}, 0 6px 20px rgba(0,0,0,0.7)` : "0 2px 8px rgba(0,0,0,0.5)",
        fontFamily: "Inter, sans-serif",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        transition: "border-color 0.2s, box-shadow 0.3s",
      }}>
      <Handle type="target" position={Position.Left}
        style={{ background: s.accent, width: 7, height: 7, border: "1.5px solid #09090b" }} />

      {/* Header — icon + title + badge */}
      <div style={{
        height: 28,
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "0 12px",
        background: isRunning ? `linear-gradient(90deg, ${s.accentBg}, transparent)` : "transparent",
        borderBottom: "1px solid rgba(255,255,255,0.04)",
        transition: "background 0.4s",
      }}>
        <span style={{ fontSize: 15, lineHeight: 1, flexShrink: 0 }}>{data.icon}</span>
        <span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: "#fafafa", letterSpacing: "-0.2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {data.title || data.label}
        </span>
        <span style={{ fontSize: 8, fontWeight: 700, color: s.accent, background: s.accentBg, padding: "2px 5px", borderRadius: 3, flexShrink: 0 }}>
          {data.badge}
        </span>
        <button 
          onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
          style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', padding: '0 4px' }}
        >
          {isExpanded ? '⌃' : '⌄'}
        </button>
      </div>

      {/* Middle Content */}
      <div style={{ flex: 1, padding: "4px 12px", display: "flex", flexDirection: "column", gap: 4, justifyContent: "center" }}>
        {(data.fields || []).slice(0, 2).map((f, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 9, color: "#71717a", textTransform: "uppercase" }}>{f.label}</span>
            <span style={{ fontSize: 10, color: "#d4d4d8", fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 90 }}>{f.value}</span>
          </div>
        ))}
      </div>

      {/* Status bar — bottom */}
      <div style={{
        height: 28,
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "0 12px",
        borderTop: "1px solid rgba(255,255,255,0.04)",
        background: isDone ? `${s.accentBg}` : "rgba(255,255,255,0.015)",
        transition: "background 0.3s",
      }}>
        {/* Status dot */}
        <div style={{
          width: 6, height: 6, borderRadius: "50%",
          background: st.color,
          flexShrink: 0,
          boxShadow: st.glow ? `0 0 6px ${st.color}` : "none",
          animation: st.pulse ? "node-pulse 1.4s ease infinite" : "none",
        }} />
        <span style={{ fontSize: 10, color: isDone ? s.accent : "#71717a", fontWeight: isDone ? 600 : 400 }}>
          {st.label}
        </span>

        {/* Done checkmark */}
        {isDone && (
          <svg style={{ marginLeft: "auto", color: s.accent }} width="11" height="11" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        )}
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div style={{
          padding: "8px 12px",
          borderTop: "1px solid rgba(255,255,255,0.04)",
          background: "rgba(0,0,0,0.2)",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: "8px"
        }} className="nodrag">
          {type === 'skillNode' && (
            <div>
              <label style={{ fontSize: 9, color: "#a1a1aa", display: "block", marginBottom: 4 }}>Command</label>
              <input 
                type="text" 
                placeholder="e.g. brainstorming" 
                defaultValue={data.command || ""}
                onChange={(e) => { data.command = e.target.value; }}
                style={{ width: "100%", background: "#18181b", border: "1px solid #3f3f46", color: "#fafafa", fontSize: 10, padding: "4px 6px", borderRadius: 4 }}
              />
            </div>
          )}
          {(type === 'agentNode' || type === 'subAgentNode') && (
            <div>
              <label style={{ fontSize: 9, color: "#818cf8", display: "block", marginBottom: 4 }}>Context Limit</label>
              <input 
                type="number" 
                placeholder="10000" 
                defaultValue={data.contextLimit || ""}
                onChange={(e) => { data.contextLimit = e.target.value; }}
                style={{ width: "100%", background: "#18181b", border: "1px solid #3f3f46", color: "#fafafa", fontSize: 10, padding: "4px 6px", borderRadius: 4 }}
              />
            </div>
          )}
        </div>
      )}

      <Handle type="source" position={Position.Right}
        style={{ background: s.accent, width: 7, height: 7, border: "1.5px solid #09090b" }} />

      <style>{`@keyframes node-pulse { 0%,100%{opacity:1} 50%{opacity:0.35} }`}</style>
    </div>
    </>
  );
}

/* ─────────────────────────────────────────────
   NODE TYPE MAP (outside component for perf)
───────────────────────────────────────────── */
const nodeTypes = {
  agentNode:    (p) => <FlowNode {...p} type="agentNode" />,
  subAgentNode: (p) => <FlowNode {...p} type="subAgentNode" />,
  skillNode:    (p) => <FlowNode {...p} type="skillNode" />,
  mcpNode:      (p) => <FlowNode {...p} type="mcpNode" />,
  apiNode:      (p) => <FlowNode {...p} type="apiNode" />,
  designNode:   (p) => <FlowNode {...p} type="designNode" />,
  personaNode:  (p) => <FlowNode {...p} type="personaNode" />,
  agentsMdNode: (p) => <FlowNode {...p} type="agentsMdNode" />,
};

/* ─────────────────────────────────────────────
   SIMULATION GRAPH — Node & Edge definitions
───────────────────────────────────────────── */
const SIM_NODES_RAW = [
  {
    id: "#MA",
    type: "agentNode",
    data: { nodeId: "#MA", title: "Main Agent", badge: "AGENT", icon: "◈", status: "idle",
      fields: [{ label: "Model", value: "gemini-2.5-pro" }, { label: "Memory", value: "enabled" }] },
  },
  {
    id: "#SA1",
    type: "subAgentNode",
    data: { nodeId: "#SA1", title: "Web Researcher", badge: "SUB-AGENT", icon: "⊛", status: "idle",
      fields: [{ label: "Role", value: "Research" }, { label: "Model", value: "gemini-flash" }] },
  },
  {
    id: "#SA2",
    type: "subAgentNode",
    data: { nodeId: "#SA2", title: "Code Generator", badge: "SUB-AGENT", icon: "⊞", status: "idle",
      fields: [{ label: "Role", value: "Coding" }, { label: "Model", value: "gemini-flash" }] },
  },
  {
    id: "#SK1",
    type: "skillNode",
    data: { nodeId: "#SK1", title: "Web Search", badge: "SKILL", icon: "⌕", status: "idle",
      fields: [{ label: "Provider", value: "Tavily" }, { label: "Max Results", value: "14" }] },
  },
  {
    id: "#SK2",
    type: "skillNode",
    data: { nodeId: "#SK2", title: "Code Executor", badge: "SKILL", icon: "▷", status: "idle",
      fields: [{ label: "Runtime", value: "Node.js" }, { label: "Timeout", value: "30s" }] },
  },
  {
    id: "#MCP1",
    type: "mcpNode",
    data: { nodeId: "#MCP1", title: "Context7", badge: "MCP", icon: "⊟", status: "idle",
      fields: [{ label: "Type", value: "Documentation" }, { label: "Source", value: "context7.com" }] },
  },
  {
    id: "#API1",
    type: "apiNode",
    data: { nodeId: "#API1", title: "GitHub API", badge: "API", icon: "⊕", status: "idle",
      fields: [{ label: "Endpoint", value: "api.github.com" }, { label: "Auth", value: "Bearer" }] },
  },
];

const SIM_EDGES_RAW = [
  { id: "e-ma-sa1",  source: "#MA",  target: "#SA1", animated: false, style: { stroke: "rgba(129,140,248,0.5)", strokeWidth: 1.5 } },
  { id: "e-ma-sa2",  source: "#MA",  target: "#SA2", animated: false, style: { stroke: "rgba(129,140,248,0.5)", strokeWidth: 1.5 } },
  { id: "e-sa1-sk1", source: "#SA1", target: "#SK1", style: { stroke: "rgba(255,255,255,0.1)", strokeWidth: 1.5 } },
  { id: "e-sa2-sk2", source: "#SA2", target: "#SK2", style: { stroke: "rgba(255,255,255,0.1)", strokeWidth: 1.5 } },
  { id: "e-sa2-mc1", source: "#SA2", target: "#MCP1", style: { stroke: "rgba(192,132,252,0.25)", strokeWidth: 1.5 } },
  { id: "e-sa2-api", source: "#SA2", target: "#API1", style: { stroke: "rgba(52,211,153,0.25)", strokeWidth: 1.5 } },
];

const { nodes: INIT_NODES, edges: INIT_EDGES } = getLayoutedElements(SIM_NODES_RAW, SIM_EDGES_RAW);

/* ─────────────────────────────────────────────
   TOOL → NODE TEMPLATE (for sidebar add-node)
───────────────────────────────────────────── */
const TOOL_NODE_TEMPLATE = {
  "sub-agent": { type: "subAgentNode", icon: "⊛", badge: "SUB-AGENT", defaultFields: [{ label: "Role", value: "General Tasks" }] },
  skill:       { type: "skillNode",    icon: "⚡", badge: "SKILL",     defaultFields: [{ label: "Command", value: "run" }] },
  mcp:         { type: "mcpNode",      icon: "⊟", badge: "MCP",       defaultFields: [{ label: "URL", value: "local" }] },
  api:         { type: "apiNode",      icon: "⊕", badge: "API",       defaultFields: [{ label: "Endpoint", value: "api.example.com" }] },
  design:      { type: "designNode",   icon: "◻", badge: "DESIGN",    defaultFields: [{ label: "File", value: "design.md" }] },
  persona:     { type: "personaNode",  icon: "◎", badge: "PERSONA",   defaultFields: [{ label: "Desc", value: "Helpful AI" }] },
  agentsmd:    { type: "agentsMdNode", icon: "⬡", badge: "AGENTS",    defaultFields: [{ label: "File Path", value: "AGENTS.md" }] },
};

/* ─────────────────────────────────────────────
   START PANEL COMPONENT
───────────────────────────────────────────── */
function StartPanel({ onStart, simRunning }) {
  const inputRef = useRef(null);

  const handleStart = () => {
    const prompt = inputRef.current?.value?.trim();
    if (!prompt) { inputRef.current?.focus(); return; }
    onStart(prompt);
  };

  return (
    <div style={{
      background: "rgba(9,9,11,0.92)",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: 12,
      padding: "12px 14px",
      display: "flex",
      alignItems: "center",
      gap: 8,
      backdropFilter: "blur(16px)",
      boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
      minWidth: 420,
    }}>
      {/* Prompt icon */}
      <div style={{ color: "#52525b", flexShrink: 0 }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>
        </svg>
      </div>

      {/* Prompt input */}
      <input
        ref={inputRef}
        type="text"
        placeholder="Masukkan prompt untuk agent..."
        defaultValue="Buat aplikasi React dengan autentikasi"
        disabled={simRunning}
        onKeyDown={(e) => e.key === "Enter" && handleStart()}
        style={{
          flex: 1,
          background: "transparent",
          border: "none",
          outline: "none",
          color: "#fafafa",
          fontSize: 12,
          fontFamily: "Inter, sans-serif",
          opacity: simRunning ? 0.5 : 1,
        }}
      />

      {/* Start button */}
      <button
        id="btn-start-simulation"
        onClick={handleStart}
        disabled={simRunning}
        style={{
          background: simRunning ? "rgba(255,255,255,0.06)" : "#3b82f6",
          border: "none",
          borderRadius: 7,
          padding: "6px 14px",
          color: simRunning ? "#71717a" : "#fff",
          fontSize: 12,
          fontWeight: 600,
          fontFamily: "Inter, sans-serif",
          cursor: simRunning ? "not-allowed" : "pointer",
          display: "flex",
          alignItems: "center",
          gap: 6,
          transition: "all 0.2s",
          flexShrink: 0,
        }}
      >
        {simRunning ? (
          <>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e",
              display: "inline-block", animation: "pulse 1.2s infinite" }} />
            Running...
          </>
        ) : (
          <>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
            Run
          </>
        )}
      </button>

      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }`}</style>
    </div>
  );
}

/* ─────────────────────────────────────────────
   INNER CANVAS
───────────────────────────────────────────── */
function FlowCanvasInner() {
  const [nodes, setNodes, onNodesChange] = useNodesState(INIT_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState(INIT_EDGES);
  const [simRunning, setSimRunning] = useState(false);
  const { fitView, screenToFlowPosition } = useReactFlow();
  const { socket } = useSocket();

  /* Connect edges by dragging */
  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, style: { stroke: "rgba(255,255,255,0.12)", strokeWidth: 1.5 } }, eds)),
    [setEdges]
  );

  /* Auto-layout */
  const applyLayout = useCallback(() => {
    setNodes((nds) => {
      const { nodes: ln } = getLayoutedElements(nds, edges);
      return ln;
    });
    setTimeout(() => fitView({ duration: 400 }), 50);
  }, [edges, fitView, setNodes]);

  /* Add node from sidebar or modal */
  const addNode = useCallback(
    (payload) => {
      let type = (typeof payload === 'string' ? payload : payload?.type) || 'skill';
      let label = typeof payload === 'string' ? payload : (payload?.name || payload?.label);
      const tmpl = TOOL_NODE_TEMPLATE[type];
      const id = `${type}-${Date.now()}`;
      const nodeType = tmpl ? tmpl.type : 'skillNode';

      let fields = tmpl ? tmpl.defaultFields : [];
      if (typeof payload === 'object' && payload !== null) {
        if (type === "skill") {
          fields = [{ label: "Command", value: payload.command || "N/A" }];
        } else if (type === "mcp") {
          fields = [{ label: "URL", value: payload.command || "N/A" }];
        } else if (type === "agentsmd") {
          fields = [{ label: "File Path", value: payload.command || "N/A" }];
        } else if (type === "sub-agent") {
          fields = [{ label: "Role", value: payload.command || "N/A" }];
        } else if (type === "persona") {
          fields = [{ label: "Desc", value: payload.command || "N/A" }];
        }
      }

      const newNode = {
        id: id,
        type: nodeType,
        position: { x: Math.random() * 200 + 100, y: Math.random() * 200 + 100 },
        style: { width: NODE_WIDTH, height: NODE_HEIGHT },
        data: {
          nodeId: id,
          type: type,
          label: label,
          title: label || (tmpl ? `New ${tmpl.badge}` : type),
          badge: tmpl ? tmpl.badge : type?.toUpperCase(),
          icon: tmpl ? tmpl.icon : "⚡",
          status: "idle",
          fields: fields,
        },
      };
      setNodes((nds) => nds.concat(newNode));
    },
    [setNodes]
  );

  useEffect(() => { window.__flowAddNode = addNode; return () => { delete window.__flowAddNode; }; }, [addNode]);

  /* WebSocket: live status updates */
  useEffect(() => {
    if (!socket) return;
    socket.on("agent_update", (data) => {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === data.agent_id
            ? { ...n, data: { ...n.data, status: data.status, lastMessage: data.message } }
            : n
        )
      );
    });
    return () => socket.off("agent_update");
  }, [socket, setNodes]);

  /* WebSocket: listen for sim_done to reset button */
  useEffect(() => {
    if (!socket) return;
    const checkDone = (data) => {
      if (data.agent_id === "#MA" && data.status === "idle") {
        setTimeout(() => setSimRunning(false), 500);
      }
    };
    socket.on("agent_update", checkDone);
    return () => socket.off("agent_update", checkDone);
  }, [socket]);

  /* Start simulation */
  const handleStartSim = async (prompt) => {
    setSimRunning(true);
    try {
      await fetch("http://localhost:4000/api/simulation/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
    } catch {
      setSimRunning(false);
    }
  };

  const saveFlow = async () => {
    const name = prompt("Flow Name:");
    if (!name) return;
    const description = prompt("Description:");

    try {
      await fetch("http://localhost:4000/api/flows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, nodes: JSON.stringify(nodes), edges: JSON.stringify(edges) }),
      });
      alert("Flow saved!");
    } catch (e) {
      alert("Error saving flow.");
    }
  };

  /* Drag and drop markdown */
  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const files = event.dataTransfer.files;
      if (files && files.length > 0) {
        const file = files[0];
        if (file.name.endsWith('.md')) {
          const position = screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
          });

          const id = `agentsmd-${Date.now()}`;
          const newNode = {
            id,
            type: 'agentsMdNode',
            position,
            style: { width: NODE_WIDTH, height: NODE_HEIGHT },
            data: {
              nodeId: id,
              type: 'agentsmd',
              label: file.name,
              title: file.name,
              badge: 'AGENTS',
              icon: '⬡',
              status: 'idle',
              fields: [{ label: "File Path", value: file.name }],
            },
          };

          setNodes((nds) => nds.concat(newNode));
        }
      }
    },
    [screenToFlowPosition, setNodes]
  );

  return (
    <div style={{ width: "100%", height: "100%" }} onDragOver={onDragOver} onDrop={onDrop}>
      <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      nodeTypes={nodeTypes}
      fitView
      proOptions={{ hideAttribution: true }}
      style={{ background: "#000000" }}
    >
      <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="rgba(255,255,255,0.05)" />
      <Controls style={{ background: "rgba(9,9,11,0.9)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, boxShadow: "none" }} />
      <MiniMap
        style={{ background: "rgba(9,9,11,0.9)", border: "1px solid rgba(255,255,255,0.08)" }}
        nodeColor={(n) => NODE_STYLE[n.type]?.accent || "#71717a"}
        maskColor="rgba(0,0,0,0.35)"
      />

      {/* Start simulation panel — bottom center */}
      <Panel position="bottom-center" style={{ marginBottom: 20 }}>
        <StartPanel onStart={handleStartSim} simRunning={simRunning} />
      </Panel>

      {/* Top right buttons */}
      <Panel position="top-right" style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <button
          onClick={saveFlow}
          style={{
            background: "#10b981",
            color: "#fff",
            border: "none",
            padding: "8px 16px",
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontFamily: "Inter, sans-serif",
          }}
        >
          Save as Template
        </button>
        <button
          onClick={applyLayout}
          style={{
            background: "rgba(9,9,11,0.9)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 7, padding: "6px 12px",
            color: "#a1a1aa", fontSize: 11, fontFamily: "Inter, sans-serif",
            fontWeight: 500, cursor: "pointer",
            display: "flex", alignItems: "center", gap: 6,
            backdropFilter: "blur(12px)",
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="21" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/>
            <line x1="21" y1="14" x2="3" y2="14"/><line x1="21" y1="18" x2="3" y2="18"/>
          </svg>
          Auto Layout
        </button>
      </Panel>
    </ReactFlow>
    </div>
  );
}



/* ─────────────────────────────────────────────
   EXPORTED WRAPPER
───────────────────────────────────────────── */
export default function FlowCanvas() {
  return (
    <div style={{ position: "fixed", top: 52, left: 68, right: 0, bottom: 0 }}>
      <ReactFlowProvider>
        <FlowCanvasInner />
      </ReactFlowProvider>
    </div>
  );
}
