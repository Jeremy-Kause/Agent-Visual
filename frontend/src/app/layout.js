import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SocketProvider } from "../context/SocketContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "AgentVisual — AI Agent Orchestrator",
  description: "Visual IDE for managing, visualizing, and configuring AI Agents in real-time",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        {/* ponytail: removed HeroUIProvider. Most components are just styled divs, we don't need a heavy global provider unless routing/theme specifically breaks. YAGNI. */}
        <SocketProvider>
          {children}
        </SocketProvider>
      </body>
    </html>
  );
}
