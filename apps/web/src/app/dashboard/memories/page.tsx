'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Plus, Search, MoreVertical, Edit, Trash2, Download, Share2, Flag, Brain, MessageSquare, Mail, FileText, Clock, Users, Loader2, ChevronLeft, ChevronRight, X, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { cn, formatRelativeTime, truncate } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

const types = ['MESSAGE', 'EMAIL', 'DOCUMENT', 'FILE', 'TASK', 'EVENT', 'NOTE', 'MEETING', 'DECISION', 'CONTACT'];

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  MESSAGE: MessageSquare, EMAIL: Mail, DOCUMENT: FileText, FILE: FileText,
  TASK: Clock, EVENT: Clock, NOTE: FileText, MEETING: Users, DECISION: Users, CONTACT: Users,
};

const typeColors: Record<string, string> = {
  MESSAGE: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 ring-purple-500/20',
  EMAIL: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 ring-red-500/20',
  DOCUMENT: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 ring-blue-500/20',
  FILE: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  MEETING: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 ring-emerald-500/20',
  NOTE: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 ring-amber-500/20',
};

interface Memory {
  id: string;
  type: string;
  title: string | null;
  content: string;
  summary: string | null;
  tags: string[];
  isEncrypted: boolean;
  visibility: string;
  sourceType: string | null;
  sourceCreatedAt: string;
  author: { id: string; name: string | null; email: string | null; avatarUrl: string | null };
}

