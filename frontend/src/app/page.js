"use client";

import { useState } from "react";
import Topbar from "../components/Topbar";
import SidebarLeft from "../components/SidebarLeft";
import FlowCanvas from "../components/FlowCanvas";
import LogViewer from "../components/LogViewer";
import SettingsPanel from "../components/SettingsPanel";

export default function Home() {
  const [activeTool, setActiveTool] = useState(null);
  const [activeTab, setActiveTab] = useState("Canvas");

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden" }}>
      <Topbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <SidebarLeft activeTool={activeTool} onToolSelect={setActiveTool} />
      
      {activeTab === "Canvas" && <FlowCanvas />}
      {activeTab === "Logs" && <LogViewer />}
      {activeTab === "Settings" && <SettingsPanel />}
    </div>
  );
}
