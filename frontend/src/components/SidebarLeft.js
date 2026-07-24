"use client";

import { useState, useRef, useEffect } from "react";
import { Tooltip } from "@heroui/react";

/* ── Icons ── */
const icons = {
  agent: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/><circle cx="19" cy="5" r="2" fill="currentColor" stroke="none" opacity="0.3"/><circle cx="5" cy="5" r="2" fill="currentColor" stroke="none" opacity="0.3"/></svg>),
  skill: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>),
  mcp:   (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="8" height="8" rx="1.5"/><rect x="14" y="2" width="8" height="8" rx="1.5"/><rect x="2" y="14" width="8" height="8" rx="1.5"/><circle cx="18" cy="18" r="4"/><path d="M10 6h4M18 10v4M6 10v4"/></svg>),
  api:   (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h16M4 12l4-4M4 12l4 4M20 12l-4-4M20 12l-4 4"/></svg>),
  design:(<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>),
  persona:(<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>),
  agentsmd:(<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>),
  settings:(<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>),
};

const TOOLS = [
  { id: "sub-agent", tip: "Agent",   icon: "agent"    },
  { id: "skill",     tip: "Skill",   icon: "skill"    },
  { id: "mcp",       tip: "MCP",     icon: "mcp"      },
  { id: "api",       tip: "API",     icon: "api"      },
  { id: "design",    tip: "Design",  icon: "design"   },
  { id: "persona",   tip: "Persona", icon: "persona"  },
  { id: "agentsmd",  tip: "AGENTS",  icon: "agentsmd" },
];

/* ── Pop-up menu that appears to the right of a tool button ── */
function ToolPopup({ toolId, label, onAdd, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  return (
    <div
      ref={ref}
      style={{
        position: "absolute",
        left: "calc(100% + 10px)",
        top: "50%",
        transform: "translateY(-50%)",
        background: "rgba(9,9,11,0.95)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 10,
        padding: 8,
        minWidth: 160,
        backdropFilter: "blur(16px)",
        zIndex: 1000,
        boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
        animation: "popup-in 0.12s ease",
      }}
    >
      <style>{`@keyframes popup-in { from { opacity:0; transform:translateY(-50%) scale(0.95); } to { opacity:1; transform:translateY(-50%) scale(1); } }`}</style>
      
      {/* Header */}
      <div style={{ padding: "4px 8px 8px", borderBottom: "1px solid rgba(255,255,255,0.06)", marginBottom: 6 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: "#fafafa" }}>{label}</span>
      </div>

      {/* Action: Add Node */}
      <button
        onClick={() => { onAdd(toolId); onClose(); }}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "7px 8px",
          borderRadius: 6,
          background: "none",
          border: "none",
          color: "#a1a1aa",
          fontSize: 12,
          fontFamily: "Inter, sans-serif",
          cursor: "pointer",
          textAlign: "left",
          transition: "background 0.15s, color 0.15s",
        }}
        onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.color = "#fafafa"; }}
        onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "#a1a1aa"; }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
        </svg>
        Tambah Node
      </button>
    </div>
  );
}

export default function SidebarLeft({ activeTool, onToolSelect }) {
  const [openPopup, setOpenPopup] = useState(null);

  const handleAddNode = (toolId) => {
    // Panggil bridge yang di-expose oleh FlowCanvas
    if (typeof window !== "undefined" && window.__flowAddNode) {
      window.__flowAddNode(toolId);
    }
  };

  return (
    <aside className="sidebar-left">
      {TOOLS.map((t) => (
        <div key={t.id} style={{ position: "relative" }}>
          <Tooltip delay={300}>
            <Tooltip.Trigger>
              <button
                className={`tool-btn ${activeTool === t.id ? "active" : ""}`}
                onClick={() => {
                  onToolSelect(activeTool === t.id ? null : t.id);
                  setOpenPopup(openPopup === t.id ? null : t.id);
                }}
              >
                {icons[t.icon]}
              </button>
            </Tooltip.Trigger>
            <Tooltip.Content placement="right">
              <p>{t.tip}</p>
            </Tooltip.Content>
          </Tooltip>

          {openPopup === t.id && (
            <ToolPopup
              toolId={t.id}
              label={t.tip}
              onAdd={handleAddNode}
              onClose={() => { setOpenPopup(null); onToolSelect(null); }}
            />
          )}
        </div>
      ))}

      <div className="sidebar-sep" />

      <Tooltip delay={100}>
        <Tooltip.Trigger>
          <button className="tool-btn">{icons.settings}</button>
        </Tooltip.Trigger>
        <Tooltip.Content placement="right">
          <p>Config</p>
        </Tooltip.Content>
      </Tooltip>
    </aside>
  );
}
