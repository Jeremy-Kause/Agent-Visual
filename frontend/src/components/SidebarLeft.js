"use client";

import { useState, useRef, useEffect } from "react";
import { Tooltip } from "@heroui/react";
import SkillModal from "./SkillModal";
import McpModal from "./McpModal";
import FlowsModal from "./FlowsModal";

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
  { id: "api",       tip: "API Key", icon: "api"      },
  { id: "design",    tip: "Design",  icon: "design"   },
  { id: "persona",   tip: "Persona", icon: "persona"  },
  { id: "agentsmd",  tip: "AGENTS",  icon: "agentsmd" },
];

const PROVIDERS = [
  { id: "gemini",    name: "Google Gemini (AI Studio)", placeholder: "AIza..." },
  { id: "openai",    name: "OpenAI",                    placeholder: "sk-..." },
  { id: "anthropic", name: "Anthropic",                 placeholder: "sk-ant-..." },
  { id: "groq",      name: "Groq",                      placeholder: "gsk_..." },
  { id: "cohere",    name: "Cohere",                    placeholder: "..." },
  { id: "custom",    name: "Custom Provider...",         placeholder: "..." },
];

/* ── API Key Modal ── */
function ApiKeyModal({ onClose }) {
  const [keys, setKeys] = useState([]);
  const [tab, setTab] = useState("list"); // "list" | "add"
  const [provider, setProvider] = useState("gemini");
  const [customProvider, setCustomProvider] = useState("");
  const [keyValue, setKeyValue] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchKeys = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/keys");
      setKeys(await res.json());
    } catch {}
  };

  useEffect(() => { fetchKeys(); }, []);

  const handleSave = async () => {
    const finalProvider = provider === "custom" ? customProvider : provider;
    if (!finalProvider || !keyValue) return;
    setSaving(true);
    await fetch("http://localhost:4000/api/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider: finalProvider, key_value: keyValue })
    });
    setSaving(false);
    setKeyValue("");
    setCustomProvider("");
    setProvider("gemini");
    setTab("list");
    fetchKeys();
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`http://localhost:4000/api/keys/${id}`, { method: "DELETE" });
      fetchKeys();
    } catch (e) {
      console.error("Failed to delete key", e);
    }
  };

  const currentPlaceholder = PROVIDERS.find(p => p.id === provider)?.placeholder || "...";

  return (
    <div
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 999,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#18181b", border: "1px solid #27272a",
          borderRadius: 14, width: 460, maxHeight: "80vh",
          display: "flex", flexDirection: "column",
          boxShadow: "0 32px 64px rgba(0,0,0,0.7)",
          animation: "modal-in 0.15s ease",
        }}
        onClick={e => e.stopPropagation()}
      >
        <style>{`
          @keyframes modal-in { from { opacity:0; transform:scale(0.96) translateY(8px); } to { opacity:1; transform:scale(1) translateY(0); } }
          .api-provider-row:hover { background: rgba(255,255,255,0.04) !important; }
          .modal-tab-btn { border:none; cursor:pointer; font-size:13px; font-family:Inter,sans-serif; transition:color 0.15s; }
          .trash-btn { background: none; border: none; color: #71717a; cursor: pointer; padding: 4px; border-radius: 4px; transition: color 0.15s, background 0.15s; display: flex; align-items: center; justify-content: center; }
          .trash-btn:hover { color: #ef4444; background: rgba(239, 68, 68, 0.1); }
        `}</style>

        {/* Header */}
        <div style={{ padding: "18px 20px 0", borderBottom: "1px solid #27272a" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#fafafa" }}>API Key Manager</h3>
            <button
              onClick={onClose}
              style={{ background: "none", border: "none", color: "#71717a", cursor: "pointer", padding: 4, borderRadius: 6, display: "flex" }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          {/* Tabs */}
          <div style={{ display: "flex", gap: 0 }}>
            {["list", "add"].map(t => (
              <button
                key={t}
                className="modal-tab-btn"
                onClick={() => setTab(t)}
                style={{
                  padding: "8px 16px",
                  background: "none",
                  color: tab === t ? "#fafafa" : "#71717a",
                  borderBottom: tab === t ? "2px solid #f8fafc" : "2px solid transparent",
                  fontWeight: tab === t ? 600 : 400,
                }}
              >
                {t === "list" ? "Configured Keys" : "+ Add New"}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
          {tab === "list" && (
            <div>
              {keys.length === 0 ? (
                <div style={{ textAlign: "center", color: "#52525b", padding: "32px 0" }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>🔑</div>
                  <p style={{ margin: 0, fontSize: 13 }}>No API keys configured yet.</p>
                  <button
                    onClick={() => setTab("add")}
                    style={{ marginTop: 12, padding: "8px 16px", background: "#27272a", border: "none", borderRadius: 8, color: "#a1a1aa", cursor: "pointer", fontSize: 13, fontFamily: "Inter, sans-serif" }}
                  >
                    Add your first key →
                  </button>
                </div>
              ) : (
                keys.map(k => {
                  const pName = PROVIDERS.find(p => p.id === k.provider)?.name || k.provider;
                  return (
                    <div
                      key={k.id}
                      className="api-provider-row"
                      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 10px", borderRadius: 8, transition: "background 0.15s" }}
                    >
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500, color: "#fafafa" }}>{pName}</div>
                        <div style={{ fontSize: 12, color: "#52525b", fontFamily: "monospace", marginTop: 2 }}>{k.key_value.slice(0, 6)}••••••••••••</div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", background: "rgba(34,197,94,0.1)", color: "#4ade80", borderRadius: 999, fontSize: 11 }}>
                          <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#4ade80" }}/>
                          Active
                        </span>
                        <button className="trash-btn" onClick={() => handleDelete(k.id)} title="Delete Key">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === "add" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ display: "block", marginBottom: 7, fontSize: 12, color: "#71717a", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 600 }}>Provider</label>
                <select
                  value={provider}
                  onChange={e => setProvider(e.target.value)}
                  style={{ width: "100%", padding: "10px 12px", background: "#09090b", color: "white", border: "1px solid #3f3f46", borderRadius: 8, fontSize: 13, outline: "none", cursor: "pointer", boxSizing: "border-box" }}
                >
                  {PROVIDERS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>

              {provider === "custom" && (
                <div>
                  <label style={{ display: "block", marginBottom: 7, fontSize: 12, color: "#71717a", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 600 }}>Provider Name</label>
                  <input
                    autoFocus
                    placeholder="e.g. together-ai"
                    value={customProvider}
                    onChange={e => setCustomProvider(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", background: "#09090b", color: "white", border: "1px solid #3f3f46", borderRadius: 8, fontSize: 13, outline: "none", boxSizing: "border-box" }}
                  />
                </div>
              )}

              <div>
                <label style={{ display: "block", marginBottom: 7, fontSize: 12, color: "#71717a", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 600 }}>API Key</label>
                <input
                  type="password"
                  placeholder={currentPlaceholder}
                  value={keyValue}
                  onChange={e => setKeyValue(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSave()}
                  style={{ width: "100%", padding: "10px 12px", background: "#09090b", color: "white", border: "1px solid #3f3f46", borderRadius: 8, fontSize: 13, outline: "none", boxSizing: "border-box" }}
                />
              </div>

              <button
                onClick={handleSave}
                disabled={saving}
                style={{ padding: "11px 0", background: "#f8fafc", color: "#09090b", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", opacity: saving ? 0.7 : 1, transition: "opacity 0.15s" }}
              >
                {saving ? "Saving..." : "Save API Key"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Pop-up menu (for non-api tools) ── */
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
      <div style={{ padding: "4px 8px 8px", borderBottom: "1px solid rgba(255,255,255,0.06)", marginBottom: 6 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: "#fafafa" }}>{label}</span>
      </div>
      <button
        onClick={() => { onAdd(toolId); onClose(); }}
        style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "7px 8px", borderRadius: 6, background: "none", border: "none", color: "#a1a1aa", fontSize: 12, fontFamily: "Inter, sans-serif", cursor: "pointer", textAlign: "left", transition: "background 0.15s, color 0.15s" }}
        onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.color = "#fafafa"; }}
        onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "#a1a1aa"; }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
        Tambah Node
      </button>
    </div>
  );
}

export default function SidebarLeft({ activeTool, onToolSelect }) {
  const [openPopup, setOpenPopup] = useState(null);
  const [showApiModal, setShowApiModal] = useState(false);
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [showMcpModal, setShowMcpModal] = useState(false);
  const [showFlowsModal, setShowFlowsModal] = useState(false);

  const handleAddNode = (toolId) => {
    if (typeof window !== "undefined" && window.__flowAddNode) {
      window.__flowAddNode(toolId);
    }
  };

  return (
    <>
      <aside className="sidebar-left">
        {TOOLS.map((t) => (
          <div key={t.id} style={{ position: "relative" }}>
            <Tooltip delay={300}>
              <Tooltip.Trigger>
                <button
                  className={`tool-btn ${activeTool === t.id ? "active" : ""}`}
                  onClick={() => {
                    if (t.id === "api") {
                      setShowApiModal(true);
                      return;
                    }
                    if (t.id === "skill") {
                      setShowSkillModal(true);
                      return;
                    }
                    if (t.id === "mcp") {
                      setShowMcpModal(true);
                      return;
                    }
                    if (t.id === "design") {
                      setShowFlowsModal(true);
                      return;
                    }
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

            {openPopup === t.id && t.id !== "api" && t.id !== "skill" && t.id !== "mcp" && t.id !== "design" && (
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

      {showApiModal && <ApiKeyModal onClose={() => setShowApiModal(false)} />}
      {showSkillModal && <SkillModal onClose={() => setShowSkillModal(false)} />}
      {showMcpModal && <McpModal onClose={() => setShowMcpModal(false)} />}
      {showFlowsModal && <FlowsModal onClose={() => setShowFlowsModal(false)} />}
    </>
  );
}