export default function MemoriesPage() {
  const [query, setQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newMemory, setNewMemory] = useState({ title: '', content: '', type: 'NOTE', tags: '' });

  const { data: memoriesData, isLoading } = useQuery({
    queryKey: ['memories', query, selectedTypes, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (selectedTypes.length > 0) params.set('type', selectedTypes[0]);
      params.set('page', page.toString());
      params.set('limit', '10');
      
      const res = await fetch(`/api/memories?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch memories');
      return res.json() as Promise<{ memories: Memory[]; total: number }>;
    },
  });
  const memories = memoriesData?.memories ?? [];

  const createMutation = useMutation({
    mutationFn: async (data: typeof newMemory) => {
      const res = await fetch('/api/memories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: data.title,
          content: data.content,
          type: data.type,
          tags: data.tags ? data.tags.split(',').map(t => t.trim()) : [],
        }),
      });
      if (!res.ok) throw new Error('Failed to create memory');
      return res.json();
    },
    onSuccess: () => { toast({ title: 'Memory created', description: 'Your memory has been saved.' }); setIsCreating(false); setNewMemory({ title: '', content: '', type: 'NOTE', tags: '' }); },
    onError: () => toast({ title: 'Error', description: 'Failed to create memory', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/memories/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete memory');
      return res.json();
    },
    onSuccess: () => toast({ title: 'Deleted', description: 'Memory has been deleted.' }),
    onError: () => toast({ title: 'Error', description: 'Failed to delete memory', variant: 'destructive' }),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in-up">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Memories</h1>
          <p className="text-muted-foreground">Browse and manage your team&apos;s collective knowledge</p>
        </div>
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button className="rounded-xl h-10"><Plus className="w-4 h-4 mr-2" /> Add Memory</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Memory</DialogTitle>
              <DialogDescription>Add a note, decision, or important information to your team&apos;s memory</DialogDescription>
            </DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(newMemory); }} className="space-y-4">
              <div className="space-y-1.5"><Label>Title</Label><Input value={newMemory.title} onChange={e => setNewMemory({...newMemory, title: e.target.value})} placeholder="What&apos;s this about?" /></div>
              <div className="space-y-1.5"><Label>Type</Label><select value={newMemory.type} onChange={e => setNewMemory({...newMemory, type: e.target.value})} className="w-full h-11 rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring">{types.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
              <div className="space-y-1.5"><Label>Content</Label><Textarea value={newMemory.content} onChange={e => setNewMemory({...newMemory, content: e.target.value})} placeholder="Add details..." rows={6} /></div>
              <div className="space-y-1.5"><Label>Tags (comma separated)</Label><Input value={newMemory.tags} onChange={e => setNewMemory({...newMemory, tags: e.target.value})} placeholder="tag1, tag2, tag3" /></div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending}>{createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Create Memory'}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search & Filter Bar */}
      <div className="animate-fade-in-up animate-delay-100">
        <Card className="border-border/60">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search memories..."
                  value={query}
                  onChange={e => { setQuery(e.target.value); setPage(1); }}
                  className="pl-10 h-10 rounded-xl"
                />
                {query && (
                  <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={() => setQuery('')} aria-label="Clear search">
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2 h-10 rounded-xl">
                    <SlidersHorizontal className="w-4 h-4" />
                    Type
                    {selectedTypes.length > 0 && (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-medium">
                        {selectedTypes.length}
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Memory Types</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {types.map(type => (
                    <DropdownMenuItem key={type} className="flex items-center gap-2" onClick={() => setSelectedTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type])}>
                      <div className={cn('w-2 h-2 rounded-full', selectedTypes.includes(type) ? 'bg-primary' : 'bg-transparent border border-border')} />
                      <span className="flex-1 capitalize">{type.toLowerCase()}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Memories List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 rounded-full border-2 border-primary/20" />
              <div className="absolute inset-0 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            </div>
            <p className="text-sm text-muted-foreground">Loading memories...</p>
          </div>
        ) : memories && memories.length > 0 ? (
          memories.map((memory, i) => {
            const Icon = typeIcons[memory.type] || FileText;
            const typeColor = typeColors[memory.type] || typeColors.FILE;
            return (
              <div
                key={memory.id}
                className="group bg-card border border-border/60 rounded-2xl hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 animate-fade-in-up"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="p-5">
                  <div className="flex gap-4">
                    <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ring-1 relative', typeColor)}>
                      <Icon className="w-5 h-5" />
                      {memory.isEncrypted && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 rounded-full flex items-center justify-center">
                          <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-start gap-2 mb-1.5">
                        <h4 className="font-semibold group-hover:text-primary transition-colors">{memory.title}</h4>
                        <Badge variant="outline" className={cn('text-[10px] px-1.5 py-0 h-5', typeColor)}>{memory.type.toLowerCase()}</Badge>
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 bg-muted/50 text-muted-foreground">{memory.sourceType || 'Manual'}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{truncate(memory.content, 200)}</p>
                      {memory.summary && (
                        <div className="mb-3 p-3 bg-gradient-to-r from-primary/5 to-transparent rounded-xl border border-primary/10">
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                            <Brain className="w-3 h-3 text-primary" />
                            <span className="font-medium text-primary">AI Summary</span>
                          </div>
                          <p className="text-sm">{memory.summary}</p>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Avatar className="h-5 w-5"><AvatarFallback className="text-[10px]">{(memory.author.name || memory.author.email || 'U')[0]}</AvatarFallback></Avatar>
                          <span>{memory.author.name || memory.author.email}</span>
                        </div>
                        <span>·</span>
                        <span>{formatRelativeTime(memory.sourceCreatedAt)}</span>
                        <span>·</span>
                        <div className="flex gap-1">
                          {memory.tags.slice(0, 3).map(tag => <span key={tag} className="chip">{tag}</span>)}
                          {memory.tags.length > 3 && <span className="chip">+{memory.tags.length - 3}</span>}
                        </div>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"><MoreVertical className="w-4 h-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setSelectedMemory(memory)}><Edit className="w-4 h-4 mr-2" />View Details</DropdownMenuItem>
                        <DropdownMenuItem><Download className="w-4 h-4 mr-2" />Export</DropdownMenuItem>
                        <DropdownMenuItem><Share2 className="w-4 h-4 mr-2" />Share</DropdownMenuItem>
                        <DropdownMenuItem><Flag className="w-4 h-4 mr-2" />Add Reminder</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => deleteMutation.mutate(memory.id)}><Trash2 className="w-4 h-4 mr-2" />Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-1">No memories found</h3>
            <p className="text-muted-foreground text-sm mb-4">Try adjusting your search or filters</p>
            <Button onClick={() => setIsCreating(true)} className="rounded-xl"><Plus className="w-4 h-4 mr-2" />Create Memory</Button>
          </div>
        )}
      </div>

      {/* Pagination */}
      {(memories && memories.length === 10) && (
        <div className="flex items-center justify-center gap-3 animate-fade-in">
          <Button variant="outline" size="icon" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="rounded-xl h-9 w-9">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-muted-foreground">Page {page}</span>
          <Button variant="outline" size="icon" onClick={() => setPage(p => p + 1)} className="rounded-xl h-9 w-9">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={!!selectedMemory} onOpenChange={open => !open && setSelectedMemory(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <DialogTitle className="text-xl">{selectedMemory?.title}</DialogTitle>
                <DialogDescription>{selectedMemory?.sourceType || 'Manual'} · {selectedMemory?.author.name || selectedMemory?.author.email} · {selectedMemory && formatRelativeTime(selectedMemory.sourceCreatedAt)}</DialogDescription>
              </div>
              {selectedMemory && (
                <Badge variant="outline" className={cn('capitalize', typeColors[selectedMemory.type])}>
                  {selectedMemory.type.toLowerCase()}
                </Badge>
              )}
            </div>
          </DialogHeader>
          {selectedMemory && (
            <div className="space-y-4">
              <div className="text-sm leading-relaxed">{selectedMemory.content}</div>
              {selectedMemory.summary && (
                <div className="p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-xl border border-primary/10">
                  <div className="flex items-center gap-2 text-sm font-medium text-primary mb-2">
                    <Brain className="w-4 h-4" />AI Summary
                  </div>
                  <p className="text-sm">{selectedMemory.summary}</p>
                </div>
              )}
              <div className="flex flex-wrap gap-1.5">
                {selectedMemory.tags.map(tag => <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>)}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedMemory(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
