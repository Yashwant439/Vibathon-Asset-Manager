import React, { useState } from 'react';
import { useStore } from '@/store/use-store';
import { useSimulateError, useGenerateArchitecture } from '@workspace/api-client-react';
import { Bug, Play, Server, Database, Globe, Network, ShieldAlert, Clock, Code2 } from 'lucide-react';
import { ReactFlow, Controls, Background, Node, Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

export function ErrorSimulator() {
  const mutation = useSimulateError();
  const [result, setResult] = useState<any>(null);

  const errors = [
    { id: 'cors', label: 'CORS Policy Blocked', icon: Globe },
    { id: 'rate_limit', label: 'Rate Limit Exceeded (429)', icon: Clock },
    { id: 'auth', label: 'Authentication Failed (401)', icon: ShieldAlert },
    { id: 'env_variable', label: 'Missing Env Variable', icon: Code2 },
    { id: 'network_timeout', label: 'Network Timeout', icon: Network },
    { id: '500_server_error', label: 'Internal Server Error (500)', icon: Server },
  ];

  const handleSimulate = (errorType: any) => {
    mutation.mutate(
      { data: { errorType } },
      { onSuccess: (res) => setResult(res) }
    );
  };

  return (
    <div className="flex flex-col h-full bg-background border-r border-border overflow-y-auto">
      <div className="h-9 border-b border-border flex items-center px-4 bg-[#1e1e1e] shrink-0">
        <div className="flex items-center gap-2 text-sm text-foreground/80">
          <Bug className="w-4 h-4 text-yellow-500" />
          <span>Error Simulator Environment</span>
        </div>
      </div>
      
      <div className="p-6 max-w-4xl mx-auto w-full">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-2">Simulate Real Errors</h2>
          <p className="text-muted-foreground">Trigger common development errors to learn how to identify, debug, and fix them in a safe environment.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {errors.map(err => {
            const Icon = err.icon;
            return (
              <button
                key={err.id}
                onClick={() => handleSimulate(err.id)}
                disabled={mutation.isPending}
                className="flex flex-col items-center justify-center p-6 bg-card border border-border rounded-xl hover:border-primary/50 hover:bg-white/5 transition-all text-center group"
              >
                <Icon className="w-8 h-8 mb-3 text-muted-foreground group-hover:text-primary transition-colors" />
                <span className="font-medium text-sm text-foreground group-hover:text-white">{err.label}</span>
              </button>
            )
          })}
        </div>

        {mutation.isPending && (
          <div className="p-12 text-center text-muted-foreground animate-pulse">
            Simulating error scenario...
          </div>
        )}

        {result && !mutation.isPending && (
          <div className="bg-card border border-red-500/30 rounded-xl overflow-hidden shadow-lg animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-red-500/10 px-6 py-4 border-b border-red-500/20">
              <h3 className="text-lg font-bold text-red-400 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5" />
                {result.title}
              </h3>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <h4 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">Console Output</h4>
                <pre className="bg-[#1e1e1e] border border-border rounded-md p-4 text-red-400 font-mono text-sm whitespace-pre-wrap">
                  {result.simulatedError}
                </pre>
              </div>
              <div>
                <h4 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">Why This Happens</h4>
                <p className="text-foreground/90 leading-relaxed text-sm">{result.explanation}</p>
              </div>
              <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                <h4 className="text-xs uppercase tracking-wider text-green-500 font-semibold mb-2">How To Fix It</h4>
                <p className="text-foreground/90 leading-relaxed text-sm">{result.solution}</p>
              </div>
              {result.bestPractices && result.bestPractices.length > 0 && (
                <div>
                  <h4 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">Best Practices</h4>
                  <ul className="list-disc pl-5 text-sm text-foreground/80 space-y-1">
                    {result.bestPractices.map((bp: string, i: number) => <li key={i}>{bp}</li>)}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ArchitectureVisualizer() {
  const [description, setDescription] = useState('A React frontend application talking to a Node.js Express backend, storing data in a PostgreSQL database with Redis for caching.');
  const mutation = useGenerateArchitecture();
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);

  const handleGenerate = () => {
    if (!description.trim()) return;
    mutation.mutate(
      { data: { description } },
      {
        onSuccess: (data) => {
          // Layout nodes in a simple grid
          const newNodes: Node[] = data.nodes.map((n, i) => {
             const row = Math.floor(i / 3);
             const col = i % 3;
             let bgClass = '#1e1e1e';
             let borderClass = '#3c3c3c';
             
             if (n.type === 'frontend') { borderClass = '#007acc'; }
             else if (n.type === 'backend') { borderClass = '#4caf50'; }
             else if (n.type === 'database') { borderClass = '#f44336'; }
             else if (n.type === 'cache') { borderClass = '#ff9800'; }

             return {
               id: n.id,
               position: { x: col * 250 + 100, y: row * 150 + 100 },
               data: { 
                 label: (
                   <div className="flex flex-col items-center p-2 text-center">
                     <span className="text-[10px] uppercase font-bold opacity-70 mb-1">{n.type}</span>
                     <span className="font-semibold text-sm">{n.label}</span>
                   </div>
                 ) 
               },
               style: {
                 background: bgClass,
                 color: '#e5e5e5',
                 border: `2px solid ${borderClass}`,
                 borderRadius: '8px',
                 width: 180,
                 boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)'
               }
             };
          });

          const newEdges: Edge[] = data.edges.map(e => ({
            id: `${e.from}-${e.to}`,
            source: e.from,
            target: e.to,
            label: e.label,
            animated: true,
            style: { stroke: '#858585', strokeWidth: 2 },
            labelStyle: { fill: '#d4d4d4', fontWeight: 500 },
            labelBgStyle: { fill: '#252526' }
          }));

          setNodes(newNodes);
          setEdges(newEdges);
        }
      }
    );
  };

  return (
    <div className="flex flex-col h-full bg-background border-r border-border">
      <div className="h-9 border-b border-border flex items-center px-4 bg-[#1e1e1e] shrink-0">
        <div className="flex items-center gap-2 text-sm text-foreground/80">
          <LayoutTemplate className="w-4 h-4 text-purple-400" />
          <span>System Architecture Designer</span>
        </div>
      </div>

      <div className="flex flex-col h-full">
        <div className="p-4 border-b border-border bg-[#252526] shrink-0">
          <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2 block">Describe your architecture</label>
          <div className="flex gap-2">
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="E.g., Next.js app with tRPC backend and MongoDB..."
              className="flex-1 bg-[#1e1e1e] border border-border focus:border-primary text-foreground text-sm rounded-md px-3 py-2 outline-none transition-colors"
            />
            <button
              onClick={handleGenerate}
              disabled={mutation.isPending || !description.trim()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
            >
              {mutation.isPending ? 'Generating...' : 'Generate Canvas'}
              <Play className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-[#1e1e1e] relative">
          {nodes.length > 0 ? (
            <ReactFlow 
              nodes={nodes} 
              edges={edges} 
              fitView 
              colorMode="dark"
            >
              <Background color="#333" gap={20} />
              <Controls className="bg-[#252526] border border-[#3c3c3c] fill-white" />
            </ReactFlow>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              <div className="text-center max-w-sm">
                <Network className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p>Enter a description above to automatically generate a system architecture diagram.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
