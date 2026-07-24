"use client";
import { useState, useEffect } from "react";

export default function SkillModal({ onClose }) {
  const [skills, setSkills] = useState([]);
  const [tab, setTab] = useState("list");
  const [name, setName] = useState("");
  const [command, setCommand] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchSkills = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/registry");
      const data = await res.json();
      setSkills(data.filter(t => t.type === "skill"));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => { fetchSkills(); }, []);

  const handleSave = async () => {
    if (!name || !command) return;
    setSaving(true);
    await fetch("http://localhost:4000/api/registry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, command, type: "skill", sourceUrl })
    });
    setSaving(false);
    setName("");
    setCommand("");
    setSourceUrl("");
    setTab("list");
    fetchSkills();
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`http://localhost:4000/api/registry/${id}`, { method: "DELETE" });
      fetchSkills();
    } catch (e) {
      console.error("Failed to delete skill", e);
    }
  };

  const handleAddToCanvas = (skill) => {
    if (typeof window !== "undefined" && window.__flowAddNode) {
      window.__flowAddNode({ type: "skill", name: skill.name, command: skill.command });
      onClose();
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }} onClick={onClose}>
      <div style={{ background: "#18181b", border: "1px solid #27272a", borderRadius: 14, width: 460, maxHeight: "80vh", display: "flex", flexDirection: "column", boxShadow: "0 32px 64px rgba(0,0,0,0.7)" }} onClick={e => e.stopPropagation()}>
        <style>{`
          .trash-btn { background: none; border: none; color: #71717a; cursor: pointer; padding: 4px; border-radius: 4px; transition: color 0.15s, background 0.15s; display: flex; align-items: center; justify-content: center; }
          .trash-btn:hover { color: #ef4444; background: rgba(239, 68, 68, 0.1); }
        `}</style>
        
        {/* Header */}
        <div style={{ padding: "18px 20px 0", borderBottom: "1px solid #27272a" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#fafafa" }}>Skill Manager</h3>
            <button onClick={onClose} style={{ background: "none", border: "none", color: "#71717a", cursor: "pointer", padding: 4 }}>✕</button>
          </div>
          <div style={{ display: "flex", gap: 0 }}>
            {["list", "add"].map(t => (
              <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 16px", background: "none", color: tab === t ? "#fafafa" : "#71717a", border: "none", borderBottom: tab === t ? "2px solid #f8fafc" : "2px solid transparent", cursor: "pointer", fontWeight: tab === t ? 600 : 400 }}>
                {t === "list" ? "Configured Skills" : "+ Add New"}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
          {tab === "list" && (
            <div>
              {skills.length === 0 ? (
                <div style={{ textAlign: "center", color: "#52525b", padding: "32px 0", fontSize: 13 }}>No Skills configured.</div>
              ) : (
                skills.map(k => (
                  <div key={k.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 10px", borderBottom: "1px solid #27272a" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: "#fafafa" }}>{k.name}</div>
                      <div style={{ fontSize: 12, color: "#52525b", fontFamily: "monospace", marginTop: 2 }}>{k.command.slice(0,25)}{k.command.length > 25 ? '...' : ''}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <button onClick={() => handleAddToCanvas(k)} style={{ background: "#3b82f6", color: "#fff", border: "none", padding: "4px 8px", borderRadius: 6, cursor: "pointer", fontSize: 11 }}>+ Add to Canvas</button>
                      <button className="trash-btn" onClick={() => handleDelete(k.id)} title="Delete Skill">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "add" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ display: "block", marginBottom: 7, fontSize: 12, color: "#71717a", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 600 }}>Skill Name</label>
                <input placeholder="e.g. Brainstorming" value={name} onChange={e => setName(e.target.value)} style={{ width: "100%", padding: "10px 12px", background: "#09090b", color: "white", border: "1px solid #3f3f46", borderRadius: 8, fontSize: 13, outline: "none", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: 7, fontSize: 12, color: "#71717a", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 600 }}>Command / Path</label>
                <input placeholder="superpowers:brainstorming" value={command} onChange={e => setCommand(e.target.value)} style={{ width: "100%", padding: "10px 12px", background: "#09090b", color: "white", border: "1px solid #3f3f46", borderRadius: 8, fontSize: 13, outline: "none", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: 7, fontSize: 12, color: "#71717a", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 600 }}>Source URL (GitHub Repo)</label>
                <input placeholder="https://github.com/user/repo" value={sourceUrl} onChange={e => setSourceUrl(e.target.value)} style={{ width: "100%", padding: "10px 12px", background: "#09090b", color: "white", border: "1px solid #3f3f46", borderRadius: 8, fontSize: 13, outline: "none", boxSizing: "border-box" }} />
              </div>
              <button onClick={handleSave} disabled={saving} style={{ padding: "11px 0", background: "#f8fafc", color: "#09090b", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", opacity: saving ? 0.7 : 1, transition: "opacity 0.15s" }}>
                {saving ? "Saving..." : "Save Skill"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
