import { useState, useRef } from 'react';
import { Search, Plus, Minus, RotateCcw, Download, Share2, Settings, Filter, X, Brain, Users, FileText, MessageSquare, Mail, Link2, Trash2, Edit, Eye, EyeOff, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

const mockNodes = [
  { id: '1', type: 'Project', label: 'TeamWeave Memory', x: 400, y: 200, size: 40, color: '#0ea5e9' },
  { id: '2', type: 'Person', label: 'Sarah Chen', x: 200, y: 100, size: 30, color: '#8b5cf6' },
  { id: '3', type: 'Person', label: 'Mike Johnson', x: 600, y: 100, size: 30, color: '#8b5cf6' },
  { id: '4', type: 'Topic', label: 'Architecture', x: 400, y: 350, size: 35, color: '#22c55e' },
  { id: '5', type: 'Document', label: 'API Design Doc v2.1', x: 600, y: 350, size: 35, color: '#3b82f6' },
  { id: '6', type: 'Decision', label: 'Use Next.js 14', x: 200, y: 350, size: 35, color: '#f59e0b' },
  { id: '7', type: 'Integration', label: 'Slack', x: 100, y: 250, size: 30, color: '#a855f7' },
  { id: '8', type: 'Integration', label: 'Gmail', x: 700, y: 250, size: 30, color: '#ef4444' },
  { id: '9', type: 'Topic', label: 'Q4 Planning', x: 400, y: 50, size: 35, color: '#22c55e' },
  { id: '10', type: 'Task', label: 'Create RFC', x: 200, y: 450, size: 30, color: '#f97316' },
];

const mockEdges = [
  { id: 'e1', source: '1', target: '2', type: 'OWNS' },
  { id: 'e2', source: '1', target: '3', type: 'OWNS' },
  { id: 'e3', source: '1', target: '4', type: 'HAS_TOPIC' },
  { id: 'e4', source: '1', target: '9', type: 'HAS_TOPIC' },
  { id: 'e5', source: '2', target: '6', type: 'DECIDED' },
  { id: 'e6', source: '3', target: '5', type: 'CREATED' },
  { id: 'e7', source: '4', target: '6', type: 'RELATES_TO' },
  { id: 'e8', source: '7', target: '1', type: 'SYNCED_TO' },
  { id: 'e9', source: '8', target: '1', type: 'SYNCED_TO' },
  { id: 'e10', source: '2', target: '10', type: 'ASSIGNED' },
];

const typeColors: Record<string, string> = {
  Person: '#8b5cf6',
  Project: '#0ea5e9',
  Topic: '#22c55e',
  Document: '#3b82f6',
  Decision: '#f59e0b',
  Integration: '#a855f7',
  Task: '#f97316',
  Organization: '#ec4899',
  Event: '#14b8a6',
  Technology: '#6366f1',
};

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  Person: Users,
  Project: Brain,
  Topic: FileText,
  Document: FileText,
  Decision: Brain,
  Integration: Link2,
  Task: FileText,
  Organization: Users,
  Event: FileText,
  Technology: Brain,
};

