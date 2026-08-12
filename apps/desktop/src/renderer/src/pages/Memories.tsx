import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Plus, Search, SlidersHorizontal, MoreVertical, Edit, Trash2, Check, X, Loader2, MessageSquare, Mail, FileText, Clock, Users, Brain, Flag, Download, Share2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn, truncate } from '@/lib/utils';

const types = ['MESSAGE', 'EMAIL', 'DOCUMENT', 'FILE', 'TASK', 'EVENT', 'NOTE', 'MEETING', 'DECISION', 'CONTACT'];

const typeIcons = {
  MESSAGE: MessageSquare,
  EMAIL: Mail,
  DOCUMENT: FileText,
  FILE: FileText,
  TASK: Clock,
  EVENT: Clock,
  NOTE: FileText,
  MEETING: Users,
  DECISION: Users,
  CONTACT: Users,
};

const mockMemories = [
  { id: '1', type: 'MESSAGE', title: 'Q4 Planning Decision', source: 'Slack #leadership', author: 'Sarah Chen', time: '2h ago', content: 'Decided to move forward with the new architecture proposal...', tags: ['decision', 'architecture', 'q4'], summary: 'Team decided on Next.js 14 with Server Components for Q4 architecture.' },
  { id: '2', type: 'EMAIL', title: 'Contract Renewal - Acme Corp', source: 'Gmail', author: 'Legal Team', time: '4h ago', content: 'Please review the updated terms for the Acme Corp renewal...', tags: ['contract', 'legal', 'acme'], summary: 'Acme Corp contract renewal with 15% increase and new SLA terms.' },
  { id: '3', type: 'DOCUMENT', title: 'API Design Doc v2.1', source: 'Google Drive', author: 'Mike Johnson', time: '6h ago', content: 'Updated the authentication flow section with new OAuth2 details...', tags: ['api', 'auth', 'docs'], summary: 'API Design Doc updated with OAuth2 refresh token rotation and PKCE guide.' },
  { id: '4', type: 'MESSAGE', title: 'Bug Fix Deployed', source: 'Slack #engineering', author: 'Alex Kim', time: '8h ago', content: 'Hotfix for the payment processing issue is now live...', tags: ['bug', 'payment', 'hotfix'], summary: 'Payment processing hotfix deployed - race condition in webhook handler resolved.' },
  { id: '5', type: 'MEETING', title: 'Weekly Sync Notes', source: 'Calendar', author: 'Team Lead', time: '1d ago', content: 'Action items: 1. Update docs 2. Review PRs 3. Plan sprint...', tags: ['meeting', 'sync', 'action-items'], summary: 'Weekly sync: Move to weekly releases, update docs, review PRs, plan sprint.' },
];

