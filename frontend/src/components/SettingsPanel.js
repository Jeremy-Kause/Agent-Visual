"use client";
import { useState, useEffect } from "react";

const PROVIDERS = [
  { id: "gemini", name: "Google Gemini (AI Studio)" },
  { id: "openai", name: "OpenAI" },
  { id: "anthropic", name: "Anthropic" },
  { id: "groq", name: "Groq" },
  { id: "cohere", name: "Cohere" },
  { id: "custom", name: "Custom Provider..." }
];

export default function SettingsPanel() {
  const [keys, setKeys] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [provider, setProvider] = useState("gemini");
  const [customProvider, setCustomProvider] = useState("");
  const [keyValue, setKeyValue] = useState("");

  const fetchKeys = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/keys");
      const data = await res.json();
      setKeys(data);
    } catch (e) {
      console.error("Failed to fetch keys", e);
    }
  };

  useEffect(() => { fetchKeys(); }, []);

  const handleSave = async () => {
    const finalProvider = provider === "custom" ? customProvider : provider;
    if (!finalProvider || !keyValue) return;

    await fetch("http://localhost:4000/api/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider: finalProvider, key_value: keyValue })
    });
    
    setProvider("gemini");
    setCustomProvider("");
    setKeyValue("");
    setShowModal(false);
    fetchKeys();
  };

  const getProviderName = (id) => {
    const p = PROVIDERS.find(p => p.id === id);
    return p ? p.name : id;
  };

  return (
    <div style={{ position: "fixed", top: 52, left: 68, right: 0, bottom: 0, padding: 40, background: "#09090b", color: "#fff", zIndex: 10, overflowY: "auto" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 }}>
          <div>
            <h2 style={{ fontSize: "24px", fontWeight: "600", margin: 0 }}>API Configurations</h2>
            <p style={{ color: "#a1a1aa", marginTop: 8, fontSize: "14px" }}>Manage your AI provider keys and custom API settings.</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            style={{ padding: "10px 16px", background: "#f8fafc", color: "#0f172a", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: "500", display: "flex", alignItems: "center", gap: 6, fontSize: "14px" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Add API Key
          </button>
        </div>

        <div style={{ background: "#18181b", border: "1px solid #27272a", borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#27272a", fontSize: "12px", textTransform: "uppercase", color: "#a1a1aa", letterSpacing: "0.5px" }}>
                <th style={{ padding: "16px 20px", fontWeight: "600" }}>Provider</th>
                <th style={{ padding: "16px 20px", fontWeight: "600" }}>Key (Masked)</th>
                <th style={{ padding: "16px 20px", fontWeight: "600", width: 100 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {keys.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ padding: "32px 20px", textAlign: "center", color: "#71717a" }}>
                    No API keys configured yet.
                  </td>
                </tr>
              ) : (
                keys.map(k => (
                  <tr key={k.id} style={{ borderTop: "1px solid #27272a" }}>
                    <td style={{ padding: "16px 20px", fontWeight: "500" }}>
                      {getProviderName(k.provider)}
                    </td>
                    <td style={{ padding: "16px 20px", fontFamily: "monospace", color: "#a1a1aa" }}>
                      {k.key_value.slice(0, 5)}••••••••••••••••
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", background: "rgba(34, 197, 94, 0.1)", color: "#4ade80", borderRadius: 999, fontSize: "12px", fontWeight: "500" }}>
                        <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ade80" }}></div>
                        Active
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(0, 0, 0, 0.6)", backdropFilter: "blur(4px)",
          display: "flex", justifyContent: "center", alignItems: "center",
          zIndex: 100
        }}>
          <div style={{
            background: "#18181b", border: "1px solid #27272a", borderRadius: 16,
            width: "100%", maxWidth: 420, padding: 24, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)"
          }}>
            <h3 style={{ margin: "0 0 20px 0", fontSize: "18px", fontWeight: "600" }}>Configure API Key</h3>
            
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", marginBottom: 8, fontSize: "13px", color: "#a1a1aa" }}>Provider</label>
              <select 
                value={provider} 
                onChange={e => setProvider(e.target.value)} 
                style={{ 
                  width: "100%", padding: "10px 12px", background: "#09090b", 
                  color: "white", border: "1px solid #3f3f46", borderRadius: 8,
                  fontSize: "14px", outline: "none"
                }}
              >
                {PROVIDERS.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            {provider === "custom" && (
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", marginBottom: 8, fontSize: "13px", color: "#a1a1aa" }}>Custom Provider Name</label>
                <input 
                  autoFocus
                  placeholder="e.g. together-ai" 
                  value={customProvider} 
                  onChange={e => setCustomProvider(e.target.value)} 
                  style={{ 
                    width: "100%", padding: "10px 12px", background: "#09090b", 
                    color: "white", border: "1px solid #3f3f46", borderRadius: 8,
                    fontSize: "14px", outline: "none"
                  }} 
                />
              </div>
            )}

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: "block", marginBottom: 8, fontSize: "13px", color: "#a1a1aa" }}>API Key</label>
              <input 
                type="password"
                placeholder="sk-..." 
                value={keyValue} 
                onChange={e => setKeyValue(e.target.value)} 
                style={{ 
                  width: "100%", padding: "10px 12px", background: "#09090b", 
                  color: "white", border: "1px solid #3f3f46", borderRadius: 8,
                  fontSize: "14px", outline: "none"
                }} 
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
              <button 
                onClick={() => setShowModal(false)} 
                style={{ padding: "10px 16px", background: "transparent", color: "#a1a1aa", border: "1px solid #3f3f46", borderRadius: 8, cursor: "pointer", fontSize: "14px", fontWeight: "500" }}
              >
                Cancel
              </button>
              <button 
                onClick={handleSave} 
                style={{ padding: "10px 20px", background: "#f8fafc", color: "#0f172a", border: "none", borderRadius: 8, cursor: "pointer", fontSize: "14px", fontWeight: "500" }}
              >
                Save Key
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
