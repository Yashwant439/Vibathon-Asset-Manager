import React from 'react';
import { useStore } from '@/store/use-store';
import { ActivityBar, Sidebar } from '@/components/layout';
import { CodeEditor } from '@/components/editor';
import { ChatPanel } from '@/components/chat';
import { ErrorSimulator, ArchitectureVisualizer } from '@/components/tools';

export default function IDE() {
  const { activeView } = useStore();

  const renderCenterPanel = () => {
    switch (activeView) {
      case 'editor':
        return <CodeEditor />;
      case 'error-simulator':
        return <ErrorSimulator />;
      case 'architecture':
        return <ArchitectureVisualizer />;
      default:
        return <CodeEditor />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans">
      <ActivityBar />
      <Sidebar />
      
      {/* Center content panel - flexible width */}
      <div className="flex-1 flex flex-col min-w-[300px]">
        {renderCenterPanel()}
      </div>

      {/* Right chat panel - fixed/max width */}
      <div className="w-[450px] shrink-0 border-l border-border h-full hidden lg:flex flex-col">
        <ChatPanel />
      </div>

      {/* Status Bar */}
      <div className="fixed bottom-0 left-0 right-0 h-6 bg-[#007acc] text-white text-[11px] flex items-center px-4 z-50">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/></svg>
            DevMentor AI Ready
          </span>
          <span className="opacity-80 hover:opacity-100 cursor-pointer transition-opacity">
            Prettier: Check
          </span>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <span className="cursor-pointer hover:opacity-80">UTF-8</span>
          <span className="cursor-pointer hover:opacity-80">TypeScript React</span>
        </div>
      </div>
    </div>
  );
}
