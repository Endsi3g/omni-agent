"use client";

import { useState, useMemo } from "react";
import { useChat } from "@ai-sdk/react";
import { AgentChat, createAgentChat } from "@21st-sdk/react";
import "@21st-sdk/react/styles.css";
import { 
  Search, 
  Mail, 
  Globe, 
  User, 
  LayoutDashboard,
  Settings,
  ChevronRight,
  TrendingUp,
  Zap
} from "lucide-react";
import { motion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const AGENTS = [
  { id: "web-scraper", name: "Web Scraper", icon: Globe, color: "text-blue-500", bg: "bg-blue-50" },
  { id: "lead-research", name: "Lead Researcher", icon: Search, color: "text-emerald-500", bg: "bg-emerald-50" },
  { id: "email-agent", name: "Email Outreach", icon: Mail, color: "text-indigo-500", bg: "bg-indigo-50" },
];

export default function OmniAgentPage() {
  const [activeAgentId, setActiveAgentId] = useState(AGENTS[0].id);

  const chatInstance = useMemo(() => createAgentChat({
    agent: activeAgentId,
    tokenUrl: "/api/agent/token"
  }), [activeAgentId]);

  const { messages, append, status, stop, error } = useChat({
    chat: chatInstance,
    initialMessages: [],
  });

  const activeAgent = AGENTS.find(a => a.id === activeAgentId)!;

  return (
    <div className="flex h-screen w-full bg-[#f8fafc] overflow-hidden text-slate-900">
      {/* Sidebar */}
      <aside className="w-80 border-r border-[#e2e8f0] bg-white flex flex-col p-6 gap-8 shadow-sm z-20">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
            <Zap className="text-white w-6 h-6" fill="white" />
          </div>
          <h1 className="text-2xl font-bold text-[#0f172a] tracking-tight">OmniAgent</h1>
        </div>

        <nav className="flex flex-col gap-2 flex-grow">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest px-2 mb-2">Workspace Agents</p>
          {AGENTS.map((agent) => (
            <button
              key={agent.id}
              onClick={() => setActiveAgentId(agent.id)}
              className={cn(
                "sidebar-item text-slate-600 font-medium",
                activeAgentId === agent.id && "active"
              )}
            >
              <agent.icon className={cn("w-5 h-5", activeAgentId === agent.id ? "text-white" : agent.color)} />
              <span>{agent.name}</span>
              {activeAgentId === agent.id && (
                <motion.div layoutId="active-indicator" className="ml-auto">
                  <ChevronRight className="w-4 h-4 text-white opacity-60" />
                </motion.div>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-4">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-bold text-slate-600">Lead Conversion</span>
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full w-2/3 rounded-full" />
            </div>
            <p className="text-[10px] text-slate-400 mt-2">+12% faster since last week</p>
          </div>
          
          <div className="flex items-center gap-3 p-2">
            <div className="w-8 h-8 rounded-full bg-slate-200 border border-white overflow-hidden shadow-sm">
              <User className="text-slate-400 w-full h-full p-1.5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-slate-700 leading-tight">Admin User</span>
              <span className="text-xs text-slate-400">Pro Account</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col h-full bg-[#f8fafc] relative">
        <header className="h-20 bg-white/50 backdrop-blur-md border-b border-[#e2e8f0] flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-4">
            <div className={cn("p-2.5 rounded-xl", activeAgent.bg)}>
              <activeAgent.icon className={cn("w-6 h-6", activeAgent.color)} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0f172a]">{activeAgent.name}</h2>
              <p className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Connected to Sandbox
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 transition-colors shadow-sm" aria-label="Dashboard">
              <LayoutDashboard className="w-5 h-5" />
            </button>
            <button className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 transition-colors shadow-sm" aria-label="Settings">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-hidden">
          <AgentChat
            messages={messages as any}
            onSend={(msg) => append({ role: "user", content: msg.content })}
            status={status}
            onStop={stop}
            error={error}
            colorMode="light"
            className="h-full"
            classNames={{
              root: "bg-transparent border-none",
              messageList: "p-8 md:p-12 space-y-8",
              inputBar: "bg-white border-t border-slate-100 p-6 shadow-2xl",
              userMessage: "bg-indigo-600 text-white rounded-3xl rounded-tr-none px-6 py-4 shadow-sm",
              assistantMessage: "bg-white border border-slate-200 text-slate-700 rounded-3xl rounded-tl-none px-6 py-4 shadow-sm",
            }}
          />
        </div>
      </main>
    </div>
  );
}