const typeColors = {
  MESSAGE: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  EMAIL: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  DOCUMENT: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  FILE: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  MEETING: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  NOTE: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
  DEFAULT: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

export default function Memories() {
  const [query, setQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [selectedMemory, setSelectedMemory] = useState<typeof mockMemories[0] | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newMemory, setNewMemory] = useState({ title: '', content: '', type: 'NOTE', tags: '' });

  const { data: memories, isLoading } = useQuery({
    queryKey: ['memories', query, selectedTypes, page],
    queryFn: async () => {
      await new Promise(r => setTimeout(r, 300));
      let filtered = mockMemories;
      if (query) {
        filtered = filtered.filter(m => m.content.toLowerCase().includes(query.toLowerCase()) || m.title.toLowerCase().includes(query.toLowerCase()));
      }
      if (selectedTypes.length > 0) {
        filtered = filtered.filter(m => selectedTypes.includes(m.type));
      }
      return filtered.slice((page - 1) * 10, page * 10);
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof newMemory) => {
      await new Promise(r => setTimeout(r, 500));
      return { ...data, id: Date.now().toString(), author: 'You', time: 'just now', source: 'Manual' };
    },
    onSuccess: () => { setIsCreating(false); setNewMemory({ title: '', content: '', type: 'NOTE', tags: '' }); },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Memories</h1>
          <p className="text-muted-foreground">Browse and manage your team&apos;s collective memory</p>
        </div>
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button size="lg" className="rounded-xl"><Plus className="w-4 h-4 mr-2" /> Add Memory</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Memory</DialogTitle>
              <DialogDescription>Add a note, decision, or important information to your team&apos;s memory</DialogDescription>
            </DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(newMemory); }} className="space-y-4">
              <div className="space-y-2"><Label htmlFor="title">Title</Label><Input id="title" value={newMemory.title} onChange={e => setNewMemory({...newMemory, title: e.target.value})} placeholder="What&apos;s this about?" /></div>
              <div className="space-y-2"><Label htmlFor="type">Type</Label><Select value={newMemory.type} onValueChange={v => setNewMemory({...newMemory, type: v})}><SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger><SelectContent>{types.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-2"><Label htmlFor="content">Content</Label><Textarea id="content" value={newMemory.content} onChange={e => setNewMemory({...newMemory, content: e.target.value})} placeholder="Add details..." rows={6} /></div>
              <div className="space-y-2"><Label htmlFor="tags">Tags (comma separated)</Label><Input id="tags" value={newMemory.tags} onChange={e => setNewMemory({...newMemory, tags: e.target.value})} placeholder="tag1, tag2, tag3" /></div>
              <DialogFooter><Button type="button" variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button><Button type="submit" disabled={createMutation.isPending}>{createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Create Memory'}</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-border/60 rounded-2xl">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" /><Input placeholder="Search memories..." value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} className="pl-11 rounded-xl border-border/60" /></div>
            <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" className="gap-2 rounded-xl"><SlidersHorizontal className="w-4 h-4" /> Filter by Type {selectedTypes.length > 0 && <span className="bg-primary/10 text-primary dark:bg-primary/20 text-xs px-2 py-0.5 rounded-full">{selectedTypes.length}</span>}</Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-56"><DropdownMenuLabel>Memory Types</DropdownMenuLabel><DropdownMenuSeparator />{types.map(type => (<DropdownMenuItem key={type} className="flex items-center gap-2" onClick={() => setSelectedTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type])}><span className={cn('w-2 h-2 rounded-full', selectedTypes.includes(type) ? 'bg-primary' : 'bg-transparent border border-border')} /><span className="flex-1 capitalize">{type.toLowerCase()}</span></DropdownMenuItem>))}</DropdownMenuContent></DropdownMenu>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : memories && memories.length > 0 ? (
            <div className="space-y-4">
              {memories.map((memory, index) => {
                const Icon = typeIcons[memory.type as keyof typeof typeIcons] || FileText;
                const typeColor = typeColors[memory.type as keyof typeof typeColors] || typeColors.DEFAULT;
                return (
                  <Card key={memory.id} className="card-hover hover:-translate-y-0.5 transition-all duration-200 border-border/60 rounded-2xl animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                    <CardContent className="p-6">
                      <div className="flex gap-4">
                        <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ring-1', typeColor)}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-start gap-2 mb-2">
                            <h4 className="font-semibold text-lg">{memory.title}</h4>
                            <Badge variant="outline" className={cn('capitalize chip', typeColor)}>{memory.type.toLowerCase()}</Badge>
                            <span className="chip bg-muted text-muted-foreground">{memory.source}</span>
                          </div>
                          <p className="text-muted-foreground mb-3 line-clamp-2">{truncate(memory.content, 200)}</p>
                          {memory.summary && (
                            <div className="mb-3 p-3 bg-muted/50 rounded-xl border border-border/60">
                              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1"><Brain className="w-3 h-3" /><span>AI Summary</span></div>
                              <p className="text-sm">{memory.summary}</p>
                            </div>
                          )}
                          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                             <div className="flex items-center gap-1"><Avatar className="h-5 w-5"><AvatarFallback className="text-[10px]">{memory.author[0]}</AvatarFallback></Avatar><span>{memory.author}</span></div>
                            <div className="flex items-center gap-1"><Clock className="w-4 h-4" /><span>{memory.time}</span></div>
                            <div className="flex items-center gap-1">{memory.tags.slice(0, 3).map(tag => (<span key={tag} className="chip text-xs">{tag}</span>))}{memory.tags.length > 3 && <span className="chip text-xs">+{memory.tags.length - 3}</span>}</div>
                          </div>
                        </div>
                        <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onClick={() => setSelectedMemory(memory)}><Edit className="w-4 h-4 mr-2" />View Details</DropdownMenuItem><DropdownMenuItem><Download className="w-4 h-4 mr-2" />Export</DropdownMenuItem><DropdownMenuItem><Share2 className="w-4 h-4 mr-2" />Share</DropdownMenuItem><DropdownMenuItem><Flag className="w-4 h-4 mr-2" />Add Reminder</DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem className="text-destructive"><Trash2 className="w-4 h-4 mr-2" />Delete</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="text-center py-12 border-border/60 rounded-2xl"><CardContent><FileText className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" /><h3 className="text-lg font-medium mb-2">No memories found</h3><p className="text-muted-foreground mb-4">Try adjusting your search or filters, or create your first memory</p><Button onClick={() => setIsCreating(true)}><Plus className="w-4 h-4 mr-2" />Create Memory</Button></CardContent></Card>
          )}

          {(memories && memories.length === 10) && (
            <div className="flex items-center justify-center gap-2 mt-6"><Button variant="outline" size="icon" className="rounded-xl" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}><ChevronLeft className="w-4 h-4" /></Button><span className="text-sm text-muted-foreground">Page {page}</span><Button variant="outline" size="icon" className="rounded-xl" onClick={() => setPage(p => p + 1)}><ChevronRight className="w-4 h-4" /></Button></div>
          )}
        </CardContent>
      </Card>

      {selectedMemory && (
        <Dialog open={!!selectedMemory} onOpenChange={open => !open && setSelectedMemory(null)}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader><div className="flex items-start justify-between"><div><DialogTitle>{selectedMemory.title}</DialogTitle><DialogDescription>{selectedMemory.source} • {selectedMemory.author} • {selectedMemory.time}</DialogDescription></div><Badge variant="outline" className={cn('capitalize', typeColors[selectedMemory.type as keyof typeof typeColors] || typeColors.DEFAULT)}>{selectedMemory.type.toLowerCase()}</Badge></div></DialogHeader>
            <div className="space-y-4 py-4"><div className="prose max-w-none">{selectedMemory.content}</div>{selectedMemory.summary && (<div className="p-4 bg-muted/50 rounded-xl border border-border/60"><div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2"><Brain className="w-4 h-4" />AI Summary</div><p>{selectedMemory.summary}</p></div>)}<div className="flex flex-wrap gap-2">{selectedMemory.tags.map(tag => (<span key={tag} className="chip">{tag}</span>))}</div></div>
            <DialogFooter><Button variant="outline" onClick={() => setSelectedMemory(null)}>Close</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

