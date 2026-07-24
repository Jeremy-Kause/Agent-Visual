"use client";

import { useState } from "react";

const tools = [
  {
    id: "sub-agent",
    label: "Sub-Agent",
    tooltip: "AI Sub-Agent",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4"/>
        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
        <circle cx="19" cy="6" r="2.5" fill="currentColor" stroke="none" opacity="0.6"/>
        <circle cx="5" cy="6" r="2.5" fill="currentColor" stroke="none" opacity="0.6"/>
      </svg>
    ),
  },
  {
    id: "skill",
    label: "Skill",
    tooltip: "AI Skill",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
      </svg>
    ),
  },
  {
    id: "mcp",
    label: "MCP",
    tooltip: "MCP Server",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
        <path d="M17.5 17.5m-2.5 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0"/>
        <path d="M10 6.5h4M6.5 10v4M17.5 10v4"/>
      </svg>
    ),
  },
  {
    id: "api",
    label: "API",
    tooltip: "API Connector",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 20V10"/>
        <path d="M12 20V4"/>
        <path d="M6 20v-6"/>
      </svg>
    ),
  },
  {
    id: "design-md",
    label: "Design",
    tooltip: "Design MD",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
  },
  {
    id: "persona",
    label: "Persona",
    tooltip: "Personalization",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/>
        <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
      </svg>
    ),
  },
  {
    id: "agent-md",
    label: "AGENTS",
    tooltip: "AGENTS.md",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        <polyline points="9 12 11 14 15 10"/>
      </svg>
    ),
  },
];

const bottomTools = [
  {
    id: "settings",
    label: "Settings",
    tooltip: "Settings",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
      </svg>
    ),
  },
];

export default function SidebarRight({ activeTool, onToolSelect }) {
  return (
    <aside className="sidebar-right" role="toolbar" aria-label="Tool panel">
      {/* Main tools */}
      <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
        {tools.map((tool) => (
          <button
            key={tool.id}
            id={`tool-${tool.id}`}
            className={`tool-btn ${activeTool === tool.id ? "active" : ""}`}
            data-tooltip={tool.tooltip}
            onClick={() => onToolSelect(tool.id)}
            aria-label={tool.tooltip}
            aria-pressed={activeTool === tool.id}
          >
            {tool.icon}
            {tool.label}
          </button>
        ))}
      </div>

      <div className="sidebar-divider" />

      {/* Bottom tools */}
      {bottomTools.map((tool) => (
        <button
          key={tool.id}
          id={`tool-${tool.id}`}
          className="tool-btn"
          data-tooltip={tool.tooltip}
          aria-label={tool.tooltip}
        >
          {tool.icon}
          {tool.label}
        </button>
      ))}
    </aside>
  );
}
