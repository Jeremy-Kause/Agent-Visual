"use client";

import { useState, useRef, useEffect } from "react";
import { Tooltip } from "@heroui/react";

const NAV_TABS = ["Canvas", "Logs", "Config", "Deploy", "Settings"];

const DD_ITEMS = [
  { icon: "⚙", label: "Preferences" },
  { icon: "🔑", label: "API Keys" },
  { icon: "📦", label: "Workspace" },
];

function IconBtn({ children, title }) {
  return (
    <Tooltip delay={100}>
      <Tooltip.Trigger>
        <button className="icon-btn" aria-label={title}>{children}</button>
      </Tooltip.Trigger>
      <Tooltip.Content>
        <p>{title}</p>
      </Tooltip.Content>
    </Tooltip>
  );
}

export default function Topbar({ activeTab, setActiveTab }) {
  const [ddOpen, setDdOpen] = useState(false);
  const ddRef = useRef(null);

  useEffect(() => {
    const h = (e) => {
      if (ddRef.current && !ddRef.current.contains(e.target)) setDdOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const activeIndex = NAV_TABS.indexOf(activeTab);

  return (
    <header className="topbar">
      {/* Logo */}
      <div className="logo">
        <div className="logo-mark">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5"/>
            <line x1="12" y1="22" x2="12" y2="15.5"/>
            <polyline points="22 8.5 12 15.5 2 8.5"/>
          </svg>
        </div>
        <span className="logo-name">AgentVisual</span>
        <span className="logo-tag">BETA</span>
      </div>

      {/* Elastic Nav */}
      <nav className="topbar-nav" aria-label="Main navigation">
        <div 
          className="nav-indicator" 
          style={{ 
            width: "80px", 
            transform: `translateX(${activeIndex * 80}px)` 
          }} 
        />
        {NAV_TABS.map((tab) => (
          <button
            key={tab}
            id={`nav-${tab.toLowerCase()}`}
            className={`nav-tab ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </nav>

      {/* Right Tools */}
      <div className="topbar-right">
        <div className="conn-badge">
          <span className="conn-dot" />
          Connected
        </div>

        <div className="topbar-sep" />

        <IconBtn title="Undo">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>
          </svg>
        </IconBtn>
        <IconBtn title="Redo">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>
          </svg>
        </IconBtn>

        <div className="topbar-sep" />

        <div style={{ position: "relative" }} ref={ddRef}>
          <Tooltip delay={100}>
            <Tooltip.Trigger>
              <button
                id="profile-btn"
                className="avatar"
                onClick={() => setDdOpen((v) => !v)}
              >
                JD
              </button>
            </Tooltip.Trigger>
            <Tooltip.Content>
              <p>Jeremy Doe</p>
            </Tooltip.Content>
          </Tooltip>

          {ddOpen && (
            <div className="dropdown">
              <div className="dd-head">
                <div className="dd-name">Jeremy Doe</div>
                <div className="dd-email">jeremy@agentvisual.io</div>
              </div>
              {DD_ITEMS.map((item) => (
                <div key={item.label} className="dd-item">
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </div>
              ))}
              <div className="dd-sep" />
              <div className="dd-item danger">
                <span>↩</span>
                <span>Sign Out</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
