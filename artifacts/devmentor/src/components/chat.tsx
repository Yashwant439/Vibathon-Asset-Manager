import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '@/store/use-store';
import { Mic, Send, Bot, User, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useVoice } from '@/hooks/use-voice';
import { AgentColors } from './layout';
import {
  useGetSession,
  useMentorChat,
  Message,
  AgentType
} from '@workspace/api-client-react';

export function ChatPanel() {
  const { currentSessionId, selectedAgent, editorCode } = useStore();
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const { isRecording, transcript, toggleRecording, supported } = useVoice();
  
  const { data: sessionData, isLoading: sessionLoading, refetch: refetchSession } = useGetSession(currentSessionId || '', {
    query: { enabled: !!currentSessionId }
  });
  
  const chatMutation = useMentorChat();

  // Sync voice transcript to input
  useEffect(() => {
    if (transcript) {
      setInput(prev => {
        const base = prev.endsWith(' ') ? prev : prev + ' ';
        return base + transcript;
      });
    }
  }, [transcript]);

  // Auto scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [sessionData?.messages, chatMutation.isPending]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || chatMutation.isPending) return;

    const messageText = input;
    setInput('');

    chatMutation.mutate(
      {
        data: {
          message: messageText,
          sessionId: currentSessionId || undefined,
          agentType: selectedAgent as AgentType,
          context: editorCode.trim() ? `Current editor code:\n${editorCode}` : undefined
        }
      },
      {
        onSuccess: () => {
          refetchSession();
        }
      }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#1e1e1e] min-w-[300px]">
      <div className="h-9 border-b border-border flex items-center px-4 bg-[#252526] shrink-0">
        <span className="text-sm font-medium text-foreground">AI Mentor Chat</span>
        <div className="ml-auto flex items-center gap-2">
           <div className={`px-2 py-0.5 rounded text-xs border ${AgentColors[selectedAgent] || AgentColors['auto']}`}>
             {selectedAgent.replace('_', ' ').toUpperCase()}
           </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6" ref={scrollRef}>
        {!currentSessionId && !chatMutation.isPending && (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center space-y-4">
            <Bot className="w-16 h-16 opacity-20" />
            <div>
              <p className="font-medium text-foreground">Welcome to DevMentor AI</p>
              <p className="text-sm mt-1">Select a session or type a message to start.</p>
            </div>
          </div>
        )}

        {sessionData?.messages?.map((msg, idx) => (
          <ChatMessage key={msg.id || idx} message={msg} />
        ))}
        
        {chatMutation.isPending && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-primary" />
            </div>
            <div className="bg-[#2d2d2d] rounded-lg p-4 flex items-center gap-3 w-32 border border-border">
               <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
               <span className="text-xs text-muted-foreground">Thinking...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-[#252526] border-t border-border shrink-0">
        <form onSubmit={handleSubmit} className="flex gap-2 relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask your mentor something... (Shift+Enter for newline)"
            className="flex-1 bg-[#3c3c3c] border border-transparent focus:border-primary/50 text-foreground rounded-lg p-3 pr-24 min-h-[60px] max-h-[200px] resize-none outline-none text-sm shadow-sm transition-all"
          />
          <div className="absolute right-2 bottom-2 flex items-center gap-1">
            {supported && (
              <button
                type="button"
                onClick={toggleRecording}
                className={`p-2 rounded-md transition-colors ${isRecording ? 'bg-red-500/20 text-red-400' : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'}`}
                title={isRecording ? 'Stop recording' : 'Voice input'}
              >
                <Mic className={`w-4 h-4 ${isRecording ? 'animate-pulse' : ''}`} />
              </button>
            )}
            <button
              type="submit"
              disabled={!input.trim() || chatMutation.isPending}
              className="p-2 bg-primary text-primary-foreground rounded-md disabled:opacity-50 hover:bg-primary/90 transition-colors shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  const agentType = message.agentType || 'auto';
  
  return (
    <div className={`flex gap-4 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isUser ? 'bg-blue-600 text-white' : 'bg-[#333333] border border-border text-foreground'}`}>
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>
      <div className={`flex flex-col max-w-[85%] ${isUser ? 'items-end' : 'items-start'}`}>
        {!isUser && message.agentName && (
           <div className="flex items-center mb-1">
             <span className={`text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded border ${AgentColors[agentType]}`}>
               {message.agentName}
             </span>
           </div>
        )}
        <div className={`rounded-xl p-4 text-sm shadow-sm border ${
          isUser 
            ? 'bg-[#007acc] text-white border-transparent' 
            : 'bg-[#252526] text-foreground border-border'
        }`}>
          <div className="markdown-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}
