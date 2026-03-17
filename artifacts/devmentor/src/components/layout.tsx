import React from 'react';
import { useStore } from '@/store/use-store';
import {
  Files,
  Search,
  Bot,
  Settings,
  TerminalSquare,
  Bug,
  Cpu,
  LayoutTemplate,
  MessageSquare,
  Plus
} from 'lucide-react';
import {
  useListSessions,
  useCreateSession,
  useDeleteSession,
  AgentType
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';

export const AgentColors: Record<string, string> = {
  code_explainer: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  debugger: 'bg-red-500/20 text-red-400 border-red-500/30',
  api_mentor: 'bg-green-500/20 text-green-400 border-green-500/30',
  project_builder: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  repo_explainer: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  system_design: 'bg-teal-500/20 text-teal-400 border-teal-500/30',
  error_simulator: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  auto: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
};

const AgentNames: Record<string, string> = {
  code_explainer: 'Code Explainer',
  debugger: 'Debugger',
  api_mentor: 'API Mentor',
  project_builder: 'Project Builder',
  repo_explainer: 'Repo Explainer',
  system_design: 'System Design',
  error_simulator: 'Error Simulator',
  auto: 'Auto Router',
};

export function ActivityBar() {
  const { leftPanelTab, setLeftPanelTab, sidebarOpen, setSidebarOpen, activeView, setActiveView } = useStore();

  const handleTabClick = (tab: 'explorer' | 'search' | 'agents') => {
    if (leftPanelTab === tab && sidebarOpen) {
      setSidebarOpen(false);
    } else {
      setLeftPanelTab(tab);
      setSidebarOpen(true);
    }
  };

  return (
    <div className="w-12 h-full bg-activity-bar border-r border-border flex flex-col items-center py-4 shrink-0 z-10">
      <div className="flex flex-col gap-4 w-full items-center">
        <button
          onClick={() => handleTabClick('explorer')}
          className={`p-2 rounded-lg transition-colors ${leftPanelTab === 'explorer' && sidebarOpen ? 'text-activity-active' : 'text-activity-foreground hover:text-activity-active'}`}
          title="Explorer (Sessions)"
        >
          <Files className="w-6 h-6" strokeWidth={1.5} />
        </button>
        <button
          onClick={() => handleTabClick('agents')}
          className={`p-2 rounded-lg transition-colors ${leftPanelTab === 'agents' && sidebarOpen ? 'text-activity-active' : 'text-activity-foreground hover:text-activity-active'}`}
          title="Agents"
        >
          <Bot className="w-6 h-6" strokeWidth={1.5} />
        </button>
      </div>

      <div className="flex flex-col gap-4 w-full items-center mt-auto">
        <button
          onClick={() => setActiveView('editor')}
          className={`p-2 rounded-lg transition-colors ${activeView === 'editor' ? 'text-activity-active bg-white/5' : 'text-activity-foreground hover:text-activity-active'}`}
          title="Code Editor"
        >
          <TerminalSquare className="w-6 h-6" strokeWidth={1.5} />
        </button>
        <button
          onClick={() => setActiveView('error-simulator')}
          className={`p-2 rounded-lg transition-colors ${activeView === 'error-simulator' ? 'text-activity-active bg-white/5' : 'text-activity-foreground hover:text-activity-active'}`}
          title="Error Simulator"
        >
          <Bug className="w-6 h-6" strokeWidth={1.5} />
        </button>
        <button
          onClick={() => setActiveView('architecture')}
          className={`p-2 rounded-lg transition-colors ${activeView === 'architecture' ? 'text-activity-active bg-white/5' : 'text-activity-foreground hover:text-activity-active'}`}
          title="Architecture Visualizer"
        >
          <LayoutTemplate className="w-6 h-6" strokeWidth={1.5} />
        </button>
        <button className="p-2 rounded-lg text-activity-foreground hover:text-activity-active transition-colors mt-4">
          <Settings className="w-6 h-6" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

export function Sidebar() {
  const { sidebarOpen, leftPanelTab, currentSessionId, setSessionId, selectedAgent, setSelectedAgent } = useStore();
  const { data: sessionsData, isLoading } = useListSessions();
  const createSession = useCreateSession();
  const deleteSession = useDeleteSession();
  const queryClient = useQueryClient();

  if (!sidebarOpen) return null;

  const handleCreateSession = async () => {
    createSession.mutate(
      { data: { title: `Session ${format(new Date(), 'HH:mm')}` } },
      {
        onSuccess: (session) => {
          queryClient.invalidateQueries({ queryKey: ['/api/sessions'] });
          setSessionId(session.id);
        }
      }
    );
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteSession.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['/api/sessions'] });
          if (currentSessionId === id) setSessionId(null);
        }
      }
    );
  };

  return (
    <div className="w-64 h-full bg-sidebar border-r border-border flex flex-col shrink-0">
      <div className="h-9 flex items-center px-4 shrink-0 text-xs font-semibold tracking-wider text-sidebar-foreground uppercase">
        {leftPanelTab === 'explorer' ? 'Explorer' : leftPanelTab === 'agents' ? 'AI Agents' : 'Search'}
      </div>
      
      <ScrollArea className="flex-1">
        {leftPanelTab === 'explorer' && (
          <div className="p-2 flex flex-col gap-1">
            <div className="flex items-center justify-between px-2 py-1 mb-2 group">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Chat Sessions</span>
              <button onClick={handleCreateSession} className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            {isLoading ? (
              <div className="px-2 text-sm text-muted-foreground">Loading...</div>
            ) : sessionsData?.sessions?.length === 0 ? (
              <div className="px-2 py-4 text-xs text-center text-muted-foreground">No sessions yet.</div>
            ) : (
              sessionsData?.sessions.map(session => (
                <div
                  key={session.id}
                  onClick={() => setSessionId(session.id)}
                  className={`flex items-center gap-2 px-2 py-1.5 cursor-pointer rounded-md group text-sm ${currentSessionId === session.id ? 'bg-primary/20 text-white' : 'text-sidebar-foreground hover:bg-white/5'}`}
                >
                  <MessageSquare className="w-4 h-4 shrink-0 opacity-70" />
                  <span className="truncate flex-1">{session.title}</span>
                  <button 
                    onClick={(e) => handleDelete(e, session.id)}
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                  >
                    &times;
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {leftPanelTab === 'agents' && (
          <div className="p-2 flex flex-col gap-1">
             <div className="px-2 py-1 mb-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Available Mentors</span>
            </div>
            {Object.keys(AgentNames).map(agentKey => {
              const isSelected = selectedAgent === agentKey;
              return (
                <div
                  key={agentKey}
                  onClick={() => setSelectedAgent(agentKey as any)}
                  className={`flex items-center gap-3 px-2 py-2 cursor-pointer rounded-md text-sm border border-transparent ${isSelected ? 'bg-white/10 border-white/10 text-white' : 'text-sidebar-foreground hover:bg-white/5'}`}
                >
                  <div className={`w-3 h-3 rounded-full border ${AgentColors[agentKey].split(' ')[0]} ${AgentColors[agentKey].split(' ')[2]}`} />
                  <span className="truncate">{AgentNames[agentKey]}</span>
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
