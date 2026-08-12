'use client';

import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Minus, RotateCcw, X, Brain, Users, FileText, Link2, Trash2, Edit, SlidersHorizontal, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';

interface GraphNode {
  id: string;
  type: string;
  label: string;
  properties: Record<string, unknown>;
  position: { x: number; y: number } | null;
  author?: { id: string; name: string | null };
}

interface GraphEdge {
  id: string;
  sourceId: string;
  targetId: string;
  type: string;
  properties: Record<string, unknown>;
  weight: number;
}

interface GraphData {
  id: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

const typeColors: Record<string, string> = {
  Person: '#7c3aed', Project: '#2563eb', Topic: '#059669', Document: '#2563eb',
  Decision: '#d97706', Integration: '#9333ea', Task: '#ea580c', Organization: '#ec4899', Event: '#14b8a6', Technology: '#6366f1',
};

const typeIcons: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  Person: Users, Project: Brain, Topic: FileText, Document: FileText,
  Decision: Brain, Integration: Link2, Task: FileText, Organization: Users, Event: FileText, Technology: Brain,
};

const types = ['all', 'Person', 'Project', 'Topic', 'Document', 'Decision', 'Integration', 'Task', 'Organization', 'Event', 'Technology'];

export default function KnowledgeGraphPage() {
  const queryClient = useQueryClient();
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [filterType, setFilterType] = useState('all');
  const [showLabels, setShowLabels] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newNode, setNewNode] = useState({ label: '', type: 'Topic' });
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const { data: graphData, isLoading } = useQuery({
    queryKey: ['graph'],
    queryFn: async () => {
      const res = await fetch('/api/graph');
      if (!res.ok) throw new Error('Failed to fetch graph');
      const data = await res.json();
      return data.graph as GraphData | null;
    },
  });

  const createNodeMutation = useMutation({
    mutationFn: async (data: { type: string; label: string; position: { x: number; y: number } }) => {
      const res = await fetch('/api/graph', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to create node');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['graph'] });
      toast({ title: 'Node created' });
      setIsCreating(false);
      setNewNode({ label: '', type: 'Topic' });
    },
    onError: () => toast({ title: 'Error', description: 'Failed to create node', variant: 'destructive' }),
  });

  const nodes: GraphNode[] = graphData?.nodes ?? [];
  const edges: GraphEdge[] = graphData?.edges ?? [];

  // Add position data for nodes without positions
  const nodesWithPosition = nodes.map((node, i) => ({
    ...node,
    position: node.position ?? { x: 200 + (i % 4) * 150, y: 100 + Math.floor(i / 4) * 150 },
  }));

  const filteredNodes = filterType === 'all' ? nodesWithPosition : nodesWithPosition.filter(n => n.type === filterType);
  const filteredEdges = edges.filter(e => filteredNodes.some(n => n.id === e.sourceId) && filteredNodes.some(n => n.id === e.targetId));

  const handleWheel = (e: React.WheelEvent) => { e.preventDefault(); setZoom(prev => Math.min(Math.max(prev - e.deltaY * 0.001, 0.1), 3)); };
  const handleMouseDown = (e: React.MouseEvent) => { if (e.target === containerRef.current || e.target === svgRef.current) { setIsPanning(true); setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y }); }};
  const handleMouseMove = (e: React.MouseEvent) => { if (isPanning) setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y }); };
  const handleMouseUp = () => setIsPanning(false);
  const handleZoomIn = () => setZoom(prev => Math.min(prev * 1.2, 3));
  const handleZoomOut = () => setZoom(prev => Math.max(prev / 1.2, 0.1));
  const handleResetView = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  const createNode = () => {
    if (!newNode.label.trim()) return;
    createNodeMutation.mutate({
      type: newNode.type,
      label: newNode.label,
      position: { x: 400 - pan.x / zoom + (Math.random() - 0.5) * 200, y: 300 - pan.y / zoom + (Math.random() - 0.5) * 200 },
    });
  };

  const deleteNode = (_id: string) => {
    // TODO: Add DELETE endpoint for nodes
    toast({ title: 'Delete not yet implemented', description: 'API endpoint for deleting nodes is needed' });
  };

  return (
    <div className="h-[calc(100vh-180px)] flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 flex-shrink-0 animate-fade-in-up">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Knowledge Graph</h1>
          <p className="text-muted-foreground">Visualize relationships between people, projects, documents, and decisions</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isLoading && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 h-9 rounded-xl"><SlidersHorizontal className="w-4 h-4" /> {filterType === 'all' ? 'All Types' : filterType}</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Node Types</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {types.map(type => (
                <DropdownMenuItem key={type} onClick={() => setFilterType(type)} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={type !== 'all' ? { backgroundColor: typeColors[type] } : { backgroundColor: '#9ca3af' }} />
                  <span className="flex-1 capitalize">{type === 'all' ? 'All Types' : type}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="flex items-center border border-border/60 rounded-xl overflow-hidden">
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-none" onClick={handleZoomIn} aria-label="Zoom in"><Plus className="w-4 h-4" /></Button>
            <span className="text-xs text-muted-foreground min-w-[2.5rem] text-center border-x border-border/60 h-9 flex items-center justify-center">{Math.round(zoom * 100)}%</span>
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-none" onClick={handleZoomOut} aria-label="Zoom out"><Minus className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-none border-l border-border/60" onClick={handleResetView} aria-label="Reset view"><RotateCcw className="w-4 h-4" /></Button>
          </div>

          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild><Button className="h-9 rounded-xl"><Plus className="w-4 h-4 mr-1" />Add Node</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add New Node</DialogTitle><DialogDescription>Create a new entity in the knowledge graph</DialogDescription></DialogHeader>
              <form onSubmit={e => { e.preventDefault(); createNode(); }} className="space-y-4">
                <div className="space-y-1.5"><Label>Label</Label><Input value={newNode.label} onChange={e => setNewNode({...newNode, label: e.target.value})} placeholder="Node name" /></div>
                <div className="space-y-1.5"><Label>Type</Label><select value={newNode.type} onChange={e => setNewNode({...newNode, type: e.target.value})} className="w-full h-11 rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring">{Object.keys(typeColors).map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                <DialogFooter><Button type="button" variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button><Button type="submit">Create Node</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Graph Canvas */}
      <div className="flex-1 relative overflow-hidden border border-border/60 rounded-2xl bg-card" ref={containerRef} onWheel={handleWheel} onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
        {/* Grid Background */}
        <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />
        <div className="absolute inset-0 bg-noise opacity-20 pointer-events-none" />

        <svg ref={svgRef} className="w-full h-full" role="img" aria-label="Knowledge graph visualization" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: '0 0' }}>
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#9ca3af" />
            </marker>
          </defs>

          {filteredEdges.map(edge => {
            const s = nodesWithPosition.find(n => n.id === edge.sourceId);
            const t = nodesWithPosition.find(n => n.id === edge.targetId);
            if (!s || !t) return null;
            return <line key={edge.id} x1={s.position.x} y1={s.position.y} x2={t.position.x} y2={t.position.y} stroke="#9ca3af" strokeWidth={1.5 / zoom} markerEnd="url(#arrowhead)" style={{ pointerEvents: 'none' }} />;
          })}

          {filteredNodes.map(node => {
            const isSelected = selectedNode?.id === node.id;
            const nodeColor = typeColors[node.type] || '#6366f1';
            return (
              <g key={node.id} onClick={e => { e.stopPropagation(); setSelectedNode(node); }} style={{ cursor: 'pointer' }} aria-label={`${node.type}: ${node.label}`} role="button" tabIndex={0}>
                <circle cx={node.position.x} cy={node.position.y} r={30} fill={nodeColor} stroke={isSelected ? '#2563eb' : 'transparent'} strokeWidth={isSelected ? 3 / zoom : 0} filter="drop-shadow(0 2px 8px rgba(0,0,0,0.15))" className="transition-all duration-200 hover:saturate-150" />
                {showLabels && (
                  <text x={node.position.x} y={node.position.y + 46 / zoom} textAnchor="middle" fontSize={11 / zoom} fill="hsl(var(--foreground))" fontWeight={isSelected ? 600 : 400} style={{ pointerEvents: 'none', userSelect: 'none' }} className="drop-shadow-sm">
                    {node.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Overlay info */}
        <div className="absolute bottom-4 left-4 bg-background/90 backdrop-blur-sm border border-border/60 rounded-xl p-3 text-xs text-muted-foreground">
          <span>{filteredNodes.length} nodes · {filteredEdges.length} edges</span>
          <label className="flex items-center gap-2 mt-1.5 cursor-pointer">
            <input type="checkbox" checked={showLabels} onChange={e => setShowLabels(e.target.checked)} className="rounded border-input" />
            Show Labels
          </label>
        </div>

        {/* Node Details Panel */}
        {selectedNode && (
          <div className="absolute bottom-4 right-4 bg-background/90 backdrop-blur-sm border border-border/60 rounded-2xl shadow-xl p-5 min-w-[260px] max-w-[350px] animate-fade-in-scale">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: (typeColors[selectedNode.type] || '#6366f1') + '20' }}>
                  {(() => { const Icon = typeIcons[selectedNode.type] || FileText; return <Icon className="w-5 h-5" style={{ color: typeColors[selectedNode.type] || '#6366f1' }} />; })()}
                </div>
                <div>
                  <h4 className="font-semibold text-sm">{selectedNode.label}</h4>
                  <p className="text-xs text-muted-foreground capitalize">{selectedNode.type}</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg" onClick={() => setSelectedNode(null)} aria-label="Close node details"><X className="w-4 h-4" /></Button>
            </div>
            <p className="text-xs text-muted-foreground mb-3">Connected to {edges.filter(e => e.sourceId === selectedNode.id || e.targetId === selectedNode.id).length} other nodes</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1 h-8 rounded-lg text-xs"><Edit className="w-3 h-3 mr-1" />Edit</Button>
              <Button variant="destructive" size="sm" className="flex-1 h-8 rounded-lg text-xs" onClick={() => deleteNode(selectedNode.id)}><Trash2 className="w-3 h-3 mr-1" />Delete</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
