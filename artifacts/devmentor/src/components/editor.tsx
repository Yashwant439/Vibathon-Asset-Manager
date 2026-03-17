import React, { useRef, useState } from 'react';
import { useStore } from '@/store/use-store';
import { FileCode, Play } from 'lucide-react';
import { useAnalyzeCode } from '@workspace/api-client-react';

export function CodeEditor() {
  const { editorCode, setEditorCode, currentSessionId } = useStore();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const analyzeMutation = useAnalyzeCode();

  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      const newValue = editorCode.substring(0, start) + '  ' + editorCode.substring(end);
      setEditorCode(newValue);
      
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
        }
      }, 0);
    }
  };

  const handleAnalyze = () => {
    if (!editorCode.trim()) return;
    setIsAnalyzing(true);
    analyzeMutation.mutate(
      { data: { code: editorCode, language: 'typescript', sessionId: currentSessionId || undefined } },
      {
        onSettled: () => setIsAnalyzing(false),
      }
    );
  };

  const lines = editorCode.split('\n').length;
  const lineNumbers = Array.from({ length: Math.max(lines, 30) }, (_, i) => i + 1);

  return (
    <div className="flex flex-col h-full bg-background border-r border-border">
      <div className="h-9 border-b border-border flex items-center px-4 bg-[#1e1e1e] shrink-0">
        <div className="flex items-center gap-2 text-sm text-foreground/80">
          <FileCode className="w-4 h-4 text-blue-400" />
          <span>workspace.ts</span>
        </div>
        <div className="ml-auto flex items-center">
          <button 
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="flex items-center gap-1.5 px-3 py-1 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 rounded text-xs transition-colors disabled:opacity-50"
          >
            <Play className="w-3 h-3" />
            {isAnalyzing ? 'Analyzing...' : 'Analyze Code'}
          </button>
        </div>
      </div>
      
      <div className="flex-1 flex overflow-hidden bg-[#1e1e1e] relative">
        <div 
          ref={lineNumbersRef}
          className="w-12 shrink-0 bg-transparent text-[#6e7681] text-right pr-4 py-4 select-none overflow-hidden font-mono text-sm leading-[1.5]"
        >
          {lineNumbers.map(n => (
            <div key={n} className="h-[1.5em]">{n}</div>
          ))}
        </div>
        
        <textarea
          ref={textareaRef}
          value={editorCode}
          onChange={(e) => setEditorCode(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          className="flex-1 bg-transparent text-[#d4d4d4] font-mono text-sm leading-[1.5] p-4 pl-0 resize-none outline-none whitespace-pre overflow-auto"
          placeholder="Type or paste your code here..."
        />
      </div>
    </div>
  );
}
