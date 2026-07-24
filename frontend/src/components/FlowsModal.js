"use client";
import { useState, useEffect } from "react";

export default function FlowsModal({ onClose }) {
  const [flows, setFlows] = useState([]);

  useEffect(() => {
    fetch("http://localhost:4000/api/flows")
      .then((r) => r.json())
      .then(setFlows)
      .catch((err) => console.error("Error fetching flows:", err));
  }, []);

  const handleSetActive = async (id) => {
    const targetDir = prompt("Di mana proyek yang akan menjalankan agen ini? (absolute path)");
    if (!targetDir) return;

    try {
      const res = await fetch("http://localhost:4000/api/flows/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: id, targetDirectory: targetDir }),
      });
      const data = await res.json();
      if (data.success) {
        alert("Flow compiled successfully to " + data.path);
        onClose();
      } else {
        alert("Failed: " + (data.error || "Unknown error"));
      }
    } catch (e) {
      alert("Error compiling flow.");
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 999,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#18181b",
          border: "1px solid #27272a",
          borderRadius: 14,
          width: 560,
          maxHeight: "80vh",
          padding: 20,
          overflowY: "auto",
          boxShadow: "0 32px 64px rgba(0,0,0,0.7)",
          animation: "modal-in 0.15s ease",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <style>{`
          @keyframes modal-in { from { opacity:0; transform:scale(0.96) translateY(8px); } to { opacity:1; transform:scale(1) translateY(0); } }
        `}</style>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ color: "#fff", margin: 0, fontSize: 18, fontWeight: 600 }}>Saved Flow Templates</h2>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", color: "#71717a", cursor: "pointer", padding: 4, borderRadius: 6, display: "flex" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {flows.length === 0 ? (
          <p style={{ color: "#a1a1aa", fontSize: 14 }}>No flows saved yet.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {flows.map((f) => (
              <div
                key={f.id}
                style={{
                  background: "#09090b",
                  padding: 16,
                  borderRadius: 8,
                  border: "1px solid #27272a",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <h3 style={{ margin: "0 0 4px", color: "#fff", fontSize: 15 }}>{f.name}</h3>
                  <p style={{ margin: 0, color: "#a1a1aa", fontSize: 12 }}>{f.description}</p>
                </div>
                <button
                  onClick={() => handleSetActive(f.id)}
                  style={{
                    background: "#3b82f6",
                    color: "#fff",
                    border: "none",
                    padding: "6px 12px",
                    borderRadius: 6,
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  Set Active
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
