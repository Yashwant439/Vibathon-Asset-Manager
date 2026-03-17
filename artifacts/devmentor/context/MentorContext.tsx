import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type AgentType =
  | "code_explainer"
  | "debugger"
  | "api_mentor"
  | "project_builder"
  | "repo_explainer"
  | "system_design"
  | "error_simulator";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  agentType?: AgentType;
}

export interface Conversation {
  id: string;
  title: string;
  agentType: AgentType;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  codeSnippet?: string;
}

interface MentorContextType {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  setActiveConversation: (conv: Conversation | null) => void;
  createConversation: (agentType: AgentType, title?: string) => Conversation;
  deleteConversation: (id: string) => void;
  addMessage: (conversationId: string, message: Omit<Message, "id" | "timestamp">) => Message;
  updateConversationCode: (id: string, code: string) => void;
  selectedAgent: AgentType;
  setSelectedAgent: (agent: AgentType) => void;
  isGenerating: boolean;
  setIsGenerating: (v: boolean) => void;
}

const MentorContext = createContext<MentorContextType | null>(null);

const STORAGE_KEY = "devmentor_conversations";

export function MentorProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<AgentType>("code_explainer");
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          setConversations(JSON.parse(raw));
        } catch {}
      }
    });
  }, []);

  const persist = useCallback((convs: Conversation[]) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(convs));
  }, []);

  const createConversation = useCallback(
    (agentType: AgentType, title?: string): Conversation => {
      const conv: Conversation = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        title: title ?? `${getAgentLabel(agentType)} Session`,
        agentType,
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setConversations((prev) => {
        const updated = [conv, ...prev];
        persist(updated);
        return updated;
      });
      return conv;
    },
    [persist]
  );

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => {
        const updated = prev.filter((c) => c.id !== id);
        persist(updated);
        return updated;
      });
      setActiveConversation((prev) => (prev?.id === id ? null : prev));
    },
    [persist]
  );

  const addMessage = useCallback(
    (conversationId: string, msg: Omit<Message, "id" | "timestamp">): Message => {
      const message: Message = {
        ...msg,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
      };
      setConversations((prev) => {
        const updated = prev.map((c) => {
          if (c.id !== conversationId) return c;
          const msgs = [...c.messages, message];
          const title =
            c.messages.length === 0 && msg.role === "user"
              ? msg.content.slice(0, 40) + (msg.content.length > 40 ? "..." : "")
              : c.title;
          return { ...c, messages: msgs, title, updatedAt: Date.now() };
        });
        persist(updated);
        return updated;
      });
      setActiveConversation((prev) => {
        if (!prev || prev.id !== conversationId) return prev;
        const msgs = [...prev.messages, message];
        return { ...prev, messages: msgs, updatedAt: Date.now() };
      });
      return message;
    },
    [persist]
  );

  const updateConversationCode = useCallback(
    (id: string, code: string) => {
      setConversations((prev) => {
        const updated = prev.map((c) =>
          c.id === id ? { ...c, codeSnippet: code } : c
        );
        persist(updated);
        return updated;
      });
      setActiveConversation((prev) =>
        prev?.id === id ? { ...prev, codeSnippet: code } : prev
      );
    },
    [persist]
  );

  return (
    <MentorContext.Provider
      value={{
        conversations,
        activeConversation,
        setActiveConversation,
        createConversation,
        deleteConversation,
        addMessage,
        updateConversationCode,
        selectedAgent,
        setSelectedAgent,
        isGenerating,
        setIsGenerating,
      }}
    >
      {children}
    </MentorContext.Provider>
  );
}

export function useMentor() {
  const ctx = useContext(MentorContext);
  if (!ctx) throw new Error("useMentor must be used within MentorProvider");
  return ctx;
}

export function getAgentLabel(agent: AgentType): string {
  const labels: Record<AgentType, string> = {
    code_explainer: "Code Explainer",
    debugger: "Debugger",
    api_mentor: "API Mentor",
    project_builder: "Project Builder",
    repo_explainer: "Repo Explainer",
    system_design: "System Design",
    error_simulator: "Error Simulator",
  };
  return labels[agent];
}

export function getAgentDescription(agent: AgentType): string {
  const desc: Record<AgentType, string> = {
    code_explainer: "Paste code and get deep explanations",
    debugger: "Share errors and get debugging guidance",
    api_mentor: "Learn how to integrate any API",
    project_builder: "Get step-by-step project guidance",
    repo_explainer: "Understand GitHub repo architecture",
    system_design: "Design scalable system architecture",
    error_simulator: "Learn by simulating real dev errors",
  };
  return desc[agent];
}

export function getAgentIcon(agent: AgentType): string {
  const icons: Record<AgentType, string> = {
    code_explainer: "code",
    debugger: "alert-circle",
    api_mentor: "link",
    project_builder: "layers",
    repo_explainer: "git-branch",
    system_design: "cpu",
    error_simulator: "alert-triangle",
  };
  return icons[agent];
}

export function getAgentColor(agent: AgentType): string {
  const colors: Record<AgentType, string> = {
    code_explainer: "#58A6FF",
    debugger: "#F85149",
    api_mentor: "#3FB950",
    project_builder: "#BC8CFF",
    repo_explainer: "#FFA657",
    system_design: "#56D4DD",
    error_simulator: "#D29922",
  };
  return colors[agent];
}
