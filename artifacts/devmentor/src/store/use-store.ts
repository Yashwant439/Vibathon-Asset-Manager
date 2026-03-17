import { create } from 'zustand';
import { AgentType } from '@workspace/api-client-react';

export type ViewType = 'editor' | 'error-simulator' | 'architecture';

interface AppState {
  currentSessionId: string | null;
  selectedAgent: AgentType | 'auto';
  editorCode: string;
  activeView: ViewType;
  sidebarOpen: boolean;
  leftPanelTab: 'explorer' | 'search' | 'agents';
  
  setSessionId: (id: string | null) => void;
  setSelectedAgent: (agent: AgentType | 'auto') => void;
  setEditorCode: (code: string) => void;
  setActiveView: (view: ViewType) => void;
  setSidebarOpen: (isOpen: boolean) => void;
  setLeftPanelTab: (tab: 'explorer' | 'search' | 'agents') => void;
}

export const useStore = create<AppState>((set) => ({
  currentSessionId: null,
  selectedAgent: 'auto',
  editorCode: '// Welcome to DevMentor AI\n// Type your code here or ask the mentor a question!\n\nfunction calculateFibonacci(n: number): number {\n  if (n <= 1) return n;\n  return calculateFibonacci(n - 1) + calculateFibonacci(n - 2);\n}\n',
  activeView: 'editor',
  sidebarOpen: true,
  leftPanelTab: 'explorer',
  
  setSessionId: (id) => set({ currentSessionId: id }),
  setSelectedAgent: (agent) => set({ selectedAgent: agent }),
  setEditorCode: (code) => set({ editorCode: code }),
  setActiveView: (view) => set({ activeView: view }),
  setSidebarOpen: (isOpen) => set({ sidebarOpen: isOpen }),
  setLeftPanelTab: (tab) => set({ leftPanelTab: tab }),
}));
