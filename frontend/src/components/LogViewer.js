"use client";

import { useState, useEffect, useRef } from "react";
import { useSocket } from "../context/SocketContext";

export default function LogViewer() {
  const { socket } = useSocket();
  const [logs, setLogs] = useState([]);
  const endRef = useRef(null);

  useEffect(() => {
    if (!socket) return;

    const handleUpdate = (data) => {
      setLogs((prev) => [...prev, data]);
    };

    socket.on("agent_update", handleUpdate);
    return () => socket.off("agent_update", handleUpdate);
  }, [socket]);

  // Auto-scroll ke bawah saat ada log baru
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  return (
    <div style={{
      position: "fixed",
      top: 52,
      left: 70, // Melewati sidebar
      right: 0,
      bottom: 0,
      padding: "24px",
      overflowY: "auto",
      backgroundColor: "var(--bg-canvas)",
      fontFamily: "var(--font-mono)",
      fontSize: "13px",
      color: "var(--text-secondary)"
    }}>
      <div style={{
        maxWidth: 900,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: "10px"
      }}>
        {logs.length === 0 ? (
          <div style={{ color: "var(--text-tertiary)", fontStyle: "italic" }}>
            Menunggu log dari agent...
          </div>
        ) : (
          logs.map((log, i) => (
            <div key={i} style={{ 
              display: "flex", 
              gap: "12px", 
              padding: "10px 14px", 
              background: "var(--bg-surface)",
              border: "1px solid var(--border-soft)",
              borderRadius: "6px"
            }}>
              <span style={{ color: "var(--text-tertiary)", flexShrink: 0 }}>
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>
              <span style={{ 
                color: log.status === 'error' ? "var(--red)" : "var(--blue)",
                fontWeight: 600,
                width: 70,
                flexShrink: 0,
                textTransform: "uppercase"
              }}>
                [{log.status}]
              </span>
              <span style={{ color: "var(--text-primary)" }}>
                {log.message}
              </span>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