export default function KnowledgeGraph() {
  const [nodes, setNodes] = useState(mockNodes);
  const [edges, setEdges] = useState(mockEdges);
  const [selectedNode, setSelectedNode] = useState<typeof mockNodes[0] | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [filterType, setFilterType] = useState<string>('all');
  const [showLabels, setShowLabels] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newNode, setNewNode] = useState({ label: '', type: 'Topic' });
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const types = ['all', 'Person', 'Project', 'Topic', 'Document', 'Decision', 'Integration', 'Task', 'Organization', 'Event', 'Technology'];

  const filteredNodes = filterType === 'all' ? nodes : nodes.filter(n => n.type === filterType);
  const filteredEdges = edges.filter(e =>
    filteredNodes.some(n => n.id === e.source) && filteredNodes.some(n => n.id === e.target)
  );

  const SelectedIcon = selectedNode ? (typeIcons[selectedNode.type] || FileText) : FileText;

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom(prev => {
      const newZoom = Math.min(Math.max(prev - e.deltaY * 0.001, 0.1), 3);
      return newZoom;
    });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === containerRef.current || e.target === svgRef.current) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
    }
  };

  const handleMouseUp = () => setIsPanning(false);

  const handleNodeClick = (node: typeof mockNodes[0], e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedNode(node);
  };

  const handleBackgroundClick = () => setSelectedNode(null);

  const handleZoomIn = () => setZoom(prev => Math.min(prev * 1.2, 3));
  const handleZoomOut = () => setZoom(prev => Math.max(prev / 1.2, 0.1));
  const handleResetView = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  const createNode = () => {
    if (!newNode.label.trim()) return;
    const newNodeObj = {
      id: Date.now().toString(),
      type: newNode.type,
      label: newNode.label,
      x: 400 - pan.x / zoom + (Math.random() - 0.5) * 200,
      y: 300 - pan.y / zoom + (Math.random() - 0.5) * 200,
      size: 30,
      color: typeColors[newNode.type] || '#6366f1',
    };
    setNodes(prev => [...prev, newNodeObj]);
    setIsCreating(false);
    setNewNode({ label: '', type: 'Topic' });
  };

  const deleteNode = (id: string) => {
    setNodes(prev => prev.filter(n => n.id !== id));
    setEdges(prev => prev.filter(e => e.source !== id && e.target !== id));
    if (selectedNode?.id === id) setSelectedNode(null);
  };

  return (
    <div className="h-[calc(100vh-200px)] flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Knowledge Graph</h1>
          <p className="text-muted-foreground">Visualize relationships between people, projects, documents, and decisions</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 rounded-xl"><Filter className="w-4 h-4" /> Filter: {filterType === 'all' ? 'All Types' : filterType}</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-xl">
              <DropdownMenuLabel>Node Types</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {types.map(type => (
                <DropdownMenuItem key={type} onClick={() => setFilterType(type)} className="flex items-center gap-2">
                  <span className={cn('w-3 h-3 rounded-full', type !== 'all' && `bg-[${typeColors[type]}]`)} />
                  <span className="flex-1 capitalize">{type === 'all' ? 'All Types' : type}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline" size="icon" className="rounded-xl" onClick={handleZoomIn}><Plus className="w-4 h-4" /></Button>
          <Button variant="outline" size="icon" className="rounded-xl" onClick={handleZoomOut}><Minus className="w-4 h-4" /></Button>
          <Button variant="outline" size="icon" className="rounded-xl" onClick={handleResetView}><RotateCcw className="w-4 h-4" /></Button>

          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild><Button className="rounded-xl"><Plus className="w-4 h-4 mr-2" /> Add Node</Button></DialogTrigger>
            <DialogContent className="rounded-2xl">
              <DialogHeader><DialogTitle>Add New Node</DialogTitle><DialogDescription>Create a new entity in the knowledge graph</DialogDescription></DialogHeader>
              <form onSubmit={e => { e.preventDefault(); createNode(); }} className="space-y-4">
                <div className="space-y-2"><Label htmlFor="label">Label</Label><Input id="label" value={newNode.label} onChange={e => setNewNode({...newNode, label: e.target.value})} placeholder="Node name" autoFocus className="rounded-xl" /></div>
                <div className="space-y-2"><Label htmlFor="type">Type</Label><Select value={newNode.type} onValueChange={v => setNewNode({...newNode, type: v})}><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl">{Object.keys(typeColors).map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
                <DialogFooter><Button type="button" variant="outline" className="rounded-xl" onClick={() => setIsCreating(false)}>Cancel</Button><Button type="submit" className="rounded-xl">Create Node</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex-1 relative overflow-hidden border border-border/60 rounded-2xl bg-background bg-grid before:absolute before:inset-0 before:bg-noise before:opacity-[0.03] before:pointer-events-none" ref={containerRef} onWheel={handleWheel} onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} onClick={handleBackgroundClick}>
        <svg ref={svgRef} className="w-full h-full relative z-0" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: '0 0' }}>
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#9ca3af" />
            </marker>
          </defs>

          {filteredEdges.map(edge => {
            const sourceNode = nodes.find(n => n.id === edge.source);
            const targetNode = nodes.find(n => n.id === edge.target);
            if (!sourceNode || !targetNode) return null;

            return (
              <line
                key={edge.id}
                x1={sourceNode.x}
                y1={sourceNode.y}
                x2={targetNode.x}
                y2={targetNode.y}
                stroke="#9ca3af"
                strokeWidth={1.5 / zoom}
                markerEnd="url(#arrowhead)"
                style={{ pointerEvents: 'none' }}
              />
            );
          })}

          {filteredNodes.map(node => {
            const Icon = typeIcons[node.type] || FileText;
            const isSelected = selectedNode?.id === node.id;

            return (
              <g key={node.id} onClick={e => handleNodeClick(node, e)} style={{ cursor: 'pointer' }}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={node.size}
                  fill={node.color}
                  stroke={isSelected ? '#0ea5e9' : 'transparent'}
                  strokeWidth={isSelected ? 3 / zoom : 0}
                  filter="drop-shadow(0 2px 4px rgba(0,0,0,0.1))"
                  style={{ transition: 'all 0.2s' }}
                />
                {showLabels && (
                  <text
                    x={node.x}
                    y={node.y + node.size + 18 / zoom}
                    textAnchor="middle"
                    fontSize={11 / zoom}
                    fill="#374151"
                    fontWeight={isSelected ? 600 : 400}
                    style={{ pointerEvents: 'none', userSelect: 'none' }}
                  >
                    {node.label}
                  </text>
                )}
                {isSelected && (
                  <circle
                    cx={node.x + node.size - 8 / zoom}
                    cy={node.y - node.size + 8 / zoom}
                    r={8 / zoom}
                    fill="#ef4444"
                    onClick={e => { e.stopPropagation(); deleteNode(node.id); }}
                    style={{ cursor: 'pointer' }}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {selectedNode && (
          <div className="absolute bottom-4 right-4 bg-background border border-border/60 rounded-2xl shadow-lg p-5 min-w-[250px] max-w-[350px] z-10 animate-fade-in-up">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ring-1', `bg-[${selectedNode.color}] ring-[${selectedNode.color}]/30`)}>
                  <SelectedIcon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold">{selectedNode.label}</h4>
                  <Badge variant="outline" className="capitalize">{selectedNode.type.toLowerCase()}</Badge>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setSelectedNode(null)}><X className="w-4 h-4" /></Button>
            </div>
            <div className="space-y-2 text-sm">
              <p className="text-muted-foreground">Connected to {edges.filter(e => e.source === selectedNode.id || e.target === selectedNode.id).length} other nodes</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 rounded-xl"><Edit className="w-4 h-4 mr-1" />Edit</Button>
                <Button variant="outline" size="sm" className="flex-1 rounded-xl"><Eye className="w-4 h-4 mr-1" />Focus</Button>
              </div>
            </div>
          </div>
        )}

        <div className="absolute top-4 left-4 bg-background/80 backdrop-blur-sm border border-border/60 rounded-xl p-1.5 flex flex-col gap-1">
          <Button variant="ghost" size="icon" className="rounded-lg hover:-translate-y-0.5 transition-transform" onClick={handleZoomIn} title="Zoom In"><Plus className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="rounded-lg hover:-translate-y-0.5 transition-transform" onClick={handleZoomOut} title="Zoom Out"><Minus className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="rounded-lg hover:-translate-y-0.5 transition-transform" onClick={handleResetView} title="Reset View"><RotateCcw className="w-4 h-4" /></Button>
        </div>

        <div className="absolute bottom-4 left-4 bg-background/80 backdrop-blur-sm border border-border/60 rounded-xl p-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Zoom: {Math.round(zoom * 100)}%</span>
            <span className="text-border/40">|</span>
            <span>{filteredNodes.length} nodes</span>
            <span className="text-border/40">|</span>
            <span>{filteredEdges.length} edges</span>
          </div>
          <label className="flex items-center gap-2 mt-2 text-sm cursor-pointer">
            <input type="checkbox" checked={showLabels} onChange={e => setShowLabels(e.target.checked)} className="rounded border-input" />
            Show Labels
          </label>
        </div>
      </div>
    </div>
  );
}
